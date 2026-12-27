import React, { useState, useRef } from 'react';
import {
  X,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  Copy,
  Wallet,
  ShieldCheck,
  Upload,
  Image as ImageIcon,
  Trash2,
  FileCheck2,
  TrendingUp,
  AlertCircle,
  CalendarClock,
} from 'lucide-react';
import { DAILY_SIGNAL_SLOTS, resolvePlanTier } from './ZetaSignalModal';
import { WithdrawalCalendar3D } from './WithdrawalCalendar3D';
import {
  formatTimeInTimezone,
  getSignalWindowForToday,
  getWithdrawalScheduleInfo,
  MASTER_SIGNAL_TIMEZONE,
  MIN_WITHDRAWAL_AMOUNT,
} from '../utils/timezones';

export interface BrokerDepositRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  method: 'usdt' | 'binance' | 'pagomovil';
  reference?: string;
  receiptImage: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface BrokerWithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  walletAddress: string;
  network: 'BEP-20';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
}

export const BEP20_DEPOSIT_ADDRESS = '0x29f0f1edd5258ee3b7553bff665df4d1dd811af0';
export const DEPOSIT_PLANS = [10, 20, 40, 60, 80, 200, 300, 400, 500] as const;

interface BrokerDepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance: number;
  availableProfit?: number;
  nowMs?: number;
  userTimezone?: string;
  userCountry?: string;
  initialTab?: 'deposit' | 'withdraw';
  onDepositSubmit: (payload: {
    amount: number;
    method: 'usdt';
    receiptImage: string;
  }) => Promise<void> | void;
  onWithdrawSubmit: (payload: {
    amount: number;
    walletAddress: string;
  }) => Promise<void> | void;
}

const compressReceiptImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) {
        reject(new Error('Archivo vacío'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const tryEncode = (maxSide: number, quality: number): string => {
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            if (width > height) {
              height = Math.round((height * maxSide) / width);
              width = maxSide;
            } else {
              width = Math.round((width * maxSide) / height);
              height = maxSide;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) return dataUrl;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        let result = tryEncode(800, 0.72);
        if (result.length > 380000) result = tryEncode(680, 0.58);
        if (result.length > 380000) result = tryEncode(540, 0.45);
        if (result.length > 430000) {
          reject(new Error('La imagen es demasiado pesada incluso comprimida.'));
          return;
        }
        resolve(result);
      };
      img.onerror = () => {
        if (dataUrl.length <= 430000) {
          resolve(dataUrl);
        } else {
          reject(new Error('Formato de imagen no compatible o demasiado pesado.'));
        }
      };
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Error leyendo imagen'));
    reader.readAsDataURL(file);
  });
};

export const BrokerDepositModal: React.FC<BrokerDepositModalProps> = ({
  isOpen,
  onClose,
  userBalance,
  availableProfit = 0,
  nowMs,
  userTimezone = MASTER_SIGNAL_TIMEZONE,
  userCountry = 'Venezuela',
  initialTab = 'deposit',
  onDepositSubmit,
  onWithdrawSubmit,
}) => {
  const [tab, setTab] = useState<'deposit' | 'withdraw'>(initialTab);
  const [amount, setAmount] = useState<number>(10);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(MIN_WITHDRAWAL_AMOUNT);
  const [withdrawWallet, setWithdrawWallet] = useState('');
  const [receiptImage, setReceiptImage] = useState<string>('');
  const [receiptName, setReceiptName] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg('');
      setIsSuccess(false);
      setIsSubmitting(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const matchedTier = resolvePlanTier(amount);
  const perSignal = matchedTier ? matchedTier.perSignalDisplay : Math.round((amount * 0.05 / 3) * 100) / 100;
  const dailyGain = matchedTier ? matchedTier.dailyTotal : Math.round(amount * 0.05 * 100) / 100;
  const day20Total = matchedTier ? matchedTier.day20Total : amount;
  const day40Total = matchedTier ? matchedTier.day40Total : amount * 2;
  const effectiveNowMs = nowMs ?? Date.now();
  const nowDate = new Date(effectiveNowMs);
  const localTimes = DAILY_SIGNAL_SLOTS.map((s) =>
    formatTimeInTimezone(getSignalWindowForToday(s, nowDate, userTimezone).startUtcMs, userTimezone)
  );
  const schedule = getWithdrawalScheduleInfo(effectiveNowMs, userTimezone);
  const effectiveAvailableProfit = Math.max(
    0,
    Math.round(Math.min(availableProfit, userBalance) * 100) / 100
  );
  const canWithdrawNow =
    schedule.isWithdrawalDay && effectiveAvailableProfit >= MIN_WITHDRAWAL_AMOUNT;

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setIsProcessingImage(true);
    try {
      const compressed = await compressReceiptImage(file);
      setReceiptImage(compressed);
      setReceiptName(file.name);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo cargar la captura del comprobante. Intenta con otra imagen.'
      );
    } finally {
      setIsProcessingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg('');

    if (tab === 'deposit') {
      if (!DEPOSIT_PLANS.includes(amount as (typeof DEPOSIT_PLANS)[number])) {
        setErrorMsg(
          'Selecciona un plan válido: $10, $20, $40, $60, $80, $200, $300, $400 o $500 USD.'
        );
        return;
      }
      if (!receiptImage) {
        setErrorMsg('Por favor sube el capture del comprobante de pago para continuar.');
        return;
      }
      setIsSubmitting(true);
      try {
        await onDepositSubmit({
          amount,
          method: 'usdt',
          receiptImage,
        });
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setReceiptImage('');
          setReceiptName('');
          onClose();
        }, 1800);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'No se pudo guardar el comprobante en Firebase. Verifica tu sesión e intenta de nuevo.'
        );
      } finally {
        setIsSubmitting(false);
      }
    } else {
      const cleanWallet = withdrawWallet.trim();
      const roundedAmount = Math.round((Number(withdrawAmount) || 0) * 100) / 100;

      if (!schedule.isWithdrawalDay) {
        setErrorMsg(
          `Los retiros solo están habilitados los días 10, 20 y 30 de cada mes. Próximo día: ${schedule.nextLabel}.`
        );
        return;
      }
      if (!roundedAmount || roundedAmount < MIN_WITHDRAWAL_AMOUNT) {
        setErrorMsg(`El retiro mínimo es de $${MIN_WITHDRAWAL_AMOUNT} USD en ganancias.`);
        return;
      }
      if (roundedAmount > effectiveAvailableProfit) {
        setErrorMsg(
          `Solo puedes retirar ganancias disponibles ($${effectiveAvailableProfit.toFixed(2)} USD). El capital depositado no es retirable.`
        );
        return;
      }
      if (cleanWallet.length < 10 || cleanWallet.length > 140) {
        setErrorMsg('Ingresa una dirección USDT BEP-20 válida de destino.');
        return;
      }

      setIsSubmitting(true);
      try {
        await onWithdrawSubmit({
          amount: roundedAmount,
          walletAddress: cleanWallet,
        });
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setWithdrawWallet('');
          setWithdrawAmount(MIN_WITHDRAWAL_AMOUNT);
          onClose();
        }, 1800);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'No se pudo enviar la solicitud de retiro a Firebase. Verifica tu sesión e intenta de nuevo.'
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#0c1427] border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-base sm:text-lg text-white">Cajero — Cuenta Real</h3>
              <p className="text-xs text-slate-400">
                Saldo Real Disponible:{' '}
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  ${userBalance.toFixed(2)} USD
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cajero"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-2 p-1 mt-4 bg-slate-950 rounded-2xl border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setTab('deposit');
              setErrorMsg('');
            }}
            className={`py-2.5 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'deposit'
                ? 'bg-[#52a61b] text-white font-black shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowDownCircle className="w-4 h-4" />
            <span>Depositar Plan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('withdraw');
              setErrorMsg('');
            }}
            className={`py-2.5 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'withdraw'
                ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>Retirar Saldo Real</span>
          </button>
        </div>

        {isSuccess ? (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-xl font-bold text-white">
              {tab === 'deposit' ? '¡Comprobante Enviado!' : '¡Solicitud de Retiro Enviada!'}
            </h4>
            <p className="text-sm text-slate-300 max-w-xs">
              {tab === 'deposit'
                ? `Tu depósito del Plan $${amount} USD fue enviado al administrador para activar tu saldo real.`
                : `Tu solicitud de retiro por $${Number(withdrawAmount).toFixed(2)} USD en ganancias fue registrada con tu dirección BEP-20 para revisión del administrador.`}
            </p>
          </div>
        ) : tab === 'deposit' ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Plans Selector ($10, $20, $40, $60, $80, $200, $300, $400, $500) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-300">
                  Selecciona tu Plan de Depósito (USDT BEP-20)
                </label>
                <span className="text-xs font-mono font-bold text-emerald-400 tabular-nums">
                  Nivel ${amount}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {DEPOSIT_PLANS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`py-2.5 text-xs font-mono font-black rounded-xl border transition-all cursor-pointer tabular-nums ${
                      amount === val
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-md'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    ${val}
                  </button>
                ))}
              </div>
            </div>

            {/* Plan Return Breakdown (1.67%/signal, 5% daily, Day 20 & Day 40) */}
            <div className="bg-emerald-950/35 border border-emerald-500/30 rounded-2xl p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-bold text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4" />
                  Plan Nivel ${amount} · 5% Diario
                </span>
                <span className="font-mono tabular-nums">+${dailyGain.toFixed(2)} / día</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center bg-slate-950/70 rounded-xl p-2 border border-slate-800/80">
                <div>
                  <div className="text-[10px] text-slate-400">Por Señal</div>
                  <div className="font-mono font-black text-lime-400 tabular-nums">
                    ${perSignal.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Diario (5%)</div>
                  <div className="font-mono font-black text-emerald-400 tabular-nums">
                    ${dailyGain.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Día 20</div>
                  <div className="font-mono font-black text-white tabular-nums">
                    ${day20Total.toFixed(0)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Día 40</div>
                  <div className="font-mono font-black text-cyan-300 tabular-nums">
                    ${day40Total.toLocaleString('en-US')}
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Cada señal paga <strong className="text-lime-300">1.67%</strong> ({localTimes[0]}, {localTimes[1]} y {localTimes[2]} en {userCountry}). Recuperas el 100% en <strong className="text-white">20 días</strong> y duplicas al <strong className="text-cyan-300">Día 40</strong>.
              </p>
            </div>

            {/* BEP-20 Wallet Address */}
            <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-bold">Red USDT BEP-20 (BSC)</span>
                <button
                  type="button"
                  onClick={() => handleCopy(BEP20_DEPOSIT_ADDRESS)}
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? '¡Dirección copiada!' : 'Copiar dirección'}</span>
                </button>
              </div>
              <div className="font-mono text-emerald-300 break-all select-all bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-[11px] sm:text-xs">
                {BEP20_DEPOSIT_ADDRESS}
              </div>
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Envía exactamente ${amount} USDT (BEP-20) y adjunta el capture abajo.
              </p>
            </div>

            {/* Capture del Comprobante de Pago (sin campo TxID) */}
            <div className="space-y-2.5 p-3.5 bg-slate-950 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-emerald-400" />
                  <span>Capture del Comprobante de Pago *</span>
                </label>
                {receiptImage && (
                  <button
                    type="button"
                    onClick={() => {
                      setReceiptImage('');
                      setReceiptName('');
                    }}
                    className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer font-semibold"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Quitar</span>
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleReceiptUpload}
                className="hidden"
              />

              {!receiptImage ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingImage}
                  className="w-full py-4 px-4 rounded-xl border-2 border-dashed border-emerald-500/40 hover:border-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isProcessingImage
                      ? 'Procesando capture...'
                      : 'Subir Capture del Comprobante de Pago'}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900 border border-emerald-500/40">
                  <img
                    src={receiptImage}
                    alt="Capture comprobante"
                    className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Capture adjuntado</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {receiptName || 'comprobante_pago.jpg'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    Cambiar
                  </button>
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl font-medium">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessingImage || isSubmitting}
              className="w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer shadow-lg bg-[#52a61b] hover:bg-[#479316] disabled:opacity-60 text-white shadow-emerald-500/20"
            >
              {isSubmitting ? 'Enviando a Firebase...' : `Enviar Comprobante Plan $${amount} USD`}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Compact 3D Withdrawal Calendar */}
            <WithdrawalCalendar3D
              compact
              nowMs={effectiveNowMs}
              userTimezone={userTimezone}
              userCountry={userCountry}
            />

            {/* Capital vs Withdrawable Profit Summary */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
                <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                  Saldo Real Total
                </div>
                <div className="font-mono font-black text-base text-slate-200 tabular-nums mt-0.5">
                  ${userBalance.toFixed(2)}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Capital + ganancias</div>
              </div>
              <div className="bg-emerald-950/35 border border-emerald-500/35 rounded-2xl p-3">
                <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-300">
                  Ganancias Retirables
                </div>
                <div className="font-mono font-black text-base text-emerald-400 tabular-nums mt-0.5">
                  ${effectiveAvailableProfit.toFixed(2)}
                </div>
                <div className="text-[10px] text-emerald-200/80 mt-0.5">Solo ganancias · Mín. $50</div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-[11px] text-amber-200 leading-relaxed">
              <CalendarClock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Retiros cada <strong className="text-white">10 días</strong> (días{' '}
                <strong className="text-amber-300">10, 20 y 30</strong> de cada mes), monto mínimo{' '}
                <strong className="text-white">${MIN_WITHDRAWAL_AMOUNT} USD</strong>. Solo puedes retirar{' '}
                <strong className="text-emerald-300">ganancias generadas</strong>, no el capital depositado.
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Monto a Retirar (USDT)
                </label>
                {effectiveAvailableProfit >= MIN_WITHDRAWAL_AMOUNT && (
                  <button
                    type="button"
                    onClick={() => setWithdrawAmount(effectiveAvailableProfit)}
                    className="text-[11px] font-mono font-bold text-amber-400 hover:text-amber-300 cursor-pointer tabular-nums"
                  >
                    Retirar máx: ${effectiveAvailableProfit.toFixed(2)}
                  </button>
                )}
              </div>
              <input
                type="number"
                min={MIN_WITHDRAWAL_AMOUNT}
                step="0.01"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                disabled={!canWithdrawNow || isSubmitting}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono font-bold focus:border-amber-500 focus:outline-none disabled:opacity-50"
                placeholder={`Mínimo ${MIN_WITHDRAWAL_AMOUNT}`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Tu Dirección de Retiro USDT (Red BEP-20) *
              </label>
              <input
                type="text"
                required
                minLength={10}
                maxLength={140}
                value={withdrawWallet}
                onChange={(e) => setWithdrawWallet(e.target.value)}
                disabled={!canWithdrawNow || isSubmitting}
                placeholder="0x..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:border-amber-500 focus:outline-none disabled:opacity-50"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Esta dirección se enviará al administrador para procesar tu pago BEP-20.
              </p>
            </div>

            {!schedule.isWithdrawalDay && (
              <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/25 p-2.5 rounded-xl flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Hoy no es día de retiro en {userCountry}. Podrás retirar el próximo{' '}
                  <strong className="text-white">{schedule.nextLabel}</strong>.
                </span>
              </div>
            )}

            {schedule.isWithdrawalDay && effectiveAvailableProfit < MIN_WITHDRAWAL_AMOUNT && (
              <div className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 p-2.5 rounded-xl flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Necesitas al menos <strong>${MIN_WITHDRAWAL_AMOUNT} USD</strong> en ganancias para solicitar un retiro. Actualmente tienes{' '}
                  <strong>${effectiveAvailableProfit.toFixed(2)} USD</strong> retirables.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl font-medium">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={!canWithdrawNow || isSubmitting}
              className="w-full py-3.5 rounded-xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer shadow-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-slate-950 shadow-amber-500/20"
            >
              {isSubmitting
                ? 'Enviando solicitud...'
                : !schedule.isWithdrawalDay
                ? `Habilitado el ${schedule.nextLabel}`
                : effectiveAvailableProfit < MIN_WITHDRAWAL_AMOUNT
                ? `Mínimo $${MIN_WITHDRAWAL_AMOUNT} en ganancias`
                : `Solicitar Retiro de $${Number(withdrawAmount || 0).toFixed(2)} USD`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
