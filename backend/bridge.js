/**
 * Micro-servidor Puente en Colombia para consultar la Ventanilla Social del DNP.
 * Pensado para ejecutarse 24/7 en un VPS/servidor en Colombia (o túnel seguro),
 * permitiendo que despliegues en Render/EE.UU. consulten sin geo-bloqueo.
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const {
  consultarVentanillaSocialDNP,
  VENTANILLA_SOCIAL_BASE
} = require('./services/sisben.service');

const app = express();
const PORT = process.env.BRIDGE_PORT || process.env.PORT || 5050;
const BRIDGE_TOKEN = (process.env.DNP_BRIDGE_TOKEN || '').trim();

app.use(cors());
app.use(express.json());

function verificarTokenPuente(req, res, next) {
  if (!BRIDGE_TOKEN) return next();

  const headerToken = (req.headers['x-bridge-token'] || '').toString();
  const expectedDigest = crypto.createHash('sha256').update(BRIDGE_TOKEN).digest();
  const actualDigest = crypto.createHash('sha256').update(headerToken).digest();

  if (!crypto.timingSafeEqual(expectedDigest, actualDigest)) {
    return res.status(401).json({
      ok: false,
      error: 'No autorizado: token de puente inválido o ausente.'
    });
  }
  next();
}

app.get('/', (req, res) => {
  res.json({
    ok: true,
    servicio: 'Puente Colombia — Ventanilla Social DNP',
    protegidoConToken: Boolean(BRIDGE_TOKEN),
    endpointConsulta: 'GET /api/bridge/dnp?tipoDocumento=CC&numeroDocumento=10203040'
  });
});

app.get('/health', async (req, res) => {
  if (req.query.checkDnp === '1') {
    try {
      const r = await fetch(VENTANILLA_SOCIAL_BASE, {
        signal: AbortSignal.timeout(10000),
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      });
      const html = await r.text();
      return res.json({
        ok: r.ok && /_ruiPubNonce\s*=\s*'([^']+)'/.test(html),
        dnpStatus: r.status,
        nodeVersion: process.version
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        error: err.message,
        cause: err.cause?.code || err.cause?.message || null
      });
    }
  }

  res.json({
    ok: true,
    nodeVersion: process.version,
    timestamp: new Date().toISOString()
  });
});

app.get('/api/bridge/dnp', verificarTokenPuente, async (req, res) => {
  try {
    const { tipoDocumento = 'CC', numeroDocumento } = req.query;
    if (!numeroDocumento || !numeroDocumento.toString().trim()) {
      return res.status(400).json({
        ok: false,
        error: 'El parámetro numeroDocumento es obligatorio.'
      });
    }

    const { dataSisben, dataRui } = await consultarVentanillaSocialDNP(
      tipoDocumento.toString(),
      numeroDocumento.toString(),
      { direct: true }
    );

    res.json({
      ok: true,
      dataSisben,
      dataRui
    });
  } catch (error) {
    console.error('[Bridge Colombia Error]:', error);
    res.status(502).json({
      ok: false,
      error: error.message || 'Error consultando al DNP desde el puente.'
    });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log('=======================================================');
    console.log('🇨🇴 Puente Colombia Ventanilla Social DNP activo');
    console.log(`📍 Escuchando en puerto: ${PORT}`);
    console.log(`🔐 Token de seguridad: ${BRIDGE_TOKEN ? 'ACTIVO' : 'SIN TOKEN (configura DNP_BRIDGE_TOKEN en producción)'}`);
    console.log('=======================================================');
  });
}

module.exports = app;
