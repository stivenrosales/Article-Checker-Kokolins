# Guía de Deployment

Esta guía te ayudará a desplegar Article Checker en producción.

## Opciones de Deployment

### Opción 1: Vercel (Recomendado para Frontend)

El frontend Next.js puede desplegarse fácilmente en Vercel:

1. Instala Vercel CLI:
```bash
npm i -g vercel
```

2. Desde el directorio `frontend/`:
```bash
cd frontend
vercel
```

3. Configura las variables de entorno en Vercel:
   - `NEXT_PUBLIC_API_URL`: URL de tu backend en producción

### Opción 2: Railway (Backend + Frontend)

Railway soporta monorepos y puede desplegar ambos servicios:

1. Crea una cuenta en https://railway.app
2. Conecta tu repositorio Git
3. Crea dos servicios:
   - **Backend**: Root directory = `backend/`
   - **Frontend**: Root directory = `frontend/`
4. Configura variables de entorno para cada servicio

### Opción 3: DigitalOcean App Platform

1. Crea una aplicación en DigitalOcean
2. Configura dos componentes:
   - Backend (Node.js)
   - Frontend (Next.js)
3. Define variables de entorno
4. Despliega

### Opción 4: VPS (Ubuntu/Debian)

#### Backend

1. Instala Node.js:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

2. Instala PM2 para gestión de procesos:
```bash
sudo npm install -g pm2
```

3. Clona el proyecto y configura el backend:
```bash
cd /var/www/article-checker/backend
npm install --production
```

4. Configura `.env`:
```bash
cp .env.example .env
nano .env
```

5. Inicia con PM2:
```bash
pm2 start index.js --name article-checker-backend
pm2 save
pm2 startup
```

#### Frontend

1. Construye el frontend:
```bash
cd /var/www/article-checker/frontend
npm install
npm run build
```

2. Inicia con PM2:
```bash
pm2 start npm --name article-checker-frontend -- start
pm2 save
```

#### Nginx como Reverse Proxy

1. Instala Nginx:
```bash
sudo apt install nginx
```

2. Configura el sitio (`/etc/nginx/sites-available/article-checker`):
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
    }
}
```

3. Habilita el sitio:
```bash
sudo ln -s /etc/nginx/sites-available/article-checker /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

4. Configura SSL con Let's Encrypt:
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Opción 5: Docker

#### Dockerfile Backend

Crea `backend/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "index.js"]
```

#### Dockerfile Frontend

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

COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

CMD ["npm", "start"]
```

#### Docker Compose

Crea `docker-compose.yml` en el root:
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:3001
    depends_on:
      - backend
    restart: unless-stopped
```

Inicia con:
```bash
docker-compose up -d
```

## Variables de Entorno en Producción

### Backend (.env)
```env
PORT=3001
NODE_ENV=production
OPENAI_API_KEY=sk-...  # Si usas IA
```

### Frontend (.env.production)
```env
NEXT_PUBLIC_API_URL=https://api.your-domain.com
```

## Checklist Pre-Deployment

- [ ] Todas las dependencias instaladas
- [ ] Variables de entorno configuradas
- [ ] Tests ejecutados (si los tienes)
- [ ] Build del frontend exitoso
- [ ] Backend responde al health check
- [ ] Frontend se conecta correctamente al backend
- [ ] SSL configurado (HTTPS)
- [ ] Monitoreo configurado
- [ ] Backups automáticos configurados (si usas DB)
- [ ] Rate limiting implementado
- [ ] Logs configurados

## Monitoreo

### PM2 Monitoring (VPS)

```bash
# Ver logs en tiempo real
pm2 logs

# Ver métricas
pm2 monit

# Reiniciar servicio
pm2 restart article-checker-backend
```

### Logs

Los logs se guardan en `backend/logs/` por dominio. Asegúrate de rotarlos:

```bash
# Instalar logrotate
sudo apt install logrotate

# Configurar en /etc/logrotate.d/article-checker
/var/www/article-checker/backend/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0644 www-data www-data
}
```

## Seguridad en Producción

1. **Rate Limiting**: Implementa rate limiting en el backend
2. **CORS**: Configura CORS solo para tu dominio
3. **Helmet**: Usa `helmet` en Express para headers de seguridad
4. **Validación**: Valida todas las entradas
5. **Secrets**: Nunca commits archivos `.env`
6. **Updates**: Mantén dependencias actualizadas

## Performance

1. **Caching**: Implementa Redis para cachear resultados
2. **CDN**: Usa un CDN para assets estáticos del frontend
3. **Compresión**: Habilita compresión gzip en Nginx
4. **Database**: Si implementas DB, usa conexiones pool

## Costos Estimados

### Vercel (Frontend) + Railway (Backend)
- Vercel Free: $0/mes (hasta 100GB bandwidth)
- Railway Hobby: $5/mes

### DigitalOcean
- App Platform Starter: $12/mes
- Droplet 2GB RAM: $12/mes

### VPS Completo
- DigitalOcean Droplet 2GB: $12/mes
- Hetzner VPS 2GB: €4.51/mes (~$5)

## Troubleshooting en Producción

### Backend no responde

```bash
# Ver logs
pm2 logs article-checker-backend

# Verificar que el proceso esté corriendo
pm2 status

# Reiniciar
pm2 restart article-checker-backend
```

### Frontend no se conecta al backend

1. Verifica `NEXT_PUBLIC_API_URL` en las variables de entorno
2. Revisa CORS en el backend
3. Verifica que ambos servicios estén corriendo
4. Revisa logs de Nginx (si lo usas)

### Errores de memoria

```bash
# Aumentar límite de memoria en PM2
pm2 start index.js --name backend --max-memory-restart 500M
```

## CI/CD (Opcional)

### GitHub Actions

Crea `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v2

    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'

    - name: Install dependencies
      run: |
        cd backend && npm ci
        cd ../frontend && npm ci

    - name: Build frontend
      run: cd frontend && npm run build

    - name: Deploy to server
      run: |
        # Tu script de deploy aquí
```

## Soporte Post-Deployment

1. Configura alertas (email/Slack) para errores
2. Monitorea uptime con services como UptimeRobot
3. Configura backups automáticos diarios
4. Documenta procedimientos de rollback

---

**¿Necesitas ayuda?** Consulta el [README.md](README.md) o crea un issue.
