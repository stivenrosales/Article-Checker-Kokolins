#!/bin/bash

echo "🛑 Deteniendo Article Checker..."
echo ""

# Matar procesos por puerto
echo "Cerrando backend (puerto 3001)..."
lsof -ti:3001 | xargs kill -9 2>/dev/null

echo "Cerrando frontend (puerto 3000)..."
lsof -ti:3000 | xargs kill -9 2>/dev/null

# Limpiar locks
rm -rf frontend/.next/dev/lock 2>/dev/null

echo ""
echo "✅ Todos los servidores han sido detenidos"
echo ""
