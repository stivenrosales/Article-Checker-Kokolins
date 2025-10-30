# Article Checker - Unified Fullstack Application

Herramienta profesional de auditoría SEO para verificar enlaces en artículos web. Aplicación fullstack unificada construida con Next.js.

## 🚀 Quick Start

```bash
# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

Abre http://localhost:3000

## ✨ Características

- ✅ Análisis de enlaces en lote (hasta 10 artículos)
- ✅ Detección de target page y anchor text
- ✅ Extracción de datos SEO (autor, categoría, tags, fecha)
- ✅ Verificación de indexabilidad
- ✅ Métricas de enlaces (internos, externos, dofollow, nofollow)
- ✅ Exportación a CSV
- ✅ Integración con Google Sheets vía webhook
- ✅ Módulo IA opcional (OpenAI)

## 📦 Deployment

### Vercel (Recomendado - Gratis)

```bash
npm install -g vercel
vercel
```

### Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Docker

```bash
docker build -t article-checker .
docker run -p 3000:3000 article-checker
```

Ver [UNIFIED_DEPLOYMENT.md](../UNIFIED_DEPLOYMENT.md) para más opciones.

## 🔧 Configuración

### Variables de Entorno (Opcional)

Crea `.env.local`:

```env
# Opcional: Para funcionalidades de IA
OPENAI_API_KEY=sk-tu-key-aqui
```

## 📚 Documentación

- [Guía de Deployment](../UNIFIED_DEPLOYMENT.md)
- [Troubleshooting](../TROUBLESHOOTING.md)
- [API Examples](../API_EXAMPLES.md)

## 🎯 Estructura

```
/pages
  /api          - API Routes (backend)
  index.js      - Frontend principal
/lib
  /services     - Lógica de negocio
/components     - Componentes React
/utils          - Utilidades
```

## 🌐 Endpoints API

- `POST /api/check-article` - Analizar un artículo
- `POST /api/check-articles-batch` - Análisis en lote
- `GET /api/health` - Health check

## 📝 Licencia

MIT

## 🆘 Soporte

Ver [TROUBLESHOOTING.md](../TROUBLESHOOTING.md)
