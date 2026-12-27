import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  Users,
  DollarSign,
  Lock,
  Mail,
  Trash2,
  UserPlus,
  PlusCircle,
  MinusCircle,
  Search,
  TrendingUp,
  LogOut,
  Maximize2,
  Minimize2,
  Calendar,
  Check,
  Receipt,
  Eye,
  XCircle,
  RefreshCw,
  ArrowUpCircle,
  Copy,
  Wallet,
} from 'lucide-react';
import { BrokerUser } from './BrokerAuthModal';
import { BrokerDepositRequest, BrokerWithdrawalRequest } from './BrokerDepositModal';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  isFirebaseAdmin,
  isVerifiedFirebaseAdmin,
  mapFirebaseAuthError,
  signInWithGoogleAccount,
  signOutFirebaseAccount,
  verifyAdminPasscode,
} from '../firebase';

interface BrokerAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdminSession?: boolean;
  users: BrokerUser[];
  deposits?: BrokerDepositRequest[];
  withdrawals?: BrokerWithdrawalRequest[];
  onRefreshCloudData?: () => void;
  onApproveDeposit?: (depositId: string) => void;
  onRejectDeposit?: (depositId: string) => void;
  onApproveWithdrawal?: (withdrawalId: string) => void;
  onRejectWithdrawal?: (withdrawalId: string) => void;
  onUpdateUserBalance: (userId: string, newRealBalance: number) => void;
  onToggleUserStatus: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onAddUser: (user: BrokerUser) => void;
}

export const BrokerAdminModal: React.FC<BrokerAdminModalProps> = ({
  isOpen,
  onClose,
  isAdminSession = false,
  users,
  deposits = [],
  withdrawals = [],
  onRefreshCloudData,
  onApproveDeposit,
  onRejectDeposit,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onUpdateUserBalance,
  onToggleUserStatus,
  onDeleteUser,
  onAddUser,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => isAdminSession || isVerifiedFirebaseAdmin(auth.currentUser)
  );
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(() =>
    isVerifiedFirebaseAdmin(auth.currentUser)
  );
  const [isExpanded, setIsExpanded] = useState(true);
  const [adminViewTab, setAdminViewTab] = useState<'users' | 'deposits' | 'withdrawals'>('users');
  const [previewReceiptImage, setPreviewReceiptImage] = useState<string | null>(null);
  const [copiedWalletId, setCopiedWalletId] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  React.useEffect(() => {
    if (isAdminSession) {
      setIsAuthenticated(true);
    }
  }, [isAdminSession]);

  React.useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      const adm = isVerifiedFirebaseAdmin(fbUser);
      setIsFirebaseConnected(adm);
      if (adm) {
        setIsAuthenticated(true);
      }
    });
    return () => unsub();
  }, []);

  // Inline balance adjust state
  const [editingBalanceUserId, setEditingBalanceUserId] = useState<string | null>(null);
  const [adjustMode, setAdjustMode] = useState<'add' | 'sub'>('add');
  const [adjustAmount, setAdjustAmount] = useState<string>('100');

  // Inline delete confirmation state
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  // New user form state (starts at $0 real balance)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newInitialBalance, setNewInitialBalance] = useState<number>(0);

  if (!isOpen) return null;

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const ok = await verifyAdminPasscode(emailInput, passwordInput);
    if (ok) {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Credenciales de Administrador incorrectas.');
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getUserDepositsSummary = (user: BrokerUser) => {
    const userDeps = deposits.filter(
      (d) =>
        d.userId === user.id ||
        d.userEmail.toLowerCase() === user.email.toLowerCase()
    );
    const approvedSum = userDeps
      .filter((d) => d.status === 'approved')
      .reduce((acc, d) => acc + (d.amount || 0), 0);
    const pendingSum = userDeps
      .filter((d) => d.status === 'pending')
      .reduce((acc, d) => acc + (d.amount || 0), 0);
    const pendingCount = userDeps.filter((d) => d.status === 'pending').length;
    return { approvedSum, pendingSum, pendingCount, totalCount: userDeps.length };
  };

  const sortedDeposits = [...deposits].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return 0;
  });

  const sortedWithdrawals = [...withdrawals].sort((a, b) => {
    if (a.status === 'pending' && b.status !== 'pending') return -1;
    if (a.status !== 'pending' && b.status === 'pending') return 1;
    return 0;
  });

  const totalRealCapital = users.reduce((acc, u) => acc + (u.realBalance || 0), 0);
  const totalApprovedDeposits = deposits
    .filter((d) => d.status === 'approved')
    .reduce((acc, d) => acc + (d.amount || 0), 0);
  const totalPendingDepositsCount = deposits.filter((d) => d.status === 'pending').length;
  const totalPendingWithdrawalsCount = withdrawals.filter((w) => w.status === 'pending').length;
  const totalApprovedWithdrawalsAmount = withdrawals
    .filter((w) => w.status === 'approved')
    .reduce((acc, w) => acc + (w.amount || 0), 0);
  const totalProfits = users.reduce((acc, u) => acc + (u.totalProfit || 0), 0);
  const activeUsersCount = users.filter((u) => u.status === 'active').length;

  const handleCopyWallet = (id: string, address: string) => {
    navigator.clipboard?.writeText(address);
    setCopiedWalletId(id);
    setTimeout(() => setCopiedWalletId(null), 2000);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const newUser: BrokerUser = {
      id: `usr_adm_${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim().toLowerCase(),
      password: newPassword.trim() || '123456',
      realBalance: Math.max(0, Number(newInitialBalance) || 0),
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

    onAddUser(newUser);
    setShowAddForm(false);
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setNewInitialBalance(0);
  };

  const handleApplyBalanceAdjust = (user: BrokerUser) => {
    const val = Number(adjustAmount);
    if (!isNaN(val) && val > 0) {
      const currentReal = user.realBalance || 0;
      const nextReal = adjustMode === 'add' ? currentReal + val : Math.max(0, currentReal - val);
      onUpdateUserBalance(user.id, Math.round(nextReal * 100) / 100);
    }
    setEditingBalanceUserId(null);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md animate-fade-in ${
        isExpanded ? 'p-0 sm:p-2' : 'p-3 md:p-6'
      }`}
    >
      <div
        className={`relative bg-[#090f1e] border border-amber-500/40 shadow-2xl text-white flex flex-col overflow-hidden transition-all ${
          isExpanded
            ? 'w-full h-full sm:w-[98vw] sm:h-[96vh] rounded-none sm:rounded-2xl p-3.5 sm:p-6'
            : 'w-full max-w-6xl h-[90vh] rounded-3xl p-4 md:p-7'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-black shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-black text-sm sm:text-lg text-white truncate">
                  Panel de Control
                </h3>
                <span className="bg-red-500/20 text-red-400 border border-red-500/40 px-2 py-0.5 rounded text-[10px] font-mono font-black">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                Usuarios registrados, depósitos BEP-20 y saldo real
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isAuthenticated && (
              <>
                {!isFirebaseConnected ? (
                  <button
                    type="button"
                    onClick={async () => {
                      setErrorMsg('');
                      try {
                        const res = await signInWithGoogleAccount();
                        if (isFirebaseAdmin(res.user.email)) {
                          setIsFirebaseConnected(true);
                          onRefreshCloudData?.();
                        } else {
                          setErrorMsg('La cuenta de Google seleccionada no es el Administrador autorizado.');
                          await signOutFirebaseAccount().catch(() => {});
                        }
                      } catch (err) {
                        setErrorMsg(mapFirebaseAuthError(err));
                      }
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                    title="Conectar Google Admin para sincronizar Firebase"
                  >
                    <span className="font-black text-blue-700">G</span>
                    <span>Conectar Firebase</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRefreshCloudData?.()}
                    title="Actualizar datos desde Firebase"
                    className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  title={isExpanded ? 'Reducir ventana' : 'Maximizar ventana'}
                  className="hidden sm:flex p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                >
                  {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAuthenticated(false);
                    setIsFirebaseConnected(false);
                    void signOutFirebaseAccount().catch(() => {});
                  }}
                  title="Cerrar sesión admin"
                  className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Salir</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Not Authenticated State */}
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center py-6">
            <div className="max-w-md w-full bg-slate-950/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto mb-2">
                  <Lock className="w-6 h-6" />
                </div>
                <h4 className="font-black text-base text-white">Acceso Restringido al Sistema</h4>
                <p className="text-xs text-slate-400">
                  Introduce tus credenciales de Administrador para ver usuarios, saldos reales y depósitos.
                </p>
              </div>

              <form onSubmit={handleAdminLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Correo de Administrador
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      placeholder="tu@correo.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Contraseña de Acceso
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-black text-sm uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  Desbloquear Panel
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    setErrorMsg('');
                    try {
                      const res = await signInWithGoogleAccount();
                      if (isFirebaseAdmin(res.user.email)) {
                        setIsAuthenticated(true);
                        setIsFirebaseConnected(true);
                        onRefreshCloudData?.();
                      } else {
                        setErrorMsg('Esta cuenta de Google no es el Administrador autorizado.');
                      }
                    } catch (err) {
                      setErrorMsg(mapFirebaseAuthError(err));
                    }
                  }}
                  className="w-full py-2.5 rounded-xl font-bold text-xs bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span className="font-black text-sm text-blue-600">G</span>
                  <span>Conectar con Google Admin</span>
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="mt-3 flex-1 flex flex-col gap-3 min-h-0 overflow-hidden">
            {!isFirebaseConnected && (
              <div className="bg-amber-500/10 border border-amber-500/40 rounded-2xl px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
                <div className="text-xs text-amber-200">
                  <strong className="font-black text-amber-300">Sincronización Firebase pendiente:</strong>{' '}
                  Conecta tu cuenta Google para ver en tiempo real todos los usuarios y comprobantes registrados desde cualquier dispositivo.
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    setErrorMsg('');
                    try {
                      const res = await signInWithGoogleAccount();
                      if (isFirebaseAdmin(res.user.email)) {
                        setIsFirebaseConnected(true);
                        onRefreshCloudData?.();
                      } else {
                        setErrorMsg('Esta cuenta de Google no es el Administrador autorizado.');
                        await signOutFirebaseAccount().catch(() => {});
                      }
                    } catch (err) {
                      setErrorMsg(mapFirebaseAuthError(err));
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="font-black text-blue-700">G</span>
                  <span>Sincronizar Firebase Ahora</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl shrink-0">
                {errorMsg}
              </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 shrink-0">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Usuarios</span>
                  <Users className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-lg sm:text-2xl font-black text-white font-mono mt-0.5 tabular-nums">
                  {users.length}
                </div>
                <div className="text-[10px] text-emerald-400 font-bold">
                  {activeUsersCount} activos · {users.length - activeUsersCount} susp.
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Saldo Real Total</span>
                  <DollarSign className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-lg sm:text-2xl font-black text-cyan-400 font-mono mt-0.5 tabular-nums">
                  ${totalRealCapital.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-slate-400">Capital real en cuentas</div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-emerald-500/25">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Total Depositado</span>
                  <Receipt className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-lg sm:text-2xl font-black text-emerald-400 font-mono mt-0.5 tabular-nums">
                  ${totalApprovedDeposits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-amber-300 font-semibold">
                  {totalPendingDepositsCount} comprobante(s) pendientes
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Ganancias Señales</span>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-lg sm:text-2xl font-black text-emerald-400 font-mono mt-0.5 tabular-nums">
                  +${totalProfits.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-[10px] text-amber-300 font-semibold">
                  {totalPendingWithdrawalsCount} retiro(s) pend. · ${totalApprovedWithdrawalsAmount.toFixed(0)} pagados
                </div>
              </div>
            </div>

            {/* View Switcher: Usuarios vs Comprobantes vs Retiros */}
            <div className="flex items-center flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAdminViewTab('users')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  adminViewTab === 'users'
                    ? 'bg-amber-500 text-slate-950 font-black'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Usuarios ({users.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminViewTab('deposits')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  adminViewTab === 'deposits'
                    ? 'bg-emerald-500 text-slate-950 font-black'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Comprobantes ({totalPendingDepositsCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminViewTab('withdrawals')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  adminViewTab === 'withdrawals'
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : totalPendingWithdrawalsCount > 0
                    ? 'bg-amber-500/15 border border-amber-500/50 text-amber-300 hover:bg-amber-500/25'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <ArrowUpCircle className="w-4 h-4" />
                <span>Retiros ({totalPendingWithdrawalsCount})</span>
              </button>
            </div>

            {adminViewTab === 'withdrawals' ? (
              <div className="flex-1 min-h-0 overflow-y-auto border border-slate-800 rounded-2xl bg-slate-950/70 p-3 sm:p-4 space-y-3">
                {withdrawals.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-sm space-y-2 max-w-md mx-auto">
                    <Wallet className="w-8 h-8 text-amber-400/70 mx-auto" />
                    <p className="font-bold text-slate-200">
                      No hay solicitudes de retiro registradas todavía.
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Todas las nuevas solicitudes de retiro enviadas los días 10, 20 y 30 aparecerán aquí con su dirección USDT BEP-20 para procesar el pago.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedWithdrawals.map((wd) => (
                      <div
                        key={wd.id}
                        className={`p-3.5 rounded-2xl bg-[#0b1222] border flex flex-col gap-3 ${
                          wd.status === 'pending' ? 'border-amber-500/45' : 'border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-white text-sm truncate">{wd.userName}</div>
                            <div className="text-[11px] text-slate-400 font-mono truncate">
                              {wd.userEmail}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Solicitado: {wd.createdAt}
                              {wd.reviewedAt ? ` · Rev: ${wd.reviewedAt}` : ''}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono font-black text-amber-400 text-base tabular-nums">
                              -${wd.amount.toFixed(2)} USDT
                            </div>
                            <span
                              className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                wd.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : wd.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {wd.status === 'approved'
                                ? 'PAGADO'
                                : wd.status === 'rejected'
                                ? 'RECHAZADO'
                                : 'PENDIENTE'}
                            </span>
                          </div>
                        </div>

                        <div className="bg-slate-950/90 p-2.5 rounded-xl border border-slate-800/80 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-300 font-bold flex items-center gap-1.5">
                              <Wallet className="w-3.5 h-3.5 text-amber-400" />
                              <span>Dirección USDT ({wd.network})</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyWallet(wd.id, wd.walletAddress)}
                              className="flex items-center gap-1 text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>
                                {copiedWalletId === wd.id ? '¡Copiada!' : 'Copiar Dirección'}
                              </span>
                            </button>
                          </div>
                          <div className="font-mono text-[11px] text-amber-200 break-all select-all bg-slate-900 px-2.5 py-2 rounded-lg border border-slate-800">
                            {wd.walletAddress}
                          </div>
                        </div>

                        {wd.status === 'pending' && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onApproveWithdrawal && onApproveWithdrawal(wd.id)}
                              className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Marcar Pagado</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRejectWithdrawal && onRejectWithdrawal(wd.id)}
                              className="py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Rechazar (Reembolsar)</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : adminViewTab === 'deposits' ? (
              <div className="flex-1 min-h-0 overflow-y-auto border border-slate-800 rounded-2xl bg-slate-950/70 p-3 sm:p-4 space-y-3">
                {deposits.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 text-sm">
                    No hay comprobantes de depósito enviados todavía.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sortedDeposits.map((dep) => (
                      <div
                        key={dep.id}
                        className="p-3.5 rounded-2xl bg-[#0b1222] border border-slate-800 flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-white text-sm truncate">{dep.userName}</div>
                            <div className="text-[11px] text-slate-400 font-mono truncate">
                              {dep.userEmail}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{dep.createdAt}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono font-black text-emerald-400 text-base tabular-nums">
                              +${dep.amount.toFixed(2)}
                            </div>
                            <span
                              className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                dep.status === 'approved'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : dep.status === 'rejected'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {dep.status === 'approved'
                                ? 'Aprobado'
                                : dep.status === 'rejected'
                                ? 'Rechazado'
                                : 'Pendiente'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => setPreviewReceiptImage(dep.receiptImage)}
                            className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-700 shrink-0 cursor-pointer group"
                            title="Ver capture completo"
                          >
                            <img
                              src={dep.receiptImage}
                              alt="Capture comprobante"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <Eye className="w-4 h-4 text-white" />
                            </div>
                          </button>
                          <div className="text-xs space-y-1 min-w-0 flex-1">
                            <div className="text-slate-200 font-bold">
                              Plan ${dep.amount} · USDT BEP-20
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Ganancia 5%/día (${(dep.amount * 0.05).toFixed(2)}) · 20 días
                            </div>
                            <button
                              type="button"
                              onClick={() => setPreviewReceiptImage(dep.receiptImage)}
                              className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Ver Capture Completo</span>
                            </button>
                          </div>
                        </div>

                        {dep.status === 'pending' && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => onApproveDeposit && onApproveDeposit(dep.id)}
                              className="py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Aprobar (+${dep.amount})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRejectDeposit && onRejectDeposit(dep.id)}
                              className="py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Rechazar</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Search & Add User Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        placeholder="Buscar por nombre o correo..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="hidden md:flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5 text-[11px]">
                      {(
                        [
                          { id: 'all', label: 'Todos' },
                          { id: 'active', label: 'Activos' },
                          { id: 'suspended', label: 'Suspendidos' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setStatusFilter(f.id)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                            statusFilter === f.id
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/20 shrink-0"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{showAddForm ? 'Cancelar' : 'Registrar Nuevo Usuario'}</span>
                  </button>
                </div>

                {/* Create User Form Drawer */}
                {showAddForm && (
                  <form
                    onSubmit={handleCreateUser}
                    className="bg-slate-950 p-3.5 rounded-2xl border border-emerald-500/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs shrink-0 overflow-y-auto max-h-[260px]"
                  >
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. Juan Pérez"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Correo</label>
                      <input
                        type="email"
                        required
                        placeholder="usuario@gmail.com"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Contraseña</label>
                      <input
                        type="text"
                        placeholder="123456"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">
                        Saldo Real Inicial ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={newInitialBalance}
                        onChange={(e) => setNewInitialBalance(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg transition-all cursor-pointer"
                      >
                        Guardar Usuario
                      </button>
                    </div>
                  </form>
                )}

                {/* RESPONSIVE USER LIST: Mobile Cards (< md) + Desktop Table (>= md) */}
                <div className="flex-1 min-h-0 overflow-y-auto border border-slate-800 rounded-2xl bg-slate-950/70">
                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      No se encontraron usuarios registrados con ese criterio.
                    </div>
                  ) : (
                    <>
                      {/* MOBILE CARDS VIEW */}
                      <div className="md:hidden divide-y divide-slate-800/80">
                        {filteredUsers.map((user) => {
                          const realBal = user.realBalance || 0;
                          const profit = user.totalProfit || 0;
                          const depSummary = getUserDepositsSummary(user);

                          return (
                            <div key={user.id} className="p-3.5 space-y-2.5 text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold text-white text-sm flex items-center gap-1.5 flex-wrap">
                                    <span>{user.name}</span>
                                    {user.role === 'admin' && (
                                      <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded text-[9px] font-mono font-black">
                                        ADMIN
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                                    {user.email}
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5">
                                    Registro: {user.createdAt}
                                    {user.country ? ` · ${user.country}` : ''}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onToggleUserStatus(user.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0 cursor-pointer ${
                                    user.status === 'active'
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  }`}
                                >
                                  {user.status === 'active' ? 'ACTIVO' : 'SUSPENDIDO'}
                                </button>
                              </div>

                              <div className="grid grid-cols-3 gap-2 bg-[#0b1222] border border-slate-800/80 rounded-xl p-2.5">
                                <div>
                                  <div className="text-[10px] text-slate-400">Saldo Real</div>
                                  <div className="font-mono font-black text-white text-sm tabular-nums">
                                    ${realBal.toFixed(2)}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] text-slate-400">Depositó</div>
                                  <div className="font-mono font-black text-emerald-400 text-sm tabular-nums">
                                    ${depSummary.approvedSum.toFixed(0)}
                                  </div>
                                  {depSummary.pendingCount > 0 && (
                                    <div className="text-[9px] text-amber-300 font-mono">
                                      +${depSummary.pendingSum.toFixed(0)} pend.
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <div className="text-[10px] text-slate-400">Ganancias</div>
                                  <div className="font-mono font-black text-cyan-400 text-sm tabular-nums">
                                    +${profit.toFixed(2)}
                                  </div>
                                </div>
                              </div>

                              {/* Mobile Actions */}
                              <div className="flex items-center justify-end gap-2">
                                {editingBalanceUserId === user.id ? (
                                  <div className="flex items-center gap-1.5 bg-slate-900 border border-amber-500/40 rounded-xl p-1 w-full justify-between">
                                    <span className="text-[11px] font-bold px-2 text-slate-300">
                                      {adjustMode === 'add' ? 'Sumar +$' : 'Restar -$'}
                                    </span>
                                    <input
                                      type="number"
                                      min="1"
                                      value={adjustAmount}
                                      onChange={(e) => setAdjustAmount(e.target.value)}
                                      className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono text-white"
                                      autoFocus
                                    />
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleApplyBalanceAdjust(user)}
                                        className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                                      >
                                        Aplicar
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingBalanceUserId(null)}
                                        className="px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs cursor-pointer"
                                      >
                                        X
                                      </button>
                                    </div>
                                  </div>
                                ) : confirmDeleteUserId === user.id ? (
                                  <div className="flex items-center gap-2 bg-rose-950/70 border border-rose-500/40 rounded-xl px-3 py-1.5">
                                    <span className="text-[11px] text-rose-300 font-bold">
                                      ¿Eliminar usuario?
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onDeleteUser(user.id);
                                        setConfirmDeleteUserId(null);
                                      }}
                                      className="px-2.5 py-1 rounded bg-rose-500 text-white text-xs font-black cursor-pointer"
                                    >
                                      Sí
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(null)}
                                      className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                                    >
                                      No
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingBalanceUserId(user.id);
                                        setAdjustMode('add');
                                        setAdjustAmount('100');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <PlusCircle className="w-3.5 h-3.5" />
                                      <span>Sumar $</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingBalanceUserId(user.id);
                                        setAdjustMode('sub');
                                        setAdjustAmount('50');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <MinusCircle className="w-3.5 h-3.5" />
                                      <span>Restar $</span>
                                    </button>
                                    {!isFirebaseAdmin(user.email) && (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUserId(user.id)}
                                        className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 cursor-pointer"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* DESKTOP TABLE VIEW */}
                      <table className="hidden md:table w-full text-left text-xs">
                        <thead className="bg-[#0b1222] text-slate-400 border-b border-slate-800 sticky top-0 z-10 font-bold uppercase tracking-wider text-[10px]">
                          <tr>
                            <th className="p-3.5">Usuario / Correo</th>
                            <th className="p-3.5">Saldo Real</th>
                            <th className="p-3.5">Depositado</th>
                            <th className="p-3.5">Ganancias</th>
                            <th className="p-3.5">Fecha de Inicio</th>
                            <th className="p-3.5">Estado</th>
                            <th className="p-3.5 text-right">Acciones Admin</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {filteredUsers.map((user) => {
                            const realBal = user.realBalance || 0;
                            const profit = user.totalProfit || 0;
                            const won = user.wonTradesCount || 0;
                            const totalTrades = user.tradesCount || 0;
                            const depSummary = getUserDepositsSummary(user);

                            return (
                              <tr
                                key={user.id}
                                className="hover:bg-slate-900/60 transition-colors align-middle"
                              >
                                <td className="p-3.5">
                                  <div className="font-bold text-white text-sm flex items-center gap-1.5 flex-wrap">
                                    <span>{user.name}</span>
                                    {user.role === 'admin' && (
                                      <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded text-[9px] font-mono font-black">
                                        ADMIN
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                                    <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                                    <span>{user.email}</span>
                                  </div>
                                  {user.country && (
                                    <div className="text-[10px] text-cyan-300/90 mt-0.5">
                                      País: {user.country}
                                    </div>
                                  )}
                                </td>

                                <td className="p-3.5">
                                  <div className="font-mono font-black text-white text-sm tabular-nums">
                                    ${realBal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </div>
                                  <div className="text-[10px] text-emerald-400 font-semibold">
                                    Cuenta Real
                                  </div>
                                </td>

                                <td className="p-3.5">
                                  <div className="font-mono font-black text-emerald-400 text-sm tabular-nums">
                                    ${depSummary.approvedSum.toFixed(2)}
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {depSummary.pendingCount > 0
                                      ? `${depSummary.pendingCount} pend. ($${depSummary.pendingSum})`
                                      : `${depSummary.totalCount} solicitud(es)`}
                                  </div>
                                </td>

                                <td className="p-3.5">
                                  <div className="font-mono font-black text-cyan-400 text-sm tabular-nums">
                                    +${profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                  </div>
                                  <div className="text-[10px] text-slate-400 mt-0.5">
                                    {won} señales/ops ganadas
                                  </div>
                                </td>

                                <td className="p-3.5">
                                  <div className="flex items-center gap-1.5 text-slate-200 font-mono text-xs">
                                    <Calendar className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    <span>{user.createdAt}</span>
                                  </div>
                                  <div className="text-[10px] text-slate-500 mt-0.5">
                                    {totalTrades} operaciones
                                  </div>
                                </td>

                                <td className="p-3.5">
                                  <button
                                    type="button"
                                    onClick={() => onToggleUserStatus(user.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-colors ${
                                      user.status === 'active'
                                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                                    }`}
                                  >
                                    {user.status === 'active' ? 'ACTIVO' : 'SUSPENDIDO'}
                                  </button>
                                </td>

                                <td className="p-3.5 text-right">
                                  {editingBalanceUserId === user.id ? (
                                    <div className="inline-flex items-center gap-1 bg-slate-900 border border-amber-500/40 rounded-xl p-1">
                                      <span className="text-[10px] font-bold px-1 text-slate-300">
                                        {adjustMode === 'add' ? '+$' : '-$'}
                                      </span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={adjustAmount}
                                        onChange={(e) => setAdjustAmount(e.target.value)}
                                        className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-1.5 py-1 text-xs font-mono text-white outline-none"
                                        autoFocus
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleApplyBalanceAdjust(user)}
                                        className="p-1 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 cursor-pointer"
                                        title="Aplicar"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingBalanceUserId(null)}
                                        className="p-1 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                                        title="Cancelar"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : confirmDeleteUserId === user.id ? (
                                    <div className="inline-flex items-center gap-1 bg-rose-950/70 border border-rose-500/40 rounded-xl px-2 py-1">
                                      <span className="text-[10px] text-rose-300 font-bold">
                                        ¿Eliminar?
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onDeleteUser(user.id);
                                          setConfirmDeleteUserId(null);
                                        }}
                                        className="px-2 py-0.5 rounded bg-rose-500 text-white text-[10px] font-black cursor-pointer hover:bg-rose-400"
                                      >
                                        Sí
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteUserId(null)}
                                        className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-bold cursor-pointer hover:bg-slate-700"
                                      >
                                        No
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingBalanceUserId(user.id);
                                          setAdjustMode('add');
                                          setAdjustAmount('100');
                                        }}
                                        title="Recargar Saldo Real"
                                        className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition-colors cursor-pointer"
                                      >
                                        <PlusCircle className="w-4 h-4" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingBalanceUserId(user.id);
                                          setAdjustMode('sub');
                                          setAdjustAmount('50');
                                        }}
                                        title="Restar Saldo Real"
                                        className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition-colors cursor-pointer"
                                      >
                                        <MinusCircle className="w-4 h-4" />
                                      </button>

                                      {!isFirebaseAdmin(user.email) && (
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteUserId(user.id)}
                                          title="Eliminar Usuario"
                                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Fullscreen Receipt Capture Lightbox */}
        {previewReceiptImage && (
          <div
            onClick={() => setPreviewReceiptImage(null)}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <div
              className="relative max-w-2xl w-full flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setPreviewReceiptImage(null)}
                className="self-end px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer hover:bg-slate-700"
              >
                ✕ Cerrar Capture
              </button>
              <img
                src={previewReceiptImage}
                alt="Comprobante de pago completo"
                className="max-h-[80vh] w-auto rounded-2xl border border-slate-700 shadow-2xl object-contain"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
