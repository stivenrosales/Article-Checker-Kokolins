import { useState } from 'react';

export default function BatchForm({ onSubmit, loading }) {
  const [rows, setRows] = useState([
    { id: 1, articleUrl: '', targetPage: '', anchor: '' }
  ]);

  const addRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    setRows([...rows, { id: newId, articleUrl: '', targetPage: '', anchor: '' }]);
  };

  const removeRow = (id) => {
    if (rows.length > 1) {
      setRows(rows.filter(row => row.id !== id));
    }
  };

  const updateRow = (id, field, value) => {
    setRows(rows.map(row =>
      row.id === id ? { ...row, [field]: value } : row
    ));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validar que al menos una fila tenga datos completos
    const validRows = rows.filter(row =>
      row.articleUrl.trim() && row.targetPage.trim() && row.anchor.trim()
    );

    if (validRows.length === 0) {
      alert('Por favor completa al menos una fila con todos los campos');
      return;
    }

    // Validar URLs
    const invalidUrls = validRows.filter(row => {
      try {
        new URL(row.articleUrl);
        new URL(row.targetPage);
        return false;
      } catch {
        return true;
      }
    });

    if (invalidUrls.length > 0) {
      alert('Algunas URLs no son válidas. Por favor verifica los campos.');
      return;
    }

    onSubmit(validRows);
  };

  const handleClear = () => {
    setRows([{ id: 1, articleUrl: '', targetPage: '', anchor: '' }]);
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const lines = text.split('\n').filter(line => line.trim());

      const newRows = lines.map((line, index) => {
        const parts = line.split('\t'); // Separado por tabulaciones (Excel/Sheets)
        return {
          id: index + 1,
          articleUrl: parts[0] || '',
          targetPage: parts[1] || '',
          anchor: parts[2] || ''
        };
      });

      if (newRows.length > 0) {
        setRows(newRows);
      }
    } catch (err) {
      console.error('Error al pegar:', err);
      alert('No se pudo pegar desde el portapapeles');
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Análisis en Lote
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={pasteFromClipboard}
            className="px-3 py-1 text-sm bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-colors"
          >
            Pegar desde Excel
          </button>
          <button
            type="button"
            onClick={addRow}
            disabled={loading}
            className="px-3 py-1 text-sm bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition-colors disabled:opacity-50"
          >
            + Agregar Fila
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Header */}
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-600 px-2">
          <div className="col-span-1">#</div>
          <div className="col-span-4">Article URL</div>
          <div className="col-span-3">Target Page</div>
          <div className="col-span-3">Anchor</div>
          <div className="col-span-1"></div>
        </div>

        {/* Rows */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {rows.map((row, index) => (
            <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-1 text-center text-sm font-medium text-gray-500">
                {index + 1}
              </div>
              <div className="col-span-4">
                <input
                  type="text"
                  value={row.articleUrl}
                  onChange={(e) => updateRow(row.id, 'articleUrl', e.target.value)}
                  placeholder="https://example.com/article"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  disabled={loading}
                />
              </div>
              <div className="col-span-3">
                <input
                  type="text"
                  value={row.targetPage}
                  onChange={(e) => updateRow(row.id, 'targetPage', e.target.value)}
                  placeholder="https://target.com/page"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  disabled={loading}
                />
              </div>
              <div className="col-span-3">
                <input
                  type="text"
                  value={row.anchor}
                  onChange={(e) => updateRow(row.id, 'anchor', e.target.value)}
                  placeholder="anchor text"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                  disabled={loading}
                />
              </div>
              <div className="col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => removeRow(row.id)}
                  disabled={loading || rows.length === 1}
                  className="text-red-600 hover:text-red-800 disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Eliminar fila"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analizando {rows.length} artículo{rows.length > 1 ? 's' : ''}...
              </span>
            ) : (
              `Analizar ${rows.filter(r => r.articleUrl && r.targetPage && r.anchor).length} Artículo${rows.filter(r => r.articleUrl && r.targetPage && r.anchor).length !== 1 ? 's' : ''}`
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Limpiar Todo
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          💡 Consejo: Puedes copiar datos de Excel (3 columnas: Article URL, Target Page, Anchor) y pegar aquí
        </p>
      </form>
    </div>
  );
}
