# 🔍 Article Checker - SEO Link Analyzer

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.3-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Herramienta profesional de auditoría SEO para verificar enlaces en artículos web. Analiza anchors, target pages, extrae datos SEO y genera reportes completos. Ideal para agencias SEO, gestores de contenido y especialistas en link building.

[🚀 Demo en Vivo](#) | [📖 Documentación](#características) | [🐛 Reportar Bug](https://github.com/stivenrosales/Article-Checker-Kokolins/issues)

## ✨ Características

### 🎯 Análisis de Enlaces
- ✅ **Verificación de Target Page** - Detecta si el enlace existe
- ✅ **Validación de Anchor Text** - Compara texto exacto o parcial
- ✅ **Tipo de Enlace** - Identifica Dofollow, Nofollow, Sponsored
- ✅ **Contexto** - Muestra 20 caracteres antes/después del anchor

### 📊 Datos SEO
- 🔍 **Autor** - Extracción desde JSON-LD, meta tags
- 📂 **Categoría** - Detecta desde breadcrumbs o article section
- 🏷️ **Tags** - Keywords y etiquetas del artículo
- 📅 **Fecha** - Fecha de publicación
- 🤖 **IA Opcional** - Mejora detección con OpenAI

### 📈 Métricas
- 📊 Enlaces totales, internos, externos
- ✓ Dofollow vs Nofollow
- 🔗 Pass Link Juice
- 📇 Indexabilidad (HTTP status, noindex, canonical)

### 🚀 Funcionalidades Avanzadas
- 📦 **Batch Processing** - Hasta 10 artículos simultáneos
- 📥 **Export CSV** - Descarga resultados estructurados
- 📡 **Google Sheets** - Envío automático vía webhook
- ⚡ **API REST** - Integra con tus propias herramientas

## 🖼️ Screenshots

### Dashboard Principal
![Dashboard](docs/screenshot-dashboard.png)

### Tabla de Resultados
![Results](docs/screenshot-results.png)

## 🚀 Quick Start

### Requisitos Previos
- Node.js 18+
- npm o yarn

### Instalación

```bash
# Clonar repositorio
git clone https://github.com/stivenrosales/Article-Checker-Kokolins.git
cd Article-Checker-Kokolins

# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) 🎉

### Build para Producción

```bash
npm run build
npm start
```

## 📦 Deployment

### Vercel (Recomendado - 1 Click)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/stivenrosales/Article-Checker-Kokolins)

### Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/stivenrosales/Article-Checker-Kokolins)

### Docker

```bash
docker build -t article-checker .
docker run -p 3000:3000 article-checker
```

Ver [DEPLOYMENT.md](docs/DEPLOYMENT.md) para más opciones.

## 📖 Uso

### Interfaz Web

1. **Abrir** http://localhost:3000
2. **Agregar** artículos (manual o pegar desde Excel)
3. **Analizar** hasta 10 artículos a la vez
4. **Exportar** resultados a CSV o Google Sheets

### API REST

#### Analizar un artículo

```bash
curl -X POST http://localhost:3000/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://example.com/article",
    "targetPage": "https://yoursite.com/page",
    "anchor": "click here"
  }'
```

#### Batch (hasta 10 artículos)

```bash
curl -X POST http://localhost:3000/api/check-articles-batch \
  -H "Content-Type: application/json" \
  -d '{
    "articles": [
      {
        "articleUrl": "https://example.com/article1",
        "targetPage": "https://yoursite.com/page",
        "anchor": "learn more"
      },
      {
        "articleUrl": "https://example.com/article2",
        "targetPage": "https://yoursite.com/page",
        "anchor": "read more"
      }
    ]
  }'
```

Ver [API_EXAMPLES.md](docs/API_EXAMPLES.md) para más ejemplos.

## ⚙️ Configuración

### Variables de Entorno (Opcional)

Crea `.env.local`:

```env
# Opcional: Para funcionalidades de IA
OPENAI_API_KEY=sk-your-key-here

# Webhook personalizado (opcional)
WEBHOOK_URL=https://your-webhook-url.com
```

## 🏗️ Arquitectura

```
frontend/
├── pages/
│   ├── api/              # API Routes (Backend)
│   │   ├── health.js
│   │   ├── check-article.js
│   │   └── check-articles-batch.js
│   ├── _app.js
│   └── index.js          # Frontend
├── lib/
│   └── services/         # Lógica de negocio
│       ├── crawler.js    # HTTP fetcher
│       ├── parser.js     # HTML parser
│       ├── seoChecks.js  # SEO analysis
│       └── aiHelper.js   # IA module
├── components/           # React components
├── utils/                # Utilidades
└── styles/               # CSS
```

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 16 (App Router + API Routes)
- **Frontend**: React 19, TailwindCSS 3.3
- **Backend**: Next.js API Routes
- **Parser**: Cheerio (HTML), Linkedom (DOM)
- **HTTP**: Axios
- **IA**: OpenAI API (opcional)

## 📊 Casos de Uso

### 1. Auditoría de Guest Posts
Verifica que todos tus guest posts contengan los enlaces acordados con el anchor correcto.

### 2. Monitoreo de Backlinks
Comprueba mensualmente que tus backlinks sigan activos y no hayan sido modificados.

### 3. Control de Calidad
Asegúrate de que los artículos de tus redactores cumplan con las especificaciones de enlaces.

### 4. Reportes a Clientes
Genera reportes automáticos exportables a CSV o Google Sheets.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor lee [CONTRIBUTING.md](CONTRIBUTING.md) para detalles.

### Desarrollo

```bash
# Fork el repositorio
git clone https://github.com/stivenrosales/Article-Checker-Kokolins.git

# Crear rama
git checkout -b feature/nueva-funcionalidad

# Commit cambios
git commit -m "Add: nueva funcionalidad"

# Push
git push origin feature/nueva-funcionalidad

# Abrir Pull Request
```

## 📝 Roadmap

- [ ] Dashboard con métricas históricas
- [ ] Análisis programados (cron jobs)
- [ ] Alertas por email cuando enlaces cambien
- [ ] Integración nativa con Google Sheets API
- [ ] Soporte para autenticación de usuarios
- [ ] Comparación entre análisis anteriores
- [ ] API pública con rate limiting
- [ ] Puppeteer para render JS

## 🐛 Solución de Problemas

Ver [TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) para soluciones comunes.

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

## 👤 Autor

**Stiven Rosales**
- GitHub: [@stivenrosales](https://github.com/stivenrosales)

## 🌟 Agradecimientos

- [Next.js](https://nextjs.org/) - Framework
- [Cheerio](https://cheerio.js.org/) - HTML Parser
- [TailwindCSS](https://tailwindcss.com/) - Styling
- [Vercel](https://vercel.com/) - Hosting

## 📈 Stats

![GitHub stars](https://img.shields.io/github/stars/stivenrosales/Article-Checker-Kokolins?style=social)
![GitHub forks](https://img.shields.io/github/forks/stivenrosales/Article-Checker-Kokolins?style=social)
![GitHub issues](https://img.shields.io/github/issues/stivenrosales/Article-Checker-Kokolins)
![GitHub pull requests](https://img.shields.io/github/issues-pr/stivenrosales/Article-Checker-Kokolins)

---

**⭐ Si este proyecto te es útil, considera darle una estrella!**

[Reportar Bug](https://github.com/stivenrosales/Article-Checker-Kokolins/issues) · [Solicitar Feature](https://github.com/stivenrosales/Article-Checker-Kokolins/issues) · [Contribuir](#contribuir)
