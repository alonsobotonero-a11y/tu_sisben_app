const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {
  createUser,
  verifyUserPassword,
  findUserById,
  getUserPlanInfo,
  updateUserPlan
} = require('../services/db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth.middleware');

/**
 * Registro de Nuevo Usuario en Base de Datos SQLite
 * POST /api/auth/register
 */
router.post('/register', (req, res) => {
  try {
    const {
      username,
      password,
      nombreCompleto,
      tipoDocumento = 'CC',
      numeroDocumento = '',
      plan = 'GRATIS'
    } = req.body;

    // Validaciones
    if (!username || !username.trim()) {
      return res.status(400).json({ ok: false, error: 'El correo o nombre de usuario es obligatorio.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ ok: false, error: 'La contraseña debe tener mínimo 6 caracteres.' });
    }
    if (!nombreCompleto || !nombreCompleto.trim()) {
      return res.status(400).json({ ok: false, error: 'El nombre completo es obligatorio.' });
    }

    // Crear en base de datos SQLite
    const user = createUser({
      username,
      password,
      nombreCompleto,
      tipoDocumento,
      numeroDocumento,
      plan
    });

    // Generar Token JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, plan: user.plan, nombre: user.nombreCompleto },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const planInfo = getUserPlanInfo(user.id);

    res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado exitosamente en la base de datos.',
      token,
      user: {
        ...user,
        planInfo
      }
    });
  } catch (error) {
    console.error('[Auth Register Error]', error.message);
    res.status(400).json({
      ok: false,
      error: error.message || 'Error al registrar el usuario en la base de datos.'
    });
  }
});

/**
 * Inicio de Sesión
 * POST /api/auth/login
 */
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ ok: false, error: 'Usuario y contraseña requeridos.' });
    }

    const user = verifyUserPassword(username, password);

    if (!user) {
      return res.status(401).json({ ok: false, error: 'Credenciales inválidas. Verifica tu usuario y contraseña.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, plan: user.plan, nombre: user.nombreCompleto },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const planInfo = getUserPlanInfo(user.id);

    res.json({
      ok: true,
      mensaje: 'Inicio de sesión exitoso.',
      token,
      user: {
        ...user,
        planInfo
      }
    });
  } catch (error) {
    console.error('[Auth Login Error]', error.message);
    res.status(500).json({
      ok: false,
      error: 'Error al procesar el inicio de sesión.'
    });
  }
});

/**
 * Obtener datos del usuario autenticado actual y su plan
 * GET /api/auth/me
 */
router.get('/me', verifyToken, (req, res) => {
  try {
    const user = findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ ok: false, error: 'Usuario no encontrado.' });
    }
    const planInfo = getUserPlanInfo(user.id);
    res.json({ ok: true, user: { ...user, planInfo } });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

/**
 * Obtener información de cuota y plan del usuario
 * GET /api/auth/plan
 */
router.get('/plan', verifyToken, (req, res) => {
  try {
    const planInfo = getUserPlanInfo(req.user.id);
    res.json({ ok: true, planInfo });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

/**
 * Cambiar / Actualizar plan (ej. Pasar de Gratis a Gold)
 * POST /api/auth/plan
 */
router.post('/plan', verifyToken, (req, res) => {
  try {
    const { plan } = req.body;
    if (!plan) {
      return res.status(400).json({ ok: false, error: "Debes especificar el plan ('GRATIS' o 'GOLD')." });
    }

    const planActualizado = updateUserPlan(req.user.id, plan);

    res.json({
      ok: true,
      mensaje: plan.toUpperCase() === 'GOLD'
        ? '¡Felicitaciones! Has activado el Plan Gold con consultas ilimitadas y acompañamiento VIP.'
        : 'Has cambiado al Plan Gratis (5 consultas cada 3 meses).',
      planInfo: planActualizado
    });
  } catch (error) {
    res.status(400).json({ ok: false, error: error.message });
  }
});

module.exports = router;
