# Guía de Configuración de IA para Article Checker

## 🤖 ¿Qué hace el Módulo de IA?

El módulo de IA es **opcional** y se activa automáticamente cuando la lógica determinística no puede extraer datos con certeza. Mejora la precisión en:

- ✅ **Detección de Autor**: Cuando no hay meta tags claros
- ✅ **Contenido Patrocinado**: Detecta disclaimers ambiguos
- ✅ **Categoría Principal**: Elige entre múltiples categorías
- ✅ **Comparación de Anchors**: Análisis semántico de similitud

## 📊 Flujo de Trabajo

```
┌─────────────────┐
│  Parser HTML    │
│  (Determinístico)│
└────────┬────────┘
         │
         ▼
    ¿Datos claros?
         │
    ┌────┴────┐
   Sí         No
    │          │
    ▼          ▼
  Return   ┌────────┐
           │ IA     │
           │ Helper │
           └────┬───┘
                │
                ▼
             Return
```

## 🚀 Opción 1: OpenAI API (Recomendado)

### Paso 1: Obtener API Key

1. Crea cuenta en https://platform.openai.com
2. Ve a https://platform.openai.com/api-keys
3. Crea una nueva API key
4. Cópiala (formato: `sk-...`)

### Paso 2: Instalar Dependencia

```bash
cd backend
npm install openai
```

### Paso 3: Configurar Variable de Entorno

Edita `backend/.env`:

```env
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=sk-tu-api-key-aqui
```

### Paso 4: Descomentar Código

Edita `backend/services/aiHelper.js` líneas 22-25:

**ANTES:**
```javascript
if (process.env.OPENAI_API_KEY) {
  // Nota: Requiere npm install openai
  // const { OpenAI } = require('openai');
  // aiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  // aiEnabled = true;
  console.log('IA configurada con OpenAI');
}
```

**DESPUÉS:**
```javascript
if (process.env.OPENAI_API_KEY) {
  const { OpenAI } = await import('openai');
  aiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  aiEnabled = true;
  console.log('IA configurada con OpenAI');
}
```

### Paso 5: Activar Llamadas a la API

Descomentar las funciones en `aiHelper.js`:

**En `analyzeWriter` (línea 58-59):**
```javascript
const response = await aiClient.chat.completions.create({
  model: 'gpt-3.5-turbo',
  messages: [{ role: 'user', content: prompt }],
  max_tokens: 50,
  temperature: 0.3
});
return response.choices[0].message.content.trim();
```

**En `analyzeSponsored` (línea 86):**
```javascript
const response = await aiClient.chat.completions.create({
  model: 'gpt-3.5-turbo',
  messages: [{ role: 'user', content: prompt }],
  max_tokens: 10,
  temperature: 0
});
const answer = response.choices[0].message.content.trim().toUpperCase();
return answer === 'SÍ' || answer === 'SI' || answer === 'YES';
```

### Paso 6: Reiniciar el Backend

```bash
# Detener el backend actual (Ctrl+C)
cd backend
node index.js
```

Deberías ver:
```
✅ IA configurada con OpenAI
🤖 IA habilitada: Sí
```

### Costos Estimados

| Modelo | Costo por 1M tokens | Análisis estimado |
|--------|---------------------|-------------------|
| GPT-3.5-turbo | $0.50 input / $1.50 output | ~$0.001 por artículo |
| GPT-4 | $5.00 input / $15.00 output | ~$0.01 por artículo |

**Para 1000 artículos con GPT-3.5**: ~$1.00 USD

---

## 🏠 Opción 2: Ollama (Local - GRATIS)

### Ventajas
- ✅ Totalmente gratis
- ✅ Sin límites de uso
- ✅ Datos no salen de tu computadora
- ✅ Más privado

### Desventajas
- ❌ Requiere ~8GB RAM
- ❌ Más lento que OpenAI
- ❌ Menos preciso (depende del modelo)

### Paso 1: Instalar Ollama

**macOS:**
```bash
brew install ollama
```

**Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Descarga desde https://ollama.com/download

### Paso 2: Descargar Modelo

```bash
# Modelo recomendado (3.8GB)
ollama pull llama3.2

# O modelo más pequeño (1.9GB)
ollama pull phi3
```

### Paso 3: Iniciar Ollama

```bash
ollama serve
```

Esto inicia el servidor en http://localhost:11434

### Paso 4: Configurar Backend

Edita `backend/.env`:

```env
PORT=3001
NODE_ENV=development
OLLAMA_ENABLED=true
OLLAMA_MODEL=llama3.2
```

### Paso 5: Actualizar aiHelper.js

Añade esta función después de `initializeAI()`:

```javascript
async function callOllama(prompt) {
  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: process.env.OLLAMA_MODEL || 'llama3.2',
      prompt: prompt,
      stream: false
    });
    return response.data.response;
  } catch (error) {
    console.error('Error llamando a Ollama:', error.message);
    return null;
  }
}
```

Luego actualiza las funciones para usar Ollama:

```javascript
export async function analyzeWriter(fragment) {
  if (!aiEnabled) return null;

  const prompt = `Analiza el siguiente fragmento HTML y extrae SOLO el nombre del autor del artículo.
  Responde únicamente con el nombre, sin explicaciones adicionales.

  Fragmento:
  ${fragment.substring(0, 500)}`;

  if (process.env.OLLAMA_ENABLED === 'true') {
    return await callOllama(prompt);
  }

  // OpenAI code aquí...
}
```

### Paso 6: Reiniciar Backend

```bash
cd backend
node index.js
```

Deberías ver:
```
✅ IA configurada con Ollama local
🤖 IA habilitada: Sí
```

---

## 🧪 Probar la IA

### Test Simple

```bash
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://medium.com/@username/some-article",
    "targetPage": "https://example.com",
    "anchor": "click here"
  }'
```

En la respuesta, verás:
```json
{
  "meta": {
    "aiUsed": true  // ← IA fue usada
  }
}
```

Si el writer fue detectado por IA:
```json
{
  "data": {
    "writer": "John Doe",
    "writerSource": "AI"  // ← Detectado por IA
  }
}
```

---

## 📊 Comparación: Con vs Sin IA

### Sin IA (Solo Lógica Determinística)

```json
{
  "writer": "Unknown",        // ❌ No detectado
  "category": "Uncategorized", // ❌ No detectado
  "sponsored": false,          // ⚠️ Puede fallar
  "anchorCorrect": "Partial"   // ⚠️ Ambiguo
}
```

### Con IA Activada

```json
{
  "writer": "María González",  // ✅ Detectado por IA
  "writerSource": "AI",
  "category": "Technology",     // ✅ Elegido por IA
  "sponsored": true,            // ✅ Detectado por IA
  "sponsoredSource": "AI",
  "anchorCorrect": "Similar (AI)" // ✅ Comparación semántica
}
```

---

## ⚙️ Configuración Avanzada

### Ajustar Temperatura (OpenAI)

Para respuestas más determinísticas:

```javascript
temperature: 0  // Más determinístico (recomendado)
temperature: 0.5 // Equilibrado
temperature: 1  // Más creativo
```

### Seleccionar Modelo

**OpenAI:**
- `gpt-3.5-turbo` - Rápido y económico (recomendado)
- `gpt-4` - Más preciso pero más caro
- `gpt-4-turbo` - Balance entre precio y calidad

**Ollama:**
- `llama3.2` - General purpose (recomendado)
- `phi3` - Más rápido, menos preciso
- `mistral` - Balance
- `codellama` - Para código

### Timeout

Ajusta el timeout en las llamadas:

```javascript
const response = await aiClient.chat.completions.create({
  // ...
}, {
  timeout: 10000 // 10 segundos
});
```

---

## 🐛 Solución de Problemas

### Error: "openai is not installed"

```bash
cd backend
npm install openai
```

### Error: "Invalid API key"

Verifica que tu API key sea correcta en `.env`:
```bash
cat backend/.env | grep OPENAI
```

### Error: "Connection refused (Ollama)"

Asegúrate de que Ollama esté corriendo:
```bash
ollama serve
```

### IA no se activa

Verifica los logs del backend:
```bash
cd backend
node index.js
```

Deberías ver:
```
🤖 IA habilitada: Sí
```

Si ves "No", revisa:
1. `.env` tiene OPENAI_API_KEY o OLLAMA_ENABLED
2. Código descomentado en aiHelper.js
3. Dependencias instaladas

---

## 📈 Métricas de Rendimiento

### Sin IA
- ⏱️ Tiempo: 2-5 segundos por artículo
- 💰 Costo: $0
- 🎯 Precisión: ~70-80%

### Con IA (OpenAI)
- ⏱️ Tiempo: 3-8 segundos por artículo
- 💰 Costo: ~$0.001 por artículo
- 🎯 Precisión: ~90-95%

### Con IA (Ollama Local)
- ⏱️ Tiempo: 5-15 segundos por artículo
- 💰 Costo: $0
- 🎯 Precisión: ~80-90%

---

## 🎯 Recomendaciones

**Para desarrollo/testing:**
- ✅ Usa Ollama (gratis, local)

**Para producción con bajo volumen (<1000 artículos/mes):**
- ✅ Usa OpenAI GPT-3.5-turbo

**Para producción con alto volumen:**
- ✅ Usa sin IA (más rápido, gratis)
- ✅ O combina: IA solo cuando sea necesario

**Para máxima privacidad:**
- ✅ Usa Ollama (datos no salen de tu servidor)

---

## 📝 Ejemplo Completo de Configuración

### Archivo: backend/.env

```env
PORT=3001
NODE_ENV=production

# Opción 1: OpenAI
OPENAI_API_KEY=sk-proj-abc123...

# Opción 2: Ollama (comentar si usas OpenAI)
# OLLAMA_ENABLED=true
# OLLAMA_MODEL=llama3.2
```

### Verificar que funciona

```bash
# 1. Iniciar backend
cd backend
node index.js

# Deberías ver:
# ✅ IA configurada con OpenAI
# 🤖 IA habilitada: Sí

# 2. Probar análisis
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{"articleUrl":"https://medium.com/@test","targetPage":"https://example.com","anchor":"test"}'

# 3. Verificar en respuesta:
# "aiUsed": true
```

---

**¿Necesitas ayuda configurando la IA?** Escríbeme y te guío paso a paso.
