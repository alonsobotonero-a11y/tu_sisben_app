/**
 * API Client para consulta en tiempo real de Sisbén IV y Ventanilla Social DNP
 * Endpoint Oficial: https://ventanillasocial.dnp.gov.co/
 */

import { httpClient, VENTANILLA_SOCIAL_ENDPOINT } from './http';
import {
  LISTA_PROGRAMAS,
  VENTANILLA_SOCIAL_URL
} from '../data/beneficiosData';

const ID_ALIAS_MAP = {
  'renta-ciudadana-cuidado': 'renta-cuidado',
  'renta-ciudadana-hambre': 'renta-hambre',
  'formacion-sena-fondo-emprender': 'sena-fondo-emprender'
};

function enriquecerBeneficiosConGuia(beneficios = []) {
  return beneficios.map((b) => {
    const mappedId = ID_ALIAS_MAP[b.id] || b.id;
    const match = LISTA_PROGRAMAS.find((p) => p.id === mappedId || p.id === b.id);
    if (match && match.guiaPostulacionGold && !b.guiaPostulacionGold) {
      return {
        ...b,
        guiaPostulacionGold: match.guiaPostulacionGold
      };
    }
    return b;
  });
}

/**
 * Consulta la clasificación del ciudadano en la Ventanilla Social DNP a través del backend
 */
export async function consultarCiudadanoSisben(tipoDocumento, numeroDocumento) {
  const cleanDoc = (numeroDocumento || '').trim().replace(/\D/g, '');
  if (!cleanDoc) {
    throw new Error('Debes ingresar un número de documento válido.');
  }

  // Realizar la llamada real a la API del backend que conecta con Ventanilla Social DNP
  try {
    const data = await httpClient(
      `/sisben/consulta?tipoDocumento=${encodeURIComponent(tipoDocumento)}&numeroDocumento=${encodeURIComponent(cleanDoc)}`
    );

    if (data && data.encontrado && data.ciudadano) {
      return {
        ...data,
        beneficios: enriquecerBeneficiosConGuia(data.beneficios || [])
      };
    } else if (data && data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (backendError) {
    if (backendError.message) {
      throw backendError;
    }

    throw new Error(
      'No se pudo conectar con el servidor backend. ' +
      'Verifica que el servidor esté activo e intenta nuevamente.'
    );
  }
}

export { VENTANILLA_SOCIAL_ENDPOINT, VENTANILLA_SOCIAL_URL };
