# Article Checker - SEO Link Analyzer

Una WebApp completa para auditar enlaces en artículos web, verificando la presencia de anchors específicos, target pages, y extrayendo información SEO relevante.

## Características

- **Verificación de Enlaces**: Detecta si existe un anchor con un target page y texto específico
- **Análisis SEO Completo**: Extrae autor, categoría, tags, fecha de publicación
- **Detección de Tipo de Enlace**: Identifica dofollow, nofollow, y sponsored links
- **Verificación de Indexabilidad**: Determina si la página puede ser indexada por buscadores
- **Métricas de Enlaces**: Cuenta enlaces internos, externos, dofollow y nofollow
- **Exportación a CSV**: Descarga los resultados del análisis
- **Interfaz Moderna**: UI intuitiva con TailwindCSS
- **Soporte para IA (Opcional)**: Mejora la detección de campos ambiguos

## Requisitos Previos

- Node.js 18+ instalado
- npm o yarn
- Navegador web moderno

## Instalación

### 1. Clonar o descargar el proyecto

```bash
cd "Article Checker Kokolinks"
```

### 2. Instalar dependencias del backend

```bash
cd backend
npm install
```

### 3. Instalar dependencias del frontend

```bash
cd ../frontend
npm install
```

### 4. Volver al directorio raíz e instalar dependencias generales

```bash
cd ..
npm install
```

## Configuración

### Backend

Crea un archivo `.env` en la carpeta `backend/` basándote en `.env.example`:

```bash
cd backend
cp .env.example .env
```

Variables de entorno disponibles:

```env
PORT=3001                    # Puerto del servidor backend
NODE_ENV=development         # Entorno (development o production)
OPENAI_API_KEY=sk-...       # (Opcional) Para funcionalidades de IA
OLLAMA_ENABLED=true         # (Opcional) Usar Ollama local
```

### Frontend

Crea un archivo `.env.local` en la carpeta `frontend/` basándote en `.env.example`:

```bash
cd frontend
cp .env.example .env.local
```

Variables de entorno:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Uso

### Iniciar la aplicación completa

Desde el directorio raíz:

```bash
npm run dev
```

Este comando inicia ambos servidores simultáneamente:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:3000

### Iniciar servicios por separado

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## Cómo usar la aplicación

1. Abre tu navegador en http://localhost:3000
2. Completa el formulario con:
   - **Article URL**: URL completa del artículo a analizar
   - **Target Page**: URL destino que debería estar enlazada
   - **Anchor**: Texto esperado del enlace
3. Haz clic en "Revisar Artículo"
4. Espera los resultados (5-10 segundos típicamente)
5. Revisa el análisis completo con todas las métricas
6. Opcionalmente, descarga los resultados en CSV

## API Endpoints

### POST `/api/check-article`

Analiza un artículo individual.

**Request Body:**
```json
{
  "articleUrl": "https://example.com/article",
  "targetPage": "https://target.com/page",
  "anchor": "click here"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "targetPageCorrect": true,
    "anchorCorrect": true,
    "anchorType": "Dofollow",
    "writer": "John Doe",
    "category": "Technology",
    "tags": "SEO, Links",
    "date": "1/15/2024",
    "indexable": true,
    "sponsored": false,
    "passesLinkJuice": true,
    "metrics": {
      "totalLinks": 45,
      "internalLinks": 32,
      "externalLinks": 13,
      "dofollowLinks": 40,
      "nofollowLinks": 5
    }
  },
  "recommendations": [
    {
      "type": "success",
      "message": "Todo correcto..."
    }
  ],
  "meta": {
    "processingTime": "2341ms",
    "aiUsed": false,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### POST `/api/check-articles-batch`

Analiza múltiples artículos (máximo 10 por lote).

**Request Body:**
```json
{
  "articles": [
    {
      "articleUrl": "https://example.com/article1",
      "targetPage": "https://target.com/page",
      "anchor": "click here"
    },
    {
      "articleUrl": "https://example.com/article2",
      "targetPage": "https://target.com/page2",
      "anchor": "learn more"
    }
  ]
}
```

### GET `/api/history`

Obtiene el historial de análisis recientes (últimos 10).

**Query Parameters:**
- `limit` (opcional): Número de registros (default: 10)

### GET `/api/status`

Obtiene el estado del sistema y características habilitadas.

### GET `/api/health`

Health check del servidor.

## Arquitectura del Proyecto

```
article-checker/
├── backend/                    # API Backend (Express)
│   ├── services/
│   │   ├── crawler.js         # Descarga HTML, maneja robots.txt
│   │   ├── parser.js          # Extrae datos del HTML
│   │   ├── seoChecks.js       # Verificaciones SEO
│   │   └── aiHelper.js        # Módulo IA (opcional)
│   ├── routes/
│   │   └── checkArticle.js    # Handlers de endpoints
│   ├── logs/                  # Logs por dominio
│   ├── index.js               # Servidor principal
│   └── package.json
│
├── frontend/                   # UI Frontend (Next.js + React)
│   ├── components/
│   │   ├── ArticleForm.js     # Formulario de entrada
│   │   └── ResultsPanel.js    # Panel de resultados
│   ├── pages/
│   │   ├── _app.js            # App wrapper
│   │   └── index.js           # Página principal
│   ├── styles/
│   │   └── globals.css        # Estilos TailwindCSS
│   ├── utils/
│   │   └── csvExport.js       # Exportación CSV
│   └── package.json
│
├── package.json               # Scripts principales
└── README.md                  # Esta documentación
```

## Módulos Backend

### crawler.js
- Normaliza URLs
- Verifica robots.txt
- Descarga HTML con reintentos
- Maneja timeouts y errores de red
- Cachea resultados
- Escribe logs por dominio

### parser.js
- Parsea HTML con Cheerio
- Extrae datos de JSON-LD
- Busca anchors y target pages
- Detecta autor, categoría, tags, fecha
- Identifica contenido patrocinado
- Extrae contexto del enlace

### seoChecks.js
- Verifica indexabilidad (HTTP 200, no noindex, canonical)
- Determina si pasa link juice
- Calcula métricas de enlaces
- Genera recomendaciones SEO

### aiHelper.js
- Módulo opcional de IA
- Analiza fragmentos ambiguos
- Mejora detección de autor y categoría
- Compara anchors semánticamente
- Soporta OpenAI API o Ollama local

## Tecnologías Utilizadas

### Backend
- **Express.js**: Framework web
- **Cheerio**: Parser HTML rápido
- **Axios**: Cliente HTTP
- **robots-txt-parse**: Parser de robots.txt
- **linkedom**: Manipulación DOM
- **dotenv**: Variables de entorno

### Frontend
- **Next.js**: Framework React
- **React 18**: UI library
- **TailwindCSS**: Estilos utility-first
- **Axios**: Cliente HTTP

## Optimizaciones de Rendimiento

- Cache de robots.txt (1 hora)
- Cache de dominios consultados
- Procesamiento batch paralelo (máx 3 simultáneos)
- Timeouts configurables
- Reintentos exponenciales
- Límite de análisis: 5 segundos promedio

## Buenas Prácticas Implementadas

✅ Validación de URLs antes de procesar
✅ Manejo robusto de errores de red, CORS, timeouts
✅ Logs por dominio en `backend/logs/`
✅ Respeto a robots.txt
✅ User-Agent rotativo para evitar bloqueos
✅ Normalización de URLs (minúsculas, sin UTM, sin trailing slash)
✅ Código modular y bien documentado
✅ Separación frontend/backend

## Extensiones Futuras

- [ ] Autenticación de usuarios
- [ ] Dashboard con métricas históricas
- [ ] Integración con Google Sheets / Airtable
- [ ] Análisis programado (cron jobs)
- [ ] Comparación de múltiples artículos
- [ ] Alertas por email cuando cambien los enlaces
- [ ] API pública con rate limiting
- [ ] Soporte para Puppeteer (render JS)
- [ ] Base de datos (MongoDB/PostgreSQL)

## Solución de Problemas

### El backend no inicia

**Error**: `Cannot find module 'express'`

**Solución**:
```bash
cd backend
npm install
```

### El frontend no se conecta al backend

**Error**: `ECONNREFUSED`

**Solución**:
1. Verifica que el backend esté corriendo en http://localhost:3001
2. Revisa que `NEXT_PUBLIC_API_URL` en `.env.local` sea correcto
3. Verifica que no haya conflictos de puerto

### Error "URL bloqueada por robots.txt"

**Solución**:
- El sitio web bloquea el acceso en su robots.txt
- Verifica manualmente en: `https://sitio.com/robots.txt`
- Este comportamiento es intencional para respetar las políticas del sitio

### Resultados incompletos (autor "Unknown", etc.)

**Causas posibles**:
- El sitio no sigue estructura semántica estándar
- No tiene JSON-LD
- Meta tags faltantes

**Solución**:
- Habilitar módulo IA (configurar OPENAI_API_KEY)
- El módulo IA analizará fragmentos para extraer información

## Soporte y Contribuciones

Para reportar bugs o solicitar features, por favor crea un issue en el repositorio.

## Licencia

MIT License

---

**Desarrollado con ❤️ para auditorías SEO profesionales**

## Ejemplos de Uso

### Ejemplo 1: Análisis básico

```bash
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://example.com/my-article",
    "targetPage": "https://mysite.com/landing",
    "anchor": "visit our site"
  }'
```

### Ejemplo 2: Batch processing

```bash
curl -X POST http://localhost:3001/api/check-articles-batch \
  -H "Content-Type: application/json" \
  -d '{
    "articles": [
      {
        "articleUrl": "https://site1.com/article1",
        "targetPage": "https://mysite.com/page",
        "anchor": "learn more"
      },
      {
        "articleUrl": "https://site2.com/article2",
        "targetPage": "https://mysite.com/page",
        "anchor": "click here"
      }
    ]
  }'
```

## Preguntas Frecuentes

**¿Puedo analizar sitios que requieren JavaScript?**

Actualmente la aplicación usa Cheerio que solo parsea HTML estático. Para sitios con render dinámico, se puede extender con Puppeteer (ver sección de Extensiones Futuras).

**¿Cuántos artículos puedo analizar simultáneamente?**

El batch endpoint acepta máximo 10 artículos por solicitud, procesados en grupos de 3 en paralelo.

**¿Los datos se guardan en algún lado?**

Actualmente el historial se guarda en memoria (últimos 100 registros). Se reinicia al reiniciar el servidor. Para persistencia, se puede integrar una base de datos.

**¿Puedo usar esto en producción?**

Sí, pero se recomienda:
- Agregar autenticación
- Implementar rate limiting
- Usar una base de datos
- Configurar variables de entorno de producción
- Desplegar en un servidor con HTTPS

**¿Es legal hacer scraping de sitios web?**

Esta herramienta respeta robots.txt y está diseñada para uso legítimo de auditoría SEO. Es responsabilidad del usuario asegurarse de cumplir con los términos de servicio de los sitios que analiza.

---

**¡Listo para usar! Ejecuta `npm run dev` y comienza a analizar.**
