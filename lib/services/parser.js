import * as cheerio from 'cheerio';
import { normalizeUrl } from './crawler.js';

/**
 * Extrae el texto visible de un elemento, limpiando espacios
 * @param {object} element - Elemento Cheerio
 * @returns {string}
 */
function getCleanText(element) {
  return element.text().trim().replace(/\s+/g, ' ');
}

/**
 * Busca y parsea datos de JSON-LD en la página
 * @param {object} $ - Instancia de Cheerio
 * @returns {object|null}
 */
function extractJsonLd($) {
  try {
    const scripts = $('script[type="application/ld+json"]');
    let jsonLdData = null;

    scripts.each((i, elem) => {
      try {
        const content = $(elem).html();
        const data = JSON.parse(content);

        // Puede ser un array o un objeto
        if (Array.isArray(data)) {
          const article = data.find(item =>
            item['@type'] === 'Article' ||
            item['@type'] === 'BlogPosting' ||
            item['@type'] === 'NewsArticle'
          );
          if (article) jsonLdData = article;
        } else if (data['@type']?.includes('Article') || data['@type'] === 'BlogPosting') {
          jsonLdData = data;
        }
      } catch (e) {
        // Ignorar JSON inválido
      }
    });

    return jsonLdData;
  } catch {
    return null;
  }
}

/**
 * Extrae el autor del artículo
 * @param {object} $ - Instancia de Cheerio
 * @param {object} jsonLd - Datos JSON-LD
 * @returns {string}
 */
export function extractWriter($, jsonLd) {
  // 1. Intentar desde JSON-LD
  if (jsonLd?.author) {
    if (typeof jsonLd.author === 'string') {
      return jsonLd.author;
    }
    if (jsonLd.author.name) {
      return jsonLd.author.name;
    }
    if (Array.isArray(jsonLd.author) && jsonLd.author[0]?.name) {
      return jsonLd.author[0].name;
    }
  }

  // 2. Meta tag author
  const metaAuthor = $('meta[name="author"]').attr('content');
  if (metaAuthor) return metaAuthor.trim();

  // 3. Selectores comunes
  const selectors = [
    '.author-name',
    '.author',
    '.byline',
    '.entry-author',
    '[rel="author"]',
    '.post-author',
    'span[itemprop="author"]',
    'a[rel="author"]'
  ];

  for (const selector of selectors) {
    const element = $(selector).first();
    if (element.length) {
      const text = getCleanText(element);
      if (text && text.length < 100) return text;
    }
  }

  return 'Unknown';
}

/**
 * Extrae la categoría del artículo
 * @param {object} $ - Instancia de Cheerio
 * @param {object} jsonLd - Datos JSON-LD
 * @returns {string}
 */
export function extractCategory($, jsonLd) {
  // 1. JSON-LD articleSection
  if (jsonLd?.articleSection) {
    return Array.isArray(jsonLd.articleSection)
      ? jsonLd.articleSection[0]
      : jsonLd.articleSection;
  }

  // 2. Breadcrumbs
  const breadcrumbs = $('.breadcrumb a, .breadcrumbs a, [itemprop="breadcrumb"] a');
  if (breadcrumbs.length > 1) {
    // Tomar la segunda (la primera suele ser "Home")
    return getCleanText(breadcrumbs.eq(1));
  }

  // 3. Categoría explícita
  const categorySelectors = [
    '.entry-category a',
    '.post-category a',
    '[rel="category tag"]',
    '.category a'
  ];

  for (const selector of categorySelectors) {
    const element = $(selector).first();
    if (element.length) {
      return getCleanText(element);
    }
  }

  return 'Uncategorized';
}

/**
 * Extrae las tags del artículo
 * @param {object} $ - Instancia de Cheerio
 * @param {object} jsonLd - Datos JSON-LD
 * @returns {string}
 */
export function extractTags($, jsonLd) {
  const tags = [];

  // 1. JSON-LD keywords
  if (jsonLd?.keywords) {
    if (typeof jsonLd.keywords === 'string') {
      tags.push(...jsonLd.keywords.split(',').map(t => t.trim()));
    } else if (Array.isArray(jsonLd.keywords)) {
      tags.push(...jsonLd.keywords);
    }
  }

  // 2. Meta keywords
  const metaKeywords = $('meta[name="keywords"]').attr('content');
  if (metaKeywords) {
    tags.push(...metaKeywords.split(',').map(t => t.trim()));
  }

  // 3. Tags visibles
  const tagSelectors = [
    '.tags a',
    '.post-tags a',
    '[rel="tag"]',
    '.entry-tags a'
  ];

  for (const selector of tagSelectors) {
    $(selector).each((i, elem) => {
      const tag = getCleanText($(elem));
      if (tag && !tags.includes(tag)) {
        tags.push(tag);
      }
    });
  }

  return tags.slice(0, 10).join(', ') || 'None';
}

/**
 * Extrae la fecha de publicación
 * @param {object} $ - Instancia de Cheerio
 * @param {object} jsonLd - Datos JSON-LD
 * @returns {string}
 */
export function extractDate($, jsonLd) {
  // 1. JSON-LD datePublished
  if (jsonLd?.datePublished) {
    return new Date(jsonLd.datePublished).toLocaleDateString();
  }

  // 2. Meta tags
  const metaDate = $('meta[property="article:published_time"]').attr('content');
  if (metaDate) {
    return new Date(metaDate).toLocaleDateString();
  }

  // 3. Elemento <time>
  const timeElement = $('time[datetime], .entry-date, .post-date, .published');
  if (timeElement.length) {
    const datetime = timeElement.attr('datetime');
    if (datetime) {
      return new Date(datetime).toLocaleDateString();
    }
    const text = getCleanText(timeElement);
    if (text) return text;
  }

  return 'Unknown';
}

/**
 * Detecta si el contenido es patrocinado
 * @param {object} $ - Instancia de Cheerio
 * @returns {boolean}
 */
export function detectSponsored($) {
  const sponsoredKeywords = [
    'sponsored',
    'patrocinado',
    'advertorial',
    'contenido patrocinado',
    'publicidad',
    'anuncio',
    'paid post',
    'contenido promocional'
  ];

  // Revisar texto visible en la página
  const pageText = $('body').text().toLowerCase();

  for (const keyword of sponsoredKeywords) {
    if (pageText.includes(keyword)) {
      return true;
    }
  }

  // Revisar clases y IDs
  const sponsoredElements = $(
    '.sponsored, .advertorial, .paid-post, #sponsored, [class*="sponsor"]'
  );

  return sponsoredElements.length > 0;
}

/**
 * Encuentra el anchor y verifica target page
 * @param {object} $ - Instancia de Cheerio
 * @param {string} targetPage - URL esperada
 * @param {string} expectedAnchor - Texto del anchor esperado
 * @returns {object}
 */
export function findAnchorAndTarget($, targetPage, expectedAnchor) {
  const normalizedTarget = normalizeUrl(targetPage);
  const expectedLower = expectedAnchor.toLowerCase().trim();

  let result = {
    targetPageCorrect: false,
    anchorCorrect: false,
    anchorType: 'Not Found',
    contentBefore: '',
    contentAfter: '',
    foundAnchor: null,
    foundHref: null
  };

  // Buscar todos los enlaces
  $('a[href]').each((i, elem) => {
    const $link = $(elem);
    const href = $link.attr('href');
    const anchorText = getCleanText($link);

    if (!href) return;

    // Normalizar href (puede ser relativo)
    let absoluteHref = href;
    try {
      if (href.startsWith('http')) {
        absoluteHref = href;
      } else if (href.startsWith('/')) {
        const url = new URL(targetPage);
        absoluteHref = url.origin + href;
      }
    } catch {
      // Si falla, usar href tal cual
    }

    const normalizedHref = normalizeUrl(absoluteHref);

    // Verificar si coincide con el target
    if (normalizedHref === normalizedTarget) {
      result.targetPageCorrect = true;
      result.foundHref = href;

      // Verificar anchor text
      const anchorLower = anchorText.toLowerCase();
      if (anchorLower === expectedLower) {
        result.anchorCorrect = true;
      } else if (anchorLower.includes(expectedLower) || expectedLower.includes(anchorLower)) {
        result.anchorCorrect = 'Partial';
      }

      result.foundAnchor = anchorText;

      // Determinar tipo de anchor
      const rel = $link.attr('rel') || '';
      if (rel.includes('sponsored')) {
        result.anchorType = 'Sponsored';
      } else if (rel.includes('nofollow')) {
        result.anchorType = 'Nofollow';
      } else {
        result.anchorType = 'Dofollow';
      }

      // Extraer contexto (20 caracteres antes y después)
      try {
        const parentText = $link.parent().text();
        const anchorPos = parentText.indexOf(anchorText);

        if (anchorPos >= 0) {
          const before = parentText.substring(Math.max(0, anchorPos - 20), anchorPos);
          const after = parentText.substring(
            anchorPos + anchorText.length,
            Math.min(parentText.length, anchorPos + anchorText.length + 20)
          );

          result.contentBefore = before.trim();
          result.contentAfter = after.trim();
        }
      } catch {
        // Si falla, dejar vacío
      }

      return false; // Detener búsqueda
    }
  });

  return result;
}

/**
 * Parser principal que extrae toda la información del artículo
 * @param {string} html - HTML de la página
 * @param {string} targetPage - URL destino esperada
 * @param {string} expectedAnchor - Texto del anchor esperado
 * @returns {object}
 */
export function parseArticle(html, targetPage, expectedAnchor) {
  const $ = cheerio.load(html);
  const jsonLd = extractJsonLd($);

  // Buscar anchor y target
  const anchorData = findAnchorAndTarget($, targetPage, expectedAnchor);

  // Extraer datos SEO
  const writer = extractWriter($, jsonLd);
  const category = extractCategory($, jsonLd);
  const tags = extractTags($, jsonLd);
  const date = extractDate($, jsonLd);
  const sponsored = detectSponsored($);

  return {
    ...anchorData,
    writer,
    category,
    tags,
    date,
    sponsored,
    jsonLdFound: jsonLd !== null
  };
}
