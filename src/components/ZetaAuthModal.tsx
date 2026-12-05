import React, { useState } from 'react';
import { 
  X, 
  User, 
  Mail, 
  Lock, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  LogIn,
  UserPlus
} from 'lucide-react';
import { CustomerUser } from '../types/store';
import { isFirebaseAdmin, signInWithGoogleAccount } from '../firebase';

interface ZetaAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: CustomerUser | null;
  onLogin: (user: CustomerUser) => void;
  onLogout: () => void;
  onRegister: (user: CustomerUser) => void;
  registeredUsers: CustomerUser[];
  onOpenAdminDirectly?: () => void;
}

export const ZetaAuthModal: React.FC<ZetaAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout,
  onRegister,
  registeredUsers,
  onOpenAdminDirectly
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanPass = loginPassword.trim();

    // Check for Super Admin credentials
    if (cleanEmail === 'kervinjose022@gmail.com' && cleanPass === '26304421') {
      const adminUser: CustomerUser = {
        id: 'admin_kervin',
        name: 'Kervin Pérez (Admin)',
        email: 'kervinjose022@gmail.com',
        phone: '04262139920',
        registeredAt: 'Admin Pro',
        role: 'admin'
      };
      onLogin(adminUser);
      setSuccessMsg('¡Bienvenido Administrador! Abriendo panel de control...');
      setTimeout(() => {
        onClose();
        if (onOpenAdminDirectly) onOpenAdminDirectly();
      }, 700);
      return;
    }

    // Check for registered customer
    const found = registeredUsers.find(u => u.email.toLowerCase() === cleanEmail && (!u.password || u.password === cleanPass));
    if (found) {
      onLogin(found);
      setSuccessMsg(`¡Bienvenido de nuevo, ${found.name}!`);
      setTimeout(() => {
        onClose();
      }, 700);
    } else {
      setErrorMsg('Correo o contraseña incorrectos. Si no tienes cuenta, toca "Crear Cuenta".');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword.trim()) {
      setErrorMsg('Por favor completa todos los campos requeridos (*).');
      return;
    }

    const cleanEmail = regEmail.trim().toLowerCase();

    // Check if email already exists
    if (registeredUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      setErrorMsg('Ya existe una cuenta con este correo. Por favor inicia sesión.');
      return;
    }

    const newUser: CustomerUser = {
      id: `usr_${Date.now()}`,
      name: regName.trim(),
      email: cleanEmail,
      phone: regPhone.trim(),
      password: regPassword.trim(),
      address: regAddress.trim() || 'No especificada',
      city: regCity.trim() || 'Venezuela',
      registeredAt: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
      role: 'customer'
    };

    onRegister(newUser);
    onLogin(newUser);
    setSuccessMsg('¡Tu cuenta ha sido creada con éxito!');
    setTimeout(() => {
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl text-slate-900 overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                {currentUser ? 'Mi Cuenta' : (mode === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta de Cliente')}
              </h3>
              <p className="text-[11px] text-slate-500">
                {currentUser ? 'Perfil de usuario activo' : 'Accede a tus pedidos, descuentos y favoritos'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!currentUser && (
          <div className="px-5 pt-4">
            <button
              type="button"
              onClick={async () => {
                setErrorMsg('');
                try {
                  const res = await signInWithGoogleAccount();
                  const fbUser = res.user;
                  const cleanEmail = (fbUser.email || '').toLowerCase();
                  const isAdm = isFirebaseAdmin(cleanEmail);
                  const existingLocal = registeredUsers.find(
                    (u) => u.id === fbUser.uid || u.email.toLowerCase() === cleanEmail
                  );
                  const googleCustomer: CustomerUser = {
                    id: fbUser.uid,
                    name: fbUser.displayName || existingLocal?.name || cleanEmail.split('@')[0] || 'Cliente',
                    email: cleanEmail,
                    phone: existingLocal?.phone || (isAdm ? '04262139920' : ''),
                    address: existingLocal?.address || '',
                    city: existingLocal?.city || '',
                    registeredAt:
                      existingLocal?.registeredAt ||
                      new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
                    role: isAdm ? 'admin' : 'customer',
                  };
                  onRegister(googleCustomer);
                  onLogin(googleCustomer);
                  setSuccessMsg(isAdm ? '¡Conectado como Admin con Firebase!' : '¡Conectado con Google!');
                  setTimeout(() => {
                    onClose();
                    if (isAdm && onOpenAdminDirectly) onOpenAdminDirectly();
                  }, 600);
                } catch {
                  setErrorMsg('No se pudo conectar con Google. Verifica ventanas emergentes o dominios autorizados en Firebase.');
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <span className="font-black text-sm text-emerald-400">G</span>
              <span>Continuar con Google (Nube Firebase)</span>
            </button>
          </div>
        )}

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          
          {/* If already logged in */}
          {currentUser ? (
            <div className="space-y-4 py-2">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-slate-900 text-base">{currentUser.name}</div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${currentUser.role === 'admin' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'}`}>
                    {currentUser.role === 'admin' ? 'Super Admin' : 'Cliente Registrado'}
                  </span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1.5 font-mono">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{currentUser.email}</span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-1.5 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{currentUser.phone}</span>
                </div>
                {currentUser.address && (
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{currentUser.address}, {currentUser.city}</span>
                  </div>
                )}
              </div>

              {currentUser.role === 'admin' && onOpenAdminDirectly && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAdminDirectly();
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Abrir Panel de Control Admin</span>
                </button>
              )}

              <button
                onClick={() => {
                  onLogout();
                  setSuccessMsg('Has cerrado sesión correctamente.');
                  setTimeout(() => setSuccessMsg(''), 2000);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <>
              {/* Tab Selector: Iniciar Sesión vs Registro */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                  }}
                  className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'login'
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Iniciar Sesión</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                  }}
                  className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    mode === 'register'
                      ? 'bg-emerald-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Crear Cuenta</span>
                </button>
              </div>

              {/* Feedback Alerts */}
              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* FORM 1: LOGIN */}
              {mode === 'login' && (
                <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Correo Electrónico *</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        required
                        placeholder="tu@correo.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Contraseña *</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Ingresar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="pt-2 text-center text-[11px] text-slate-500">
                    <span>¿No tienes cuenta? </span>
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      Regístrate gratis
                    </button>
                  </div>

                  {/* Subtle Admin hint */}
                  <div className="pt-2 border-t border-slate-200 text-center text-[10px] text-slate-500">
                    <span className="flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-amber-600" />
                      <span>Acceso Administrador: ingresa con tus credenciales maestras.</span>
                    </span>
                  </div>
                </form>
              )}

              {/* FORM 2: REGISTER */}
              {mode === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Nombre y Apellido *</label>
                    <div className="relative">
                      <input 
                        type="text" 
                        required
                        placeholder="Nombre completo del comprador"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">WhatsApp / Teléfono *</label>
                      <div className="relative">
                        <input 
                          type="tel" 
                          required
                          placeholder="Ej. 0426 2139920"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">Correo Electrónico *</label>
                      <div className="relative">
                        <input 
                          type="email" 
                          required
                          placeholder="correo@ejemplo.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Crear Contraseña *</label>
                    <div className="relative">
                      <input 
                        type="password" 
                        required
                        placeholder="Mínimo 6 caracteres"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">Agencia ZOOM (Envío)</label>
                      <input 
                        type="text" 
                        placeholder="Ej. ZOOM Carora, ZOOM Centro"
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-1">Ciudad / Estado</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Caracas, Valencia"
                        value={regCity}
                        onChange={(e) => setRegCity(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:border-emerald-600 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Crear Mi Cuenta</span>
                  </button>

                  <div className="pt-2 text-center text-[11px] text-slate-500">
                    <span>¿Ya tienes una cuenta creada? </span>
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      Inicia sesión aquí
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

        </div>

      </div>
    </div>
  );
};
