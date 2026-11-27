import React, { useState } from 'react';
import { PLANES_CONFIG } from '../data/beneficiosData';
import { cambiarPlan } from '../api/auth.api';

export default function PlanesModal({ planActual = 'GRATIS', onPlanActualizado, onClose }) {
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);

  const esGold = planActual.toUpperCase() === 'GOLD';

  const handleSeleccionarPlan = async (nuevoPlan) => {
    if (nuevoPlan.toUpperCase() === planActual.toUpperCase()) {
      return;
    }

    setCargando(true);
    setError(null);
    setMensaje(null);

    try {
      const data = await cambiarPlan(nuevoPlan);
      setMensaje(data.mensaje);
      setTimeout(() => {
        if (onPlanActualizado) {
          onPlanActualizado(data.planInfo);
        }
      }, 700);
    } catch (err) {
      setError(err.message || 'Error al actualizar el plan en la base de datos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto font-sans animate-fadeIn">
      <div className="max-w-4xl w-full bg-slate-900 rounded-3xl p-4 sm:p-8 border border-slate-800 shadow-2xl text-white relative animate-slideUp my-4 sm:my-8 max-h-[92vh] overflow-y-auto">
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-5 sm:right-5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs sm:text-sm transition-all hover:scale-105 active:scale-95 z-10"
        >
          ✕
        </button>

        {/* Encabezado */}
        <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8 pt-2 sm:pt-0">
          <span className="text-[11px] sm:text-xs uppercase font-bold tracking-wider text-blue-400 block mb-1.5">
            Membresías y Acceso Oficial
          </span>
          <h2 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
            Elige el plan ideal para tu hogar
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2 px-2">
            Compara el Plan Gratis y el Plan Gold para acceder a consultas ilimitadas y el acompañamiento profesional para postularte a los subsidios.
          </p>
        </div>

        {/* Notificaciones */}
        {mensaje && (
          <div className="mb-4 sm:mb-6 p-3.5 sm:p-4 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs sm:text-sm text-center font-bold animate-fadeIn">
            ✓ {mensaje}
          </div>
        )}
        {error && (
          <div className="mb-4 sm:mb-6 p-3.5 sm:p-4 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs sm:text-sm text-center font-bold animate-fadeIn">
            ⚠ {error}
          </div>
        )}

        {/* Comparativa de Tarjetas (60-30-10) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* TARJETA PLAN GRATIS */}
          <div className={`p-4 sm:p-7 rounded-2xl sm:rounded-3xl border transition-all duration-300 flex flex-col justify-between ${
            !esGold
              ? 'bg-slate-800/90 border-blue-500/60 ring-2 ring-blue-500/20 shadow-xl'
              : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300 text-[11px] sm:text-xs font-bold uppercase">
                  {PLANES_CONFIG.GRATIS.badge}
                </span>
                {!esGold && (
                  <span className="text-[11px] sm:text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20">
                    Plan Activo
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white">{PLANES_CONFIG.GRATIS.nombre}</h3>
              <p className="text-slate-400 text-xs mt-0.5">{PLANES_CONFIG.GRATIS.subtitulo}</p>

              <div className="my-4 sm:my-5 pb-4 sm:pb-5 border-b border-slate-700">
                <span className="text-2xl sm:text-4xl font-black text-white">$0 COP</span>
                <span className="text-slate-400 text-xs ml-2">/ para siempre</span>
                <div className="mt-1.5 text-xs font-bold text-blue-400">
                  Límite: 5 consultas cada 3 meses
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <strong className="block text-slate-300 font-bold mb-1.5">Lo que incluye:</strong>
                {PLANES_CONFIG.GRATIS.caracteristicas.map((item, i) => (
                  <div key={i} className="flex items-start space-x-2 text-slate-300">
                    <span className="text-emerald-400 font-bold shrink-0">✓</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-700/60 space-y-1.5 text-xs">
                <strong className="block text-slate-500 font-bold mb-1">No incluye:</strong>
                {PLANES_CONFIG.GRATIS.noIncluye.map((item, i) => (
                  <div key={i} className="flex items-start space-x-2 text-slate-500">
                    <span className="text-red-400/80 font-bold shrink-0">✕</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-700">
              <button
                type="button"
                onClick={() => handleSeleccionarPlan('GRATIS')}
                disabled={!esGold || cargando}
                className={`w-full py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 ${
                  !esGold
                    ? 'bg-slate-700 text-slate-400 cursor-default'
                    : 'bg-slate-700 hover:bg-slate-600 text-white hover:scale-105 active:scale-95'
                }`}
              >
                {!esGold ? 'Plan Activo' : 'Volver a Plan Gratis'}
              </button>
            </div>
          </div>

          {/* TARJETA PLAN GOLD */}
          <div className={`p-4 sm:p-7 rounded-2xl sm:rounded-3xl border transition-all duration-300 flex flex-col justify-between relative ${
            esGold
              ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-amber-400 ring-2 ring-amber-400/30 shadow-2xl'
              : 'bg-gradient-to-b from-slate-800/80 to-slate-900 border-amber-500/60 shadow-xl hover:border-amber-400'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[11px] sm:text-xs font-black uppercase tracking-wider shadow">
                  {PLANES_CONFIG.GOLD.badge}
                </span>
                {esGold && (
                  <span className="text-[11px] sm:text-xs font-extrabold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-600">
                    👑 Membresía Activa
                  </span>
                )}
              </div>

              <h3 className="text-xl sm:text-2xl font-black text-white flex items-center space-x-1.5">
                <span>{PLANES_CONFIG.GOLD.nombre}</span>
                <span className="text-amber-400">👑</span>
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">{PLANES_CONFIG.GOLD.subtitulo}</p>

              <div className="my-4 sm:my-5 pb-4 sm:pb-5 border-b border-slate-700">
                <span className="text-2xl sm:text-4xl font-black text-amber-400">{PLANES_CONFIG.GOLD.precio}</span>
                <span className="text-slate-400 text-xs ml-2">/ Trimestre</span>
                <div className="mt-1.5 text-xs font-extrabold text-emerald-400">
                  👑 {PLANES_CONFIG.GOLD.consultas}
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <strong className="block text-amber-300 font-bold mb-1.5">Beneficios VIP Exclusivos:</strong>
                {PLANES_CONFIG.GOLD.caracteristicas.map((item, i) => (
                  <div key={i} className="flex items-start space-x-2 text-slate-200">
                    <span className="text-amber-400 font-bold shrink-0">★</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-700">
              <button
                type="button"
                onClick={() => handleSeleccionarPlan('GOLD')}
                disabled={esGold || cargando}
                className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all duration-200 shadow-lg ${
                  esGold
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30 cursor-default'
                    : 'bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 shadow-amber-500/30 hover:scale-105 active:scale-95'
                }`}
              >
                {cargando ? 'Actualizando...' : esGold ? '👑 Plan Gold Activo' : 'Activar Membresía Plan Gold'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
