# Guía Rápida de Instalación

Esta guía te ayudará a poner en marcha Article Checker en menos de 5 minutos.

## Paso 1: Instalar Dependencias

Abre tu terminal en el directorio del proyecto y ejecuta:

```bash
# Instalar dependencias del backend
cd backend
npm install

# Volver al directorio raíz
cd ..

# Instalar dependencias del frontend
cd frontend
npm install

# Volver al directorio raíz
cd ..

# Instalar dependencias principales
npm install
```

## Paso 2: Configurar Variables de Entorno (Opcional)

Si quieres cambiar el puerto o habilitar IA, crea los archivos de configuración:

### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edita `backend/.env` si necesitas cambiar alguna configuración.

### Frontend (.env.local)
```bash
cd frontend
cp .env.example .env.local
```

El archivo ya viene configurado para desarrollo local, no necesitas cambiarlo.

## Paso 3: Iniciar la Aplicación

Desde el directorio raíz:

```bash
npm run dev
```

Esto iniciará ambos servidores:
- Backend: http://localhost:3001
- Frontend: http://localhost:3000

## Paso 4: Usar la Aplicación

1. Abre tu navegador en **http://localhost:3000**
2. Completa el formulario:
   - **Article URL**: URL del artículo que quieres analizar
   - **Target Page**: URL que debería estar enlazada en el artículo
   - **Anchor**: Texto del enlace que buscas
3. Haz clic en "Revisar Artículo"
4. ¡Listo! Verás los resultados en unos segundos

## Ejemplo de Prueba

Puedes probar con estos valores de ejemplo:

- **Article URL**: `https://www.example.com/article`
- **Target Page**: `https://www.iana.org/domains/example`
- **Anchor**: `More information`

## Solución de Problemas Rápidos

### Error: "Cannot find module 'express'"
```bash
cd backend
npm install
```

### Error: "ECONNREFUSED"
Asegúrate de que el backend esté corriendo en el puerto 3001.

### El puerto 3000 o 3001 ya está en uso
Cambia los puertos en los archivos de configuración o detén el proceso que está usando ese puerto.

## Siguiente Paso

Para más información, consulta el [README.md](README.md) completo.

## Comandos Útiles

```bash
# Iniciar todo
npm run dev

# Iniciar solo backend
npm run dev:backend

# Iniciar solo frontend
npm run dev:frontend

# Construir para producción
cd frontend && npm run build
```

---

¡Disfruta usando Article Checker! 🚀
