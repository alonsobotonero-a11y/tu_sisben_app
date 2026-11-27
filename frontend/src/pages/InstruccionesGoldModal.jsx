import React from 'react';

export default function InstruccionesGoldModal({ programa, onClose }) {
  if (!programa || !programa.guiaPostulacionGold) return null;

  const guia = programa.guiaPostulacionGold;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto font-sans animate-fadeIn">
      <div className="max-w-3xl w-full bg-slate-900 rounded-3xl p-4 sm:p-8 border border-amber-500/50 shadow-2xl text-white relative animate-slideUp my-4 sm:my-8 max-h-[92vh] overflow-y-auto">
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-5 sm:right-5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs sm:text-sm transition-all hover:scale-105 active:scale-95 z-10"
        >
          ✕
        </button>

        {/* Encabezado Gold */}
        <div className="flex flex-col sm:flex-row items-start space-y-3 sm:space-y-0 sm:space-x-3.5 mb-5 sm:mb-6 pt-2 sm:pt-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center text-slate-950 text-xl sm:text-2xl font-black shadow-lg shadow-amber-500/20 shrink-0">
            👑
          </div>
          <div>
            <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider mb-1">
              <span>★ Acompañamiento Exclusivo Plan Gold</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black text-white leading-tight">{programa.nombre}</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{programa.entidad} • {programa.monto}</p>
          </div>
        </div>

        {/* Introducción de la guía */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 mb-5 sm:mb-6 text-xs sm:text-sm text-amber-200">
          <strong className="block text-amber-300 font-bold mb-1">{guia.titulo}</strong>
          Sigue esta ruta paso a paso validada por nuestros especialistas para postularte y asegurar tu asignación sin intermediarios innecesarios.
        </div>

        {/* Pasos Detallados */}
        <div className="space-y-3 sm:space-y-4 mb-5 sm:mb-6">
          <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Ruta Oficial de Postulación Paso a Paso:
          </h4>
          <div className="space-y-2.5 sm:space-y-3">
            {guia.pasos.map((paso) => (
              <div
                key={paso.numero}
                className="p-3 sm:p-4 rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-start space-x-3 hover:border-amber-400/50 transition-all"
              >
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shrink-0 mt-0.5 shadow">
                  {paso.numero}
                </span>
                <div>
                  <h5 className="font-bold text-white text-xs sm:text-sm">{paso.titulo}</h5>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{paso.detalle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Documentos Requeridos */}
        {guia.documentosRequeridos && guia.documentosRequeridos.length > 0 && (
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-800 border border-slate-700 mb-5 sm:mb-6 text-xs">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center space-x-2">
              <svg className="w-4 h-4 text-amber-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h4m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Documentación que debes tener lista:</span>
            </h4>
            <ul className="space-y-1.5 text-slate-300">
              {guia.documentosRequeridos.map((doc, i) => (
                <li key={i} className="flex items-center space-x-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Canales de Asesoría */}
        {guia.lineaAtencion && (
          <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 text-xs text-slate-400 mb-5 sm:mb-6">
            <span className="text-slate-500 font-bold block text-[11px]">Canal Oficial de Atención:</span>
            <span className="text-slate-200 font-semibold">{guia.lineaAtencion}</span>
          </div>
        )}

        {/* Acciones Inferiores Responsivas */}
        <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={() => window.print()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all hover:scale-105 active:scale-95 text-center"
          >
            Imprimir Guía de Postulación
          </button>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all hover:scale-105 active:scale-95 shadow text-center"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
