import * as cheerio from 'cheerio';
import axios from 'axios';
import { normalizeUrl } from './crawler.js';

/**
 * Verifica si la página es indexable
 * @param {string} html - HTML de la página
 * @param {number} status - Código de estado HTTP
 * @param {string} url - URL de la página
 * @returns {Promise<object>}
 */
export async function checkIndexability(html, status, url) {
  const result = {
    indexable: true,
    reasons: []
  };

  // 1. Verificar código HTTP
  if (status !== 200) {
    result.indexable = false;
    result.reasons.push(`HTTP ${status}`);
    return result;
  }

  const $ = cheerio.load(html);

  // 2. Verificar meta robots noindex
  const metaRobots = $('meta[name="robots"]').attr('content')?.toLowerCase() || '';
  if (metaRobots.includes('noindex')) {
    result.indexable = false;
    result.reasons.push('Meta robots: noindex');
  }

  // 3. Verificar X-Robots-Tag (si estuviera en meta)
  const xRobotsTag = $('meta[http-equiv="X-Robots-Tag"]').attr('content')?.toLowerCase() || '';
  if (xRobotsTag.includes('noindex')) {
    result.indexable = false;
    result.reasons.push('X-Robots-Tag: noindex');
  }

  // 4. Verificar canonical
  const canonical = $('link[rel="canonical"]').attr('href');
  if (canonical) {
    const normalizedCanonical = normalizeUrl(canonical);
    const normalizedUrl = normalizeUrl(url);

    if (normalizedCanonical !== normalizedUrl) {
      result.indexable = false;
      result.reasons.push('Canonical apunta a otra URL');
    }
  }

  // 5. Verificar si la página está en un iframe o tiene atributos que impidan indexación
  if ($('html').attr('lang') === undefined && $('body').text().trim().length < 100) {
    result.reasons.push('Contenido mínimo detectado');
  }

  return result;
}

/**
 * Verifica si el enlace pasa link juice (es dofollow y la página es indexable)
 * @param {string} anchorType - Tipo de anchor (Dofollow, Nofollow, Sponsored)
 * @param {boolean} indexable - Si la página es indexable
 * @returns {boolean}
 */
export function passesLinkJuice(anchorType, indexable) {
  return anchorType === 'Dofollow' && indexable;
}

/**
 * Análisis completo de SEO de un anchor
 * @param {object} anchorData - Datos del anchor extraídos
 * @param {string} html - HTML de la página
 * @param {number} status - Código de estado HTTP
 * @param {string} url - URL de la página
 * @returns {Promise<object>}
 */
export async function performSeoAnalysis(anchorData, html, status, url) {
  const indexability = await checkIndexability(html, status, url);
  const linkJuice = passesLinkJuice(anchorData.anchorType, indexability.indexable);

  const $ = cheerio.load(html);

  // Métricas adicionales
  const totalLinks = $('a[href]').length;
  const externalLinks = $('a[href^="http"]').length;
  const internalLinks = totalLinks - externalLinks;

  const nofollowLinks = $('a[rel*="nofollow"]').length;
  const dofollowLinks = totalLinks - nofollowLinks;

  return {
    indexable: indexability.indexable,
    indexabilityReasons: indexability.reasons,
    passesLinkJuice: linkJuice,
    metrics: {
      totalLinks,
      internalLinks,
      externalLinks,
      dofollowLinks,
      nofollowLinks
    }
  };
}

/**
 * Genera recomendaciones SEO basadas en el análisis
 * @param {object} results - Resultados completos del análisis
 * @returns {array}
 */
export function generateRecommendations(results) {
  const recommendations = [];

  if (!results.targetPageCorrect) {
    recommendations.push({
      type: 'critical',
      message: 'El enlace al Target Page no fue encontrado. Verifica que la URL sea correcta.'
    });
  }

  if (!results.anchorCorrect) {
    recommendations.push({
      type: 'warning',
      message: `El anchor text no coincide. Esperado: "${results.expectedAnchor}", Encontrado: "${results.foundAnchor || 'N/A'}"`
    });
  }

  if (results.anchorType === 'Nofollow') {
    recommendations.push({
      type: 'info',
      message: 'El enlace tiene atributo rel="nofollow", no pasa link juice.'
    });
  }

  if (results.anchorType === 'Sponsored') {
    recommendations.push({
      type: 'info',
      message: 'El enlace tiene atributo rel="sponsored", marcado como contenido pagado.'
    });
  }

  if (!results.indexable) {
    recommendations.push({
      type: 'warning',
      message: `La página no es indexable. Razones: ${results.indexabilityReasons.join(', ')}`
    });
  }

  if (results.sponsored) {
    recommendations.push({
      type: 'info',
      message: 'El artículo parece ser contenido patrocinado.'
    });
  }

  if (!results.passesLinkJuice) {
    recommendations.push({
      type: 'warning',
      message: 'El enlace NO pasa link juice (página no indexable o enlace nofollow/sponsored).'
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: 'success',
      message: 'Todo correcto. El enlace cumple con los requisitos SEO.'
    });
  }

  return recommendations;
}
