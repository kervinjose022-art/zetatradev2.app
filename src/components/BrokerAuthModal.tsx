import React, { useState, useMemo } from 'react';
import { X, User, Mail, Lock, CheckCircle2, LogIn, UserPlus, Loader2, Globe } from 'lucide-react';
import {
  auth,
  isFirebaseAdmin,
  mapFirebaseAuthError,
  signInWithEmailPassword,
  signInWithGoogleAccount,
  signUpWithEmailPassword,
  verifyAdminPasscode,
} from '../firebase';
import {
  detectUserCountryAndTimezone,
  formatTimeInTimezone,
  getCountrySelectOptions,
  getSignalWindowForToday,
  getUtcOffsetLabel,
  resolveCountryForTimezone,
} from '../utils/timezones';

export interface BrokerUser {
  id: string;
  uid?: string;
  name: string;
  email: string;
  password?: string;
  realBalance: number;
  demoBalance: number;
  totalProfit?: number;
  totalLoss?: number;
  withdrawnProfit?: number;
  role: 'user' | 'vip' | 'admin';
  status: 'active' | 'suspended';
  country?: string;
  timezone?: string;
  createdAt: string;
  tradesCount: number;
  wonTradesCount: number;
}

interface BrokerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'login' | 'register';
  onLoginSuccess: (user: BrokerUser) => void;
  existingUsers: BrokerUser[];
  onRegisterUser: (newUser: BrokerUser) => Promise<void> | void;
}

const mapAuthErrorMessage = (err: unknown): string => mapFirebaseAuthError(err);

export const BrokerAuthModal: React.FC<BrokerAuthModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'login',
  onLoginSuccess,
  existingUsers,
  onRegisterUser,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedPref, setSelectedPref] = useState<{ country: string; timezone: string }>(() => {
    const detected = detectUserCountryAndTimezone();
    return { country: detected.country, timezone: detected.timezone };
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCountryOpt = useMemo(
    () => resolveCountryForTimezone(selectedPref.timezone, selectedPref.country),
    [selectedPref.timezone, selectedPref.country]
  );

  const countryOptions = useMemo(
    () => getCountrySelectOptions(selectedCountryOpt.timezone, selectedCountryOpt.country),
    [selectedCountryOpt.timezone, selectedCountryOpt.country]
  );

  const localSignalPreview = useMemo(() => {
    const now = new Date();
    const baseSlots = [
      { hour: 10, minute: 0 },
      { hour: 15, minute: 0 },
      { hour: 17, minute: 0 },
    ];
    return baseSlots
      .map((s) =>
        formatTimeInTimezone(
          getSignalWindowForToday(s, now, selectedCountryOpt.timezone).startUtcMs,
          selectedCountryOpt.timezone
        )
      )
      .join(' · ');
  }, [selectedCountryOpt.timezone]);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg('');
      setSuccessMsg('');
      setIsSubmitting(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (tab === 'register') {
      if (!cleanName || !cleanEmail || !password) {
        setErrorMsg('Por favor completa todos los campos.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
      if (isFirebaseAdmin(cleanEmail)) {
        setErrorMsg('Este correo está reservado. Usa la pestaña "Iniciar Sesión".');
        return;
      }

      setIsSubmitting(true);
      try {
        const cred = await signUpWithEmailPassword(cleanName, cleanEmail, password);
        const fbUser = cred.user;
        const newUser: BrokerUser = {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: cleanName.slice(0, 120),
          email: (fbUser.email || cleanEmail).toLowerCase(),
          realBalance: 0,
          demoBalance: 0,
          totalProfit: 0,
          totalLoss: 0,
          role: 'user',
          status: 'active',
          country: selectedCountryOpt.country,
          timezone: selectedCountryOpt.timezone,
          createdAt: new Date().toLocaleDateString('es-ES', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          tradesCount: 0,
          wonTradesCount: 0,
        };

        await onRegisterUser(newUser);
        onLoginSuccess(newUser);
        setSuccessMsg('¡Cuenta registrada en la nube con saldo $0.00! Activa un plan para operar.');
        setName('');
        setEmail('');
        setPassword('');
        setTimeout(() => onClose(), 800);
      } catch (err) {
        setErrorMsg(mapAuthErrorMessage(err));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Login Tab
    if (!cleanEmail || !password) {
      setErrorMsg('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setIsSubmitting(true);
    try {
      // Unified login entry: check if admin credentials were entered here
      if (isFirebaseAdmin(cleanEmail)) {
        const isPassValid = await verifyAdminPasscode(cleanEmail, password);
        if (!isPassValid) {
          setErrorMsg('Correo o contraseña incorrectos.');
          setIsSubmitting(false);
          return;
        }

        // Try Firebase Email/Password session if enabled; otherwise proceed to Admin panel where Google sync can link
        try {
          await signInWithEmailPassword(cleanEmail, password);
        } catch {
          // Email/Password might not be configured for this Google account; Admin panel handles Google Cloud link
        }

        const existingAdmin = existingUsers.find(
          (u) => u.email.toLowerCase() === cleanEmail
        );
        const adminUser: BrokerUser = existingAdmin
          ? { ...existingAdmin, role: 'admin' }
          : {
              id: auth.currentUser?.uid || 'usr_admin',
              uid: auth.currentUser?.uid,
              name: 'Administrador ZetaTrade',
              email: cleanEmail,
              realBalance: 0,
              demoBalance: 0,
              totalProfit: 0,
              totalLoss: 0,
              role: 'admin',
              status: 'active',
              createdAt: '01 Dic 2026',
              tradesCount: 0,
              wonTradesCount: 0,
            };

        onLoginSuccess(adminUser);
        setSuccessMsg('¡Acceso autorizado!');
        setPassword('');
        setTimeout(() => onClose(), 500);
        return;
      }

      // Standard user login via Firebase Auth
      const cred = await signInWithEmailPassword(cleanEmail, password);
      const fbUser = cred.user;
      const existing = existingUsers.find(
        (u) => u.id === fbUser.uid || u.email.toLowerCase() === cleanEmail
      );

      if (existing?.status === 'suspended') {
        setErrorMsg('Esta cuenta se encuentra temporalmente suspendida por seguridad.');
        setIsSubmitting(false);
        return;
      }

      const loggedUser: BrokerUser = existing || {
        id: fbUser.uid,
        uid: fbUser.uid,
        name: fbUser.displayName || cleanEmail.split('@')[0] || 'Trader',
        email: (fbUser.email || cleanEmail).toLowerCase(),
        realBalance: 0,
        demoBalance: 0,
        totalProfit: 0,
        totalLoss: 0,
        role: 'user',
        status: 'active',
        createdAt: new Date().toLocaleDateString('es-ES', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        tradesCount: 0,
        wonTradesCount: 0,
      };

      onLoginSuccess(loggedUser);
      setSuccessMsg(`¡Bienvenido de nuevo, ${loggedUser.name}!`);
      setPassword('');
      setTimeout(() => onClose(), 600);
    } catch (err) {
      setErrorMsg(mapAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);
    try {
      const res = await signInWithGoogleAccount();
      const fbUser = res.user;
      const emailVal = (fbUser.email || '').toLowerCase();
      const isAdm = isFirebaseAdmin(emailVal);
      const existing = existingUsers.find(
        (u) => u.id === fbUser.uid || u.email.toLowerCase() === emailVal
      );
      const cloudUser: BrokerUser = existing
        ? {
            ...existing,
            id: fbUser.uid,
            uid: fbUser.uid,
            role: isAdm ? 'admin' : existing.role,
            country: existing.country || selectedCountryOpt.country,
            timezone: existing.timezone || selectedCountryOpt.timezone,
          }
        : {
            id: fbUser.uid,
            uid: fbUser.uid,
            name: fbUser.displayName || emailVal.split('@')[0] || 'Trader',
            email: emailVal,
            realBalance: 0,
            demoBalance: 0,
            totalProfit: 0,
            totalLoss: 0,
            role: isAdm ? 'admin' : 'user',
            status: 'active',
            country: selectedCountryOpt.country,
            timezone: selectedCountryOpt.timezone,
            createdAt: new Date().toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            tradesCount: 0,
            wonTradesCount: 0,
          };

      await onRegisterUser(cloudUser);
      onLoginSuccess(cloudUser);
      setSuccessMsg('¡Conectado con Firebase!');
      setTimeout(() => onClose(), 600);
    } catch (err) {
      setErrorMsg(mapAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#0c1427] border border-slate-800 rounded-3xl p-6 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold">
              {tab === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-black text-base text-white">
                {tab === 'login' ? 'Iniciar Sesión en ZetaTrade' : 'Crear Cuenta Real'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {tab === 'login'
                  ? 'Ingresa a tu cuenta real de inversión'
                  : 'Saldo inicial $0.00 · Planes desde $10 USD'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar autenticación"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-2 p-1 mt-4 bg-slate-950 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMsg('');
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'login'
                ? 'bg-[#52a61b] text-white font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMsg('');
            }}
            className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              tab === 'register'
                ? 'bg-[#52a61b] text-white font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Crear Cuenta
          </button>
        </div>

        {/* Google Sign-In (Firebase Cloud Sync) */}
        <div className="mt-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleSignIn}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <span className="font-black text-sm text-blue-600">G</span>
            <span>Continuar con Google (Nube Firebase)</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3.5">
          {tab === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Nombre Completo o Alias
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. José María"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  País (Para hora exacta de señales)
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-3 w-4 h-4 text-emerald-400 pointer-events-none" />
                  <select
                    value={`${selectedCountryOpt.country}:::${selectedCountryOpt.timezone}`}
                    onChange={(e) => {
                      const [country, timezone] = e.target.value.split(':::');
                      const resolved = resolveCountryForTimezone(timezone, country);
                      setSelectedPref({ country: resolved.country, timezone: resolved.timezone });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    {countryOptions.map((opt) => (
                      <option
                        key={`${opt.country}-${opt.timezone}`}
                        value={`${opt.country}:::${opt.timezone}`}
                      >
                        {opt.flag} {opt.country} ({getUtcOffsetLabel(opt.timezone)})
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-emerald-300/90 mt-1 font-mono">
                  Señales en {selectedCountryOpt.country} ({getUtcOffsetLabel(selectedCountryOpt.timezone)}): {localSignalPreview}
                </p>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Correo Electrónico
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl leading-relaxed">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer shadow-lg bg-[#52a61b] hover:bg-[#479316] disabled:opacity-60 text-white shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{tab === 'login' ? 'Acceder a ZetaTrade' : 'Registrar Cuenta ($0.00)'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
