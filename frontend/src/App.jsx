import React, { useState, useEffect } from 'react';
import SisbenConsultaPage from './pages/SisbenConsultaPage';
import AuthPage from './pages/AuthPage';
import PlanesModal from './pages/PlanesModal';
import InstruccionesGoldModal from './pages/InstruccionesGoldModal';
import { getCurrentUser, logoutUser, getConsultasHistorial, getUserPlan } from './api/auth.api';
import { VENTANILLA_SOCIAL_URL } from './data/beneficiosData';

export default function App() {
  const [usuario, setUsuario] = useState(() => getCurrentUser());
  const [mostrarHistorial, setMostrarHistorial] = useState(false);
  const [historialItems, setHistorialItems] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [mostrarPlanes, setMostrarPlanes] = useState(false);
  const [programaSeleccionadoGold, setProgramaSeleccionadoGold] = useState(null);

  // Sincronizar cuota y plan en la base de datos cuando hay usuario
  useEffect(() => {
    if (usuario) {
      getUserPlan().then(info => {
        if (info && info.plan) {
          setUsuario(prev => prev ? { ...prev, plan: info.plan } : null);
        }
      }).catch(() => {});
    }
  }, [usuario?.id]);

  const handleAuthSuccess = (user) => {
    setUsuario(user);
  };

  const handleLogout = () => {
    logoutUser();
    setUsuario(null);
    setMostrarHistorial(false);
    setMostrarPlanes(false);
    setProgramaSeleccionadoGold(null);
  };

  const abrirHistorial = async () => {
    setMostrarHistorial(true);
    setCargandoHistorial(true);
    try {
      const data = await getConsultasHistorial();
      if (data && data.historial) {
        setHistorialItems(data.historial);
      }
    } catch (e) {
      console.warn('Error al cargar historial:', e.message);
    } finally {
      setCargandoHistorial(false);
    }
  };

  // Bloqueo estricto: Si no ha iniciado sesión, la pantalla inicial obligatoria es AuthPage
  if (!usuario) {
    return (
      <AuthPage onAuthSuccess={handleAuthSuccess} />
    );
  }

  const esGold = usuario?.plan === 'GOLD';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800 overflow-x-hidden">
      {/* Barra de Navegación Principal Totalmente Responsiva */}
      <nav className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
            {/* Logo y Nombre Institucional */}
            <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-blue-600 to-red-600 flex items-center justify-center font-black text-white text-sm sm:text-base shadow-md">
                🇨🇴
              </div>
              <div>
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white block leading-tight">
                  <span className="inline sm:hidden">Sisbén IV</span>
                  <span className="hidden sm:inline">Sisbén IV &amp; Ventanilla Social</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-400 font-semibold tracking-wider uppercase block">
                  Colombia tiene un plan
                </span>
              </div>
            </div>

            {/* Acciones de Navegación, Planes y Usuario */}
            <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
              {/* Botón de Planes (Gratis / Gold) */}
              <button
                onClick={() => setMostrarPlanes(true)}
                className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-all duration-200 flex items-center space-x-1 hover:scale-105 active:scale-95 ${
                  esGold
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-amber-400 shadow-sm shadow-amber-500/20'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 hover:border-slate-600'
                }`}
                title="Ver y gestionar membresía (Plan Gratis vs Plan Gold)"
              >
                <span>{esGold ? '👑 Gold' : 'Planes'}</span>
              </button>

              {/* Enlace al portal DNP (visible en pantallas medianas y grandes) */}
              <a
                href={VENTANILLA_SOCIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <span>Portal DNP</span>
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>

              {/* Botón de Historial */}
              <button
                onClick={abrirHistorial}
                className="p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all duration-200 flex items-center space-x-1 hover:scale-105 active:scale-95"
                title="Ver historial de consultas en la base de datos"
              >
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="hidden sm:inline">Historial</span>
              </button>

              {/* Indicador de Usuario Activo */}
              <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-xs max-w-[110px] sm:max-w-[140px] truncate">
                <span className={`w-2 h-2 rounded-full shrink-0 ${esGold ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                <span className="font-bold text-slate-200 truncate text-[11px] sm:text-xs">
                  {usuario.nombreCompleto || usuario.nombre || usuario.username}
                </span>
              </div>

              {/* Botón Salir */}
              <button
                onClick={handleLogout}
                className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 text-[11px] sm:text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
                title="Cerrar sesión"
              >
                Salir
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Página de Consulta Principal */}
      <div className="flex-1 w-full">
        <SisbenConsultaPage
          onAbrirPlanes={() => setMostrarPlanes(true)}
          onAbrirGuiaGold={(prog) => setProgramaSeleccionadoGold(prog)}
        />
      </div>

      {/* Modal de Membresías: Plan Gratis vs Plan Gold */}
      {mostrarPlanes && (
        <PlanesModal
          planActual={usuario?.plan || 'GRATIS'}
          onPlanActualizado={(planInfo) => {
            setUsuario((prev) => (prev ? { ...prev, plan: planInfo.plan } : null));
            setMostrarPlanes(false);
          }}
          onClose={() => setMostrarPlanes(false)}
        />
      )}

      {/* Modal de Instrucciones y Acompañamiento VIP Plan Gold */}
      {programaSeleccionadoGold && (
        <InstruccionesGoldModal
          programa={programaSeleccionadoGold}
          onClose={() => setProgramaSeleccionadoGold(null)}
        />
      )}

      {/* Modal de Historial Guardado en Base de Datos */}
      {mostrarHistorial && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="max-w-2xl w-full bg-white rounded-3xl p-4 sm:p-7 shadow-2xl border border-slate-200 animate-slideUp max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7C5 4 4 5 4 7z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h4" />
                  </svg>
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                    Historial de Consultas
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    Consultas guardadas en la base de datos bajo tu cuenta
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMostrarHistorial(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center font-bold hover:scale-105 active:scale-95 transition-all text-sm"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 sm:py-4 space-y-2.5">
              {cargandoHistorial ? (
                <div className="text-center py-8 text-slate-400 text-xs sm:text-sm">
                  Cargando historial de la base de datos...
                </div>
              ) : historialItems.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs sm:text-sm px-4">
                  <p className="font-semibold text-slate-700 text-sm">Aún no tienes consultas guardadas.</p>
                  <p className="text-xs mt-1 text-slate-500">
                    Cada vez que consultes un documento en la plataforma quedará registrado de forma segura.
                  </p>
                </div>
              ) : (
                historialItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:border-slate-300 transition-all"
                  >
                    <div>
                      <span className="font-extrabold text-slate-900 block text-xs sm:text-sm">{item.nombreCiudadano}</span>
                      <span className="text-slate-500 text-[11px]">
                        {item.tipoDocumento} {item.numeroDocumento} • {item.municipio || 'N/A'} {item.departamento ? `(${item.departamento})` : ''}
                      </span>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-800 font-black text-[11px]">
                        Grupo {item.subgrupoSisben || item.grupoSisben || 'N/A'}
                      </span>
                      <span className="text-[10px] text-slate-400">{item.createdAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setMostrarHistorial(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs hover:scale-105 active:scale-95 transition-all"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
