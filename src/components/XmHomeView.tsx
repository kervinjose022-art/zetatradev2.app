import React, { useState, useEffect } from 'react';
import {
  Plus,
  Minus,
  UserPlus,
  Rocket,
  FileText,
  RefreshCw,
  FileSpreadsheet,
  LayoutGrid,
  Megaphone,
  MoreVertical,
  Eye,
  EyeOff,
  ChevronRight,
  Clock,
  CheckCircle2,
  Zap,
  ShieldCheck,
  TrendingUp,
  Globe,
} from 'lucide-react';
import {
  DAILY_SIGNAL_SLOTS,
  DailySignalSlot,
  ClaimedSignalRecord,
  computeSignalProfitForSlot,
  resolvePlanTier,
} from './ZetaSignalModal';
import { ZetaPlansTable } from './ZetaPlansTable';
import { WithdrawalCalendar3D } from './WithdrawalCalendar3D';
import {
  formatClockWithSecondsInTimezone,
  formatCountdown,
  formatTimeInTimezone,
  getSignalWindowForToday,
  getUtcOffsetLabel,
  MASTER_SIGNAL_TIMEZONE,
} from '../utils/timezones';

interface XmHomeViewProps {
  userBalance: number;
  activePlanAmount?: number;
  userTimezone?: string;
  userCountry?: string;
  nowMs?: number;
  onOpenCountrySettings?: () => void;
  onNavigateToContrato: () => void;
  onNavigateToSpot: () => void;
  onNavigateToActivos: () => void;
  onOpenDeposit: (initialTab?: 'deposit' | 'withdraw') => void;
  onOpenInviteModal: () => void;
  onOpenAccountingModal: () => void;
  onOpenMoreModal: () => void;
  claimedSignals: Record<string, ClaimedSignalRecord>;
  onTriggerSignal: (slot: DailySignalSlot) => void;
  activePositionsCount: number;
}

export const XmHomeView: React.FC<XmHomeViewProps> = ({
  userBalance,
  activePlanAmount = 0,
  userTimezone = MASTER_SIGNAL_TIMEZONE,
  userCountry = 'Venezuela',
  nowMs,
  onOpenCountrySettings,
  onNavigateToContrato,
  onNavigateToSpot,
  onNavigateToActivos,
  onOpenDeposit,
  onOpenInviteModal,
  onOpenAccountingModal,
  onOpenMoreModal,
  claimedSignals,
  onTriggerSignal,
  activePositionsCount,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [localClockMs, setLocalClockMs] = useState<number>(() => nowMs ?? Date.now());

  const effectiveNowMs = nowMs ?? localClockMs;

  useEffect(() => {
    if (nowMs !== undefined) return;
    const id = setInterval(() => setLocalClockMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [nowMs]);

  useEffect(() => {
    const id = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % 3);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  const nowDate = new Date(effectiveNowMs);
  const localSlotTimes = DAILY_SIGNAL_SLOTS.map((s) =>
    formatTimeInTimezone(getSignalWindowForToday(s, nowDate, userTimezone).startUtcMs, userTimezone)
  );
  const announcements = [
    'Planes $10, $20, $40, $60, $80, $200, $300, $400 y $500 · Ganancia 5% diaria en 3 señales · Recuperación en 20 días.',
    `Señales diarias en ${userCountry}: ${localSlotTimes[0]}, ${localSlotTimes[1]} y ${localSlotTimes[2]} — Confirma tu orden y acredita ganancias.`,
    'Depósitos USDT BEP-20 verificados directo a tu Saldo Real sin comisiones ocultas.',
  ];

  const nextAvailableSlot =
    DAILY_SIGNAL_SLOTS.find(
      (s) =>
        !claimedSignals[s.id] &&
        effectiveNowMs >= getSignalWindowForToday(s, nowDate, userTimezone).startUtcMs
    ) ||
    DAILY_SIGNAL_SLOTS.find((s) => !claimedSignals[s.id]) ||
    DAILY_SIGNAL_SLOTS[0];

  const quickActions = [
    {
      id: 'recarga',
      label: 'Recarga',
      icon: Plus,
      onClick: () => onOpenDeposit('deposit'),
    },
    {
      id: 'retiro',
      label: 'Retirada de fondos',
      icon: Minus,
      onClick: () => onOpenDeposit('withdraw'),
    },
    {
      id: 'invitar',
      label: 'Invite a un amigo',
      icon: UserPlus,
      onClick: onOpenInviteModal,
    },
    {
      id: 'flashcash',
      label: 'Flashcash',
      icon: Rocket,
      onClick: () => onTriggerSignal(nextAvailableSlot),
    },
    {
      id: 'contrato',
      label: 'Contrato',
      icon: FileText,
      onClick: onNavigateToContrato,
    },
    {
      id: 'spot',
      label: 'Spot',
      icon: RefreshCw,
      onClick: onNavigateToSpot,
    },
    {
      id: 'registros',
      label: 'Registros contables',
      icon: FileSpreadsheet,
      onClick: onOpenAccountingModal,
    },
    {
      id: 'mas',
      label: 'Más',
      icon: LayoutGrid,
      onClick: onOpenMoreModal,
    },
  ];

  const claimedCount = Object.keys(claimedSignals).length;
  const planBase = activePlanAmount > 0 ? activePlanAmount : userBalance;
  const matchedPlan = resolvePlanTier(planBase);
  const dailyEarningsPreview = matchedPlan
    ? matchedPlan.dailyTotal
    : Math.round(userBalance * 0.05 * 100) / 100;

  return (
    <div className="flex-1 flex flex-col bg-[#070c17] text-slate-100 overflow-y-auto pb-24 w-full">
      <div className="max-w-5xl mx-auto w-full px-3 sm:px-5 pt-2.5 space-y-4">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0e2d25] via-[#0d3b32] to-[#082026] border border-emerald-500/20 shadow-2xl min-h-[168px] sm:min-h-[190px] flex items-center">
          <svg
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#65d42a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#082026" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M220 180 L260 155 L300 165 L345 120 L385 135 L430 85 L475 95 L520 45 L580 55 L600 35 L600 220 L220 220 Z"
              fill="url(#chartGlow)"
            />
            <path
              d="M220 180 L260 155 L300 165 L345 120 L385 135 L430 85 L475 95 L520 45 L580 55 L600 35"
              fill="none"
              stroke="#6ee72b"
              strokeWidth="2.5"
            />
          </svg>

          <div className="relative z-10 w-full p-4 sm:p-6 grid grid-cols-12 items-center gap-2">
            <div className="col-span-8 sm:col-span-7 space-y-2">
              <h1 className="text-[15px] sm:text-xl font-extrabold leading-snug text-[#74e82a] tracking-tight">
                Proteger los fondos y la privacidad de nuestros clientes es nuestra máxima prioridad.
              </h1>
              <p className="text-xs sm:text-sm text-slate-200/95 font-medium leading-snug max-w-md">
                Planes $10 a $500 · 5% diario en 3 señales · Recuperación en 20 días.
              </p>
            </div>

            <div className="col-span-4 sm:col-span-5 flex justify-end items-center">
              <svg
                viewBox="0 0 150 150"
                className="w-28 h-28 sm:w-36 sm:h-36 drop-shadow-[0_10px_25px_rgba(116,232,42,0.28)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="coinGold" cx="35%" cy="35%" r="70%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="45%" stopColor="#eab308" />
                    <stop offset="100%" stopColor="#713f12" />
                  </radialGradient>
                  <linearGradient id="ethDiamond" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fde047" />
                    <stop offset="100%" stopColor="#ca8a04" />
                  </linearGradient>
                </defs>
                <circle cx="75" cy="75" r="56" fill="url(#coinGold)" stroke="#fef9c3" strokeWidth="2.5" />
                <circle
                  cx="75"
                  cy="75"
                  r="46"
                  fill="#131926"
                  stroke="#eab308"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <polygon points="75,36 98,74 75,88 52,74" fill="url(#ethDiamond)" />
                <polygon points="75,36 75,88 52,74" fill="#fef08a" opacity="0.65" />
                <polygon points="75,94 98,80 75,114 52,80" fill="url(#ethDiamond)" />
                <polygon points="75,94 75,114 52,80" fill="#fef08a" opacity="0.65" />
              </svg>
            </div>
          </div>
        </section>

        {/* ANNOUNCEMENT BAR */}
        <div className="bg-[#0e1526] border border-slate-800/80 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Megaphone className="w-4 h-4 text-slate-200 shrink-0" />
            <p className="text-xs text-slate-300 truncate font-medium">
              {announcements[announcementIdx]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTriggerSignal(nextAvailableSlot)}
            aria-label="Ver señal activa"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/60 shrink-0 cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>

        {/* 2x4 QUICK ACTION GRID */}
        <section className="bg-[#0d1424]/70 border border-slate-800/60 rounded-2xl p-3 sm:p-4">
          <div className="grid grid-cols-4 gap-y-5 gap-x-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={action.onClick}
                  className="flex flex-col items-center justify-start text-center gap-2 group cursor-pointer min-h-[74px]"
                >
                  <div className="w-12 h-12 rounded-full bg-[#1a2234] group-hover:bg-[#232d44] border border-slate-700/60 group-hover:border-emerald-500/50 flex items-center justify-center text-white transition-all shadow-md group-active:scale-95">
                    <Icon className="w-5 h-5 stroke-[2]" />
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-200 font-medium leading-tight px-0.5">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* DAILY SIGNALS & DEPOSIT BANNER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <section className="lg:col-span-7 bg-[#0c1427] border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-black text-sm sm:text-base text-white">
                    Señales Diarias (5% / día)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {userBalance > 0
                      ? `Meta hoy: +$${dailyEarningsPreview.toFixed(2)} USD entre 3 señales`
                      : 'Activa desde $10 USD · Recuperas tu inversión en 20 días'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onOpenCountrySettings}
                  title="Cambiar país y zona horaria"
                  className="text-[10px] font-mono font-bold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 px-2.5 py-1 rounded-full flex items-center gap-1 cursor-pointer tabular-nums"
                >
                  <Globe className="w-3 h-3 shrink-0" />
                  <span>
                    {userCountry} · {formatClockWithSecondsInTimezone(effectiveNowMs, userTimezone)} ({getUtcOffsetLabel(userTimezone, nowDate)})
                  </span>
                </button>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-full tabular-nums">
                  {claimedCount}/3 hoy
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {DAILY_SIGNAL_SLOTS.map((slot) => {
                const claimed = claimedSignals[slot.id];
                const { startUtcMs, endUtcMs } = getSignalWindowForToday(slot, nowDate, userTimezone);
                const localTimeLabel = formatTimeInTimezone(startUtcMs, userTimezone);
                const isLive = effectiveNowMs >= startUtcMs && effectiveNowMs < endUtcMs;
                const isReady = effectiveNowMs >= startUtcMs;
                const remainingMs = Math.max(0, startUtcMs - effectiveNowMs);
                const expectedProfit = computeSignalProfitForSlot(planBase, slot.id);

                return (
                  <div
                    key={slot.id}
                    className={`rounded-xl p-3 border transition-all flex flex-col justify-between gap-2.5 ${
                      claimed
                        ? 'bg-emerald-950/30 border-emerald-500/30'
                        : isLive
                        ? 'bg-slate-900/95 border-lime-400 shadow-lg shadow-lime-500/10'
                        : isReady
                        ? 'bg-slate-900/90 border-lime-500/40'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          {localTimeLabel}
                        </span>
                        <div className="flex items-center gap-1">
                          {!claimed && isLive && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-lime-500/20 text-lime-300 border border-lime-500/40">
                              EN VIVO
                            </span>
                          )}
                          <span className="font-mono text-[10px] text-slate-400">{slot.pair}</span>
                        </div>
                      </div>
                      {claimed ? (
                        <div className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>+${claimed.profitUsd.toFixed(2)} P/L</span>
                        </div>
                      ) : userBalance > 0 ? (
                        <div className="space-y-0.5">
                          <div className="text-[11px] text-emerald-300 font-mono tabular-nums">
                            Ganancia: +${expectedProfit.toFixed(2)}
                          </div>
                          {!isReady && (
                            <div className="text-[10px] text-amber-300/90 font-mono tabular-nums">
                              En {formatCountdown(remainingMs)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">
                          {isReady ? 'Requiere depósito ($10-$500)' : `Abre en ${formatCountdown(remainingMs)}`}
                        </div>
                      )}
                    </div>

                    {!claimed ? (
                      <button
                        type="button"
                        onClick={() => onTriggerSignal(slot)}
                        className={`w-full py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          isReady
                            ? 'bg-[#52a61b] hover:bg-[#479316] text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                        }`}
                      >
                        {userBalance > 0 ? (isReady ? 'Seguir Orden' : 'Programada') : 'Activar Plan'}
                      </button>
                    ) : (
                      <div className="text-[11px] text-emerald-300/80 font-semibold text-center py-1">
                        Acreditada
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* DEPOSITAR AHORA CARD */}
          <section
            onClick={() => onOpenDeposit('deposit')}
            className="lg:col-span-5 relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#2a1914] via-[#13192b] to-[#082e2b] p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:border-emerald-500/40 transition-all min-h-[210px] group"
          >
            <svg
              viewBox="0 0 220 110"
              className="w-44 h-24 mb-2 group-hover:scale-105 transition-transform"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="prismGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#2dd4bf" />
                </linearGradient>
              </defs>
              <line x1="40" y1="88" x2="78" y2="28" stroke="#ec4899" strokeWidth="1.2" opacity="0.45" />
              <line x1="145" y1="92" x2="188" y2="24" stroke="#2dd4bf" strokeWidth="1.2" opacity="0.45" />
              <line x1="158" y1="54" x2="180" y2="22" stroke="#f59e0b" strokeWidth="1.2" opacity="0.5" />
              <circle cx="52" cy="36" r="10" fill="url(#prismGrad)" opacity="0.85" />
              <circle cx="62" cy="76" r="7" fill="url(#prismGrad)" opacity="0.75" />
              <circle cx="164" cy="34" r="9" fill="url(#prismGrad)" opacity="0.85" />
              <circle cx="152" cy="84" r="6" fill="url(#prismGrad)" opacity="0.75" />
              <circle cx="110" cy="56" r="28" fill="#090d16" stroke="url(#prismGrad)" strokeWidth="2.5" />
              <polygon points="110,36 123,56 110,64 97,56" fill="url(#prismGrad)" />
              <polygon points="110,67 123,59 110,77 97,59" fill="url(#prismGrad)" opacity="0.9" />
            </svg>

            <h3 className="text-xl font-black text-white tracking-tight">Depositar ahora</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xs leading-relaxed">
              Planes desde $10 hasta $500 USDT (BEP-20) con 5% de ganancia diaria.
            </p>
          </section>
        </div>

        {/* REAL ACCOUNT SUMMARY & LIVE MARKET */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 bg-[#0c1427] border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400">Cuenta Real</span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Real
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-2xl font-black font-mono tabular-nums text-white">
                  {showBalance
                    ? `$${userBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    : '••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowBalance(!showBalance)}
                  aria-label="Ocultar o mostrar saldo"
                  className="p-1.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenDeposit('deposit')}
                className="px-3.5 py-2 rounded-xl bg-[#52a61b] hover:bg-[#479316] text-xs font-bold text-white cursor-pointer"
              >
                Depositar
              </button>
              <button
                type="button"
                onClick={onNavigateToActivos}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Activos ({activePositionsCount})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="md:col-span-6 bg-[#0c1427] border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">Mercado Cripto en Vivo</h4>
                <p className="text-xs text-slate-400">
                  ETH/USDT +2.15% · BTC/USDT +1.42% · SOL/USDT +3.18%
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onNavigateToContrato}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Operar</span>
            </button>
          </div>
        </section>

        {/* 3D WITHDRAWAL CALENDAR (DAYS 10, 20 & 30) */}
        <WithdrawalCalendar3D
          nowMs={effectiveNowMs}
          userTimezone={userTimezone}
          userCountry={userCountry}
          onWithdrawClick={() => onOpenDeposit('withdraw')}
        />

        {/* PLANS & 40-DAY PROGRESS TABLE */}
        <ZetaPlansTable activePlanAmount={matchedPlan?.plan || 0} />
      </div>
    </div>
  );
};
