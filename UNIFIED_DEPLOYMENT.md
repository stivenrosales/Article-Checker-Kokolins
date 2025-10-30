# 🚀 Article Checker - Versión Unificada para Producción

## ✅ Cambios Realizados

El proyecto ha sido **unificado** en una sola aplicación Next.js fullstack. Ya **no necesitas** un backend separado.

### Antes (Versión Anterior):
```
├── backend/     (Express - Puerto 3001)
└── frontend/    (Next.js - Puerto 3000)
```

### Ahora (Versión Unificada):
```
└── frontend/    (Next.js Fullstack - Solo Puerto 3000)
    ├── pages/
    │   ├── api/         ← API Routes (antes backend)
    │   └── index.js     ← Frontend
    └── lib/services/    ← Lógica de negocio
```

## 🎯 Ventajas de la Unificación

| Aspecto | Antes | Ahora |
|---------|-------|-------|
| **Deployment** | 2 servicios separados | 1 solo servicio |
| **Configuración** | 2 puertos, 2 procesos | 1 puerto, 1 proceso |
| **Costos** | Requiere 2 instancias | Requiere 1 instancia |
| **Complejidad** | Alta | Baja |
| **Mantenimiento** | Más difícil | Más fácil |

## 📂 Nueva Estructura

```
frontend/
├── pages/
│   ├── api/                      ← API Backend (Next.js API Routes)
│   │   ├── health.js            ← GET /api/health
│   │   ├── check-article.js     ← POST /api/check-article
│   │   └── check-articles-batch.js ← POST /api/check-articles-batch
│   ├── _app.js
│   └── index.js                 ← Página principal
│
├── lib/
│   └── services/                ← Servicios del backend
│       ├── crawler.js           ← Descarga HTML
│       ├── parser.js            ← Parsea datos
│       ├── seoChecks.js         ← Análisis SEO
│       └── aiHelper.js          ← Módulo IA (opcional)
│
├── components/                  ← Componentes React
│   ├── BatchForm.js
│   └── BatchResultsTable.js
│
├── utils/                       ← Utilidades
│   ├── csvExport.js
│   └── webhookSender.js
│
├── styles/
│   └── globals.css
│
├── package.json                 ← Dependencias unificadas
└── next.config.js
```

## 🚀 Cómo Ejecutar Localmente

### Desarrollo

```bash
cd "/Users/stivenkevinrosalescasas/Downloads/Article Checker Kokolinks/frontend"
npm run dev
```

**Una sola línea!** Ya no necesitas iniciar backend y frontend por separado.

### Producción

```bash
# Build
npm run build

# Start
npm start
```

## 📦 Deployment en Vercel (Recomendado)

Vercel es la plataforma ideal para Next.js. Es **GRATIS** para proyectos personales.

### Paso 1: Instalar Vercel CLI

```bash
npm install -g vercel
```

### Paso 2: Deploy

```bash
cd frontend
vercel
```

Sigue los pasos en pantalla:
1. ¿Configurar proyecto? **Sí**
2. ¿Nombre del proyecto? **article-checker**
3. ¿Directorio? **./frontend** (o presiona Enter si ya estás en frontend/)
4. ¿Sobrescribir configuración? **No**

**¡Listo!** Tu app estará en: `https://article-checker-tu-usuario.vercel.app`

### Variables de Entorno en Vercel

Si usas IA, configura en Vercel Dashboard:

1. Ve a tu proyecto en https://vercel.com
2. Settings → Environment Variables
3. Agrega:
   ```
   OPENAI_API_KEY=sk-tu-key-aqui
   ```

## 🌐 Deployment en Netlify

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd frontend
netlify deploy --prod
```

## 🐳 Deployment con Docker

### Dockerfile

Crea `frontend/Dockerfile`:

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

CMD ["npm", "start"]
```

### Build y Run

```bash
# Build
docker build -t article-checker ./frontend

# Run
docker run -p 3000:3000 article-checker
```

## ☁️ Deployment en Railway

1. Ve a https://railway.app
2. Crea nuevo proyecto
3. Conecta tu repositorio Git
4. **Root Directory**: `frontend`
5. **Start Command**: `npm start`
6. **Build Command**: `npm run build`
7. Deploy!

**Costo**: ~$5/mes

## 🔧 Deployment en VPS (DigitalOcean, Linode, etc.)

### Configuración Inicial

```bash
# SSH a tu servidor
ssh root@tu-servidor.com

# Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar PM2
sudo npm install -g pm2

# Clonar proyecto
cd /var/www
git clone https://github.com/tu-usuario/article-checker.git
cd article-checker/frontend

# Instalar dependencias
npm install

# Build
npm run build
```

### Iniciar con PM2

```bash
pm2 start npm --name "article-checker" -- start
pm2 save
pm2 startup
```

### Nginx como Reverse Proxy

Crea `/etc/nginx/sites-available/article-checker`:

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Habilitar:

```bash
sudo ln -s /etc/nginx/sites-available/article-checker /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL con Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com
```

## 📊 Comparación de Plataformas

| Plataforma | Costo | Dificultad | Performance | Recomendado |
|------------|-------|------------|-------------|-------------|
| **Vercel** | Gratis → $20/mes | ⭐ Muy fácil | ⚡ Excelente | ✅ Sí |
| **Netlify** | Gratis → $19/mes | ⭐ Muy fácil | ⚡ Excelente | ✅ Sí |
| **Railway** | $5/mes | ⭐⭐ Fácil | ⚡ Bueno | ✅ Para empezar |
| **VPS** | $5-20/mes | ⭐⭐⭐ Medio | ⚡ Excelente | Para avanzados |
| **Docker** | Variable | ⭐⭐⭐ Medio | ⚡ Excelente | Para contenedores |

## 🔑 Variables de Entorno

### Opcional: OpenAI API (IA)

```bash
# .env.local (desarrollo)
OPENAI_API_KEY=sk-tu-key-aqui

# Vercel/Netlify (producción)
# Configurar en el dashboard
```

## ✅ Checklist Pre-Deployment

- [ ] Todas las dependencias instaladas
- [ ] `npm run build` funciona sin errores
- [ ] Variables de entorno configuradas (si usas IA)
- [ ] Tests pasando (si los tienes)
- [ ] URL del webhook actualizada en `utils/webhookSender.js`
- [ ] Git commit y push

## 🧪 Testing Local Antes de Deploy

```bash
# Build de producción
npm run build

# Probar build local
npm start

# Abrir http://localhost:3000
# Probar todas las funcionalidades
```

## 📝 Scripts Útiles

### Package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",          // Desarrollo
    "build": "next build",       // Build para producción
    "start": "next start",       // Servidor producción
    "lint": "next lint"          // Linter
  }
}
```

## 🎯 URLs Después del Deployment

### Desarrollo Local
```
http://localhost:3000          → Frontend
http://localhost:3000/api/*   → API Routes
```

### Producción (ejemplo Vercel)
```
https://tu-app.vercel.app           → Frontend
https://tu-app.vercel.app/api/*    → API Routes
```

## 🔍 Verificar Deployment

Después de deployar, verifica:

```bash
# Health check
curl https://tu-app.vercel.app/api/health

# Test completo
curl -X POST https://tu-app.vercel.app/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://example.com",
    "targetPage": "https://www.iana.org",
    "anchor": "More information"
  }'
```

## 🚨 Troubleshooting

### Error: Cannot find module

**Solución**: Reinstalar dependencias

```bash
rm -rf node_modules package-lock.json
npm install
```

### Error: Build failed

**Solución**: Verificar logs y dependencias

```bash
npm run build 2>&1 | tee build.log
```

### Timeout en API Routes

**Solución**: Vercel tiene límite de 10 segundos en plan gratis.

Opciones:
1. Upgrade a Vercel Pro ($20/mes) → 60 segundos
2. Usar Railway o VPS (sin límite)

## 💰 Costos Estimados

### Gratis
- **Vercel Free**: Hasta 100GB bandwidth/mes
- **Netlify Free**: Hasta 100GB bandwidth/mes

### Paid
- **Vercel Pro**: $20/mes (sin límites)
- **Railway**: $5/mes + $0.000231/GB-hour
- **VPS**: $5-20/mes según specs

## 📈 Escalabilidad

Para manejar más tráfico:

1. **Caché**: Usar Vercel Edge Caching
2. **CDN**: Automático en Vercel/Netlify
3. **Database**: Agregar Redis para cache
4. **Workers**: Usar Vercel Edge Functions

## ✨ Siguiente Paso

¡Ya está listo para producción! Solo necesitas:

```bash
cd frontend
vercel
```

Y tu app estará online en minutos! 🚀

---

**Versión**: 2.1.0 (Unificada)
**Fecha**: 30 de Octubre, 2024
**Estado**: ✅ Listo para Producción
