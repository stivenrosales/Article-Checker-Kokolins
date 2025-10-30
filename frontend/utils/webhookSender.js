import axios from 'axios';

const WEBHOOK_URL = 'https://n8n.truly.cl/webhook/b19201b9-120b-497d-bb28-248daef8ac4e';

/**
 * Formatea los resultados para enviar al webhook
 * @param {array} results - Array de resultados del análisis batch
 * @returns {object} - Datos formateados para el webhook
 */
function formatResultsForWebhook(results) {
  return results.map((result, index) => {
    if (!result.success) {
      return {
        row: index + 1,
        status: 'error',
        error: result.error,
        articleUrl: result.articleUrl || '',
        targetPage: result.targetPage || '',
        anchor: result.anchor || ''
      };
    }

    const { data } = result;

    return {
      row: index + 1,
      status: 'success',

      // Input data
      articleUrl: data.articleUrl,
      targetPage: data.targetPage,
      expectedAnchor: data.expectedAnchor,

      // Verification results
      targetPageCorrect: data.targetPageCorrect,
      anchorCorrect: data.anchorCorrect === true ? 'Yes' : (data.anchorCorrect === false ? 'No' : data.anchorCorrect),
      anchorType: data.anchorType,
      foundAnchor: data.foundAnchor || '',

      // SEO Data
      writer: data.writer,
      category: data.category,
      tags: data.tags,
      date: data.date,

      // Indexability
      indexable: data.indexable,
      indexabilityReasons: data.indexabilityReasons?.join('; ') || '',

      // Additional flags
      sponsored: data.sponsored,
      passesLinkJuice: data.passesLinkJuice,

      // Metrics
      totalLinks: data.metrics?.totalLinks || 0,
      internalLinks: data.metrics?.internalLinks || 0,
      externalLinks: data.metrics?.externalLinks || 0,
      dofollowLinks: data.metrics?.dofollowLinks || 0,
      nofollowLinks: data.metrics?.nofollowLinks || 0,

      // Context
      contentBefore: data.contentBefore || '',
      contentAfter: data.contentAfter || '',

      // Meta
      httpStatus: data.httpStatus,
      finalUrl: data.finalUrl || data.articleUrl
    };
  });
}

/**
 * Envía los resultados al webhook de n8n
 * @param {array} results - Resultados del análisis batch
 * @returns {Promise<object>} - Respuesta del webhook
 */
export async function sendToWebhook(results) {
  try {
    const formattedData = formatResultsForWebhook(results);

    const payload = {
      timestamp: new Date().toISOString(),
      totalRows: results.length,
      successfulRows: results.filter(r => r.success).length,
      failedRows: results.filter(r => !r.success).length,
      data: formattedData
    };

    console.log('Enviando al webhook:', payload);

    const response = await axios.post(WEBHOOK_URL, payload, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 segundos
    });

    return {
      success: true,
      message: 'Datos enviados exitosamente a Google Sheet',
      response: response.data
    };

  } catch (error) {
    console.error('Error enviando al webhook:', error);

    let errorMessage = 'Error desconocido al enviar datos';

    if (error.response) {
      errorMessage = `Error del servidor (${error.response.status}): ${error.response.data?.message || error.response.statusText}`;
    } else if (error.request) {
      errorMessage = 'No se pudo conectar con el webhook. Verifica la URL y tu conexión.';
    } else {
      errorMessage = error.message;
    }

    return {
      success: false,
      message: errorMessage,
      error: error
    };
  }
}

/**
 * Envía resultados individuales (no batch) al webhook
 * @param {object} result - Resultado individual
 * @returns {Promise<object>}
 */
export async function sendSingleResultToWebhook(result) {
  return sendToWebhook([result]);
}
