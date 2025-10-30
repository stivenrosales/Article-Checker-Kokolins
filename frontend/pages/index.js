import { useState } from 'react';
import Head from 'next/head';
import axios from 'axios';
import BatchForm from '../components/BatchForm';
import BatchResultsTable from '../components/BatchResultsTable';
import { exportBatchToCSV } from '../utils/csvExport';
import { sendToWebhook } from '../utils/webhookSender';

// API routes are now local to Next.js (no separate backend needed)
const API_URL = '';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [sendingToSheet, setSendingToSheet] = useState(false);

  const handleBatchSubmit = async (articles) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      console.log('Enviando batch de', articles.length, 'artículos');

      const response = await axios.post(`${API_URL}/api/check-articles-batch`, {
        articles: articles
      }, {
        timeout: 300000 // 5 minutos para batch
      });

      if (response.data.success) {
        setResults(response.data.results);
        console.log('Resultados recibidos:', response.data.results.length);
      } else {
        setError(response.data.error || 'Error desconocido');
      }
    } catch (err) {
      console.error('Error en batch:', err);

      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.code === 'ECONNREFUSED') {
        setError('No se pudo conectar con el servidor. Asegúrate de que el backend esté corriendo en http://localhost:3001');
      } else if (err.code === 'ECONNABORTED') {
        setError('Timeout: El análisis tomó demasiado tiempo. Intenta con menos artículos.');
      } else {
        setError(err.message || 'Error al procesar la solicitud');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (results && results.length > 0) {
      exportBatchToCSV(results);
    }
  };

  const handleSendToSheet = async () => {
    if (!results || results.length === 0) {
      alert('No hay resultados para enviar');
      return;
    }

    setSendingToSheet(true);

    try {
      const response = await sendToWebhook(results);

      if (response.success) {
        alert('✅ Datos enviados exitosamente a Google Sheet!');
      } else {
        alert(`❌ Error al enviar datos: ${response.message}`);
      }
    } catch (error) {
      console.error('Error enviando a webhook:', error);
      alert('❌ Error inesperado al enviar datos');
    } finally {
      setSendingToSheet(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Head>
        <title>Article Checker - SEO Link Analyzer (Batch)</title>
        <meta name="description" content="Verifica enlaces y anchors en artículos web - Procesamiento en lote" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Article Checker
          </h1>
          <p className="text-lg text-gray-600">
            Analiza y verifica enlaces en múltiples artículos web
          </p>
          <div className="mt-2 inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/>
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd"/>
            </svg>
            Modo Batch - Hasta 10 artículos
          </div>
        </div>

        {/* Form Section */}
        <div className="mb-8">
          <BatchForm onSubmit={handleBatchSubmit} loading={loading} />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="card text-center">
            <div className="flex flex-col items-center justify-center py-12">
              <svg
                className="animate-spin h-12 w-12 text-primary-600 mb-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <p className="text-lg font-medium text-gray-700">Analizando artículos en lote...</p>
              <p className="text-sm text-gray-500 mt-2">
                Esto puede tomar varios minutos dependiendo del número de artículos
              </p>
              <div className="mt-4 flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="card bg-red-50 border-red-200">
            <div className="flex items-start">
              <span className="text-2xl mr-3">❌</span>
              <div>
                <h3 className="text-lg font-semibold text-red-900 mb-1">Error</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && results.length > 0 && !loading && (
          <BatchResultsTable
            results={results}
            onExportCsv={handleExportCsv}
            onSendToSheet={handleSendToSheet}
            sendingToSheet={sendingToSheet}
          />
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-600 text-sm">
          <p>Article Checker v2.0.0 - Herramienta de auditoría SEO con procesamiento en lote</p>
          <p className="mt-1 text-xs text-gray-500">
            Los resultados se pueden enviar automáticamente a Google Sheets mediante webhook
          </p>
        </footer>
      </main>
    </div>
  );
}
