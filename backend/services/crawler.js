import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';

// Cache para robots.txt y dominios consultados
const robotsCache = new Map();
const domainCache = new Map();

// Lista de User-Agents para rotar
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0'
];

/**
 * Normaliza una URL para comparaciones consistentes
 * @param {string} url - URL a normalizar
 * @returns {string} - URL normalizada
 */
export function normalizeUrl(url) {
  try {
    const urlObj = new URL(url);

    // Convertir a minúsculas
    let normalized = urlObj.origin.toLowerCase() + urlObj.pathname.toLowerCase();

    // Eliminar parámetros UTM y otros tracking params
    const paramsToRemove = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];
    const searchParams = new URLSearchParams(urlObj.search);

    paramsToRemove.forEach(param => searchParams.delete(param));

    const remainingParams = searchParams.toString();
    if (remainingParams) {
      normalized += '?' + remainingParams;
    }

    // Eliminar # y trailing slash
    normalized = normalized.replace(/#.*$/, '').replace(/\/$/, '');

    return normalized;
  } catch (error) {
    console.error('Error normalizando URL:', error.message);
    return url.toLowerCase().replace(/\/$/, '');
  }
}

/**
 * Obtiene un User-Agent aleatorio
 * @returns {string}
 */
function getRandomUserAgent() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

/**
 * Obtiene el dominio base de una URL
 * @param {string} url
 * @returns {string}
 */
function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.origin;
  } catch {
    return '';
  }
}

/**
 * Verifica si la URL está permitida por robots.txt
 * @param {string} url
 * @returns {Promise<boolean>}
 */
async function isAllowedByRobots(url) {
  try {
    const domain = getDomain(url);
    const robotsUrl = `${domain}/robots.txt`;

    // Revisar cache
    if (robotsCache.has(domain)) {
      const robotsRules = robotsCache.get(domain);
      return robotsRules.isAllowed;
    }

    // Intentar descargar robots.txt
    try {
      const response = await axios.get(robotsUrl, {
        timeout: 3000,
        validateStatus: (status) => status === 200
      });

      const robotsTxt = response.data;

      // Verificación simple: buscar si hay Disallow para nuestra ruta
      const urlPath = new URL(url).pathname;
      const lines = robotsTxt.split('\n');
      let isAllowed = true;
      let inOurUserAgent = false;

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('User-agent:')) {
          const agent = trimmed.substring(11).trim();
          inOurUserAgent = agent === '*' || agent.toLowerCase() === 'articlecheckerbot';
        } else if (inOurUserAgent && trimmed.startsWith('Disallow:')) {
          const disallowPath = trimmed.substring(9).trim();
          if (disallowPath === '/' || (disallowPath && urlPath.startsWith(disallowPath))) {
            isAllowed = false;
            break;
          }
        }
      }

      robotsCache.set(domain, { isAllowed, timestamp: Date.now() });
      return isAllowed;

    } catch {
      // Si no hay robots.txt o hay error, asumir que está permitido
      robotsCache.set(domain, { isAllowed: true, timestamp: Date.now() });
      return true;
    }

  } catch (error) {
    console.error('Error verificando robots.txt:', error.message);
    return true; // Por defecto, permitir
  }
}

/**
 * Escribe logs de las solicitudes
 * @param {string} domain
 * @param {object} logData
 */
async function writeLog(domain, logData) {
  try {
    const logDir = path.join(process.cwd(), 'logs');
    await fs.mkdir(logDir, { recursive: true });

    const domainSafe = domain.replace(/[^a-zA-Z0-9]/g, '_');
    const logFile = path.join(logDir, `${domainSafe}.log`);

    const logEntry = `[${new Date().toISOString()}] ${JSON.stringify(logData)}\n`;
    await fs.appendFile(logFile, logEntry);
  } catch (error) {
    console.error('Error escribiendo log:', error.message);
  }
}

/**
 * Descarga el HTML de una URL con reintentos y manejo de errores
 * @param {string} url - URL del artículo
 * @param {number} maxRetries - Número máximo de reintentos
 * @returns {Promise<{html: string, status: number, finalUrl: string}>}
 */
export async function fetchArticleHtml(url, maxRetries = 3) {
  const domain = getDomain(url);
  const startTime = Date.now();

  // Verificar robots.txt
  const allowed = await isAllowedByRobots(url);
  if (!allowed) {
    const error = new Error('URL bloqueada por robots.txt');
    error.code = 'ROBOTS_BLOCKED';
    throw error;
  }

  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': getRandomUserAgent(),
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
          'Accept-Encoding': 'gzip, deflate, br',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1'
        },
        timeout: 10000,
        maxRedirects: 5,
        validateStatus: (status) => status >= 200 && status < 500
      });

      const elapsed = Date.now() - startTime;

      // Log exitoso
      await writeLog(domain, {
        url,
        status: response.status,
        attempt,
        elapsed,
        success: true
      });

      // Cachear resultado
      domainCache.set(url, {
        html: response.data,
        status: response.status,
        finalUrl: response.request.res.responseUrl || url,
        timestamp: Date.now()
      });

      return {
        html: response.data,
        status: response.status,
        finalUrl: response.request.res.responseUrl || url
      };

    } catch (error) {
      lastError = error;
      const elapsed = Date.now() - startTime;

      await writeLog(domain, {
        url,
        attempt,
        elapsed,
        success: false,
        error: error.message
      });

      // Esperar antes de reintentar (exponential backoff)
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // Si llegamos aquí, todos los intentos fallaron
  throw lastError;
}

/**
 * Limpia la cache de dominios antigua (más de 1 hora)
 */
export function cleanCache() {
  const now = Date.now();
  const maxAge = 60 * 60 * 1000; // 1 hora

  for (const [key, value] of domainCache.entries()) {
    if (now - value.timestamp > maxAge) {
      domainCache.delete(key);
    }
  }

  for (const [key, value] of robotsCache.entries()) {
    if (now - value.timestamp > maxAge) {
      robotsCache.delete(key);
    }
  }
}

// Limpiar cache cada 30 minutos
setInterval(cleanCache, 30 * 60 * 1000);
