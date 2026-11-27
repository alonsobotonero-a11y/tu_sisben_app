const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const authRoutes = require('../routes/auth.routes');
const sisbenRoutes = require('../routes/sisben.routes');

const app = express();
const PORT = process.env.PORT || 5001;
const VENTANILLA_SOCIAL_URL = process.env.VENTANILLA_SOCIAL_URL || 'https://ventanillasocial.dnp.gov.co/';

// Middlewares
app.use(cors());
app.use(express.json());

// Logger simple para peticiones
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas API del Backend
app.use('/api/auth', authRoutes);
app.use('/api/sisben', sisbenRoutes);

// Servir Frontend compilado en Producción si existe frontend/dist
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  console.log(`[Static] Sirviendo Frontend compilado desde: ${frontendDistPath}`);
  app.use(express.static(frontendDistPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Ruta raíz con información del servicio y enlace a Ventanilla Social si no hay dist
  app.get('/', (req, res) => {
    res.json({
      sistema: 'Servicio API Sisbén IV & Ventanilla Social DNP',
      version: '2.0.0',
      descripcion: 'Consulta de clasificación Sisbén IV y focalización de beneficios sociales DNP en tiempo real',
      endpointOficial: VENTANILLA_SOCIAL_URL,
      portalOficial: 'Ventanilla Social — Colombia tiene un plan',
      rutasDisponibles: [
        'GET /api/sisben/consulta?tipoDocumento=CC&numeroDocumento=10203040',
        'GET /api/sisben/grupos',
        'GET /api/sisben/programas',
        'POST /api/auth/login'
      ]
    });
  });
}

// Middleware de manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Ocurrió un error en el servidor',
    detalle: err.message
  });
});

if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Servidor Sisbén IV & Ventanilla Social DNP activo`);
    console.log(`📍 Puerto local: http://localhost:${PORT}`);
    console.log(`🌐 Endpoint oficial conectado: ${VENTANILLA_SOCIAL_URL}`);
    console.log(`=======================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[ERROR] El puerto ${PORT} está ocupado. Intenta con otro puerto en .env`);
    } else {
      console.error('[ERROR]', err);
    }
  });
}

module.exports = app;
