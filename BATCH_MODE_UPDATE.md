# Article Checker v2.0 - Actualización Modo Batch

## 🎉 Nuevas Características Implementadas

### 1. Procesamiento en Lote (Batch Processing)

Ahora puedes analizar **múltiples artículos simultáneamente** (hasta 10 a la vez) en lugar de uno por uno.

#### Características del Modo Batch:

- ✅ **Interfaz multi-fila**: Agregar/eliminar filas dinámicamente
- ✅ **Pegar desde Excel**: Copia 3 columnas (Article URL, Target Page, Anchor) y pégalas directamente
- ✅ **Procesamiento paralelo**: Analiza hasta 3 artículos simultáneamente en el backend
- ✅ **Resultados compactos**: Tabla con vista resumida y detalles expandibles
- ✅ **Exportación CSV**: Descarga todos los resultados en un solo archivo
- ✅ **Envío a Google Sheets**: Botón para enviar directamente al webhook de n8n

### 2. Nueva Interfaz de Resultados

La tabla de resultados ahora es **más compacta y profesional**:

| Característica | Descripción |
|----------------|-------------|
| Vista resumida | Muestra iconos ✅❌⚠️ para resultados rápidos |
| Detalles expandibles | Click en "Ver más" para ver información completa |
| Métricas visuales | Badges de color para tipos de enlace |
| Contador de éxitos | Resumen de exitosos vs. con problemas |

### 3. Integración con Google Sheets

El botón **"Enviar a Sheet"** envía automáticamente todos los resultados al webhook configurado:

```
Webhook URL: https://n8n.truly.cl/webhook/b19201b9-120b-497d-bb28-248daef8ac4e
```

#### Formato de Datos Enviados:

```json
{
  "timestamp": "2024-10-29T22:00:00.000Z",
  "totalRows": 5,
  "successfulRows": 4,
  "failedRows": 1,
  "data": [
    {
      "row": 1,
      "status": "success",
      "articleUrl": "...",
      "targetPage": "...",
      "expectedAnchor": "...",
      "targetPageCorrect": true,
      "anchorCorrect": "Yes",
      "anchorType": "Dofollow",
      "writer": "John Doe",
      "category": "Technology",
      "tags": "SEO, Links",
      "date": "1/15/2024",
      "indexable": true,
      "sponsored": false,
      "passesLinkJuice": true,
      "totalLinks": 45,
      "internalLinks": 32,
      "externalLinks": 13,
      "dofollowLinks": 40,
      "nofollowLinks": 5
    }
  ]
}
```

## 🚀 Cómo Usar el Modo Batch

### Opción 1: Entrada Manual

1. Abre http://localhost:3000
2. Haz clic en **"+ Agregar Fila"** para añadir más artículos
3. Completa cada fila con:
   - Article URL
   - Target Page
   - Anchor text
4. Haz clic en **"Analizar X Artículos"**
5. Espera los resultados (puede tomar varios minutos)

### Opción 2: Pegar desde Excel/Google Sheets

1. En Excel o Google Sheets, prepara 3 columnas:
   ```
   Article URL                    | Target Page              | Anchor
   https://example.com/article1   | https://mysite.com/page | click here
   https://example.com/article2   | https://mysite.com/page | learn more
   https://example.com/article3   | https://mysite.com/page | read more
   ```

2. Selecciona y copia las 3 columnas (sin headers)
3. En Article Checker, haz clic en **"Pegar desde Excel"**
4. Los datos se cargarán automáticamente en las filas
5. Haz clic en **"Analizar X Artículos"**

### Opción 3: Usar la API Directamente

```bash
curl -X POST http://localhost:3001/api/check-articles-batch \
  -H "Content-Type: application/json" \
  -d '{
    "articles": [
      {
        "articleUrl": "https://example.com/article1",
        "targetPage": "https://mysite.com/page",
        "anchor": "click here"
      },
      {
        "articleUrl": "https://example.com/article2",
        "targetPage": "https://mysite.com/page2",
        "anchor": "learn more"
      }
    ]
  }'
```

## 📊 Tabla de Resultados

La nueva tabla muestra:

| Columna | Descripción |
|---------|-------------|
| # | Número de fila |
| Article URL | URL del artículo analizado (clickeable) |
| Target | ✅ si encontró la target page, ❌ si no |
| Anchor | ✅ si el anchor es correcto, ⚠️ si es parcial |
| Type | Badge con el tipo: Dofollow/Nofollow/Sponsored |
| Writer | Autor del artículo |
| Index | ✓ si es indexable, ✗ si no |
| Details | Botón para expandir/ocultar detalles |

### Detalles Expandibles

Al hacer clic en "Ver más" se muestra:

- Category
- Date
- Sponsored (Yes/No)
- Link Juice (Yes/No)
- Tags
- Found Anchor (el anchor text encontrado)
- Link Metrics (total, internos, externos, dofollow, nofollow)
- Recommendations (recomendaciones SEO)

## 🔄 Flujo de Trabajo Recomendado

### Para Auditorías SEO Masivas:

1. **Preparar datos** en Excel/Sheets con tus artículos
2. **Copiar y pegar** en Article Checker
3. **Analizar** todos los artículos
4. **Revisar resultados** en la tabla
5. **Enviar a Sheet** para almacenamiento permanente
6. **Exportar CSV** como backup

### Para Seguimiento Continuo:

1. Ejecutar análisis batch semanalmente
2. Enviar resultados a Google Sheets
3. En Sheets, crear dashboard con:
   - % de enlaces correctos
   - Artículos que necesitan corrección
   - Tendencias en el tiempo

## 📈 Límites y Rendimiento

| Métrica | Valor |
|---------|-------|
| Artículos por batch | Máximo 10 |
| Procesamiento paralelo | 3 simultáneos |
| Timeout por batch | 5 minutos |
| Tiempo estimado | ~10-30 segundos por artículo |

**Ejemplo**: 10 artículos toman aproximadamente 1-3 minutos total

## 🛠️ Archivos Nuevos Creados

1. **[frontend/components/BatchForm.js](frontend/components/BatchForm.js)**
   - Formulario multi-fila para entrada de datos
   - Funcionalidad de pegar desde Excel
   - Validación de URLs

2. **[frontend/components/BatchResultsTable.js](frontend/components/BatchResultsTable.js)**
   - Tabla compacta con resultados
   - Filas expandibles para detalles
   - Botones de exportación

3. **[frontend/utils/webhookSender.js](frontend/utils/webhookSender.js)**
   - Función para enviar datos al webhook n8n
   - Formateo de datos para Google Sheets
   - Manejo de errores

4. **[frontend/pages/index.js](frontend/pages/index.js)** (ACTUALIZADO)
   - Integra modo batch completo
   - Manejo de estados de carga
   - Callbacks para exportación y webhook

## 🔧 Configuración del Webhook

El webhook está configurado en:
```javascript
// frontend/utils/webhookSender.js
const WEBHOOK_URL = 'https://n8n.truly.cl/webhook/b19201b9-120b-497d-bb28-248daef8ac4e';
```

Para cambiar el webhook, edita esta URL en el archivo.

### Respuesta Esperada del Webhook

El webhook debe responder con:
```json
{
  "success": true,
  "message": "Datos recibidos correctamente"
}
```

## 🐛 Solución de Problemas

### Error: "Timeout al analizar"
- **Causa**: Demasiados artículos o artículos lentos
- **Solución**: Reduce el número de artículos a 5-7 por batch

### Error: "No se pudo conectar con el webhook"
- **Causa**: Webhook no disponible o URL incorrecta
- **Solución**: Verifica que el webhook esté activo en n8n

### Los resultados no se muestran correctamente
- **Causa**: Error en el formato de respuesta
- **Solución**: Revisa la consola del navegador (F12) para ver errores

## 📝 Ejemplo de Uso Completo

1. **Preparar datos en Excel:**
   ```
   https://blog.example.com/post-1  | https://mysite.com/product | buy now
   https://blog.example.com/post-2  | https://mysite.com/product | learn more
   https://blog.example.com/post-3  | https://mysite.com/about   | about us
   ```

2. **Copiar y pegar en Article Checker**

3. **Clic en "Analizar 3 Artículos"**

4. **Resultados mostrados en tabla:**
   - Post 1: ✅ Target correcto, ❌ Anchor incorrecto
   - Post 2: ✅ Ambos correctos, Dofollow
   - Post 3: ❌ Target no encontrado

5. **Exportar a CSV** para análisis offline

6. **Enviar a Sheet** para compartir con el equipo

## 🎯 Casos de Uso

### 1. Auditoría de Guest Posts
Verifica que todos tus guest posts tengan los enlaces correctos

### 2. Monitoreo de Backlinks
Comprueba mensualmente que tus backlinks sigan activos

### 3. Control de Calidad
Asegúrate de que los artículos cumplan con las especificaciones

### 4. Reportes a Clientes
Envía automáticamente a Google Sheets para que clientes vean resultados

## 🚀 Próximas Mejoras

- [ ] Aumentar límite a 50 artículos por batch
- [ ] Programar análisis recurrentes (cron jobs)
- [ ] Alertas por email cuando enlaces fallen
- [ ] Dashboard con métricas históricas
- [ ] Comparación entre análisis anteriores

---

**Versión**: 2.0.0
**Fecha**: 29 de Octubre, 2024
**Estado**: ✅ Totalmente Funcional
