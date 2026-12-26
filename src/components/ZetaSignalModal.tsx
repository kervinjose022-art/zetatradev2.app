import React, { useState, useEffect } from 'react';
import { X, Loader2, Wallet, Clock } from 'lucide-react';
import {
  formatCountdown,
  formatFullTimestampInTimezone,
  formatTimeInTimezone,
  getSignalWindowForToday,
  getUtcOffsetLabel,
  MASTER_SIGNAL_TIMEZONE,
} from '../utils/timezones';

export interface DailySignalSlot {
  id: 'slot_10' | 'slot_15' | 'slot_17';
  label: string;
  hour: number;
  minute: number;
  pair: string;
  baseSymbol: string;
  basePrice: number;
}

export interface InvestmentPlanRow {
  plan: 10 | 20 | 40 | 60 | 80 | 200 | 300 | 400 | 500;
  perSignalDisplay: number;
  dailyTotal: number;
  day20Total: number;
  day40Total: number;
}

export const INVESTMENT_PLANS_TABLE: InvestmentPlanRow[] = [
  { plan: 10, perSignalDisplay: 0.17, dailyTotal: 0.5, day20Total: 10, day40Total: 20 },
  { plan: 20, perSignalDisplay: 0.33, dailyTotal: 1, day20Total: 20, day40Total: 40 },
  { plan: 40, perSignalDisplay: 0.67, dailyTotal: 2, day20Total: 40, day40Total: 80 },
  { plan: 60, perSignalDisplay: 1.0, dailyTotal: 3, day20Total: 60, day40Total: 120 },
  { plan: 80, perSignalDisplay: 1.33, dailyTotal: 4, day20Total: 80, day40Total: 160 },
  { plan: 200, perSignalDisplay: 3.33, dailyTotal: 10, day20Total: 200, day40Total: 400 },
  { plan: 300, perSignalDisplay: 5.0, dailyTotal: 15, day20Total: 300, day40Total: 600 },
  { plan: 400, perSignalDisplay: 6.67, dailyTotal: 20, day20Total: 400, day40Total: 800 },
  { plan: 500, perSignalDisplay: 8.33, dailyTotal: 25, day20Total: 500, day40Total: 1000 },
];

export function resolvePlanTier(amount: number): InvestmentPlanRow | null {
  if (!amount || amount < 10) return null;
  for (let i = INVESTMENT_PLANS_TABLE.length - 1; i >= 0; i--) {
    if (amount >= INVESTMENT_PLANS_TABLE[i].plan) {
      return INVESTMENT_PLANS_TABLE[i];
    }
  }
  return null;
}

export const DAILY_SIGNAL_SLOTS: DailySignalSlot[] = [
  {
    id: 'slot_10',
    label: '10:00 AM',
    hour: 10,
    minute: 0,
    pair: 'BTC/USDT',
    baseSymbol: 'B',
    basePrice: 76693.34,
  },
  {
    id: 'slot_15',
    label: '3:00 PM',
    hour: 15,
    minute: 0,
    pair: 'ETH/USDT',
    baseSymbol: 'E',
    basePrice: 3428.5,
  },
  {
    id: 'slot_17',
    label: '5:00 PM',
    hour: 17,
    minute: 0,
    pair: 'SOL/USDT',
    baseSymbol: 'S',
    basePrice: 184.72,
  },
];

export function computeSignalProfitForSlot(
  planOrBalance: number,
  slotId: DailySignalSlot['id']
): number {
  if (!planOrBalance || planOrBalance <= 0) return 0;
  const matchedPlan = resolvePlanTier(planOrBalance);
  const dailyTotal = matchedPlan
    ? matchedPlan.dailyTotal
    : Math.round(planOrBalance * 0.05 * 100) / 100;
  const s1 = matchedPlan
    ? matchedPlan.perSignalDisplay
    : Math.round((dailyTotal / 3) * 100) / 100;
  const s2 = s1;
  const s3 = Math.round((dailyTotal - s1 - s2) * 100) / 100;
  if (slotId === 'slot_10') return s1;
  if (slotId === 'slot_15') return s2;
  return s3;
}

export interface ClaimedSignalRecord {
  slotId: DailySignalSlot['id'];
  pair: string;
  profitUsd: number;
  claimedAt: string;
  entryPrice: number;
  settlementPrice: number;
  amount: number;
}

interface ZetaSignalModalProps {
  isOpen: boolean;
  slot: DailySignalSlot | null;
  userBalance: number;
  planAmount: number;
  userTimezone?: string;
  userCountry?: string;
  nowMs?: number;
  onClose: () => void;
  onOpenDeposit: () => void;
  onSettleProfit: (record: ClaimedSignalRecord) => void;
}

export const ZetaSignalModal: React.FC<ZetaSignalModalProps> = ({
  isOpen,
  slot,
  userBalance,
  planAmount,
  userTimezone = MASTER_SIGNAL_TIMEZONE,
  userCountry = 'Venezuela',
  nowMs,
  onClose,
  onOpenDeposit,
  onSettleProfit,
}) => {
  const [step, setStep] = useState<'invite' | 'confirm_order' | 'executing' | 'result'>('invite');
  const [createdAtStr, setCreatedAtStr] = useState('');
  const [openingTimeStr, setOpeningTimeStr] = useState('');
  const [entryPrice, setEntryPrice] = useState(0);
  const [settlementPrice, setSettlementPrice] = useState(0);
  const [computedProfit, setComputedProfit] = useState(0);
  const [computedAmount, setComputedAmount] = useState(0);
  const [orderAmountString, setOrderAmountString] = useState('0.00000000');
  const [localClockMs, setLocalClockMs] = useState<number>(() => nowMs ?? Date.now());

  const effectiveNowMs = nowMs ?? localClockMs;
  const effectiveBase = planAmount > 0 ? planAmount : userBalance;

  useEffect(() => {
    if (!isOpen || nowMs !== undefined) return;
    setLocalClockMs(Date.now());
    const id = setInterval(() => setLocalClockMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isOpen, nowMs]);

  useEffect(() => {
    if (!isOpen || !slot) return;
    setStep('invite');

    const baseNow = nowMs ?? Date.now();
    setCreatedAtStr(formatFullTimestampInTimezone(baseNow - 20 * 1000, userTimezone));
    setOpeningTimeStr(formatFullTimestampInTimezone(baseNow, userTimezone));

    const profit = computeSignalProfitForSlot(effectiveBase, slot.id);
    const orderCapital = Math.round((effectiveBase / 3) * 100) / 100;

    const jitter = (Math.random() - 0.5) * (slot.basePrice * 0.0008);
    const entry = Math.round((slot.basePrice + jitter) * 100) / 100;
    const delta = slot.basePrice * 0.001 + Math.abs(jitter) * 0.4;
    const settle = Math.round((entry + delta) * 100) / 100;

    setEntryPrice(entry);
    setSettlementPrice(settle);
    setComputedProfit(profit);
    setComputedAmount(orderCapital);
    setOrderAmountString(orderCapital.toFixed(8));
  }, [isOpen, slot, effectiveBase, userTimezone]);

  if (!isOpen || !slot) return null;

  const { startUtcMs } = getSignalWindowForToday(slot, new Date(effectiveNowMs), userTimezone);
  const localSignalTime = formatTimeInTimezone(startUtcMs, userTimezone);
  const tzOffsetLabel = getUtcOffsetLabel(userTimezone, new Date(effectiveNowMs));
  const isSignalUnlocked = effectiveNowMs >= startUtcMs;
  const remainingMs = Math.max(0, startUtcMs - effectiveNowMs);

  const hasActiveBalance = userBalance > 0;

  const handleConfirmOrder = () => {
    if (!isSignalUnlocked) return;
    const execNow = Date.now();
    setOpeningTimeStr(formatFullTimestampInTimezone(execNow, userTimezone));
    setCreatedAtStr(formatFullTimestampInTimezone(execNow - 20 * 1000, userTimezone));
    setStep('executing');
    setTimeout(() => {
      setStep('result');
    }, 600);
  };

  const handleFinalize = () => {
    onSettleProfit({
      slotId: slot.id,
      pair: slot.pair,
      profitUsd: computedProfit,
      claimedAt: openingTimeStr,
      entryPrice,
      settlementPrice,
      amount: computedAmount,
    });
    onClose();
  };

  const pairColor =
    slot.pair.startsWith('BTC')
      ? 'bg-[#f7931a]'
      : slot.pair.startsWith('ETH')
      ? 'bg-indigo-500'
      : 'bg-violet-600';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      {!hasActiveBalance ? (
        <div className="relative w-full max-w-[360px] bg-white text-slate-900 rounded-[28px] px-6 pt-8 pb-7 shadow-2xl text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar señal"
            className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#52a61b] mb-3">
            <Wallet className="w-7 h-7" />
          </div>

          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-0.5 inline-block mb-2">
            Señal {localSignalTime} · {slot.pair}
          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-2">Saldo Real en $0.00</h3>
          <p className="text-xs text-slate-600 leading-relaxed mb-5">
            Deposita un plan de{' '}
            <strong>$10, $20, $40, $60, $80, $200, $300, $400 o $500</strong> para ganar{' '}
            <strong>1.67% por señal</strong> (<strong>5% diario</strong> entre las 3 señales) y
            recuperar tu capital en 20 días.
          </p>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDeposit();
            }}
            className="w-full py-3.5 rounded-full bg-[#52a61b] hover:bg-[#479316] active:scale-[0.98] text-white font-semibold text-sm shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
          >
            Depositar ahora
          </button>
        </div>
      ) : (
        <>
          {/* STEP 1: Invitation to Follow Order */}
          {step === 'invite' && (
            <div className="relative w-full max-w-[350px] bg-white text-slate-900 rounded-[28px] px-6 pt-8 pb-7 shadow-2xl text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar señal"
                className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mx-auto w-36 h-32 flex items-center justify-center mb-3">
                <svg viewBox="0 0 160 135" className="w-full h-full" aria-hidden="true">
                  <rect x="44" y="18" width="76" height="96" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
                  <path d="M68 18 C68 8, 96 8, 96 18 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
                  <circle cx="82" cy="14" r="3" fill="#52a61b" />
                  <text x="86" y="42" fontSize="9.5" fontWeight="800" fill="#0f172a" fontFamily="sans-serif">TRADE</text>
                  <rect x="74" y="50" width="36" height="5" rx="2.5" fill="#e2e8f0" />
                  <rect x="74" y="61" width="36" height="5" rx="2.5" fill="#e2e8f0" />
                  <rect x="96" y="74" width="14" height="10" rx="2" fill="#cbd5e1" />
                  <path d="M24 114 L98 114 C104 114, 108 106, 108 98 L36 98 C36 106, 30 114, 24 114 Z" fill="#52a61b" stroke="#1e293b" strokeWidth="1.3" />
                  <path d="M98 114 L126 114 C121 114, 118 106, 118 98 L108 98 C108 106, 104 114, 98 114 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="1.3" />
                  <circle cx="44" cy="64" r="24" fill="#ffffff" />
                  <circle cx="44" cy="64" r="20" fill="#09090b" />
                  <text x="44" y="73" textAnchor="middle" fontSize="26" fontWeight="800" fill="#ffffff" fontFamily="sans-serif">$</text>
                </svg>
              </div>

              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-0.5 inline-block mb-1.5">
                Señal {localSignalTime} · {slot.pair} (+${computedProfit.toFixed(2)})
              </div>

              <div className="text-[10px] font-mono text-slate-500 mb-2">
                {userCountry} ({tzOffsetLabel})
              </div>

              {!isSignalUnlocked ? (
                <>
                  <h3 className="text-[17px] leading-snug font-bold text-slate-900 mb-3 px-1">
                    Señal programada para las {localSignalTime}
                  </h3>
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-5 text-xs text-amber-800 space-y-1">
                    <div className="flex items-center justify-center gap-1.5 font-bold">
                      <Clock className="w-4 h-4 text-amber-600" />
                      <span>Faltan {formatCountdown(remainingMs)}</span>
                    </div>
                    <p className="text-[11px] text-amber-700">
                      Se habilitará automáticamente a la hora exacta de {userCountry}.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-full bg-slate-200 text-slate-500 font-semibold text-sm cursor-not-allowed"
                  >
                    Disponible a las {localSignalTime}
                  </button>
                </>
              ) : (
                <>
                  <h3 className="text-[19px] leading-snug font-bold text-slate-900 mb-6 px-1">
                    Hay una nueva invitación a seguir órdenes. !!!
                  </h3>

                  <button
                    type="button"
                    onClick={() => setStep('confirm_order')}
                    className="w-full py-3.5 rounded-full bg-[#52a61b] hover:bg-[#479316] active:scale-[0.98] text-white font-semibold text-base shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
                  >
                    confirmar
                  </button>
                </>
              )}
            </div>
          )}

          {/* STEP 2: Confirm Order */}
          {(step === 'confirm_order' || step === 'executing') && (
            <div className="relative w-full max-w-[350px] bg-white text-slate-900 rounded-[28px] px-6 pt-8 pb-7 shadow-2xl text-center">
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar confirmación"
                className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mx-auto w-40 h-32 flex items-center justify-center mb-3">
                <svg viewBox="0 0 170 135" className="w-full h-full" aria-hidden="true">
                  <path
                    d="M90 12 L100 28 L118 14 L112 34 L132 30 L118 46 L136 56 L112 58 L95 45 Z"
                    fill="#52a61b"
                  />
                  <path d="M38 22 L40 28 L46 30 L40 32 L38 38 L36 32 L30 30 L36 28 Z" fill="#0f172a" />
                  <rect x="46" y="34" width="68" height="82" rx="4" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
                  <rect x="56" y="78" width="44" height="6" rx="3" fill="#e2e8f0" />
                  <rect x="56" y="90" width="38" height="6" rx="3" fill="#e2e8f0" />
                  <rect x="56" y="102" width="28" height="6" rx="3" fill="#e2e8f0" />
                  <rect x="24" y="40" width="66" height="42" rx="5" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
                  <rect x="25" y="48" width="64" height="8" fill="#52a61b" />
                  <rect x="30" y="65" width="9" height="7" rx="1.5" fill="none" stroke="#1e293b" strokeWidth="1.2" />
                  <rect x="44" y="66" width="12" height="3" rx="1.5" fill="#1e293b" />
                  <circle cx="74" cy="70" r="3.5" fill="none" stroke="#1e293b" strokeWidth="1.2" />
                  <circle cx="79" cy="70" r="3.5" fill="none" stroke="#1e293b" strokeWidth="1.2" />
                  <circle cx="106" cy="94" r="18" fill="#ffffff" />
                  <circle cx="106" cy="94" r="15" fill="#09090b" />
                  <text x="106" y="101" textAnchor="middle" fontSize="19" fontWeight="800" fill="#ffffff" fontFamily="sans-serif">$</text>
                </svg>
              </div>

              <h3 className="text-[20px] font-bold text-slate-900 mb-5">Confirmar pedido</h3>

              <div className="bg-[#f3f4f6] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 mb-6">
                <span className="text-xs sm:text-sm text-slate-400 truncate text-left">
                  Confirmar el importe del pedido
                </span>
                <span className="text-sm font-bold font-mono tabular-nums text-[#52a61b] shrink-0">
                  {orderAmountString}
                </span>
              </div>

              <button
                type="button"
                disabled={step === 'executing'}
                onClick={handleConfirmOrder}
                className="w-full py-3.5 rounded-full bg-[#52a61b] hover:bg-[#479316] disabled:opacity-80 active:scale-[0.98] text-white font-semibold text-base shadow-lg shadow-emerald-600/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {step === 'executing' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Ejecutando orden...</span>
                  </>
                ) : (
                  <span>Confirmar pedido</span>
                )}
              </button>
            </div>
          )}

          {/* STEP 3: Profit Settlement Result */}
          {step === 'result' && (
            <div className="relative w-full max-w-[360px] bg-white text-slate-900 rounded-[28px] px-6 pt-7 pb-6 shadow-2xl">
              <div className="flex items-center justify-center gap-2.5 mb-4">
                <div className="flex items-center -space-x-2">
                  <div className={`w-7 h-7 rounded-full ${pairColor} text-white font-black text-xs flex items-center justify-center ring-2 ring-white`}>
                    {slot.baseSymbol}
                  </div>
                  <div className="w-7 h-7 rounded-full bg-[#26a17b] text-white font-black text-xs flex items-center justify-center ring-2 ring-white">
                    T
                  </div>
                </div>
                <span className="font-bold text-base text-slate-900">{slot.pair}</span>
              </div>

              <div className="text-center mb-5">
                <div className="text-[40px] leading-none font-semibold text-[#52a61b] tabular-nums tracking-tight">
                  +{computedProfit.toFixed(2)}
                </div>
                <div className="text-sm font-semibold text-slate-700 mt-1.5">P/L</div>
              </div>

              <div className="divide-y divide-slate-100 text-[13px] sm:text-sm mb-6">
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-400">Amount</span>
                  <span className="font-semibold text-slate-900 font-mono tabular-nums">{computedAmount}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-400">Created At</span>
                  <span className="font-semibold text-slate-900 font-mono tabular-nums">{createdAtStr}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-400">Opening Time</span>
                  <span className="font-semibold text-slate-900 font-mono tabular-nums">{openingTimeStr}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-400">Entry Price</span>
                  <span className="font-semibold text-slate-900 font-mono tabular-nums">{entryPrice.toFixed(2)}</span>
                </div>
                <div className="py-3 flex items-center justify-between gap-2">
                  <span className="text-slate-400">Settlement Price</span>
                  <span className="font-semibold text-slate-900 font-mono tabular-nums">{settlementPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFinalize}
                className="w-full py-3.5 rounded-full bg-[#52a61b] hover:bg-[#479316] active:scale-[0.98] text-white font-semibold text-base shadow-lg shadow-emerald-600/25 transition-all cursor-pointer"
              >
                Confirm
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
