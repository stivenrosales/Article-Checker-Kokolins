export default function ResultsPanel({ results, onExportCsv }) {
  if (!results) return null;

  const { data, recommendations, meta } = results;

  const StatusIcon = ({ correct }) => {
    if (correct === true) {
      return <span className="text-2xl">✅</span>;
    } else if (correct === 'Partial' || correct === 'Similar (AI)') {
      return <span className="text-2xl">⚠️</span>;
    } else {
      return <span className="text-2xl">❌</span>;
    }
  };

  const getBadgeClass = (type) => {
    switch (type) {
      case 'success': return 'badge-success';
      case 'warning': return 'badge-warning';
      case 'critical': return 'badge-error';
      case 'info': return 'badge-info';
      default: return 'badge-info';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header con estado general */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Resultados del Análisis</h2>
          <button
            onClick={onExportCsv}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Exportar CSV
          </button>
        </div>

        {/* Información general */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm text-gray-600">Article URL</p>
            <p className="text-sm font-medium text-gray-900 truncate" title={data.articleUrl}>
              {data.articleUrl}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">HTTP Status</p>
            <p className="text-sm font-medium text-gray-900">{data.httpStatus}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Tiempo de procesamiento</p>
            <p className="text-sm font-medium text-gray-900">{meta?.processingTime}</p>
          </div>
        </div>
      </div>

      {/* Resultados principales */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Verificación de Enlaces</h3>

        <div className="space-y-4">
          {/* Target Page */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-gray-900">Target Page Correct</p>
              <p className="text-sm text-gray-600 mt-1">
                {data.targetPageCorrect ? 'Enlace encontrado correctamente' : 'Enlace NO encontrado'}
              </p>
            </div>
            <StatusIcon correct={data.targetPageCorrect} />
          </div>

          {/* Anchor */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-gray-900">Anchor Correct</p>
              <p className="text-sm text-gray-600 mt-1">
                Esperado: "<span className="font-mono">{data.expectedAnchor}</span>"
                {data.foundAnchor && (
                  <> | Encontrado: "<span className="font-mono">{data.foundAnchor}</span>"</>
                )}
              </p>
            </div>
            <StatusIcon correct={data.anchorCorrect} />
          </div>

          {/* Anchor Type */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-gray-900">Anchor Type</p>
              <p className="text-sm text-gray-600 mt-1">
                {data.anchorType === 'Dofollow' && '🟢 Dofollow (pasa link juice)'}
                {data.anchorType === 'Nofollow' && '🟡 Nofollow (no pasa link juice)'}
                {data.anchorType === 'Sponsored' && '🟠 Sponsored (contenido pagado)'}
                {data.anchorType === 'Not Found' && '⚫ No encontrado'}
              </p>
            </div>
            <span className="text-lg font-semibold text-gray-700">{data.anchorType}</span>
          </div>

          {/* Context */}
          {(data.contentBefore || data.contentAfter) && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="font-medium text-gray-900 mb-2">Contexto del enlace</p>
              <p className="text-sm text-gray-700 font-mono">
                ...{data.contentBefore}
                <span className="bg-yellow-200 px-1 font-bold">{data.foundAnchor}</span>
                {data.contentAfter}...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Información SEO */}
      <div className="card">
        <h3 className="text-xl font-semibold text-gray-900 mb-4">Información SEO</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Writer */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Autor</p>
            <p className="font-medium text-gray-900">{data.writer}</p>
          </div>

          {/* Category */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Categoría</p>
            <p className="font-medium text-gray-900">{data.category}</p>
          </div>

          {/* Date */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Fecha de publicación</p>
            <p className="font-medium text-gray-900">{data.date}</p>
          </div>

          {/* Indexable */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Indexable</p>
            <p className="font-medium text-gray-900">
              {data.indexable ? '✅ Sí' : '❌ No'}
              {!data.indexable && data.indexabilityReasons?.length > 0 && (
                <span className="block text-xs text-red-600 mt-1">
                  {data.indexabilityReasons.join(', ')}
                </span>
              )}
            </p>
          </div>

          {/* Sponsored */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Contenido patrocinado</p>
            <p className="font-medium text-gray-900">
              {data.sponsored ? '⚠️ Sí' : '✅ No'}
            </p>
          </div>

          {/* Link Juice */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Pasa Link Juice</p>
            <p className="font-medium text-gray-900">
              {data.passesLinkJuice ? '✅ Sí' : '❌ No'}
            </p>
          </div>

          {/* Tags */}
          <div className="p-4 bg-gray-50 rounded-lg md:col-span-2">
            <p className="text-sm text-gray-600 mb-1">Tags</p>
            <p className="font-medium text-gray-900">{data.tags}</p>
          </div>
        </div>
      </div>

      {/* Métricas adicionales */}
      {data.metrics && (
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Métricas de Enlaces</h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-700">{data.metrics.totalLinks}</p>
              <p className="text-xs text-gray-600 mt-1">Total</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-700">{data.metrics.internalLinks}</p>
              <p className="text-xs text-gray-600 mt-1">Internos</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-700">{data.metrics.externalLinks}</p>
              <p className="text-xs text-gray-600 mt-1">Externos</p>
            </div>
            <div className="text-center p-3 bg-emerald-50 rounded-lg">
              <p className="text-2xl font-bold text-emerald-700">{data.metrics.dofollowLinks}</p>
              <p className="text-xs text-gray-600 mt-1">Dofollow</p>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <p className="text-2xl font-bold text-yellow-700">{data.metrics.nofollowLinks}</p>
              <p className="text-xs text-gray-600 mt-1">Nofollow</p>
            </div>
          </div>
        </div>
      )}

      {/* Recomendaciones */}
      {recommendations && recommendations.length > 0 && (
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Recomendaciones</h3>

          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg ${getBadgeClass(rec.type)}`}
              >
                <p className="text-sm font-medium">{rec.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
