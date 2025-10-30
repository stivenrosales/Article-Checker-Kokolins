# 🚀 Quick Start - Article Checker

**Tiempo estimado: 5 minutos** ⏱️

## ¿Qué es Article Checker?

Una herramienta profesional para auditar enlaces en artículos web. Verifica si existe un anchor específico que enlaza a una target page determinada, y extrae información SEO relevante.

## Instalación Express

```bash
# 1. Instalar dependencias backend
cd backend
npm install

# 2. Instalar dependencias frontend
cd ../frontend
npm install

# 3. Volver a raíz e instalar dependencias generales
cd ..
npm install

# 4. Iniciar la aplicación
npm run dev
```

✅ **Listo!** Abre http://localhost:3000 en tu navegador

## Uso Básico

1. **Article URL**: Pega la URL del artículo que quieres analizar
   - Ejemplo: `https://example.com/my-article`

2. **Target Page**: URL que debería estar enlazada en el artículo
   - Ejemplo: `https://mysite.com/product`

3. **Anchor**: Texto del enlace que buscas
   - Ejemplo: `click here` o `learn more`

4. Click en **"Revisar Artículo"**

5. En 5-10 segundos verás:
   - ✅ Si el enlace existe y es correcto
   - 🔗 Tipo de enlace (dofollow/nofollow/sponsored)
   - 👤 Autor del artículo
   - 📂 Categoría
   - 🏷️ Tags
   - 📅 Fecha de publicación
   - 📊 Métricas de enlaces
   - 💡 Recomendaciones SEO

6. Exporta los resultados a CSV si lo necesitas

## Ejemplo de Prueba

Prueba con estos valores:

| Campo | Valor |
|-------|-------|
| Article URL | `https://example.com` |
| Target Page | `https://www.iana.org/domains/reserved` |
| Anchor | `More information` |

## API REST

También puedes usar la API directamente:

```bash
curl -X POST http://localhost:3001/api/check-article \
  -H "Content-Type: application/json" \
  -d '{
    "articleUrl": "https://example.com",
    "targetPage": "https://www.iana.org/domains/reserved",
    "anchor": "More information"
  }'
```

## Características Principales

| Característica | Descripción |
|----------------|-------------|
| ✅ Verificación de Enlaces | Detecta si existe el enlace esperado |
| 🔍 Análisis SEO | Extrae autor, categoría, tags, fecha |
| 🔗 Tipo de Enlace | Identifica dofollow, nofollow, sponsored |
| 📊 Métricas | Cuenta enlaces internos/externos |
| 📥 Export CSV | Descarga resultados en formato CSV |
| ⚡ Rápido | 5-10 segundos por análisis |
| 🤖 IA Opcional | Mejora detección de datos ambiguos |
| 📦 Batch | Analiza hasta 10 artículos a la vez |

## Estructura del Proyecto

```
article-checker/
├── backend/          # API (Express + Cheerio)
│   ├── services/     # Lógica de negocio
│   └── routes/       # Endpoints
└── frontend/         # UI (Next.js + React + Tailwind)
    ├── components/   # Componentes React
    ├── pages/        # Páginas
    └── utils/        # Utilidades (CSV export)
```

## Comandos Útiles

```bash
# Iniciar todo
npm run dev

# Solo backend (API)
npm run dev:backend

# Solo frontend (UI)
npm run dev:frontend

# Ver logs del backend
cd backend && tail -f logs/*.log
```

## URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health
- **API Status**: http://localhost:3001/api/status

## Solución Rápida de Problemas

### ❌ Error: Cannot find module

```bash
cd backend && npm install
cd ../frontend && npm install
```

### ❌ Error: ECONNREFUSED

Verifica que el backend esté corriendo:
```bash
curl http://localhost:3001/api/health
```

### ❌ Puerto en uso

Cambia el puerto en `backend/.env`:
```env
PORT=3002
```

## Próximos Pasos

1. ✅ Instalación completada
2. 📖 Lee el [README.md](README.md) completo para más detalles
3. 🔧 Revisa [API_EXAMPLES.md](API_EXAMPLES.md) para usar la API
4. 🚀 Consulta [DEPLOYMENT.md](DEPLOYMENT.md) para production

## Soporte

- 📄 Documentación completa: [README.md](README.md)
- 🏗️ Estructura del proyecto: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
- 🌐 Ejemplos de API: [API_EXAMPLES.md](API_EXAMPLES.md)
- 🚀 Deploy en producción: [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Lo que hace Article Checker por ti

```
📝 Ingresas 3 datos:
   1. URL del artículo
   2. URL destino esperada
   3. Texto del anchor esperado
      ↓
🔍 Article Checker analiza:
   ✓ ¿Existe el enlace?
   ✓ ¿El anchor es correcto?
   ✓ ¿Es dofollow o nofollow?
   ✓ ¿Quién es el autor?
   ✓ ¿Cuál es la categoría?
   ✓ ¿Es contenido patrocinado?
   ✓ ¿La página es indexable?
   ✓ ¿Pasa link juice?
      ↓
📊 Recibes un informe completo en segundos
```

## Caso de Uso Real

**Escenario**: Tienes 50 artículos de guest posting y necesitas verificar que todos enlacen correctamente a tu sitio.

**Sin Article Checker**:
- ⏱️ 5 minutos por artículo × 50 = 4+ horas de trabajo manual
- 😰 Alto riesgo de error humano
- 📝 Datos no estructurados

**Con Article Checker**:
- ⏱️ 10 segundos por artículo × 50 = 8 minutos
- ✅ Resultados precisos y consistentes
- 📊 Datos estructurados en CSV
- 💰 Exportables a Excel/Google Sheets

**Ahorro**: 3 horas 52 minutos ⚡

---

**¡Empieza ahora!**

```bash
npm run dev
```

Luego abre http://localhost:3000 🎉
