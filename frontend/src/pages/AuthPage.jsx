import React, { useState } from 'react';
import { loginUser, registerUser } from '../api/auth.api';

export default function AuthPage({ onAuthSuccess, onCancel }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'

  // Estados de Login
  const [loginUserVal, setLoginUserVal] = useState('');
  const [loginPassVal, setLoginPassVal] = useState('');

  // Estados de Registro
  const [regNombre, setRegNombre] = useState('');
  const [regTipoDoc, setRegTipoDoc] = useState('CC');
  const [regNumDoc, setRegNumDoc] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setMensajeExito(null);

    try {
      const data = await loginUser(loginUserVal, loginPassVal);
      if (onAuthSuccess) {
        onAuthSuccess(data.user);
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión. Verifica tu usuario y contraseña.');
    } finally {
      setCargando(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    setMensajeExito(null);

    if (regPassword !== regConfirmPassword) {
      setError('Las contraseñas no coinciden.');
      setCargando(false);
      return;
    }

    if (regPassword.length < 6) {
      setError('La contraseña debe tener mínimo 6 caracteres.');
      setCargando(false);
      return;
    }

    try {
      const data = await registerUser({
        username: regUsername,
        password: regPassword,
        nombreCompleto: regNombre,
        tipoDocumento: regTipoDoc,
        numeroDocumento: regNumDoc,
        plan: 'GRATIS'
      });

      setMensajeExito('¡Registro exitoso! Iniciando tu sesión...');
      setTimeout(() => {
        if (onAuthSuccess) {
          onAuthSuccess(data.user);
        }
      }, 600);
    } catch (err) {
      setError(err.message || 'Error al registrar el usuario en la base de datos.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-3 sm:p-6 relative overflow-hidden font-sans">
      {/* Luz ambiental sutil de fondo */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 sm:w-96 h-72 sm:h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900 rounded-3xl p-5 sm:p-8 border border-slate-800 shadow-2xl text-white relative z-10 backdrop-blur-xl animate-fadeIn my-auto">
        {/* Encabezado */}
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-blue-600 to-red-600 items-center justify-center text-white text-xl mb-3 shadow-lg shadow-blue-500/20">
            🇨🇴
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Ventanilla Social &amp; Sisbén IV
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xs mx-auto">
            Inicia sesión o crea tu cuenta para consultar en vivo tu clasificación y beneficios del Estado.
          </p>
        </div>

        {/* Pestañas de Alternar Login / Registro */}
        <div className="grid grid-cols-2 p-1 bg-slate-800/80 rounded-2xl border border-slate-700/60 mb-5 text-xs sm:text-sm font-bold">
          <button
            type="button"
            onClick={() => { setTab('login'); setError(null); }}
            className={`py-2.5 rounded-xl transition-all duration-200 ${
              tab === 'login'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => { setTab('register'); setError(null); }}
            className={`py-2.5 rounded-xl transition-all duration-200 ${
              tab === 'register'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Crear Cuenta
          </button>
        </div>

        {/* Notificaciones */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-xs flex items-center space-x-2 animate-fadeIn">
            <svg className="w-4 h-4 flex-shrink-0 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {mensajeExito && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center space-x-2 animate-fadeIn">
            <svg className="w-4 h-4 flex-shrink-0 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{mensajeExito}</span>
          </div>
        )}

        {/* Formulario de Inicio de Sesión */}
        {tab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Usuario o Correo Electrónico
              </label>
              <input
                type="text"
                value={loginUserVal}
                onChange={(e) => setLoginUserVal(e.target.value)}
                placeholder="ejemplo@correo.com"
                required
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm font-medium transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Contraseña
              </label>
              <input
                type="password"
                value={loginPassVal}
                onChange={(e) => setLoginPassVal(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm font-medium transition-all"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={cargando}
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-600/30 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-60 flex items-center justify-center space-x-2"
              >
                {cargando ? (
                  <span>Verificando credenciales...</span>
                ) : (
                  <>
                    <span>Entrar a la Plataforma</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 text-center text-xs text-slate-400">
              <span>¿No tienes una cuenta aún? </span>
              <button
                type="button"
                onClick={() => { setTab('register'); setError(null); }}
                className="text-blue-400 hover:text-blue-300 font-bold hover:underline"
              >
                Regístrate gratis aquí
              </button>
            </div>
          </form>
        )}

        {/* Formulario de Registro en Base de Datos */}
        {tab === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Nombre Completo *
              </label>
              <input
                type="text"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                placeholder="Ej. Carlos Andrés Gómez"
                required
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm font-medium transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Tipo Doc.
                </label>
                <select
                  value={regTipoDoc}
                  onChange={(e) => setRegTipoDoc(e.target.value)}
                  className="w-full px-2.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-base sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CC">Cédula (CC)</option>
                  <option value="TI">Tarjeta (TI)</option>
                  <option value="CE">Extranjería (CE)</option>
                  <option value="PPT">PPT</option>
                  <option value="PA">Pasaporte</option>
                </select>
              </div>

              <div className="sm:col-span-7">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  No. Documento
                </label>
                <input
                  type="text"
                  value={regNumDoc}
                  onChange={(e) => setRegNumDoc(e.target.value)}
                  placeholder="Ej. 10203040"
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Correo Electrónico o Usuario *
              </label>
              <input
                type="text"
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
                placeholder="usuario@correo.com"
                required
                className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-sm font-medium transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Contraseña *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Mínimo 6"
                  required
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Confirmar *
                </label>
                <input
                  type="password"
                  value={regConfirmPassword}
                  onChange={(e) => setRegConfirmPassword(e.target.value)}
                  placeholder="Repite clave"
                  required
                  className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base sm:text-xs font-medium"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={cargando}
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-600/30 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-60 flex items-center justify-center space-x-2"
              >
                {cargando ? (
                  <span>Guardando en SQLite...</span>
                ) : (
                  <>
                    <span>Crear Cuenta y Entrar</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </>
                )}
              </button>
            </div>

            <div className="pt-1 text-center text-xs text-slate-400">
              <span>¿Ya tienes una cuenta creada? </span>
              <button
                type="button"
                onClick={() => { setTab('login'); setError(null); }}
                className="text-blue-400 hover:text-blue-300 font-bold hover:underline"
              >
                Inicia sesión aquí
              </button>
            </div>
          </form>
        )}

        {/* Nota informativa de autenticación requerida */}
        <div className="mt-5 pt-4 border-t border-slate-800 text-center">
          <p className="text-[11px] text-slate-500 flex items-center justify-center space-x-1.5">
            <svg className="w-3.5 h-3.5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span>Acceso seguro • Conexión oficial Ventanilla Social DNP</span>
          </p>
        </div>
      </div>
    </div>
  );
}
