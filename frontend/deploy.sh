#!/bin/bash

echo "🚀 Article Checker - Deployment Script"
echo "======================================"
echo ""

# Verificar que estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    echo "❌ Error: Ejecuta este script desde el directorio frontend/"
    exit 1
fi

# Preguntar plataforma
echo "Selecciona plataforma de deployment:"
echo "1) Vercel (Recomendado - Gratis)"
echo "2) Netlify"
echo "3) Build local (para VPS/Docker)"
echo ""
read -p "Opción (1-3): " option

case $option in
    1)
        echo ""
        echo "📦 Deploying a Vercel..."
        echo ""

        # Verificar si Vercel CLI está instalado
        if ! command -v vercel &> /dev/null; then
            echo "Instalando Vercel CLI..."
            npm install -g vercel
        fi

        # Deploy
        vercel --prod
        ;;

    2)
        echo ""
        echo "📦 Deploying a Netlify..."
        echo ""

        # Verificar si Netlify CLI está instalado
        if ! command -v netlify &> /dev/null; then
            echo "Instalando Netlify CLI..."
            npm install -g netlify-cli
        fi

        # Build
        echo "Building..."
        npm run build

        # Deploy
        netlify deploy --prod
        ;;

    3)
        echo ""
        echo "🔨 Building para producción..."
        echo ""

        # Clean
        echo "Limpiando build anterior..."
        rm -rf .next

        # Install
        echo "Instalando dependencias..."
        npm install --production

        # Build
        echo "Building..."
        npm run build

        echo ""
        echo "✅ Build completado!"
        echo ""
        echo "Para iniciar el servidor:"
        echo "  npm start"
        echo ""
        echo "Para Docker:"
        echo "  docker build -t article-checker ."
        echo "  docker run -p 3000:3000 article-checker"
        ;;

    *)
        echo "❌ Opción inválida"
        exit 1
        ;;
esac

echo ""
echo "======================================"
echo "✅ Deployment completado!"
echo "======================================"
