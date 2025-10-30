import { useState } from 'react';

export default function ArticleForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    articleUrl: '',
    targetPage: '',
    anchor: ''
  });

  const [errors, setErrors] = useState({});

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    // Validar Article URL
    if (!formData.articleUrl.trim()) {
      newErrors.articleUrl = 'La URL del artículo es requerida';
    } else if (!validateUrl(formData.articleUrl)) {
      newErrors.articleUrl = 'URL inválida';
    }

    // Validar Target Page
    if (!formData.targetPage.trim()) {
      newErrors.targetPage = 'La Target Page es requerida';
    } else if (!validateUrl(formData.targetPage)) {
      newErrors.targetPage = 'URL inválida';
    }

    // Validar Anchor
    if (!formData.anchor.trim()) {
      newErrors.anchor = 'El texto del anchor es requerido';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  const handleClear = () => {
    setFormData({
      articleUrl: '',
      targetPage: '',
      anchor: ''
    });
    setErrors({});
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Article Checker
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Article URL */}
        <div>
          <label htmlFor="articleUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Article URL
          </label>
          <input
            type="text"
            id="articleUrl"
            name="articleUrl"
            value={formData.articleUrl}
            onChange={handleChange}
            placeholder="https://example.com/article"
            className={`input-field ${errors.articleUrl ? 'border-red-500' : ''}`}
            disabled={loading}
          />
          {errors.articleUrl && (
            <p className="mt-1 text-sm text-red-600">{errors.articleUrl}</p>
          )}
        </div>

        {/* Target Page */}
        <div>
          <label htmlFor="targetPage" className="block text-sm font-medium text-gray-700 mb-2">
            Target Page
          </label>
          <input
            type="text"
            id="targetPage"
            name="targetPage"
            value={formData.targetPage}
            onChange={handleChange}
            placeholder="https://target-site.com/page"
            className={`input-field ${errors.targetPage ? 'border-red-500' : ''}`}
            disabled={loading}
          />
          {errors.targetPage && (
            <p className="mt-1 text-sm text-red-600">{errors.targetPage}</p>
          )}
        </div>

        {/* Anchor Text */}
        <div>
          <label htmlFor="anchor" className="block text-sm font-medium text-gray-700 mb-2">
            Anchor Text
          </label>
          <input
            type="text"
            id="anchor"
            name="anchor"
            value={formData.anchor}
            onChange={handleChange}
            placeholder="Click here"
            className={`input-field ${errors.anchor ? 'border-red-500' : ''}`}
            disabled={loading}
          />
          {errors.anchor && (
            <p className="mt-1 text-sm text-red-600">{errors.anchor}</p>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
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
                Analizando...
              </span>
            ) : (
              'Revisar Artículo'
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Limpiar
          </button>
        </div>
      </form>
    </div>
  );
}
