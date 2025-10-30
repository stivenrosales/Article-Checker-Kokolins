import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkArticleHandler, checkArticlesBatchHandler } from './routes/checkArticle.js';

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rutas principales
app.post('/api/check-article', checkArticleHandler);
app.post('/api/check-articles-batch', checkArticlesBatchHandler);

// Ruta para obtener el estado del sistema
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    version: '1.0.0',
    features: {
      aiEnabled: process.env.OPENAI_API_KEY ? true : false,
      batchProcessing: true,
      maxBatchSize: 10
    }
  });
});

// Historial simple en memoria (opcional)
const history = [];

app.get('/api/history', (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  res.json({
    success: true,
    data: history.slice(-limit).reverse()
  });
});

// Middleware para guardar en historial (después de cada análisis exitoso)
app.use((req, res, next) => {
  const originalJson = res.json.bind(res);

  res.json = function (data) {
    if (req.path === '/api/check-article' && data.success) {
      history.push({
        timestamp: new Date().toISOString(),
        articleUrl: req.body.articleUrl,
        targetPage: req.body.targetPage,
        results: {
          targetPageCorrect: data.data.targetPageCorrect,
          anchorCorrect: data.data.anchorCorrect,
          indexable: data.data.indexable
        }
      });

      // Mantener solo últimos 100 registros
      if (history.length > 100) {
        history.shift();
      }
    }

    return originalJson(data);
  };

  next();
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint no encontrado'
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log('===========================================');
  console.log('🚀 Article Checker Backend');
  console.log('===========================================');
  console.log(`📡 Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🤖 IA habilitada: ${process.env.OPENAI_API_KEY ? 'Sí' : 'No'}`);
  console.log('===========================================');
  console.log('Endpoints disponibles:');
  console.log(`  POST /api/check-article`);
  console.log(`  POST /api/check-articles-batch`);
  console.log(`  GET  /api/history`);
  console.log(`  GET  /api/status`);
  console.log(`  GET  /api/health`);
  console.log('===========================================\n');
});

export default app;
