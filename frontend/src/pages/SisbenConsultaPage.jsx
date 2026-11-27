import React, { useState, useEffect } from 'react';
import {
  consultarCiudadanoSisben,
  VENTANILLA_SOCIAL_ENDPOINT,
  VENTANILLA_SOCIAL_URL
} from '../api/sisben.api';
import {
  GRUPOS_INFO,
  obtenerBeneficiosPorGrupo
} from '../data/beneficiosData';
import { getCurrentUser, getUserPlan } from '../api/auth.api';

export default function SisbenConsultaPage({ onAbrirPlanes, onAbrirGuiaGold }) {
  const [tipoDocumento, setTipoDocumento] = useState('CC');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('Todos');
  const [grupoExplorador, setGrupoExplorador] = useState('A');
  const [planInfo, setPlanInfo] = useState(null);

  // Cargar estado del plan del usuario al inicio
  useEffect(() => {
    cargarInfoPlan();
  }, []);

  const cargarInfoPlan = async () => {
    const user = getCurrentUser();
    if (user) {
      const info = await getUserPlan();
      setPlanInfo(info);
    } else {
      setPlanInfo({
        plan: 'GRATIS',
        esGold: false,
        consultasRestantes: 5,
        maxConsultasTrimestre: 5
      });
    }
  };

  // Ejecutar consulta oficial contra Ventanilla Social DNP
  const realizarConsulta = async (e) => {
    if (e) e.preventDefault();
    const cleanDoc = (numeroDocumento || '').trim();
    if (!cleanDoc) {
      setError('Por favor ingresa un número de identificación válido.');
      return;
    }

    // Validación preventiva de cuota en Plan Gratis
    if (planInfo && !planInfo.esGold && planInfo.consultasRestantes <= 0) {
      setError('Has alcanzado el límite de 5 consultas cada 3 meses de tu Plan Gratis.');
      if (onAbrirPlanes) onAbrirPlanes();
      return;
    }

    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      const data = await consultarCiudadanoSisben(tipoDocumento, cleanDoc);
      setResultado(data);
      if (data?.clasificacion?.grupo) {
        setGrupoExplorador(data.clasificacion.grupo);
      }
      if (data?.planInfo) {
        setPlanInfo(data.planInfo);
      } else {
        cargarInfoPlan();
      }
    } catch (err) {
      setError(err.message || 'No fue posible consultar el registro en la Ventanilla Social del DNP.');
    } finally {
      setCargando(false);
    }
  };

  // Filtrado de beneficios por categoría
  const beneficiosFiltrados = resultado?.beneficios?.filter(b => {
    if (categoriaSeleccionada === 'Todos') return true;
    if (categoriaSeleccionada === 'Transferencias') return b.categoria === 'Transferencias';
    if (categoriaSeleccionada === 'Educación') return b.categoria.includes('Educación');
    if (categoriaSeleccionada === 'Vivienda') return b.categoria === 'Vivienda';
    if (categoriaSeleccionada === 'Salud') return b.categoria === 'Salud';
    if (categoriaSeleccionada === 'Adulto Mayor') return b.categoria === 'Adulto Mayor';
    return true;
  }) || [];

  const grupoInfo = resultado?.clasificacion?.grupo ? GRUPOS_INFO[resultado.clasificacion.grupo] : null;
  const esGold = planInfo?.esGold || planInfo?.plan === 'GOLD';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans flex flex-col overflow-x-hidden">
      {/* Barra Superior Institucional Minimalista */}
      <div className="bg-slate-900 text-slate-200 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between text-[11px] sm:text-xs">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-semibold text-slate-100">República de Colombia • DNP</span>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <span className="text-slate-400 hidden md:inline">Endpoint Oficial:</span>
            <a
              href={VENTANILLA_SOCIAL_ENDPOINT || 'https://ventanillasocial.dnp.gov.co/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all font-mono text-[10px] sm:text-[11px]"
            >
              <span className="hidden sm:inline">ventanillasocial.dnp.gov.co</span>
              <span className="inline sm:hidden">DNP Oficial</span>
              <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Hero Header Limpio (Totalmente Adaptable a Móviles) */}
      <div className="bg-slate-900 text-white pt-6 sm:pt-10 pb-12 sm:pb-16 px-3 sm:px-4 text-center border-b border-slate-800">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-white mb-2 sm:mb-3 leading-tight">
            Consulta de Clasificación Sisbén IV &amp; Beneficios
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed px-2">
            Consulta directa en la base de datos de la <strong>Ventanilla Social del DNP</strong>. Conoce tu grupo socioeconómico y los programas a los que tu hogar tiene derecho.
          </p>

          {/* Indicador de Cuota y Plan del Usuario */}
          <div className="mt-4 sm:mt-6 inline-flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-1.5 px-3.5 sm:px-4 rounded-2xl bg-slate-800/90 border border-slate-700 text-xs shadow-md max-w-full">
            {esGold ? (
              <div className="flex items-center space-x-2 text-amber-300 font-bold">
                <span className="text-sm">👑</span>
                <span>Plan Gold Activo • Consultas Ilimitadas &amp; Acompañamiento VIP</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-slate-300 text-center">
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                <span>Plan Gratis: <strong>{planInfo?.consultasRestantes ?? 5} de 5</strong> consultas restantes</span>
                <span className="text-slate-500 hidden sm:inline">•</span>
                <button
                  onClick={onAbrirPlanes}
                  className="text-amber-400 hover:text-amber-300 font-bold hover:underline transition-all flex items-center space-x-1"
                >
                  <span>Obtener Consultas Ilimitadas (Gold)</span>
                  <span>→</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contenedor Flotante de Consulta (Inicio Limpio) */}
      <main className="max-w-5xl w-full mx-auto px-3 sm:px-4 -mt-6 sm:-mt-8 pb-16 sm:pb-20 flex-1 relative z-10">
        {/* Formulario de Consulta Limpio */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200 p-4 sm:p-8 backdrop-blur-lg transition-all hover:shadow-2xl">
          <form onSubmit={realizarConsulta} className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-end">
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Tipo de Documento
              </label>
              <select
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value)}
                className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all shadow-sm text-base sm:text-sm"
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="TI">Tarjeta de Identidad (TI)</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PPT">Permiso por Protección Temporal (PPT)</option>
                <option value="RC">Registro Civil (RC)</option>
                <option value="PA">Pasaporte (PA)</option>
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Número de Identificación
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={numeroDocumento}
                  onChange={(e) => setNumeroDocumento(e.target.value)}
                  placeholder="Digita tu número de documento"
                  className="w-full px-3.5 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all shadow-sm text-base sm:text-sm"
                />
                {numeroDocumento && (
                  <button
                    type="button"
                    onClick={() => setNumeroDocumento('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={cargando}
                className="w-full py-3.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold tracking-wide shadow-lg shadow-blue-700/25 transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center space-x-2 disabled:opacity-60 text-sm"
              >
                {cargando ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Consultando...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <span>Consultar</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Mensajes de Error o Límite de Cuota */}
          {error && (
            <div className="mt-4 sm:mt-5 p-3.5 sm:p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm animate-fadeIn">
              <div className="flex items-start space-x-2.5">
                <svg className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <strong className="block font-bold">Aviso del Sistema:</strong>
                  <span>{error}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end shrink-0">
                <button
                  onClick={onAbrirPlanes}
                  className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-all shadow text-center"
                >
                  👑 Ver Plan Gold (Ilimitado)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sección de Resultados Animada y Responsiva */}
        {resultado && resultado.ciudadano && (
          <div className="mt-6 sm:mt-8 space-y-6 sm:space-y-8 animate-slideUp">
            {/* Tarjeta Hero del Resultado */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200 overflow-hidden">
              <div className="p-4 sm:p-8 bg-slate-900 text-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
                  {/* Badge de Grupo y Datos Principales */}
                  <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-5">
                    <div className="relative shrink-0">
                      <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br ${grupoInfo?.gradiente || 'from-blue-600 to-indigo-600'} flex flex-col items-center justify-center text-white font-black shadow-lg shadow-black/30 border border-white/20 transition-transform duration-300 hover:scale-105`}>
                        <span className="text-[9px] sm:text-[10px] uppercase tracking-widest text-white/80">Grupo</span>
                        <span className="text-3xl sm:text-4xl">{resultado.clasificacion.subgrupo || resultado.clasificacion.grupo}</span>
                      </div>
                      <span className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded-md bg-emerald-500 text-white text-[9px] sm:text-[10px] font-bold uppercase shadow">
                        {resultado.ciudadano.estado || 'Vigente'}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center justify-center sm:justify-start space-x-2 mb-1">
                        <span className="text-xs uppercase font-bold tracking-wider text-blue-400">
                          {resultado.clasificacion.fuente || 'Ventanilla Social DNP'}
                        </span>
                        {resultado.clasificacion.numeroFicha && (
                          <>
                            <span className="text-slate-500">•</span>
                            <span className="text-xs text-slate-400 truncate max-w-[140px] sm:max-w-none">
                              Ficha: {resultado.clasificacion.numeroFicha}
                            </span>
                          </>
                        )}
                      </div>
                      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white uppercase tracking-tight break-words">
                        {resultado.ciudadano.nombreCompleto}
                      </h2>
                      <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
                        {resultado.clasificacion.definicion}
                      </p>
                    </div>
                  </div>

                  {/* Acciones Rápidas */}
                  <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 w-full md:w-auto">
                    <a
                      href={VENTANILLA_SOCIAL_ENDPOINT}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 transition-all shadow"
                    >
                      <span>Validar en Portal DNP</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                    <button
                      onClick={() => window.print()}
                      className="w-full px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center space-x-2 border border-slate-700 transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      <span>Imprimir Certificado</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Ficha Resumen Adaptable */}
              <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 bg-slate-50 border-t border-slate-200 text-xs sm:text-sm">
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold uppercase">Documento</span>
                  <strong className="text-slate-800 block truncate">{resultado.ciudadano.tipoDocumento} - {resultado.ciudadano.numeroDocumento}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold uppercase">Ubicación Encuesta</span>
                  <strong className="text-slate-800 block truncate">
                    {resultado.ciudadano.municipio || 'N/A'}{resultado.ciudadano.departamento ? ` (${resultado.ciudadano.departamento})` : ''}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold uppercase">Fecha Consulta</span>
                  <strong className="text-slate-800 block">{resultado.ciudadano.fechaConsulta}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px] font-semibold uppercase">Fuente Oficial</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800">
                    ● {resultado.ciudadano.fuenteRegistro || 'DNP Oficial'}
                  </span>
                </div>
              </div>
            </div>

            {/* SECCIÓN DE BENEFICIOS SOCIALES DISPONIBLES */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200 p-4 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-6 border-b border-slate-200 gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-1">
                    Focalización Social DNP
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                    Beneficios Oficiales para tu Grupo ({resultado.clasificacion.subgrupo || resultado.clasificacion.grupo})
                  </h3>
                  <p className="text-slate-500 text-xs sm:text-sm mt-1">
                    Tu hogar califica o se encuentra priorizado en los siguientes <strong>{resultado.beneficios.length} programas sociales</strong>:
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                  <span className="text-3xl sm:text-4xl font-black text-blue-700">{resultado.beneficios.length}</span>
                  <div className="text-[11px] sm:text-xs text-slate-500 leading-tight">
                    <strong className="text-slate-800 block">Subsidios</strong>
                    <span>Habilitados</span>
                  </div>
                </div>
              </div>

              {/* Filtros de Categorías (Desplazables horizontalmente en celular) */}
              <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto py-4 sm:py-5 gap-2 -mx-2 px-2 sm:mx-0 sm:px-0">
                {['Todos', 'Transferencias', 'Educación', 'Vivienda', 'Salud', 'Adulto Mayor'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoriaSeleccionada(cat)}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 shrink-0 ${
                      categoriaSeleccionada === cat
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Tarjetas de Beneficios */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                {beneficiosFiltrados.map((beneficio) => (
                  <div
                    key={beneficio.id}
                    className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 truncate max-w-[200px]">
                          {beneficio.entidad}
                        </span>
                        <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                          {beneficio.estadoCalculado || 'Elegible'}
                        </span>
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-slate-900 mb-2">
                        {beneficio.nombre}
                      </h4>

                      <div className="p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center space-x-2 text-slate-800">
                        <svg className="w-5 h-5 flex-shrink-0 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div className="text-xs">
                          <span className="font-semibold block text-slate-500 text-[11px]">Monto o Cobertura:</span>
                          <span className="font-extrabold text-slate-900">{beneficio.monto}</span>
                        </div>
                      </div>

                      <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {beneficio.descripcion || beneficio.resumen}
                      </p>

                      {beneficio.requisitos && (
                        <div className="mt-2.5 text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <strong className="text-slate-700">Requisito clave:</strong> {beneficio.requisitos}
                        </div>
                      )}
                    </div>

                    {/* Botón de Instrucciones de Postulación: Gold vs Gratis */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                      {beneficio.guiaPostulacionGold ? (
                        esGold ? (
                          <button
                            type="button"
                            onClick={() => onAbrirGuiaGold && onAbrirGuiaGold(beneficio)}
                            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-1.5"
                          >
                            <span>👑</span>
                            <span>Ver Guía e Instrucciones VIP</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={onAbrirPlanes}
                            className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs hover:scale-105 active:scale-95 transition-all flex items-center justify-center space-x-1.5"
                          >
                            <span>🔒</span>
                            <span>Instrucciones para Aplicar (Plan Gold)</span>
                          </button>
                        )
                      ) : null}

                      <a
                        href={beneficio.urlOficial || VENTANILLA_SOCIAL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-800 font-bold hover:underline text-center sm:text-right py-1"
                      >
                        Portal Oficial →
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* MATRIZ COMPARATIVA DE TODOS LOS GRUPOS SISBEN IV */}
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200 p-4 sm:p-8">
              <div className="mb-4 sm:mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-1">
                  Guía Integral
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                  ¿A qué grupos beneficia el Sisbén IV en Colombia?
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm mt-1">
                  Toca cada grupo para conocer su rango y los subsidios asignados por la Ventanilla Social:
                </p>
              </div>

              {/* Botones de Grupos A, B, C, D */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
                {Object.entries(GRUPOS_INFO).map(([key, info]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setGrupoExplorador(key)}
                    className={`p-3 sm:p-4 rounded-2xl border text-left transition-all duration-200 hover:scale-105 active:scale-95 ${
                      grupoExplorador === key
                        ? 'bg-slate-900 text-white border-slate-900 shadow-lg'
                        : 'bg-slate-50 hover:bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1 sm:mb-2">
                      <span className={`text-lg sm:text-xl font-black ${grupoExplorador === key ? 'text-blue-400' : 'text-blue-700'}`}>
                        Grupo {key}
                      </span>
                      <span className="text-[9px] sm:text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-200/50">
                        {info.rango}
                      </span>
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold truncate opacity-90">
                      {info.nombre.split(':')[1]}
                    </div>
                  </button>
                ))}
              </div>

              {/* Detalle del Grupo Seleccionado en el Explorador */}
              {grupoExplorador && (
                <div className="p-4 sm:p-6 rounded-2xl bg-slate-50 border border-slate-200 animate-fadeIn">
                  <div className="flex items-center space-x-2.5 sm:space-x-3 mb-2">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-700 text-white font-black text-xs sm:text-sm">
                      {GRUPOS_INFO[grupoExplorador].rango}
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                      {GRUPOS_INFO[grupoExplorador].nombre}
                    </h4>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm mb-4">
                    {GRUPOS_INFO[grupoExplorador].descripcion}
                  </p>

                  <h5 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                    Subsidios habilitados para el Grupo {grupoExplorador}:
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                    {obtenerBeneficiosPorGrupo(grupoExplorador, `${grupoExplorador}1`).map((prog) => (
                      <div
                        key={prog.id}
                        className="p-3 rounded-xl bg-white border border-slate-200 flex items-start space-x-2.5 shadow-sm"
                      >
                        <span className="text-emerald-600 font-bold text-base leading-none">✓</span>
                        <div>
                          <strong className="text-slate-800 block">{prog.nombre}</strong>
                          <span className="text-slate-500 text-[11px] sm:text-xs">{prog.monto} • {prog.entidad}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer Minimalista Institucional */}
      <footer className="bg-slate-900 text-slate-400 py-8 sm:py-10 px-4 border-t border-slate-800 text-xs mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="font-bold text-slate-200 text-sm mb-1">
              Sisbén IV &amp; Ventanilla Social — Colombia
            </p>
            <p className="text-slate-400 text-xs">
              Departamento Nacional de Planeación (DNP) • Base de datos SQLite
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1">
            <span className="text-slate-400">Canal oficial institucional:</span>
            <a
              href="https://ventanillasocial.dnp.gov.co/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 font-semibold underline text-xs"
            >
              ventanillasocial.dnp.gov.co
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
