/**
 * Catálogo de Programas y Beneficios Sociales de Colombia
 * Sincronizado con la Ventanilla Social del DNP (https://ventanillasocial.dnp.gov.co/)
 * Incluye instrucciones paso a paso para el Plan Gold
 */

export const VENTANILLA_SOCIAL_URL = 'https://ventanillasocial.dnp.gov.co/';

export const PLANES_CONFIG = {
  GRATIS: {
    id: 'GRATIS',
    nombre: 'Plan Gratis',
    subtitulo: 'Para consultas ocasionales de clasificación',
    precio: '$0 COP',
    periodicidad: 'Para siempre',
    badge: 'Básico',
    consultas: '5 consultas cada 3 meses',
    caracteristicas: [
      '5 consultas oficiales cada 3 meses (90 días)',
      'Clasificación oficial Sisbén IV y RUI en vivo',
      'Listado general de subsidios asignados a tu grupo',
      'Acceso al portal oficial de Ventanilla Social',
      'Historial de tus consultas en la plataforma'
    ],
    noIncluye: [
      'Consultas ilimitadas',
      'Instrucciones paso a paso para postularte a los subsidios',
      'Modelos de cartas y formatos de solicitud para descargar',
      'Acompañamiento guiado y alertas de pago'
    ]
  },
  GOLD: {
    id: 'GOLD',
    nombre: 'Plan Gold',
    subtitulo: 'Acompañamiento integral para acceder a tus beneficios',
    precio: '$19.900 COP',
    periodicidad: 'Trimestral',
    badge: '★ PLAN VIP RECOMENDADO',
    consultas: 'Consultas 100% Ilimitadas',
    caracteristicas: [
      'Consultas ILIMITADAS sin topes ni restricciones',
      'Acompañamiento e instrucciones paso a paso para postularte',
      'Guías detalladas para Renta Ciudadana, Mi Casa Ya, IVA, Renta Joven, etc.',
      'Descarga de formatos, cartas y modelos de solicitud oficiales',
      'Alertas tempranas de aperturas de convocatorias y ciclos de pago',
      'Asistencia personalizada para trámites de reclasificación en Sisbén',
      'Soporte prioritario continuo'
    ]
  }
};

export const GRUPOS_INFO = {
  A: {
    nombre: 'Grupo A: Pobreza Extrema',
    subtitulo: 'Población con menor capacidad de generación de ingresos',
    rango: 'A1 a A5',
    colorPrincipal: '#DC2626',
    gradiente: 'from-rose-600 to-red-700',
    descripcion: 'Hogares en situación de pobreza extrema clasificados del subgrupo A1 al A5. Tienen la más alta prioridad en transferencias monetarias y subsidios integrales del Estado.',
  },
  B: {
    nombre: 'Grupo B: Pobreza Moderada',
    subtitulo: 'Población con mayor capacidad que el Grupo A, pero aún vulnerable',
    rango: 'B1 a B7',
    colorPrincipal: '#EA580C',
    gradiente: 'from-orange-600 to-amber-600',
    descripcion: 'Hogares en condición de pobreza moderada clasificados del B1 al B7. Priorizados en Colombia sin Hambre, Mi Casa Ya, Renta Joven y compensación del IVA.',
  },
  C: {
    nombre: 'Grupo C: Población Vulnerable',
    subtitulo: 'Hogares en riesgo de caer en pobreza ante contingencias económicas',
    rango: 'C1 a C18',
    colorPrincipal: '#D97706',
    gradiente: 'from-amber-600 to-yellow-600',
    descripcion: 'Hogares vulnerables clasificados del C1 al C18. Elegibles para Matrícula Cero, subsidios de vivienda VIS de 20 SMMLV, créditos ICETEX y mejoramiento de vivienda.',
  },
  D: {
    nombre: 'Grupo D: No Pobre / No Vulnerable',
    subtitulo: 'Población sin condiciones de pobreza o vulnerabilidad económica inmediata',
    rango: 'D1 a D21',
    colorPrincipal: '#2563EB',
    gradiente: 'from-blue-600 to-indigo-600',
    descripcion: 'Población no pobre ni vulnerable (D1 al D21). Tienen acceso a la oferta abierta del Estado: cursos técnicos SENA, Fondo Emprender, créditos universitarios y régimen contributivo.',
  }
};

export const LISTA_PROGRAMAS = [
  {
    id: 'renta-cuidado',
    nombre: 'Renta Ciudadana - Valoración del Cuidado',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    monto: 'Hasta $500.000 COP cada 45 días',
    frecuencia: 'Bimestral / Cada 45 días',
    grupos: ['A'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5'],
    prioridad: 'Máxima',
    resumen: 'Garantiza un ingreso digno a madres cabeza de hogar con niños en primera infancia (< 6 años) y personas con discapacidad permanente que requieran cuidador.',
    requisitos: 'Estar en Grupo A1 a A5 del Sisbén IV, con jefatura monoparental e hijos menores de 6 años.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Guía de Aplicación y Cobro: Renta Ciudadana - Valoración del Cuidado',
      pasos: [
        {
          numero: 1,
          titulo: 'Validación de Clasificación Sisbén IV',
          detalle: 'Asegúrate de que tu ficha esté registrada entre los grupos A1 y A5 y que los menores de 6 años aparezcan formalmente como tus hijos o bajo tu custodia legal en la ficha del Sisbén.'
        },
        {
          numero: 2,
          titulo: 'Firma Virtual del Acta de Compromiso y Corresponsabilidad',
          detalle: 'Ingresa a rentaciudadana.prosperidadsocial.gov.co con tu número de cédula y fecha de expedición. Lee y firma electrónicamente el Acta de Compromiso obligatoria del DPS.'
        },
        {
          numero: 3,
          titulo: 'Bancarización y Selección del Método de Pago',
          detalle: 'Para evitar filas y cobros indebidos, activa una cuenta de ahorros en el Banco Agrario o descarga la billetera digital BICO / Movii asociada a tu número celular.'
        },
        {
          numero: 4,
          titulo: 'Cumplimiento de Corresponsabilidades en Salud',
          detalle: 'Lleva a tus hijos menores de 6 años a sus controles de crecimiento y desarrollo en la IPS asignada. El DPS cruza bases de datos con el Ministerio de Salud para autorizar cada ciclo de pago.'
        },
        {
          numero: 5,
          titulo: 'Cobro de la Transferencia',
          detalle: 'Cada 45 días recibirás la notificación SMS. Puedes retirar sin costo en cajeros Servibanca / Banco Agrario o en corresponsales aliados (SuperGIROS / SuRED / Efecty).'
        }
      ],
      documentosRequeridos: [
        'Cédula de ciudadanía física original del titular',
        'Registro civil de nacimiento de cada menor de 6 años',
        'Carné de vacunas y certificación de controles de crecimiento al día',
        'Certificado médico de discapacidad (si aplica línea de cuidado especial)'
      ],
      lineaAtencion: 'Línea gratuita nacional DPS: 01-8000-951100 • WhatsApp oficial: 318 806 7329'
    }
  },
  {
    id: 'renta-hambre',
    nombre: 'Renta Ciudadana - Colombia sin Hambre',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    monto: 'Hasta $500.000 COP por ciclo',
    frecuencia: 'Periódico según DPS',
    grupos: ['A', 'B'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'],
    prioridad: 'Alta',
    resumen: 'Línea de intervención orientada a garantizar seguridad alimentaria en hogares con menores de 18 años.',
    requisitos: 'Clasificación Sisbén Grupo A o Grupo B (B1-B4) con presencia de niños, niñas y adolescentes en el hogar.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Guía de Aplicación: Colombia sin Hambre',
      pasos: [
        {
          numero: 1,
          titulo: 'Cruce de Hogar con Menores de Edad',
          detalle: 'Verifica que todos los menores entre 6 y 17 años estén matriculados en una institución educativa formal y registrados en el SIMAT.'
        },
        {
          numero: 2,
          titulo: 'Firma de Acta de Corresponsabilidad',
          detalle: 'Al igual que la línea de cuidado, ingresa al portal del DPS para formalizar la vinculación familiar al programa.'
        },
        {
          numero: 3,
          titulo: 'Modalidad de Giro o Abono a Cuenta',
          detalle: 'Verifica en el portal del Banco Agrario si te fue asignado abono en cuenta bancaria o giro en corresponsal bancario.'
        }
      ],
      documentosRequeridos: [
        'Documentos de identidad de todos los integrantes del hogar',
        'Certificados de matrícula escolar vigentes'
      ],
      lineaAtencion: 'DPS Nacional: 01-8000-951100'
    }
  },
  {
    id: 'devolucion-iva',
    nombre: 'Compensación del IVA (Devolución del IVA)',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Transferencias',
    monto: '$100.000 COP por ciclo',
    frecuencia: 'Bimestral',
    grupos: ['A', 'B'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'],
    prioridad: 'Alta',
    resumen: 'Alivia el impacto del impuesto a las ventas en los bienes y servicios de primera necesidad para familias de menores recursos.',
    requisitos: 'Pertenecer al Grupo A o B (subgrupos 1 a 4). Sin duplicidad con otras transferencias no compatibles.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Instrucciones para Cobro de Devolución del IVA',
      pasos: [
        {
          numero: 1,
          titulo: 'Consulta de Programación de Giros',
          detalle: 'Ingresa a devolucioniva.prosperidadsocial.gov.co con tu número de cédula para consultar si estás activo en el ciclo vigente.'
        },
        {
          numero: 2,
          titulo: 'No requiere inscripciones intermedias',
          detalle: 'La selección se realiza de forma automática por cruce de bases de datos del Sisbén IV y Registro Universal de Ingresos (RUI). No pagues a intermediarios.'
        },
        {
          numero: 3,
          titulo: 'Cobro en Punto Autorizado',
          detalle: 'Preséntate con tu cédula original en el operador asignado (SuperGIROS / SuRED o Banco Agrario).'
        }
      ],
      documentosRequeridos: [
        'Cédula de ciudadanía física original'
      ],
      lineaAtencion: 'Atención DPS: Conmutador (601) 5142060'
    }
  },
  {
    id: 'colombia-mayor',
    nombre: 'Programa Colombia Mayor',
    entidad: 'Prosperidad Social & MinTrabajo',
    categoria: 'Adulto Mayor',
    monto: '$80.000 a $225.000 COP mensuales',
    frecuencia: 'Mensual',
    grupos: ['A', 'B', 'C'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1'],
    prioridad: 'Alta',
    resumen: 'Protección económica y social a adultos mayores en desamparo o pobreza que no cuentan con pensión ni ingresos fijos.',
    requisitos: 'Ser colombiano, tener mínimo 54 años (mujeres) o 59 años (hombres), y Sisbén hasta C1.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Guía de Inscripción Presencial: Colombia Mayor',
      pasos: [
        {
          numero: 1,
          titulo: 'Verificar Requisito de Edad',
          detalle: 'Mujeres: mínimo 54 años cumplidos. Hombres: mínimo 59 años cumplidos. Residencia en territorio nacional durante los últimos 10 años.'
        },
        {
          numero: 2,
          titulo: 'Postulación en la Alcaldía Municipal',
          detalle: 'Acércate a la Oficina del Adulto Mayor de la Alcaldía de tu municipio de residencia con tu cédula y fotocopia ampliada al 150%.'
        },
        {
          numero: 3,
          titulo: 'Diligenciamiento de Ficha de Priorización',
          detalle: 'El funcionario municipal verificará tu clasificación Sisbén (hasta C1) y registrará la postulación en el sistema oficial del DPS.'
        },
        {
          numero: 4,
          titulo: 'Asignación de Cupo por Lista de Espera',
          detalle: 'Los cupos se liberan periódicamente por orden de prioridad. Adultos mayores de 80 años reciben prioridad inmediata con subsidio incrementado de $225.000 COP.'
        }
      ],
      documentosRequeridos: [
        'Cédula de ciudadanía original',
        'Fotocopia de la cédula ampliada al 150%',
        'Certificado de residencia municipal'
      ],
      lineaAtencion: 'Oficinas del Adulto Mayor en las Alcaldías Municipales'
    }
  },
  {
    id: 'renta-joven',
    nombre: 'Renta Joven',
    entidad: 'Prosperidad Social (DPS)',
    categoria: 'Educación',
    monto: '$200.000 a $400.000 COP por ciclo académico',
    frecuencia: 'Por periodo académico',
    grupos: ['A', 'B', 'C'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1'],
    prioridad: 'Media-Alta',
    resumen: 'Incentivo monetario para jóvenes entre 14 y 28 años que cursan estudios técnicos, tecnológicos o universitarios en SENA o Universidades Públicas.',
    requisitos: 'Edad entre 14 y 28 años, bachiller, clasificado en Sisbén A, B o C1 y matrícula activa en IES/SENA.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Instrucciones para Postularse a Renta Joven',
      pasos: [
        {
          numero: 1,
          titulo: 'Matrícula Académica Vigente',
          detalle: 'Estar matriculado en un programa de formación técnica o tecnológica en el SENA o en un pregrado de las Instituciones de Educación Superior públicas asociadas.'
        },
        {
          numero: 2,
          titulo: 'Pre-registro en la Plataforma Renta Joven',
          detalle: 'Durante las convocatorias semestrales del DPS, diligencia el formulario en línea con tu documento, datos de contacto y datos académicos.'
        },
        {
          numero: 3,
          titulo: 'Apertura de Cuenta DaviPlata',
          detalle: 'Descarga y activa DaviPlata en tu celular con el mismo número reportado en la postulación para recibir los abonos por matrícula y permanencia.'
        }
      ],
      documentosRequeridos: [
        'Documento de identidad (cédula o tarjeta de identidad)',
        'Diploma o acta de grado de bachiller',
        'Recibo de matrícula o certificación de estudiante activo'
      ],
      lineaAtencion: 'Portal Renta Joven DPS: prosperidadsocial.gov.co'
    }
  },
  {
    id: 'matricula-cero',
    nombre: 'Política de Gratuidad en Educación Superior (Puedo Estudiar)',
    entidad: 'Ministerio de Educación Nacional',
    categoria: 'Educación',
    monto: '100% Cubrimiento de Matrícula',
    frecuencia: 'Semestral permanente',
    grupos: ['A', 'B', 'C'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15', 'C16', 'C17', 'C18'],
    prioridad: 'Elegible Universal',
    resumen: 'Financiación del 100% de la matrícula académica de pregrado en las 64 Instituciones de Educación Superior públicas del país.',
    requisitos: 'Estar matriculado en un pregrado de IES pública y pertenecer a los grupos A, B o C del Sisbén IV.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Paso a Paso: Gratuidad Total en Educación Superior (Matrícula Cero)',
      pasos: [
        {
          numero: 1,
          titulo: 'Admisión en Universidad o IES Pública',
          detalle: 'Preséntate y sé admitido en cualquier programa de pregrado (técnico profesional, tecnólogo o universitario) en una de las 64 IES públicas de Colombia.'
        },
        {
          numero: 2,
          titulo: 'Reporte Automático por la Universidad',
          detalle: 'Al momento de liquidar tu matrícula, la universidad cruza tus datos con el Ministerio de Educación y el Sisbén IV. No tienes que postularte en ninguna página externa.'
        },
        {
          numero: 3,
          titulo: 'Exención del 100% en el Recibo de Pago',
          detalle: 'El recibo saldrá con valor de matrícula en $0 COP. Solo pagas costos menores administrativos o de seguro estudiantil fijados por la institución.'
        }
      ],
      documentosRequeridos: [
        'Documento de identidad válido',
        'Comprobante de admisión en la IES pública',
        'Registro de Sisbén IV vigente (Grupos A, B o C)'
      ],
      lineaAtencion: 'Ministerio de Educación Nacional: mineducacion.gov.co'
    }
  },
  {
    id: 'mi-casa-ya',
    nombre: 'Mi Casa Ya (Subsidio Cuota Inicial + Tasa)',
    entidad: 'Ministerio de Vivienda',
    categoria: 'Vivienda',
    monto: 'Hasta 30 SMMLV ($39.000.000+) + Cobertura de tasa',
    frecuencia: 'Pago único a escrituración',
    grupos: ['A', 'B', 'C'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'],
    prioridad: 'Alta',
    resumen: 'Facilita la compra de vivienda de interés social (VIS) o prioritaria (VIP) nueva en zona urbana o rural mediante subsidio a la cuota inicial.',
    requisitos: 'Grupo A1-B7 reciben 30 SMMLV; C1-C8 reciben 20 SMMLV. No ser propietario de vivienda y contar con crédito aprobado.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Ruta de Postulación a Mi Casa Ya (Subsidio de Vivienda)',
      pasos: [
        {
          numero: 1,
          titulo: 'Selección de la Vivienda VIS o VIP',
          detalle: 'Elige un proyecto de vivienda nueva de Interés Social (VIS: valor hasta 135 o 150 SMMLV) que cuente con preventa o fecha de entrega estimada.'
        },
        {
          numero: 2,
          titulo: 'Solicitud de Crédito o Leasing Habitacional',
          detalle: 'Acércate a una entidad bancaria, cooperativa o al Fondo Nacional del Ahorro (FNA) para tramitar la aprobación previa del crédito.'
        },
        {
          numero: 3,
          titulo: 'Postulación en Plataforma MinVivienda',
          detalle: 'El banco o entidad financiera es quien postula formalmente a tu hogar a la plataforma de Mi Casa Ya con tu código Sisbén.'
        },
        {
          numero: 4,
          titulo: 'Asignación del Subsidio',
          detalle: 'Grupos A1 a B7 reciben hasta 30 SMMLV (más de $39 millones COP) para la cuota inicial. Grupos C1 a C8 reciben 20 SMMLV. Además, recibes entre 4 y 5 puntos porcentuales de cobertura en la tasa de interés durante los primeros 7 años del crédito.'
        }
      ],
      documentosRequeridos: [
        'Certificado de ingresos / Declaración o desprendibles de pago',
        'Carta de aprobación de crédito hipotecario vigente',
        'Certificado de no tener propiedad inmueble en Colombia',
        'Ficha de clasificación Sisbén IV'
      ],
      lineaAtencion: 'Ministerio de Vivienda: minvivienda.gov.co'
    }
  },
  {
    id: 'salud-subsidiada',
    nombre: 'Régimen Subsidiado en Salud (ADRES)',
    entidad: 'Ministerio de Salud / ADRES',
    categoria: 'Salud',
    monto: '100% Cobertura integral de salud sin copagos',
    frecuencia: 'Permanente',
    grupos: ['A', 'B', 'C'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'C1', 'C2', 'C3'],
    prioridad: 'Vital',
    resumen: 'Garantiza atención médica preventiva, hospitalaria, quirúrgica y medicamentos sin copagos para grupos de pobreza extrema y moderada.',
    requisitos: 'No contar con capacidad de pago o vinculación laboral contributiva. Clasificación Sisbén A, B o C temprano.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Afiliación Inmediata al Régimen Subsidiado',
      pasos: [
        {
          numero: 1,
          titulo: 'Elección de la EPS Subsidiada',
          detalle: 'Selecciona una EPS con presencia en tu municipio (ej. Nueva EPS, Coosalud, Mutual Ser, Capital Salud, etc.).'
        },
        {
          numero: 2,
          titulo: 'Diligenciamiento del Formulario Único de Afiliación',
          detalle: 'Acércate a la oficina de atención al usuario de la EPS elegida o a la Secretaría de Salud de tu municipio con los documentos de identidad de tu núcleo familiar.'
        },
        {
          numero: 3,
          titulo: 'Activación en Base de Datos BDUA / ADRES',
          detalle: 'La EPS valida tu Sisbén IV y activa tu derecho a citas médicas, odontología, hospitalización y medicamentos sin cobro de copagos catastróficos para grupos A y B.'
        }
      ],
      documentosRequeridos: [
        'Documentos de identidad de todos los miembros del hogar',
        'Formulario Único de Afiliación diligenciado'
      ],
      lineaAtencion: 'ADRES Consulta BDUA: adres.gov.co'
    }
  },
  {
    id: 'libreta-militar',
    nombre: 'Exención de Cuota de Compensación Militar',
    entidad: 'Ejército Nacional de Colombia',
    categoria: 'Trámites',
    monto: '100% Exoneración arancelaria',
    frecuencia: 'Única vez',
    grupos: ['A', 'B'],
    subgrupos: ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7'],
    prioridad: 'Derecho Legal',
    resumen: 'Exonera del pago de la cuota de compensación militar a los jóvenes clasificados en situación de pobreza.',
    requisitos: 'Varones mayores de 18 años clasificados en Grupo A o Grupo B del Sisbén IV.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Trámite de Exoneración de Cuota Militar con Sisbén',
      pasos: [
        {
          numero: 1,
          titulo: 'Inscripción en libreta-militar.mil.co',
          detalle: 'Crea tu usuario y sube tu cédula y fotografía con fondo azul.'
        },
        {
          numero: 2,
          titulo: 'Presentación de Certificado de Sisbén',
          detalle: 'Descarga tu certificado de Sisbén Grupo A o B y adjúntalo en la pestaña de causal de exoneración por condición socioeconómica.'
        },
        {
          numero: 3,
          titulo: 'Expedición de la Tarjeta Militar Digital',
          detalle: 'La zona militar expide la resolución de exención total de cobro y podrás descargar tu tarjeta militar sin pagar compensación pecuniaria.'
        }
      ],
      documentosRequeridos: [
        'Cédula de ciudadanía del solicitante',
        'Certificado de Sisbén IV oficial descargado del DNP',
        'Fotografía 3x4 fondo azul'
      ],
      lineaAtencion: 'Comando de Reclutamiento: reclutamiento.mil.co'
    }
  },
  {
    id: 'sena-fondo-emprender',
    nombre: 'SENA Formación Titulada & Fondo Emprender',
    entidad: 'Servicio Nacional de Aprendizaje (SENA)',
    categoria: 'Educación y Empleo',
    monto: 'Hasta $90.000.000 COP condonables para emprendimientos',
    frecuencia: 'Convocatorias abiertas',
    grupos: ['A', 'B', 'C', 'D'],
    subgrupos: null,
    prioridad: 'Abierto a todos',
    resumen: 'Capacitación profesional tecnológica gratuita y acceso a capital semilla para planes de negocio formulados con asesoría SENA.',
    requisitos: 'Ser colombiano o extranjero con estatus migratorio regular. Acceso general con puntos adicionales por Sisbén A/B.',
    enlaceOficial: VENTANILLA_SOCIAL_URL,
    guiaPostulacionGold: {
      titulo: 'Ruta para Formulación y Acceso a Capital Semilla',
      pasos: [
        {
          numero: 1,
          titulo: 'Inscripción en Centro de Desarrollo Empresarial SENA',
          detalle: 'Presenta tu idea de negocio en la sede SENA más cercana o a través de fondoemprender.com.'
        },
        {
          numero: 2,
          titulo: 'Acompañamiento de un Gestor Empresarial',
          detalle: 'Recibirás asesoría técnica gratuita para estructurar tu plan financiero, modelo Canvas y estudio de mercado.'
        },
        {
          numero: 3,
          titulo: 'Postulación a Convocatoria Nacional',
          detalle: 'Al ser evaluado favorablemente, recibes hasta $90 millones de capital inicial que se condona 100% al generar los empleos formales pactados.'
        }
      ],
      documentosRequeridos: [
        'Documento de identidad',
        'Plan de negocio estructurado con el gestor SENA'
      ],
      lineaAtencion: 'SENA Nacional: sena.edu.co'
    }
  }
];

export function obtenerBeneficiosPorGrupo(grupo, subgrupo) {
  const g = (grupo || 'D').toUpperCase();
  const sub = (subgrupo || `${g}1`).toUpperCase();

  return LISTA_PROGRAMAS.filter(programa => {
    if (programa.grupos.includes(g)) {
      if (!programa.subgrupos || programa.subgrupos.includes(sub)) {
        return true;
      }
    }
    return false;
  }).map(p => {
    let estado = 'Elegible';
    if (g === 'A') {
      estado = p.categoria === 'Transferencias' ? 'Priorizado / Activo' : 'Elegible Directo';
    } else if (g === 'B') {
      estado = 'Elegible Focalizado';
    } else if (g === 'C') {
      estado = 'Elegible por Convocatoria';
    } else {
      estado = 'Oferta General';
    }
    return {
      ...p,
      estadoCalculado: estado
    };
  });
}
