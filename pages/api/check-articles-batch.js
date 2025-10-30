import { fetchArticleHtml } from '../../lib/services/crawler';
import { parseArticle } from '../../lib/services/parser';
import { performSeoAnalysis, generateRecommendations } from '../../lib/services/seoChecks';
import { enhanceWithAI, aiEnabled } from '../../lib/services/aiHelper';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { articles } = req.body;

    if (!Array.isArray(articles) || articles.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere un array de artículos'
      });
    }

    // Limitar a 10 artículos por batch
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
    console.error('Error en check-articles-batch:', error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}
