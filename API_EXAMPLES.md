# Ejemplos de Uso de la API

Esta guía contiene ejemplos prácticos para usar la API de Article Checker.

## Requisitos

Asegúrate de que el backend esté corriendo en http://localhost:3001

```bash
cd backend
npm start
```

## 1. Health Check

Verifica que el servidor está funcionando:

```bash
curl http://localhost:3001/api/health
```

**Respuesta esperada:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.45
}
```

## 2. Verificar Estado del Sistema

Obtén información sobre características habilitadas:

```bash
curl http://localhost:3001/api/status
```

**Respuesta esperada:**
```json
{
  "status": "running",
  "version": "1.0.0",
  "features": {
    "aiEnabled": false,
    "batchProcessing": true,
    "maxBatchSize": 10
  }
}
```

## 3. Analizar un Artículo (Ejemplo Básico)

```bash
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://example.com",
    "targetPage": "https://www.iana.org/domains/reserved",
    "anchor": "More information"
  }'
```

## 4. Analizar Artículo Real (Medium)

```bash
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://medium.com/@username/article-title",
    "targetPage": "https://example.com/page",
    "anchor": "click here"
  }'
```

## 5. Batch Processing - Múltiples Artículos

```bash
curl -X POST http://localhost:3001/api/check-articles-batch \
  -H "Content-Type: application/json" \
  -d '{
    "articles": [
      {
        "articleUrl": "https://example.com/article1",
        "targetPage": "https://mysite.com/product",
        "anchor": "buy now"
      },
      {
        "articleUrl": "https://example.com/article2",
        "targetPage": "https://mysite.com/product",
        "anchor": "learn more"
      },
      {
        "articleUrl": "https://example.com/article3",
        "targetPage": "https://mysite.com/about",
        "anchor": "about us"
      }
    ]
  }'
```

## 6. Ver Historial

Obtén los últimos 10 análisis realizados:

```bash
curl http://localhost:3001/api/history
```

Con límite personalizado:

```bash
curl http://localhost:3001/api/history?limit=20
```

## Respuestas de la API

### Respuesta Exitosa

```json
{
  "success": true,
  "data": {
    "targetPageCorrect": true,
    "anchorCorrect": true,
    "anchorType": "Dofollow",
    "contentBefore": "Click the link to",
    "contentAfter": "for more details",
    "foundAnchor": "learn more",
    "foundHref": "https://example.com/page",
    "writer": "John Doe",
    "category": "Technology",
    "tags": "SEO, Marketing, Links",
    "date": "1/15/2024",
    "sponsored": false,
    "indexable": true,
    "indexabilityReasons": [],
    "passesLinkJuice": true,
    "metrics": {
      "totalLinks": 45,
      "internalLinks": 32,
      "externalLinks": 13,
      "dofollowLinks": 40,
      "nofollowLinks": 5
    },
    "expectedAnchor": "learn more",
    "articleUrl": "https://example.com/article",
    "targetPage": "https://example.com/page",
    "finalUrl": "https://example.com/article",
    "httpStatus": 200
  },
  "recommendations": [
    {
      "type": "success",
      "message": "Todo correcto. El enlace cumple con los requisitos SEO."
    }
  ],
  "meta": {
    "processingTime": "2341ms",
    "aiUsed": false,
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### Respuesta de Error

```json
{
  "success": false,
  "error": "Una o más URLs no son válidas"
}
```

### Respuesta de Error de Red

```json
{
  "success": false,
  "error": "URL bloqueada por robots.txt del sitio"
}
```

## Códigos de Estado HTTP

- **200**: Solicitud exitosa
- **400**: Error de validación (parámetros faltantes o inválidos)
- **403**: URL bloqueada por robots.txt
- **404**: Endpoint no encontrado
- **500**: Error interno del servidor

## Ejemplos con JavaScript (Fetch)

### Análisis Simple

```javascript
const response = await fetch('http://localhost:3001/api/check-article', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    articleUrl: 'https://example.com/article',
    targetPage: 'https://mysite.com/page',
    anchor: 'click here'
  })
});

const data = await response.json();
console.log(data);
```

### Batch Processing

```javascript
const response = await fetch('http://localhost:3001/api/check-articles-batch', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    articles: [
      {
        articleUrl: 'https://example.com/article1',
        targetPage: 'https://mysite.com/page',
        anchor: 'learn more'
      },
      {
        articleUrl: 'https://example.com/article2',
        targetPage: 'https://mysite.com/page2',
        anchor: 'read more'
      }
    ]
  })
});

const data = await response.json();
console.log(`Exitosos: ${data.meta.successful}, Fallidos: ${data.meta.failed}`);
```

## Ejemplos con Python (requests)

```python
import requests
import json

# Análisis simple
url = "http://localhost:3001/api/check-article"
payload = {
    "articleUrl": "https://example.com/article",
    "targetPage": "https://mysite.com/page",
    "anchor": "click here"
}

response = requests.post(url, json=payload)
data = response.json()

if data['success']:
    print(f"Target Page Correct: {data['data']['targetPageCorrect']}")
    print(f"Anchor Correct: {data['data']['anchorCorrect']}")
    print(f"Indexable: {data['data']['indexable']}")
else:
    print(f"Error: {data['error']}")
```

## Postman Collection

Puedes importar estos ejemplos en Postman creando una nueva colección con estos endpoints:

1. **Health Check** - GET http://localhost:3001/api/health
2. **Status** - GET http://localhost:3001/api/status
3. **Check Article** - POST http://localhost:3001/api/check-article
4. **Batch Check** - POST http://localhost:3001/api/check-articles-batch
5. **History** - GET http://localhost:3001/api/history

## Rate Limiting (Futuro)

Actualmente no hay rate limiting implementado. Para uso en producción, se recomienda implementar:

- Límite de 60 solicitudes por minuto por IP
- Límite de 10 análisis batch por hora
- Autenticación con API keys

## Webhooks (Futuro)

Próximamente se añadirá soporte para webhooks que notifiquen cuando:
- Un análisis batch completo termine
- Se detecten cambios en artículos monitoreados
- Un enlace deje de estar presente

---

Para más información, consulta el [README.md](README.md) principal.
