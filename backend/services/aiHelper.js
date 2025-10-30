/**
 * Módulo de ayuda con IA para resolver ambigüedades
 * NOTA: Este módulo es OPCIONAL y requiere configuración adicional
 * Se puede usar con OpenAI API o modelos locales como Ollama
 *
 * Para activarlo:
 * 1. Instalar dependencias: npm install openai
 * 2. Configurar OPENAI_API_KEY en .env
 * 3. O usar Ollama localmente: ollama run llama2
 */

let aiEnabled = false;
let aiClient = null;

/**
 * Inicializa el cliente de IA si está configurado
 */
export function initializeAI() {
  try {
    // Verificar si hay API key de OpenAI
    if (process.env.OPENAI_API_KEY) {
      // Nota: Requiere npm install openai
      // const { OpenAI } = require('openai');
      // aiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      // aiEnabled = true;
      console.log('IA configurada con OpenAI');
    } else if (process.env.OLLAMA_ENABLED === 'true') {
      // Usar Ollama local
      aiEnabled = true;
      console.log('IA configurada con Ollama local');
    } else {
      console.log('IA no configurada. Los análisis usarán solo lógica determinística.');
    }
  } catch (error) {
    console.error('Error inicializando IA:', error.message);
    aiEnabled = false;
  }
}

/**
 * Analiza un fragmento de texto para detectar el autor
 * @param {string} fragment - Fragmento HTML del área del autor
 * @returns {Promise<string>}
 */
export async function analyzeWriter(fragment) {
  if (!aiEnabled) {
    return null; // Usar método determinístico
  }

  try {
    const prompt = `Analiza el siguiente fragmento HTML y extrae SOLO el nombre del autor del artículo.
    Responde únicamente con el nombre, sin explicaciones adicionales.

    Fragmento:
    ${fragment.substring(0, 500)}`;

    // Aquí iría la llamada a la API de IA
    // const response = await aiClient.chat.completions.create({...});
    // return response.choices[0].message.content.trim();

    return null; // Placeholder
  } catch (error) {
    console.error('Error en análisis de autor con IA:', error.message);
    return null;
  }
}

/**
 * Detecta si el contenido es patrocinado usando IA
 * @param {string} fragment - Fragmento de texto sospechoso
 * @returns {Promise<boolean>}
 */
export async function analyzeSponsored(fragment) {
  if (!aiEnabled) {
    return null;
  }

  try {
    const prompt = `¿El siguiente texto indica que el contenido es patrocinado o publicitario?
    Responde solo "SÍ" o "NO".

    Texto:
    ${fragment.substring(0, 300)}`;

    // Aquí iría la llamada a la API
    return null; // Placeholder
  } catch (error) {
    console.error('Error en análisis de contenido patrocinado:', error.message);
    return null;
  }
}

/**
 * Determina la categoría principal cuando hay múltiples
 * @param {array} categories - Array de posibles categorías
 * @param {string} context - Contexto del artículo (título, excerpt)
 * @returns {Promise<string>}
 */
export async function analyzeMainCategory(categories, context) {
  if (!aiEnabled || categories.length <= 1) {
    return categories[0] || 'Uncategorized';
  }

  try {
    const prompt = `Dado el siguiente contexto de un artículo, ¿cuál de estas categorías es la principal?
    Categorías: ${categories.join(', ')}

    Contexto:
    ${context.substring(0, 200)}

    Responde solo con el nombre de la categoría.`;

    // Aquí iría la llamada a la API
    return categories[0]; // Placeholder: devuelve la primera
  } catch (error) {
    console.error('Error en análisis de categoría:', error.message);
    return categories[0];
  }
}

/**
 * Determina si dos anchor texts son semánticamente similares
 * @param {string} expected - Anchor esperado
 * @param {string} found - Anchor encontrado
 * @returns {Promise<boolean|string>}
 */
export async function compareAnchors(expected, found) {
  if (!aiEnabled) {
    return null;
  }

  try {
    const prompt = `¿Los siguientes textos de anchor son semánticamente equivalentes o muy similares?
    Esperado: "${expected}"
    Encontrado: "${found}"

    Responde "EXACTO", "SIMILAR" o "DIFERENTE".`;

    // Aquí iría la llamada a la API
    return null; // Placeholder
  } catch (error) {
    console.error('Error comparando anchors con IA:', error.message);
    return null;
  }
}

/**
 * Wrapper para usar IA en el análisis completo
 * @param {object} preliminaryResults - Resultados preliminares del análisis
 * @param {string} html - HTML completo (para contexto)
 * @returns {Promise<object>}
 */
export async function enhanceWithAI(preliminaryResults, html) {
  if (!aiEnabled) {
    return preliminaryResults; // Sin cambios
  }

  const enhanced = { ...preliminaryResults };

  // Mejorar detección de autor si es "Unknown"
  if (enhanced.writer === 'Unknown') {
    const authorFragment = html.substring(0, 2000); // Primeros 2000 caracteres
    const aiWriter = await analyzeWriter(authorFragment);
    if (aiWriter) {
      enhanced.writer = aiWriter;
      enhanced.writerSource = 'AI';
    }
  }

  // Mejorar detección de contenido patrocinado si es ambiguo
  if (!enhanced.sponsored) {
    const sponsoredFragment = html.substring(0, 1000);
    const aiSponsored = await analyzeSponsored(sponsoredFragment);
    if (aiSponsored === true) {
      enhanced.sponsored = true;
      enhanced.sponsoredSource = 'AI';
    }
  }

  // Mejorar comparación de anchors si es "Partial"
  if (enhanced.anchorCorrect === 'Partial' && enhanced.foundAnchor) {
    const anchorComparison = await compareAnchors(
      preliminaryResults.expectedAnchor || '',
      enhanced.foundAnchor
    );
    if (anchorComparison === 'EXACTO') {
      enhanced.anchorCorrect = true;
      enhanced.anchorComparisonSource = 'AI';
    } else if (anchorComparison === 'SIMILAR') {
      enhanced.anchorCorrect = 'Similar (AI)';
    }
  }

  return enhanced;
}

// Inicializar al cargar el módulo
initializeAI();

export { aiEnabled };
