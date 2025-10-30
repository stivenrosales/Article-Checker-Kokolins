# Guía de Solución de Problemas - Article Checker

## 🔴 Error: "Network Error" en el Frontend

### Síntomas
- El formulario no envía datos
- Aparece "Network Error" en la consola del navegador
- Los servidores no responden

### Causa
Los servidores (backend o frontend) se detuvieron.

### Solución Rápida

```bash
# 1. Ir al directorio del proyecto
cd "/Users/stivenkevinrosalescasas/Downloads/Article Checker Kokolinks"

# 2. Reiniciar backend
cd backend
node index.js &

# 3. Reiniciar frontend (en otra terminal o background)
cd ../frontend
npm run dev &
```

### Solución Completa (Si lo anterior no funciona)

```bash
# 1. Matar todos los procesos
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null

# 2. Limpiar locks de Next.js
cd "/Users/stivenkevinrosalescasas/Downloads/Article Checker Kokolinks/frontend"
rm -rf .next/dev/lock

# 3. Reiniciar backend
cd ../backend
node index.js &

# 4. Esperar 2 segundos
sleep 2

# 5. Reiniciar frontend
cd ../frontend
npm run dev &
```

## 🔍 Verificar que Todo Funciona

### Verificar Backend
```bash
curl http://localhost:3001/api/health
```

**Respuesta esperada:**
```json
{"status":"OK","timestamp":"...","uptime":...}
```

### Verificar Frontend
Abre en el navegador: http://localhost:3000

Deberías ver el formulario de Article Checker.

## ⚠️ Problemas Comunes

### 1. Puerto 3000 o 3001 en Uso

**Error:**
```
Port 3000 is in use
```

**Solución:**
```bash
# Encontrar qué proceso usa el puerto
lsof -i:3000

# Matar el proceso (reemplaza PID con el número real)
kill -9 PID

# O matar todos de golpe
lsof -ti:3000 | xargs kill -9
```

### 2. Lock File de Next.js

**Error:**
```
Unable to acquire lock at .next/dev/lock
```

**Solución:**
```bash
cd frontend
rm -rf .next/dev/lock
npm run dev
```

### 3. Timeout al Analizar Batch

**Error:**
```
Timeout: El análisis tomó demasiado tiempo
```

**Causa:** Demasiados artículos o artículos muy lentos

**Solución:**
- Reduce el número de artículos a 3-5 por batch
- Analiza artículos más rápidos primero
- Aumenta el timeout en `frontend/pages/index.js` línea 28:
  ```javascript
  timeout: 600000 // 10 minutos en lugar de 5
  ```

### 4. Error al Enviar a Webhook

**Error:**
```
No se pudo conectar con el webhook
```

**Causas posibles:**
1. El webhook de n8n no está activo
2. URL del webhook incorrecta
3. Problema de red

**Verificar webhook:**
```bash
curl -X POST https://n8n.truly.cl/webhook/b19201b9-120b-497d-bb28-248daef8ac4e \
  -H "Content-Type: application/json" \
  -d '{"test": true}'
```

**Cambiar webhook URL:**
Edita `frontend/utils/webhookSender.js` línea 3:
```javascript
const WEBHOOK_URL = 'TU_NUEVA_URL_AQUI';
```

## 📊 Scripts de Utilidad

### Script para Iniciar Todo

Crea un archivo `start.sh`:

```bash
#!/bin/bash

echo "🚀 Iniciando Article Checker..."

# Matar procesos existentes
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null

# Limpiar locks
rm -rf frontend/.next/dev/lock 2>/dev/null

# Iniciar backend
echo "📡 Iniciando backend..."
cd backend
node index.js &
BACKEND_PID=$!

# Esperar
sleep 3

# Iniciar frontend
echo "🎨 Iniciando frontend..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Servidores iniciados!"
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "URLs:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:3001"
echo ""
echo "Para detener:"
echo "  kill $BACKEND_PID $FRONTEND_PID"
```

**Uso:**
```bash
chmod +x start.sh
./start.sh
```

### Script para Detener Todo

Crea un archivo `stop.sh`:

```bash
#!/bin/bash

echo "🛑 Deteniendo Article Checker..."

# Matar por puerto
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null

echo "✅ Servidores detenidos"
```

**Uso:**
```bash
chmod +x stop.sh
./stop.sh
```

## 🔧 Logs y Debugging

### Ver Logs del Backend

Los logs se guardan en `backend/logs/`

```bash
# Ver todos los logs
ls -la backend/logs/

# Ver log específico
tail -f backend/logs/example_com.log
```

### Ver Errores en el Frontend

Abre la consola del navegador:
- **Chrome/Edge**: F12 → Console
- **Firefox**: F12 → Console
- **Safari**: Cmd+Option+C

### Modo Debug

Para ver más información en consola:

**Backend - Edita `backend/index.js`:**
```javascript
// Añadir después de línea 13
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Body:', req.body);
  next();
});
```

**Frontend - Abre DevTools y revisa:**
- Network tab → Ver peticiones HTTP
- Console tab → Ver errores JavaScript

## 📝 Checklist de Diagnóstico

Cuando algo no funciona, verifica:

- [ ] ¿Backend está corriendo? → `curl http://localhost:3001/api/health`
- [ ] ¿Frontend está corriendo? → Abrir http://localhost:3000
- [ ] ¿Hay errores en la consola del navegador? → F12
- [ ] ¿Los puertos están libres? → `lsof -i:3000` y `lsof -i:3001`
- [ ] ¿Hay lock files? → `ls -la frontend/.next/dev/`
- [ ] ¿Las dependencias están instaladas? → `ls backend/node_modules` y `ls frontend/node_modules`

## 🆘 Si Nada Funciona

### Reinstalación Completa

```bash
cd "/Users/stivenkevinrosalescasas/Downloads/Article Checker Kokolinks"

# 1. Limpiar todo
rm -rf backend/node_modules frontend/node_modules node_modules
rm -rf frontend/.next
rm -rf backend/logs/*.log

# 2. Reinstalar backend
cd backend
npm install

# 3. Reinstalar frontend
cd ../frontend
npm install

# 4. Reinstalar root
cd ..
npm install

# 5. Reiniciar
cd backend
node index.js &
cd ../frontend
npm run dev &
```

## 📞 Información del Sistema

```bash
# Versión de Node.js (debe ser 18+)
node --version

# Versión de npm
npm --version

# Sistema operativo
uname -a

# Procesos corriendo en puertos
lsof -i:3000
lsof -i:3001
```

## 🎯 Estados Normales

### Backend Funcionando Correctamente

```
IA no configurada. Los análisis usarán solo lógica determinística.
===========================================
🚀 Article Checker Backend
===========================================
📡 Servidor corriendo en: http://localhost:3001
🌍 Entorno: development
🤖 IA habilitada: No
===========================================
Endpoints disponibles:
  POST /api/check-article
  POST /api/check-articles-batch
  GET  /api/history
  GET  /api/status
  GET  /api/health
===========================================
```

### Frontend Funcionando Correctamente

```
▲ Next.js 16.0.1 (Turbopack)
- Local:        http://localhost:3000
- Network:      http://172.20.10.2:3000

✓ Ready in 338ms
```

---

**Última actualización:** 30 de Octubre, 2024

**Si el problema persiste**, revisa los logs en `backend/logs/` o crea un issue con:
1. Mensaje de error completo
2. Output de `node --version`
3. Logs del backend y frontend
