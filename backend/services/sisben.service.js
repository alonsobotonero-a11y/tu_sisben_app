/**
 * Servicio de Consulta en tiempo real de Sisbén IV y Ventanilla Social DNP
 * Endpoint Oficial: https://ventanillasocial.dnp.gov.co/
 */

const VENTANILLA_SOCIAL_BASE = process.env.VENTANILLA_SOCIAL_URL || 'https://ventanillasocial.dnp.gov.co/';

function getBridgeConfig() {
  return {
    bridgeUrl: (process.env.DNP_BRIDGE_URL || '').trim().replace(/\/$/, ''),
    bridgeToken: (process.env.DNP_BRIDGE_TOKEN || '').trim()
  };
}

// Mapeo oficial de tipos de documento a códigos numéricos de Ventanilla Social DNP
const CODIGOS_TIPO_DOCUMENTO = {
  'RC': '1',       // Registro Civil
  'TI': '2',       // Tarjeta de Identidad
  'CC': '3',       // Cédula de Ciudadanía
  'CE': '4',       // Cédula de Extranjería
  'DNI': '5',      // DNI País de origen
  'PA': '6',       // Pasaporte
  'SC': '7',       // Salvoconducto
  'PEP': '8',      // PEP
  'PPT': '9',      // Permiso por Protección Temporal
  'PEP_TUTOR': '10' // PEP Tutor
};

/**
 * Catálogo maestro de programas sociales de la Ventanilla Social DNP y Sisbén IV
 */
const PROGRAMAS_SOCIALES = [
  {
    id: 'renta-ciudadana-cuidado',
    nombre: 'Renta Ciudadana - Valoración del Cuidado',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    gruposAplica: ['A'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5'],
    monto: 'Hasta $500.000 COP cada 45 días',
    frecuencia: 'Bimestral / Cada 45 días',
    descripcion: 'Apoyo económico directo a hogares en pobreza extrema monoparentales con niños menores de 6 años y personas con discapacidad.',
    requisitos: 'Estar en Grupo A1 a A5 del Sisbén IV, con jefatura monoparental e hijos menores de 6 años.',
    estadoBeneficio: 'Beneficiario Priorizado',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'renta-ciudadana-hambre',
    nombre: 'Renta Ciudadana - Colombia sin Hambre',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    gruposAplica: ['A', 'B'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'],
    monto: 'Hasta $500.000 COP por ciclo',
    frecuencia: 'Periódico según DPS',
    descripcion: 'Transferencia monetaria condicionada para erradicar el hambre en hogares en pobreza extrema y moderada con menores de 18 años.',
    requisitos: 'Clasificación Sisbén Grupo A o Grupo B (B1-B4) con presencia de niños, niñas y adolescentes en el hogar.',
    estadoBeneficio: 'Elegible Focalizado',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'devolucion-iva',
    nombre: 'Compensación de IVA (Devolución del IVA)',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    gruposAplica: ['A', 'B'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'],
    monto: '$100.000 COP por ciclo',
    frecuencia: 'Bimestral',
    descripcion: 'Alivio financiero que compensa el impuesto sobre las ventas a los hogares de menores ingresos.',
    requisitos: 'Pertenecer al Grupo A o B (subgrupos 1 a 4). Sin duplicidad con otras transferencias no compatibles.',
    estadoBeneficio: 'Asignado / En Liquidación',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'colombia-mayor',
    nombre: 'Programa Colombia Mayor',
    entidad: 'Prosperidad Social / MinTrabajo',
    categoria: 'Adulto Mayor',
    gruposAplica: ['A', 'B', 'C'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1'],
    monto: '$80.000 a $225.000 COP mensuales',
    frecuencia: 'Mensual',
    descripcion: 'Subsidio económico para personas mayores sin pensión que se encuentran desamparadas o en situación de vulnerabilidad.',
    requisitos: 'Ser colombiano, tener mínimo 54 años (mujeres) o 59 años (hombres), y Sisbén hasta C1.',
    estadoBeneficio: 'Elegible por Edad y Sisbén',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'renta-joven',
    nombre: 'Renta Joven',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Educación',
    gruposAplica: ['A', 'B', 'C'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1'],
    monto: '$200.000 a $400.000 COP por ciclo académico',
    frecuencia: 'Por periodo académico',
    descripcion: 'Acompañamiento integral a jóvenes de 14 a 28 años matriculados en formación técnica, tecnológica o profesional (SENA e IES).',
    requisitos: 'Edad entre 14 y 28 años, bachiller, clasificado en Sisbén A, B o C1 y matrícula activa en IES/SENA.',
    estadoBeneficio: 'Convocatoria Abierta',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'matricula-cero',
    nombre: 'Política de Gratuidad en Educación Superior (Puedo Estudiar)',
    entidad: 'Ministerio de Educación Nacional',
    categoria: 'Educación',
    gruposAplica: ['A', 'B', 'C'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15', 'C16', 'C17', 'C18'],
    monto: '100% Cubrimiento de Matrícula',
    frecuencia: 'Semestral permanente',
    descripcion: 'Acceso gratuito a programas de pregrado en las 64 Instituciones de Educación Superior públicas de Colombia.',
    requisitos: 'Estar matriculado en un pregrado de IES pública y pertenecer a los grupos A, B o C del Sisbén IV.',
    estadoBeneficio: 'Beneficio Permanente Aplicable',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'mi-casa-ya',
    nombre: 'Mi Casa Ya (Subsidio Familiar de Vivienda)',
    entidad: 'Ministerio de Vivienda, Ciudad y Territorio',
    categoria: 'Vivienda',
    gruposAplica: ['A', 'B', 'C'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'],
    monto: 'Hasta 30 SMMLV ($39.000.000+) para cuota inicial + cobertura tasa',
    frecuencia: 'Pago único a escrituración',
    descripcion: 'Subsidio a la cuota inicial y cobertura a la tasa de interés para compra de vivienda nueva de interés social (VIS).',
    requisitos: 'Grupo A1-B7 reciben 30 SMMLV; C1-C8 reciben 20 SMMLV. No ser propietario de vivienda y contar con crédito aprobado.',
    estadoBeneficio: 'Elegible para Postulación Bancaria',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'salud-subsidiada',
    nombre: 'Régimen Subsidiado de Salud (ADRES)',
    entidad: 'ADRES / MinSalud',
    categoria: 'Salud',
    gruposAplica: ['A', 'B', 'C'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3'],
    monto: 'Cobertura médica integral 100% subsidiada',
    frecuencia: 'Permanente',
    descripcion: 'Afiliación prioritaria al sistema de salud sin pago de cuotas moderadoras ni copagos catastróficos para los grupos A y B.',
    requisitos: 'No contar con capacidad de pago o vinculación laboral contributiva. Clasificación Sisbén A, B o C temprano.',
    estadoBeneficio: 'Activo en BDUA / ADRES',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'libreta-militar',
    nombre: 'Exención de Cuota Militar',
    entidad: 'Comando de Reclutamiento del Ejército',
    categoria: 'Trámites',
    gruposAplica: ['A', 'B'],
    subgruposAplica: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'],
    monto: '100% Exoneración de compensación militar',
    frecuencia: 'Única vez',
    descripcion: 'Exención total del cobro de la cuota de compensación militar por clasificación socioeconómica Sisbén IV.',
    requisitos: 'Varones mayores de 18 años clasificados en Grupo A o Grupo B del Sisbén IV.',
    estadoBeneficio: 'Aplica por Ley',
    urlOficial: VENTANILLA_SOCIAL_BASE
  },
  {
    id: 'formacion-sena-fondo-emprender',
    nombre: 'Fondo Emprender y Formación Titulada SENA',
    entidad: 'SENA',
    categoria: 'Educación',
    gruposAplica: ['A', 'B', 'C', 'D'],
    subgruposAplica: null,
    monto: 'Hasta $90.000.000 COP en capital semilla (condonable)',
    frecuencia: 'Convocatorias abiertas',
    descripcion: 'Cursos técnicos, tecnológicos y capital semilla para formulación de proyectos productivos.',
    requisitos: 'Ser colombiano o extranjero con estatus migratorio regular. Acceso general con puntos adicionales por Sisbén A/B.',
    estadoBeneficio: 'Convocatoria Permanente',
    urlOficial: VENTANILLA_SOCIAL_BASE
  }
];

/**
 * Determina los beneficios sociales según el grupo y subgrupo
 */
function calcularBeneficios(grupo, subgrupo) {
  const g = (grupo || 'D').toUpperCase();
  const sub = (subgrupo || `${g}1`).toUpperCase();

  return PROGRAMAS_SOCIALES.filter(prog => {
    if (prog.gruposAplica.includes(g)) {
      if (!prog.subgruposAplica || prog.subgruposAplica.includes(sub)) {
        return true;
      }
    }
    return false;
  }).map(prog => {
    let prioridad = 'Media';
    let estado = prog.estadoBeneficio;

    if (g === 'A') {
      prioridad = 'Muy Alta';
      if (prog.categoria === 'Transferencias') estado = 'Beneficiario Prioritario Activo';
    } else if (g === 'B') {
      prioridad = 'Alta';
      if (prog.categoria === 'Transferencias') estado = 'Elegible Focalizado';
    } else if (g === 'C') {
      prioridad = 'Elegible por Cupo';
      estado = 'Elegible por Convocatoria';
    } else {
      prioridad = 'Informativo';
      estado = 'Oferta General';
    }

    return {
      ...prog,
      prioridad,
      estadoCalculado: estado
    };
  });
}

/**
 * Reenvía la consulta a un servidor puente ubicado en Colombia (evita geo-bloqueo en nubes de EE. UU.)
 */
async function consultarPorPuenteColombia(tipoDoc, numLimpio, bridgeUrl, bridgeToken) {
  const endpoint = `${bridgeUrl}/api/bridge/dnp?tipoDocumento=${encodeURIComponent(tipoDoc)}&numeroDocumento=${encodeURIComponent(numLimpio)}`;
  const headers = { Accept: 'application/json' };
  if (bridgeToken) {
    headers['X-Bridge-Token'] = bridgeToken;
  }

  let res;
  try {
    res = await fetch(endpoint, {
      signal: AbortSignal.timeout(20000),
      headers
    });
  } catch (err) {
    const causeDetail = err.cause?.code || err.cause?.message || err.message;
    throw new Error(`No fue posible conectar con el puente en Colombia: ${causeDetail}`);
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload.ok) {
    throw new Error(payload.error || payload.detalle || `El puente en Colombia respondió HTTP ${res.status}`);
  }

  return {
    dataSisben: payload.dataSisben,
    dataRui: payload.dataRui
  };
}

/**
 * Realiza la llamada HTTP oficial a la Ventanilla Social DNP
 * - Si DNP_BRIDGE_URL está definido (y direct=false), delega la consulta al puente en Colombia
 * - En modo directo, obtiene sesión + _ruiPubNonce y consulta Sisbén IV y RUI
 */
async function consultarVentanillaSocialDNP(tipoDoc, numDoc, { direct = false } = {}) {
  const tipDocNum = CODIGOS_TIPO_DOCUMENTO[tipoDoc.toUpperCase()] || tipoDoc;
  const numLimpio = numDoc.toString().trim().replace(/\D/g, '');

  if (!numLimpio) {
    throw new Error('Número de documento inválido.');
  }

  const { bridgeUrl, bridgeToken } = getBridgeConfig();
  if (!direct && bridgeUrl) {
    return consultarPorPuenteColombia(tipoDoc, numLimpio, bridgeUrl, bridgeToken);
  }

  // 1. Obtener página base para extraer cookies de sesión y el nonce dinámico
  let resHome;
  try {
    resHome = await fetch(VENTANILLA_SOCIAL_BASE, {
      signal: AbortSignal.timeout(15000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-CO,es;q=0.9'
      }
    });
  } catch (err) {
    const causeDetail = err.cause?.code || err.cause?.message || err.message;
    throw new Error(`Fallo de red conectando al DNP: ${causeDetail}`);
  }

  if (!resHome.ok) {
    throw new Error(`No fue posible conectar con Ventanilla Social DNP (HTTP ${resHome.status}).`);
  }

  // Extraer las cookies de sesión (KEMP_STICKY, ASP.NET_SessionId, __CsrfToken)
  const rawCookies = resHome.headers.getSetCookie ? resHome.headers.getSetCookie() : [resHome.headers.get('set-cookie') || ''];
  const cookieHeader = rawCookies.map(c => c.split(';')[0]).filter(Boolean).join('; ');

  const html = await resHome.text();
  const nonceMatch = html.match(/_ruiPubNonce\s*=\s*'([^']+)'/);
  const nonce = nonceMatch ? nonceMatch[1] : null;

  if (!nonce) {
    throw new Error(`No se pudo obtener el token de verificación (X-Rui-Nonce) de la Ventanilla Social (longitud HTML: ${html.length}).`);
  }

  const postHeaders = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'X-Rui-Nonce': nonce,
    'Referer': VENTANILLA_SOCIAL_BASE,
    'Origin': VENTANILLA_SOCIAL_BASE.replace(/\/$/, ''),
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Cookie': cookieHeader,
    'Accept': 'application/json, text/javascript, */*; q=0.01',
    'X-Requested-With': 'XMLHttpRequest'
  };

  const body = `pNumDoc=${encodeURIComponent(numLimpio)}&pTipDoc=${encodeURIComponent(tipDocNum)}`;

  const postDnpJson = async (endpoint) => {
    const r = await fetch(`${VENTANILLA_SOCIAL_BASE}${endpoint}`, {
      method: 'POST',
      signal: AbortSignal.timeout(15000),
      headers: postHeaders,
      body
    });
    if (!r.ok) {
      throw new Error(`DNP ${endpoint} respondió HTTP ${r.status}`);
    }
    const text = await r.text();
    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error(`DNP ${endpoint} devolvió respuesta no JSON`);
    }
  };

  // Consultar en paralelo tanto Sisbén IV como RUI en el portal oficial
  const [dataSisben, dataRui] = await Promise.all([
    postDnpJson('Home/ConsultarGrupoSisben').catch(err => ({ ok: false, fetchError: err.message })),
    postDnpJson('Home/ObtenerDatosRUI').catch(err => ({ ok: false, fetchError: err.message }))
  ]);

  if (dataSisben.fetchError && dataRui.fetchError) {
    throw new Error(dataSisben.fetchError);
  }

  return { dataSisben, dataRui };
}

/**
 * Consulta y unifica la información de Sisbén IV y RUI con los beneficios asignados
 */
async function consultarSisben(tipoDocumento, numeroDocumento) {
  const { dataSisben, dataRui } = await consultarVentanillaSocialDNP(tipoDocumento, numeroDocumento);

  const haySisben = dataSisben && dataSisben.ok && dataSisben.grupo;
  const hayRui = dataRui && dataRui.ok && (dataRui.nivelRui || dataRui.grupRui);

  // Si ninguno de los dos sistemas encontró el documento
  if (!haySisben && !hayRui) {
    const errorMsg = dataSisben?.msg || 'No se encontró registro para el documento en Sisbén IV ni en RUI de la Ventanilla Social del DNP.';
    return {
      encontrado: false,
      ok: false,
      error: errorMsg,
      ciudadano: null,
      meta: {
        fuenteOficial: 'Ventanilla Social — Colombia tiene un plan (DNP)',
        endpointOficial: VENTANILLA_SOCIAL_BASE,
        fechaConsulta: new Date().toISOString()
      }
    };
  }

  // Determinar nombre, grupo y detalles oficiales
  let nombreReal = '';
  let subgrupoReal = '';
  let grupoLetra = '';
  let descripcionReal = '';
  let municipioReal = '';
  let departamentoReal = '';
  let fichaReal = '';
  let estadoReal = 'Registro válido';
  let fechaActualizacion = '';
  let fuenteOficial = '';

  if (haySisben) {
    nombreReal = dataSisben.nombre || (hayRui ? dataRui.nombre : '');
    subgrupoReal = dataSisben.grupo; // ej: "C14", "A1", "B3"
    grupoLetra = subgrupoReal.charAt(0).toUpperCase();
    descripcionReal = dataSisben.descripcion || `Grupo ${subgrupoReal}`;
    municipioReal = dataSisben.municipio || '';
    departamentoReal = dataSisben.departamento || '';
    fichaReal = dataSisben.ficha || 'No registrada';
    estadoReal = dataSisben.estado || 'Registro vigente';
    fechaActualizacion = dataSisben.fechaActualizacion || '';
    fuenteOficial = 'Sisbén IV (DNP)';
  } else if (hayRui) {
    nombreReal = dataRui.nombre || '';
    subgrupoReal = dataRui.nivelRui || `${dataRui.grupRui}1`;
    grupoLetra = (dataRui.grupRui || subgrupoReal.charAt(0)).toUpperCase();
    descripcionReal = `Clasificación RUI - ${dataRui.grupoIngresos || 'Registro Universal de Ingresos'}`;
    municipioReal = dataRui.municipio || '';
    departamentoReal = dataRui.departamento || '';
    fichaReal = dataRui.codMpio ? `RUI-DNP-${dataRui.codMpio}` : 'RUI-DNP';
    estadoReal = 'Registro Universal de Ingresos (RUI)';
    fuenteOficial = 'Registro Universal de Ingresos - RUI (DNP)';
  }

  // Texto explicativo estándar según letra
  const definicionGrupoMap = {
    'A': 'Pobreza extrema',
    'B': 'Pobreza moderada',
    'C': 'Población vulnerable',
    'D': 'No pobre / No vulnerable'
  };

  const ciudadano = {
    tipoDocumento,
    numeroDocumento,
    nombreCompleto: nombreReal || 'Ciudadano Registrado en DNP',
    municipio: municipioReal,
    departamento: departamentoReal,
    grupo: grupoLetra,
    subgrupo: subgrupoReal,
    clasificacionTexto: descripcionReal || definicionGrupoMap[grupoLetra] || 'Clasificado',
    fichaSisben: fichaReal,
    fechaConsulta: new Date().toISOString().split('T')[0],
    fechaActualizacion: fechaActualizacion || new Date().toISOString().split('T')[0],
    estado: estadoReal,
    fuenteRegistro: fuenteOficial,
    edad: dataRui?.edad || null,
    sexo: dataRui?.sexo || null
  };

  // Calcular los beneficios reales del catálogo
  const beneficios = calcularBeneficios(grupoLetra, subgrupoReal);

  return {
    encontrado: true,
    ok: true,
    ciudadano,
    clasificacion: {
      grupo: grupoLetra,
      subgrupo: subgrupoReal,
      definicion: ciudadano.clasificacionTexto,
      estadoFicha: estadoReal,
      numeroFicha: fichaReal,
      fuente: fuenteOficial
    },
    resumenBeneficios: {
      totalProgramasAplica: beneficios.length,
      programasPorCategoria: {
        transferencias: beneficios.filter(b => b.categoria === 'Transferencias').length,
        educacion: beneficios.filter(b => b.categoria === 'Educación').length,
        vivienda: beneficios.filter(b => b.categoria === 'Vivienda').length,
        salud: beneficios.filter(b => b.categoria === 'Salud').length,
        adulto_mayor: beneficios.filter(b => b.categoria === 'Adulto Mayor').length
      }
    },
    beneficios,
    meta: {
      fuenteOficial: 'Ventanilla Social — Colombia tiene un plan (DNP)',
      endpointOficial: VENTANILLA_SOCIAL_BASE,
      fechaConsulta: new Date().toISOString(),
      rawSisben: dataSisben,
      rawRui: dataRui
    }
  };
}

/**
 * Catálogo informativo de los 4 grupos del Sisbén IV
 */
function obtenerCatalogoGrupos() {
  const grupos = [
    {
      grupo: 'A',
      titulo: 'Grupo A: Pobreza Extrema',
      rango: 'A1 a A5',
      color: '#ef4444',
      descripcion: 'Población con menor capacidad de generación de ingresos. Hogares en situación de pobreza extrema.',
      beneficiosPrincipales: [
        'Renta Ciudadana (hasta $500.000 COP cada 45 días)',
        'Devolución del IVA priorizada (100% subsidio)',
        'Colombia Mayor prioritario para adultos mayores',
        'Subsidio Mi Casa Ya de hasta 30 SMMLV',
        'Gratuidad total en Educación Superior (Matrícula Cero)',
        'Régimen Subsidiado de Salud sin copagos',
        'Exoneración de cuota de compensación militar'
      ]
    },
    {
      grupo: 'B',
      titulo: 'Grupo B: Pobreza Moderada',
      rango: 'B1 a B7',
      color: '#f97316',
      descripcion: 'Población con mayor capacidad de generación de ingresos que el Grupo A, pero aún en situación de pobreza.',
      beneficiosPrincipales: [
        'Renta Ciudadana (Línea Colombia sin Hambre)',
        'Devolución del IVA (B1 a B4)',
        'Renta Joven para estudiantes SENA y Universidades',
        'Política de Gratuidad en Educación Superior',
        'Subsidio Mi Casa Ya hasta 30 SMMLV',
        'Afiliación subsidiada a Salud'
      ]
    },
    {
      grupo: 'C',
      titulo: 'Grupo C: Población Vulnerable',
      rango: 'C1 a C18',
      color: '#eab308',
      descripcion: 'Población en riesgo de caer en pobreza si sufren pérdidas de ingresos o crisis económicas.',
      beneficiosPrincipales: [
        'Gratuidad en Educación Superior (Matrícula Cero hasta C18)',
        'Subsidio de Vivienda Mi Casa Ya (20 SMMLV)',
        'Subsidios de Mejoramiento de Vivienda',
        'Líneas preferenciales de crédito y sostenimiento ICETEX (C1-C7)',
        'Renta Joven (estudiantes C1)'
      ]
    },
    {
      grupo: 'D',
      titulo: 'Grupo D: No Pobre / No Vulnerable',
      rango: 'D1 a D21',
      color: '#3b82f6',
      descripcion: 'Población que no está en situación de pobreza ni vulnerabilidad.',
      beneficiosPrincipales: [
        'Acceso a formación técnica y profesional del SENA',
        'Fondo Emprender y financiación a emprendedores',
        'Créditos educativos ordinarios ICETEX',
        'Régimen Contributivo de Salud y Cajas de Compensación Familiar'
      ]
    }
  ];

  return {
    grupos,
    endpointOficial: VENTANILLA_SOCIAL_BASE,
    portalNombre: 'Ventanilla Social — Colombia tiene un plan'
  };
}

module.exports = {
  consultarSisben,
  consultarVentanillaSocialDNP,
  calcularBeneficios,
  obtenerCatalogoGrupos,
  getBridgeConfig,
  VENTANILLA_SOCIAL_BASE,
  PROGRAMAS_SOCIALES
};
