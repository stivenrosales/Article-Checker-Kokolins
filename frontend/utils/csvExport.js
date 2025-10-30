/**
 * Convierte los resultados del análisis a formato CSV y descarga el archivo
 * @param {object} results - Resultados del análisis
 */
export function exportToCSV(results) {
  if (!results || !results.data) return;

  const { data } = results;

  // Definir las columnas del CSV
  const headers = [
    'Article URL',
    'Target Page',
    'Expected Anchor',
    'Found Anchor',
    'Target Page Correct',
    'Anchor Correct',
    'Anchor Type',
    'Content Before',
    'Content After',
    'Writer',
    'Category',
    'Tags',
    'Date',
    'Indexable',
    'Sponsored',
    'Passes Link Juice',
    'HTTP Status',
    'Total Links',
    'Internal Links',
    'External Links',
    'Dofollow Links',
    'Nofollow Links'
  ];

  // Preparar los datos
  const row = [
    data.articleUrl || '',
    data.targetPage || '',
    data.expectedAnchor || '',
    data.foundAnchor || '',
    data.targetPageCorrect ? 'Yes' : 'No',
    typeof data.anchorCorrect === 'boolean'
      ? (data.anchorCorrect ? 'Yes' : 'No')
      : data.anchorCorrect || 'No',
    data.anchorType || '',
    data.contentBefore || '',
    data.contentAfter || '',
    data.writer || '',
    data.category || '',
    data.tags || '',
    data.date || '',
    data.indexable ? 'Yes' : 'No',
    data.sponsored ? 'Yes' : 'No',
    data.passesLinkJuice ? 'Yes' : 'No',
    data.httpStatus || '',
    data.metrics?.totalLinks || '',
    data.metrics?.internalLinks || '',
    data.metrics?.externalLinks || '',
    data.metrics?.dofollowLinks || '',
    data.metrics?.nofollowLinks || ''
  ];

  // Escapar valores que contienen comas o comillas
  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  // Construir el CSV
  const csvContent = [
    headers.map(escapeCSV).join(','),
    row.map(escapeCSV).join(',')
  ].join('\n');

  // Crear y descargar el archivo
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `article-checker-${timestamp}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

/**
 * Exporta múltiples resultados a CSV (para batch)
 * @param {array} resultsArray - Array de resultados
 */
export function exportBatchToCSV(resultsArray) {
  if (!Array.isArray(resultsArray) || resultsArray.length === 0) return;

  const headers = [
    'Article URL',
    'Target Page',
    'Expected Anchor',
    'Found Anchor',
    'Target Page Correct',
    'Anchor Correct',
    'Anchor Type',
    'Writer',
    'Category',
    'Date',
    'Indexable',
    'Sponsored',
    'Passes Link Juice'
  ];

  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
  };

  const rows = resultsArray.map(result => {
    if (!result.success || !result.data) return null;
    const { data } = result;

    return [
      data.articleUrl,
      data.targetPage,
      data.expectedAnchor,
      data.foundAnchor,
      data.targetPageCorrect ? 'Yes' : 'No',
      typeof data.anchorCorrect === 'boolean'
        ? (data.anchorCorrect ? 'Yes' : 'No')
        : data.anchorCorrect,
      data.anchorType,
      data.writer,
      data.category,
      data.date,
      data.indexable ? 'Yes' : 'No',
      data.sponsored ? 'Yes' : 'No',
      data.passesLinkJuice ? 'Yes' : 'No'
    ].map(escapeCSV);
  }).filter(Boolean);

  const csvContent = [
    headers.map(escapeCSV).join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `article-checker-batch-${timestamp}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
