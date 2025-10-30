import { fetchArticleHtml } from '../../lib/services/crawler';
import { parseArticle } from '../../lib/services/parser';
import { performSeoAnalysis, generateRecommendations } from '../../lib/services/seoChecks';
import { enhanceWithAI, aiEnabled } from '../../lib/services/aiHelper';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const startTime = Date.now();

  try {
    const { articleUrl, targetPage, anchor } = req.body;

    // Validaciones
    if (!articleUrl || !targetPage || !anchor) {
      return res.status(400).json({
        success: false,
        error: 'Faltan parámetros requeridos: articleUrl, targetPage, anchor'
      });
    }

    // Validar formato de URLs
    try {
      new URL(articleUrl);
      new URL(targetPage);
    } catch (e) {
      return res.status(400).json({
        success: false,
        error: 'Una o más URLs no son válidas'
      });
    }

    console.log(`[${new Date().toISOString()}] Analizando: ${articleUrl}`);

    // Paso 1: Descargar HTML
    let htmlData;
    try {
      htmlData = await fetchArticleHtml(articleUrl);
    } catch (error) {
      if (error.code === 'ROBOTS_BLOCKED') {
        return res.status(403).json({
          success: false,
          error: 'URL bloqueada por robots.txt del sitio'
        });
      }
      throw error;
    }

    // Paso 2: Parsear artículo
    const parsedData = parseArticle(htmlData.html, targetPage, anchor);

    // Paso 3: Análisis SEO
    const seoAnalysis = await performSeoAnalysis(
      parsedData,
      htmlData.html,
      htmlData.status,
      htmlData.finalUrl
    );

    // Combinar resultados
    let results = {
      ...parsedData,
      ...seoAnalysis,
      expectedAnchor: anchor,
      articleUrl,
      targetPage,
      finalUrl: htmlData.finalUrl,
      httpStatus: htmlData.status
    };

    // Paso 4: Mejorar con IA si está habilitada
    if (aiEnabled) {
      results = await enhanceWithAI(results, htmlData.html);
    }

    // Paso 5: Generar recomendaciones
    const recommendations = generateRecommendations(results);

    // Calcular tiempo de ejecución
    const elapsed = Date.now() - startTime;

    return res.json({
      success: true,
      data: results,
      recommendations,
      meta: {
        processingTime: `${elapsed}ms`,
        aiUsed: aiEnabled,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error en check-article:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Error procesando el artículo',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}
