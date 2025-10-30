# Estructura del Proyecto Article Checker

```
article-checker/
│
├── 📄 README.md                    # Documentación principal completa
├── 📄 SETUP.md                     # Guía rápida de instalación (5 minutos)
├── 📄 DEPLOYMENT.md                # Guía de deployment en producción
├── 📄 API_EXAMPLES.md              # Ejemplos de uso de la API
├── 📄 PROJECT_STRUCTURE.md         # Este archivo
├── 📄 package.json                 # Scripts principales del proyecto
├── 📄 .gitignore                   # Archivos ignorados por Git
│
├── 📁 backend/                     # Servidor API (Express.js)
│   ├── 📄 package.json            # Dependencias del backend
│   ├── 📄 index.js                # Servidor principal Express
│   ├── 📄 .env.example            # Ejemplo de variables de entorno
│   │
│   ├── 📁 services/               # Lógica de negocio
│   │   ├── 📄 crawler.js          # Descarga HTML, maneja robots.txt, cache
│   │   ├── 📄 parser.js           # Extrae datos del HTML con Cheerio
│   │   ├── 📄 seoChecks.js        # Verificaciones SEO e indexabilidad
│   │   └── 📄 aiHelper.js         # Módulo opcional de IA (OpenAI/Ollama)
│   │
│   ├── 📁 routes/                 # Endpoints de la API
│   │   └── 📄 checkArticle.js     # Handlers: /api/check-article, /api/check-articles-batch
│   │
│   └── 📁 logs/                   # Logs por dominio (creados automáticamente)
│
├── 📁 frontend/                    # Interfaz de usuario (Next.js + React)
│   ├── 📄 package.json            # Dependencias del frontend
│   ├── 📄 next.config.js          # Configuración de Next.js
│   ├── 📄 postcss.config.js       # Configuración de PostCSS
│   ├── 📄 tailwind.config.js      # Configuración de TailwindCSS
│   ├── 📄 .env.example            # Ejemplo de variables de entorno
│   │
│   ├── 📁 pages/                  # Páginas de Next.js
│   │   ├── 📄 _app.js             # Wrapper principal de la app
│   │   └── 📄 index.js            # Página principal con formulario y resultados
│   │
│   ├── 📁 components/             # Componentes React reutilizables
│   │   ├── 📄 ArticleForm.js      # Formulario de entrada (3 campos)
│   │   └── 📄 ResultsPanel.js     # Panel de resultados con métricas
│   │
│   ├── 📁 styles/                 # Estilos globales
│   │   └── 📄 globals.css         # Estilos Tailwind + clases custom
│   │
│   ├── 📁 utils/                  # Utilidades
│   │   └── 📄 csvExport.js        # Exportación de resultados a CSV
│   │
│   └── 📁 public/                 # Assets públicos (favicon, imágenes, etc.)
│
└── 📁 node_modules/               # Dependencias (ignorado por Git)
```

## Descripción de Archivos Clave

### Backend

#### [backend/index.js](backend/index.js)
Servidor Express principal con:
- Middlewares (CORS, JSON parser, logger)
- Rutas de la API
- Manejo de errores global
- Historial en memoria

#### [backend/services/crawler.js](backend/services/crawler.js)
- **Funciones principales:**
  - `fetchArticleHtml(url)`: Descarga HTML con reintentos
  - `normalizeUrl(url)`: Normaliza URLs para comparación
  - `isAllowedByRobots(url)`: Verifica robots.txt
- **Características:**
  - Cache de robots.txt (1 hora)
  - User-Agent rotativo
  - Reintentos exponenciales
  - Logging por dominio

#### [backend/services/parser.js](backend/services/parser.js)
- **Funciones principales:**
  - `parseArticle(html, targetPage, anchor)`: Parser principal
  - `findAnchorAndTarget($, targetPage, anchor)`: Busca enlaces
  - `extractWriter($, jsonLd)`: Extrae autor
  - `extractCategory($, jsonLd)`: Extrae categoría
  - `extractTags($, jsonLd)`: Extrae tags
  - `extractDate($, jsonLd)`: Extrae fecha
  - `detectSponsored($)`: Detecta contenido patrocinado

#### [backend/services/seoChecks.js](backend/services/seoChecks.js)
- **Funciones principales:**
  - `checkIndexability(html, status, url)`: Verifica si es indexable
  - `performSeoAnalysis(anchorData, html, status, url)`: Análisis SEO completo
  - `generateRecommendations(results)`: Genera sugerencias

#### [backend/services/aiHelper.js](backend/services/aiHelper.js)
- **Funciones principales:**
  - `enhanceWithAI(results, html)`: Mejora resultados con IA
  - `analyzeWriter(fragment)`: Detecta autor con IA
  - `analyzeSponsored(fragment)`: Detecta patrocinado con IA
  - `compareAnchors(expected, found)`: Compara anchors semánticamente
- **Nota:** Módulo opcional, requiere OPENAI_API_KEY

### Frontend

#### [frontend/pages/index.js](frontend/pages/index.js)
Página principal que:
- Renderiza el formulario
- Maneja el estado (loading, results, error)
- Hace peticiones a la API
- Muestra resultados

#### [frontend/components/ArticleForm.js](frontend/components/ArticleForm.js)
Formulario con:
- 3 campos (Article URL, Target Page, Anchor)
- Validación de URLs
- Estados de carga
- Manejo de errores

#### [frontend/components/ResultsPanel.js](frontend/components/ResultsPanel.js)
Panel que muestra:
- Estado de Target Page y Anchor (✅❌⚠️)
- Tipo de enlace (Dofollow/Nofollow/Sponsored)
- Información SEO (autor, categoría, tags, fecha)
- Métricas de enlaces
- Recomendaciones con badges de color
- Botón de exportación a CSV

#### [frontend/utils/csvExport.js](frontend/utils/csvExport.js)
- `exportToCSV(results)`: Exporta un resultado
- `exportBatchToCSV(resultsArray)`: Exporta múltiples resultados

## Flujo de Datos

```
1. Usuario completa formulario
   ↓
2. Frontend envía POST a /api/check-article
   ↓
3. Backend recibe solicitud
   ↓
4. crawler.js descarga HTML
   ↓
5. parser.js extrae datos
   ↓
6. seoChecks.js realiza análisis
   ↓
7. aiHelper.js mejora resultados (opcional)
   ↓
8. Backend devuelve JSON
   ↓
9. Frontend muestra resultados
   ↓
10. Usuario puede exportar a CSV
```

## Endpoints de la API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/check-article` | Analiza un artículo |
| POST | `/api/check-articles-batch` | Analiza múltiples artículos |
| GET | `/api/history` | Obtiene historial |
| GET | `/api/status` | Estado del sistema |
| GET | `/api/health` | Health check |

## Tecnologías Utilizadas

### Backend
- **Express.js** - Framework web
- **Cheerio** - Parser HTML rápido
- **Axios** - Cliente HTTP
- **robots-txt-parse** - Parser de robots.txt
- **linkedom** - Manipulación DOM
- **dotenv** - Variables de entorno

### Frontend
- **Next.js 14** - Framework React
- **React 18** - Librería UI
- **TailwindCSS** - Estilos utility-first
- **Axios** - Cliente HTTP

## Tamaño del Proyecto

- **Backend**: ~600 líneas de código
- **Frontend**: ~400 líneas de código
- **Documentación**: ~1000 líneas
- **Total archivos**: 21 archivos (sin node_modules)

## Scripts Disponibles

### Raíz del proyecto
```bash
npm run dev          # Inicia backend + frontend
npm run dev:backend  # Solo backend
npm run dev:frontend # Solo frontend
```

### Backend
```bash
npm start            # Inicia servidor
```

### Frontend
```bash
npm run dev          # Servidor de desarrollo
npm run build        # Build para producción
npm start            # Inicia servidor de producción
```

## Variables de Entorno

### Backend (.env)
- `PORT` - Puerto del servidor (default: 3001)
- `NODE_ENV` - Entorno (development/production)
- `OPENAI_API_KEY` - API key de OpenAI (opcional)
- `OLLAMA_ENABLED` - Usar Ollama local (opcional)

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL` - URL del backend (default: http://localhost:3001)

## Características Implementadas

✅ Verificación de enlaces y anchors
✅ Extracción de datos SEO (autor, categoría, tags, fecha)
✅ Detección de tipo de enlace (dofollow/nofollow/sponsored)
✅ Verificación de indexabilidad
✅ Métricas de enlaces (interno/externo, totales)
✅ Exportación a CSV
✅ Respeto a robots.txt
✅ Cache de resultados
✅ Manejo robusto de errores
✅ Logs por dominio
✅ Interfaz responsiva
✅ Batch processing (hasta 10 artículos)
✅ Historial en memoria
✅ Módulo IA opcional

## Próximas Mejoras

⏳ Base de datos (MongoDB/PostgreSQL)
⏳ Autenticación de usuarios
⏳ Dashboard con métricas históricas
⏳ Integración con Google Sheets
⏳ Puppeteer para render JS
⏳ Webhooks y notificaciones
⏳ Rate limiting
⏳ API pública

---

**Proyecto completo y listo para usar** 🚀

Para empezar, sigue la [Guía de Instalación](SETUP.md)
