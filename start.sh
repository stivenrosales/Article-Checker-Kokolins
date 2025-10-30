#!/bin/bash

echo "🚀 Iniciando Article Checker v2.0..."
echo ""

# Matar procesos existentes
echo "🧹 Limpiando procesos anteriores..."
lsof -ti:3000 | xargs kill -9 2>/dev/null
lsof -ti:3001 | xargs kill -9 2>/dev/null

# Limpiar locks
rm -rf frontend/.next/dev/lock 2>/dev/null

# Cambiar al directorio del script
cd "$(dirname "$0")"

# Iniciar backend
echo "📡 Iniciando backend en puerto 3001..."
cd backend
node index.js > ../backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Esperar a que el backend esté listo
sleep 3

# Verificar que el backend está corriendo
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Backend iniciado correctamente (PID: $BACKEND_PID)"
else
    echo "❌ Error: Backend no responde"
    exit 1
fi

# Iniciar frontend
echo "🎨 Iniciando frontend en puerto 3000..."
cd frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Esperar a que el frontend compile
sleep 8

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Article Checker iniciado correctamente!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 Información:"
echo "  • Backend PID:  $BACKEND_PID"
echo "  • Frontend PID: $FRONTEND_PID"
echo ""
echo "🌐 URLs:"
echo "  • Frontend: http://localhost:3000"
echo "  • Backend:  http://localhost:3001"
echo ""
echo "📝 Logs:"
echo "  • Backend:  tail -f backend.log"
echo "  • Frontend: tail -f frontend.log"
echo ""
echo "🛑 Para detener:"
echo "  • Ejecuta: ./stop.sh"
echo "  • O manualmente: kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "👉 Abre http://localhost:3000 en tu navegador"
echo ""
