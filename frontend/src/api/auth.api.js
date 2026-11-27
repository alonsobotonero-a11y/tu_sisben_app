/**
 * Cliente de Autenticación, Registro y Gestión de Planes
 * Conectado a la Base de Datos SQLite del Backend
 */

import { httpClient } from './http';

/**
 * Registro de un nuevo usuario en la Base de Datos
 */
export async function registerUser({ username, password, nombreCompleto, tipoDocumento = 'CC', numeroDocumento = '', plan = 'GRATIS' }) {
  const data = await httpClient('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password,
      nombreCompleto,
      tipoDocumento,
      numeroDocumento,
      plan
    })
  });

  if (data.token) {
    localStorage.setItem('sisben_auth_token', data.token);
    localStorage.setItem('sisben_user', JSON.stringify(data.user));
  }

  return data;
}

/**
 * Inicio de Sesión de Usuario
 */
export async function loginUser(username, password) {
  const data = await httpClient('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });

  if (data.token) {
    localStorage.setItem('sisben_auth_token', data.token);
    localStorage.setItem('sisben_user', JSON.stringify(data.user));
  }

  return data;
}

/**
 * Cerrar Sesión
 */
export function logoutUser() {
  localStorage.removeItem('sisben_auth_token');
  localStorage.removeItem('sisben_user');
}

/**
 * Obtener usuario almacenado en sesión local
 */
export function getCurrentUser() {
  const user = localStorage.getItem('sisben_user');
  try {
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Obtener información de cuota y plan del usuario
 */
export async function getUserPlan() {
  try {
    const data = await httpClient('/auth/plan');
    return data.planInfo;
  } catch (e) {
    const user = getCurrentUser();
    return {
      plan: user?.plan || 'GRATIS',
      esGold: user?.plan === 'GOLD',
      consultasRestantes: user?.plan === 'GOLD' ? 'Ilimitadas' : 5,
      maxConsultasTrimestre: user?.plan === 'GOLD' ? 'Ilimitadas' : 5
    };
  }
}

/**
 * Cambiar de Plan (ej. de GRATIS a GOLD o viceversa)
 */
export async function cambiarPlan(plan) {
  const data = await httpClient('/auth/plan', {
    method: 'POST',
    body: JSON.stringify({ plan })
  });

  if (data.planInfo) {
    const user = getCurrentUser() || {};
    user.plan = data.planInfo.plan;
    user.planInfo = data.planInfo;
    localStorage.setItem('sisben_user', JSON.stringify(user));
  }

  return data;
}

/**
 * Obtener historial de consultas guardadas en la base de datos
 */
export async function getConsultasHistorial() {
  try {
    return await httpClient('/sisben/historial');
  } catch (error) {
    return { ok: false, historial: [] };
  }
}
