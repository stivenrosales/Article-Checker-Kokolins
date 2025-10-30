import { fetchArticleHtml } from '../services/crawler.js';
import { parseArticle } from '../services/parser.js';
import { performSeoAnalysis, generateRecommendations } from '../services/seoChecks.js';
import { enhanceWithAI, aiEnabled } from '../services/aiHelper.js';

/**
 * Handler para verificar un artículo
 * @param {object} req - Request de Express
 * @param {object} res - Response de Express
 */
export async function checkArticleHandler(req, res) {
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
    console.error('Error en checkArticleHandler:', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Error procesando el artículo',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Handler para verificar múltiples artículos (batch)
 * @param {object} req - Request de Express
 * @param {object} res - Response de Express
 */
export async function checkArticlesBatchHandler(req, res) {
  try {
    const { articles } = req.body;

    if (!Array.isArray(articles) || articles.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere un array de artículos'
      });
    }

    // Limitar a 10 artículos por batch para evitar sobrecarga
    if (articles.length > 10) {
      return res.status(400).json({
        success: false,
        error: 'Máximo 10 artículos por batch'
      });
    }

    // Procesar en paralelo (máx 3 a la vez)
    const results = [];
    const chunkSize = 3;

    for (let i = 0; i < articles.length; i += chunkSize) {
      const chunk = articles.slice(i, i + chunkSize);

      const chunkPromises = chunk.map(async (article) => {
        try {
          const { articleUrl, targetPage, anchor } = article;

          const htmlData = await fetchArticleHtml(articleUrl);
          const parsedData = parseArticle(htmlData.html, targetPage, anchor);
          const seoAnalysis = await performSeoAnalysis(
            parsedData,
            htmlData.html,
            htmlData.status,
            htmlData.finalUrl
          );

          let result = {
            ...parsedData,
            ...seoAnalysis,
            expectedAnchor: anchor,
            articleUrl,
            targetPage
          };

          if (aiEnabled) {
            result = await enhanceWithAI(result, htmlData.html);
          }

          return {
            success: true,
            data: result,
            recommendations: generateRecommendations(result)
          };

        } catch (error) {
          return {
            success: false,
            error: error.message,
            articleUrl: article.articleUrl
          };
        }
      });

      const chunkResults = await Promise.all(chunkPromises);
      results.push(...chunkResults);
    }

    return res.json({
      success: true,
      results,
      meta: {
        total: articles.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      }
    });

  } catch (error) {
    console.error('Error en checkArticlesBatchHandler:', error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
