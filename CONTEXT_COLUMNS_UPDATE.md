# Actualización: Columnas de Contexto del Anchor

## ✅ Cambio Implementado

Se han agregado **dos columnas separadas** en la tabla de resultados para mostrar el contexto antes y después del anchor text.

### Antes:
```
| # | Article URL | Target | Anchor | Type | Writer | Index | Details |
```

### Después:
```
| # | Article URL | Target | Anchor | Type | Context Before | Context After | Writer | Index | Details |
```

## 📊 Nuevas Columnas

### 1. **Context Before**
- Muestra los últimos **20 caracteres** antes del anchor text
- Formato: `...texto previo`
- Ayuda a entender el contexto en el que aparece el enlace

### 2. **Context After**
- Muestra los primeros **20 caracteres** después del anchor text
- Formato: `texto posterior...`
- Complementa el contexto del enlace

## 🎯 Ejemplo Visual

**Texto original en el artículo:**
```
"Para más información sobre SEO, visita nuestro blog donde encontrarás guías completas."
```

**Anchor:** `"nuestro blog"`

**Resultados en la tabla:**

| Context Before | Anchor | Context After |
|----------------|--------|---------------|
| `...sobre SEO, visita` | `nuestro blog` | `donde encontrarás...` |

## 💡 Ventajas

✅ **Vista rápida del contexto** sin necesidad de expandir detalles
✅ **Verificación de relevancia** del anchor en su contexto
✅ **Detección de patrones** en cómo están insertados los enlaces
✅ **Tooltip completo** al pasar el mouse (muestra el texto completo)

## 🔍 Funcionalidades

### Texto Truncado
- Si el contexto es menor a 20 caracteres, muestra todo
- Si es mayor, muestra solo los últimos/primeros 20 caracteres

### Tooltip
- Pasa el mouse sobre el texto para ver el contexto completo
- Útil cuando el texto es muy largo

### Casos Especiales

**Cuando no hay contexto:**
- Se muestra un guion `-` en gris
- Ocurre cuando el anchor no fue encontrado

**Ejemplo:**
```javascript
// Si contentBefore existe:
...{result.data.contentBefore}

// Si no existe:
-
```

## 📱 Responsive

Las columnas se adaptan automáticamente:
- **Desktop**: Todas las columnas visibles
- **Tablet**: Scroll horizontal disponible
- **Mobile**: Scroll horizontal con columnas compactas

## 🎨 Estilo Visual

```css
Context Before/After:
- Texto: Gris oscuro (#6B7280)
- Tamaño: Extra pequeño (text-xs)
- Estilo: Itálica (italic)
- Padding: px-3 py-3
```

## 📄 Archivos Modificados

**[frontend/components/BatchResultsTable.js](frontend/components/BatchResultsTable.js)**

### Cambios realizados:

1. **Header de la tabla (líneas 85-96):**
   - Agregadas columnas "Context Before" y "Context After"

2. **Celdas de datos (líneas 141-158):**
   - Renderizado condicional del contexto antes del anchor
   - Renderizado condicional del contexto después del anchor
   - Truncado a 20 caracteres con tooltip

3. **ColSpan en filas expandidas (líneas 186, 246):**
   - Actualizado de `colSpan="8"` a `colSpan="10"`
   - Asegura que las filas expandidas cubran todas las columnas

## 🧪 Cómo Probar

1. **Abre** http://localhost:3000
2. **Agrega** algunos artículos al formulario
3. **Analiza** los artículos
4. **Observa** las nuevas columnas "Context Before" y "Context After"
5. **Pasa el mouse** sobre el texto para ver el tooltip completo

### Ejemplo de prueba:

```
Article URL: https://example.com/article
Target Page: https://www.iana.org/domains/reserved
Anchor: More information
```

Si el enlace existe, verás algo como:
```
Context Before: ...about domains
Context After: is available...
```

## 📊 Exportación

Las columnas también se incluyen en:

### CSV Export
```csv
..., Context Before, Context After, ...
..., "...texto antes", "texto después...", ...
```

### Webhook/Google Sheets
```json
{
  "contentBefore": "...texto completo antes del anchor",
  "contentAfter": "texto completo después del anchor..."
}
```

## 🎯 Casos de Uso

### 1. **Verificación de Naturalidad**
Asegúrate de que el anchor esté insertado de forma natural en el texto.

**Ejemplo bueno:**
```
Before: "Para más información"
Anchor: "visita nuestro blog"
After: "donde encontrarás"
```

**Ejemplo sospechoso:**
```
Before: "Enlaces: "
Anchor: "comprar aquí"
After: " | "
```

### 2. **Detección de Link Farms**
Identifica patrones de enlaces no naturales:

```
Before: "Links: "
Anchor: "keyword"
After: ", "
```

### 3. **Análisis de Relevancia**
Verifica que el contexto sea relevante al anchor:

```
Before: "sobre tecnología SEO"
Anchor: "herramientas SEO"
After: "para mejorar rankings"
✅ Contexto relevante
```

## 🔧 Personalización

Si deseas cambiar el número de caracteres mostrados:

### Edita `BatchResultsTable.js`:

**Para Context Before (línea 144):**
```javascript
// Cambiar de 20 a 30 caracteres
...{result.data.contentBefore.substring(Math.max(0, result.data.contentBefore.length - 30))}
```

**Para Context After (línea 153):**
```javascript
// Cambiar de 20 a 30 caracteres
{result.data.contentAfter.substring(0, 30)}...
```

## 📈 Impacto en Performance

- ✅ **Mínimo**: Los datos ya existen en la respuesta del backend
- ✅ **Sin llamadas adicionales**: No requiere requests extra
- ✅ **Rendering rápido**: Solo agrega 2 columnas de texto simple

## ✨ Próximas Mejoras Sugeridas

- [ ] Resaltar palabras clave en el contexto
- [ ] Indicador visual de relevancia (IA)
- [ ] Colorear contexto según tipo de enlace
- [ ] Exportar contexto con formato HTML
- [ ] Búsqueda/filtro por contexto

---

**Versión**: 2.1.0
**Fecha**: 30 de Octubre, 2024
**Estado**: ✅ Implementado y Funcionando
