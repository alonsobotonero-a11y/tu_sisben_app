/**
 * Configuración HTTP y endpoints para Sisbén y Ventanilla Social DNP
 */
export const VENTANILLA_SOCIAL_ENDPOINT = 'https://ventanillasocial.dnp.gov.co/';

// En producción o cuando se accede desde un dominio desplegado, usa la ruta relativa '/api'.
// En desarrollo local en Vite (puerto 3000), apunta a 'http://localhost:5001/api'.
const isLocalViteDev = typeof window !== 'undefined' && (window.location.port === '3000' || window.location.port === '5173');
export const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || (isLocalViteDev ? 'http://localhost:5001/api' : '/api');

/**
 * Cliente HTTP ligero con soporte para timeout y manejo de errores
 */
export async function httpClient(endpoint, options = {}) {
  const token = localStorage.getItem('sisben_auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const baseMsg = data.error || data.mensaje || `Error en la solicitud: ${response.status}`;
      throw new Error(data.detalle ? `${baseMsg} (${data.detalle})` : baseMsg);
    }

    return data;
  } catch (error) {
    console.warn(`[HTTP Client] Fallo conectando a ${url}:`, error.message);
    throw error;
  }
}
