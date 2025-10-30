import { useState } from 'react';

export default function BatchResultsTable({ results, onExportCsv, onSendToSheet, sendingToSheet }) {
  const [expandedRow, setExpandedRow] = useState(null);

  if (!results || results.length === 0) return null;

  const toggleRow = (index) => {
    setExpandedRow(expandedRow === index ? null : index);
  };

  const getStatusIcon = (value) => {
    if (value === true) return '✅';
    if (value === false) return '❌';
    if (value === 'Partial' || value === 'Similar (AI)') return '⚠️';
    return '❓';
  };

  const getAnchorTypeColor = (type) => {
    switch (type) {
      case 'Dofollow': return 'text-green-700 bg-green-50';
      case 'Nofollow': return 'text-yellow-700 bg-yellow-50';
      case 'Sponsored': return 'text-orange-700 bg-orange-50';
      default: return 'text-gray-700 bg-gray-50';
    }
  };

  const successCount = results.filter(r => r.success && r.data?.targetPageCorrect && r.data?.anchorCorrect).length;
  const totalCount = results.length;

  return (
    <div className="space-y-4">
      {/* Summary Header */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Resultados del Análisis en Lote
            </h2>
            <div className="flex gap-4 text-sm">
              <span className="text-gray-600">
                Total: <span className="font-semibold text-gray-900">{totalCount}</span>
              </span>
              <span className="text-green-600">
                Exitosos: <span className="font-semibold">{successCount}</span>
              </span>
              <span className="text-red-600">
                Con problemas: <span className="font-semibold">{totalCount - successCount}</span>
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onExportCsv}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm font-medium"
            >
              Exportar CSV
            </button>
            <button
              onClick={onSendToSheet}
              disabled={sendingToSheet}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingToSheet ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Enviando...
                </span>
              ) : (
                'Enviar a Sheet'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Compact Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Article URL</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Target</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Anchor</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Context Before</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Context After</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Writer</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Index</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {results.map((result, index) => (
                <>
                  <tr
                    key={index}
                    className={`hover:bg-gray-50 transition-colors ${!result.success ? 'bg-red-50' : ''}`}
                  >
                    <td className="px-4 py-3 text-gray-900 font-medium">{index + 1}</td>
                    <td className="px-4 py-3">
                      <div className="max-w-xs truncate" title={result.data?.articleUrl || result.articleUrl}>
                        <a
                          href={result.data?.articleUrl || result.articleUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {result.data?.articleUrl || result.articleUrl}
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {result.success ? (
                        <span className="text-2xl">{getStatusIcon(result.data.targetPageCorrect)}</span>
                      ) : (
                        <span className="text-red-600 text-xs">Error</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {result.success ? (
                        <span className="text-2xl">{getStatusIcon(result.data.anchorCorrect)}</span>
                      ) : (
                        <span className="text-red-600 text-xs">Error</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {result.success && result.data.anchorType ? (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAnchorTypeColor(result.data.anchorType)}`}>
                          {result.data.anchorType}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {result.success && result.data.contentBefore ? (
                        <span className="text-gray-600 text-xs italic" title={result.data.contentBefore}>
                          ...{result.data.contentBefore.substring(Math.max(0, result.data.contentBefore.length - 20))}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      {result.success && result.data.contentAfter ? (
                        <span className="text-gray-600 text-xs italic" title={result.data.contentAfter}>
                          {result.data.contentAfter.substring(0, 20)}...
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-gray-700">{result.success ? result.data.writer : '-'}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {result.success ? (
                        result.data.indexable ? (
                          <span className="text-green-600 font-semibold">✓</span>
                        ) : (
                          <span className="text-red-600 font-semibold">✗</span>
                        )
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleRow(index)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                      >
                        {expandedRow === index ? '▼ Ocultar' : '▶ Ver más'}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded Details Row */}
                  {expandedRow === index && result.success && (
                    <tr key={`${index}-details`} className="bg-blue-50">
                      <td colSpan="10" className="px-4 py-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                          <div>
                            <span className="font-semibold text-gray-600">Category:</span>
                            <p className="text-gray-900 mt-1">{result.data.category}</p>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-600">Date:</span>
                            <p className="text-gray-900 mt-1">{result.data.date}</p>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-600">Sponsored:</span>
                            <p className="text-gray-900 mt-1">{result.data.sponsored ? 'Yes' : 'No'}</p>
                          </div>
                          <div>
                            <span className="font-semibold text-gray-600">Link Juice:</span>
                            <p className="text-gray-900 mt-1">{result.data.passesLinkJuice ? 'Yes' : 'No'}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="font-semibold text-gray-600">Tags:</span>
                            <p className="text-gray-900 mt-1">{result.data.tags}</p>
                          </div>
                          <div className="col-span-2">
                            <span className="font-semibold text-gray-600">Found Anchor:</span>
                            <p className="text-gray-900 mt-1 font-mono bg-white px-2 py-1 rounded">
                              {result.data.foundAnchor || 'N/A'}
                            </p>
                          </div>
                          {result.data.metrics && (
                            <div className="col-span-4">
                              <span className="font-semibold text-gray-600">Link Metrics:</span>
                              <div className="flex gap-4 mt-1">
                                <span>Total: {result.data.metrics.totalLinks}</span>
                                <span>Internal: {result.data.metrics.internalLinks}</span>
                                <span>External: {result.data.metrics.externalLinks}</span>
                                <span>Dofollow: {result.data.metrics.dofollowLinks}</span>
                                <span>Nofollow: {result.data.metrics.nofollowLinks}</span>
                              </div>
                            </div>
                          )}
                        </div>
                        {result.recommendations && result.recommendations.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-blue-200">
                            <span className="font-semibold text-gray-600 text-xs">Recommendations:</span>
                            <ul className="mt-2 space-y-1">
                              {result.recommendations.map((rec, i) => (
                                <li key={i} className="text-xs text-gray-700">
                                  • {rec.message}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}

                  {/* Error Row */}
                  {expandedRow === index && !result.success && (
                    <tr key={`${index}-error`} className="bg-red-50">
                      <td colSpan="10" className="px-4 py-4">
                        <div className="text-red-700 text-sm">
                          <span className="font-semibold">Error:</span> {result.error}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
