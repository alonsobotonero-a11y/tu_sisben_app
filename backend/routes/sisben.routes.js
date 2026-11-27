const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  consultarSisben,
  obtenerCatalogoGrupos,
  getBridgeConfig,
  PROGRAMAS_SOCIALES,
  VENTANILLA_SOCIAL_BASE
} = require('../services/sisben.service');
const { saveConsultaHistorial, getHistorialByUser, getUserPlanInfo } = require('../services/db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth.middleware');

/**
 * Consulta de clasificación Sisbén IV y RUI en tiempo real con Ventanilla Social DNP
 * Endpoint: GET /api/sisben/consulta?tipoDocumento=CC&numeroDocumento=10203040
 */
router.get('/consulta', async (req, res) => {
  try {
    const { tipoDocumento = 'CC', numeroDocumento } = req.query;

    if (!numeroDocumento || !numeroDocumento.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'El número de identificación es obligatorio.',
        endpointOficial: VENTANILLA_SOCIAL_BASE
      });
    }

    // Identificar si hay usuario autenticado y verificar cuota de su plan
    let userId = null;
    let planInfo = null;
    const authHeader = req.headers['authorization'];

    if (authHeader) {
      try {
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
        planInfo = getUserPlanInfo(userId);

        // Control de Cuota para Plan Gratis: 5 consultas cada 3 meses (90 días)
        if (!planInfo.esGold && planInfo.consultasRestantes <= 0) {
          return res.status(403).json({
            ok: false,
            limiteAlcanzado: true,
            error: 'Has alcanzado el límite de 5 consultas cada 3 meses de tu Plan Gratis.',
            mensaje: 'Para realizar consultas ilimitadas y desbloquear el acompañamiento e instrucciones paso a paso para postularte a los programas sociales, activa el Plan Gold.',
            planInfo
          });
        }
      } catch (e) {
        // Token no válido o expirado
      }
    }

    // Realizar consulta oficial
    const resultado = await consultarSisben(tipoDocumento, numeroDocumento.trim());

    // Si el usuario está autenticado, registrar la consulta en el historial de SQLite
    if (resultado.encontrado && resultado.ciudadano) {
      try {
        saveConsultaHistorial({
          userId,
          tipoDocumento: resultado.ciudadano.tipoDocumento,
          numeroDocumento: resultado.ciudadano.numeroDocumento,
          nombreCiudadano: resultado.ciudadano.nombreCompleto,
          grupoSisben: resultado.ciudadano.grupo,
          subgrupoSisben: resultado.ciudadano.subgrupo,
          municipio: resultado.ciudadano.municipio,
          departamento: resultado.ciudadano.departamento,
          fuente: resultado.ciudadano.fuenteRegistro
        });

        // Actualizar cuota después de guardar
        if (userId) {
          planInfo = getUserPlanInfo(userId);
        }
      } catch (dbErr) {
        console.warn('[DB Historial]', dbErr.message);
      }
    }

    if (!resultado.encontrado) {
      return res.status(404).json({
        ...resultado,
        planInfo
      });
    }

    res.json({
      ...resultado,
      planInfo
    });
  } catch (error) {
    console.error('Error al consultar Ventanilla Social DNP:', error);
    const detalle = error.cause ? `${error.message} (${error.cause.code || error.cause.message})` : error.message;
    res.status(502).json({
      ok: false,
      error: 'Error al conectar con la Ventanilla Social del DNP.',
      detalle,
      usandoPuente: Boolean(getBridgeConfig().bridgeUrl),
      endpointOficial: VENTANILLA_SOCIAL_BASE
    });
  }
});

/**
 * Diagnóstico de conectividad del servidor hacia el DNP o el puente en Colombia
 * Endpoint: GET /api/sisben/diagnostico
 */
router.get('/diagnostico', async (req, res) => {
  const { bridgeUrl, bridgeToken } = getBridgeConfig();

  if (bridgeUrl) {
    try {
      const headers = bridgeToken ? { 'X-Bridge-Token': bridgeToken } : {};
      const r = await fetch(`${bridgeUrl}/health?checkDnp=1`, {
        signal: AbortSignal.timeout(12000),
        headers
      });
      const data = await r.json().catch(() => ({}));
      return res.status(r.ok ? 200 : 502).json({
        modo: 'puente-colombia',
        bridgeUrl,
        ...data
      });
    } catch (err) {
      return res.status(502).json({
        modo: 'puente-colombia',
        bridgeUrl,
        ok: false,
        error: err.message,
        cause: err.cause?.code || err.cause?.message || null
      });
    }
  }

  try {
    const r = await fetch(VENTANILLA_SOCIAL_BASE, {
      signal: AbortSignal.timeout(10000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    const html = await r.text();
    const hasNonce = /_ruiPubNonce\s*=\s*'([^']+)'/.test(html);
    res.json({
      modo: 'directo',
      ok: r.ok && hasNonce,
      status: r.status,
      hasNonce,
      htmlLength: html.length,
      nodeVersion: process.version
    });
  } catch (err) {
    res.status(502).json({
      modo: 'directo',
      ok: false,
      error: err.message,
      cause: err.cause?.code || err.cause?.message || null,
      nodeVersion: process.version
    });
  }
});

/**
 * Obtener historial de consultas guardado en la base de datos para el usuario logueado
 * Endpoint: GET /api/sisben/historial
 */
router.get('/historial', verifyToken, (req, res) => {
  try {
    const historial = getHistorialByUser(req.user.id);
    const planInfo = getUserPlanInfo(req.user.id);
    res.json({
      ok: true,
      total: historial.length,
      planInfo,
      historial
    });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

/**
 * Catálogo informativo de los 4 grupos del Sisbén IV
 * Endpoint: GET /api/sisben/grupos
 */
router.get('/grupos', (req, res) => {
  const data = obtenerCatalogoGrupos();
  res.json(data);
});

/**
 * Listado de todos los programas sociales integrados
 * Endpoint: GET /api/sisben/programas
 */
router.get('/programas', (req, res) => {
  res.json({
    total: PROGRAMAS_SOCIALES.length,
    portalOficial: 'Ventanilla Social — Colombia tiene un plan',
    endpointOficial: VENTANILLA_SOCIAL_BASE,
    programas: PROGRAMAS_SOCIALES
  });
});

/**
 * Endpoint de verificación del enlace oficial
 * Endpoint: GET /api/sisben/endpoint
 */
router.get('/endpoint', (req, res) => {
  res.json({
    nombre: 'Ventanilla Social — Colombia tiene un plan',
    url: VENTANILLA_SOCIAL_BASE,
    descripcion: 'Punto de acceso unificado del Gobierno Nacional de Colombia para consultar focalización de subsidios, RUI y Sisbén IV.',
    entidad: 'Departamento Nacional de Planeación (DNP)',
    pais: 'Colombia'
  });
});

module.exports = router;
