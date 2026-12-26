import React, { useState } from 'react';
import {
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  Sparkles,
  Zap,
  Globe,
} from 'lucide-react';
import {
  DAILY_SIGNAL_SLOTS,
  DailySignalSlot,
  ClaimedSignalRecord,
  computeSignalProfitForSlot,
} from './ZetaSignalModal';
import { MarketAsset, XM_MARKET_ASSETS } from './XmMarketsView';
import {
  formatClockWithSecondsInTimezone,
  formatCountdown,
  formatTimeInTimezone,
  getSignalWindowForToday,
  getUtcOffsetLabel,
  MASTER_SIGNAL_TIMEZONE,
} from '../utils/timezones';

interface XmSpotViewProps {
  userBalance: number;
  activePlanAmount?: number;
  userTimezone?: string;
  userCountry?: string;
  nowMs?: number;
  claimedSignals: Record<string, ClaimedSignalRecord>;
  onTriggerSignal: (slot: DailySignalSlot) => void;
  onSelectAssetForContract: (asset: MarketAsset) => void;
  onQuickSpotTrade: (pair: string, side: 'buy' | 'sell', usdAmount: number, price: number) => void;
}

export const XmSpotView: React.FC<XmSpotViewProps> = ({
  userBalance,
  activePlanAmount = 0,
  userTimezone = MASTER_SIGNAL_TIMEZONE,
  userCountry = 'Venezuela',
  nowMs,
  claimedSignals,
  onTriggerSignal,
  onSelectAssetForContract,
  onQuickSpotTrade,
}) => {
  const spotPairs = XM_MARKET_ASSETS.filter((a) => a.category === 'crypto').slice(0, 6);
  const [selectedSpot, setSelectedSpot] = useState<MarketAsset>(
    spotPairs.find((p) => p.symbol.includes('ETH')) || spotPairs[0]
  );
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amountUsd, setAmountUsd] = useState<string>('10');

  const effectiveNowMs = nowMs ?? Date.now();
  const nowDate = new Date(effectiveNowMs);
  const localTimes = DAILY_SIGNAL_SLOTS.map((s) =>
    formatTimeInTimezone(getSignalWindowForToday(s, nowDate, userTimezone).startUtcMs, userTimezone)
  );
  const tzOffsetLabel = getUtcOffsetLabel(userTimezone, nowDate);

  const estimatedQty =
    Number(amountUsd) > 0 && selectedSpot.price > 0
      ? Number(amountUsd) / selectedSpot.price
      : 0;

  return (
    <div className="flex-1 flex flex-col bg-[#070c17] text-slate-100 overflow-y-auto pb-24 px-3 sm:px-5 pt-4 space-y-4 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white">Spot & Señales Diarias</h2>
          <p className="text-xs text-slate-400">
            5% de ganancia diaria en {userCountry}: {localTimes[0]}, {localTimes[1]} y {localTimes[2]} ({tzOffsetLabel})
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold border bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-mono tabular-nums">
          Saldo Real · ${userBalance.toFixed(2)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Quick Spot Order Panel */}
        <div className="lg:col-span-7 bg-[#0c1427] border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {spotPairs.map((pair) => (
              <button
                key={pair.symbol}
                type="button"
                onClick={() => setSelectedSpot(pair)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 border ${
                  selectedSpot.symbol === pair.symbol
                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span>{pair.symbol}</span>
                <span className="font-mono tabular-nums text-[11px]">
                  ${pair.price.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </span>
              </button>
            ))}
          </div>

          <div className="bg-slate-950/80 border border-slate-800/80 rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <div className="text-sm font-black text-white">{selectedSpot.symbol}</div>
              <div className="text-[11px] text-slate-400">{selectedSpot.name}</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-black text-lg text-white tabular-nums">
                $
                {selectedSpot.price.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 4,
                })}
              </div>
              <div
                className={`text-xs font-mono font-bold flex items-center justify-end gap-0.5 tabular-nums ${
                  selectedSpot.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {selectedSpot.change24h >= 0 ? (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
                <span>
                  {selectedSpot.change24h >= 0 ? '+' : ''}
                  {selectedSpot.change24h.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setSide('buy')}
              className={`py-2.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                side === 'buy' ? 'bg-[#52a61b] text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Comprar Spot
            </button>
            <button
              type="button"
              onClick={() => setSide('sell')}
              className={`py-2.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                side === 'sell' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Vender Spot
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Importe (USDT)</span>
              <span className="font-mono text-slate-300 tabular-nums">
                Disp: ${userBalance.toFixed(2)}
              </span>
            </div>
            <input
              type="number"
              min="5"
              step="5"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white font-mono font-bold tabular-nums focus:outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-3 gap-1.5">
              {[10, 20, 40, 60, 80, 200, 300, 400, 500].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmountUsd(String(val))}
                  className="py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono font-bold text-slate-300 hover:border-emerald-500/60 hover:text-white cursor-pointer"
                >
                  ${val}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 px-3.5 py-2.5 rounded-xl border border-slate-800/70">
            <span>Cantidad estimada</span>
            <span className="font-mono font-bold text-white tabular-nums">
              {estimatedQty.toFixed(6)} {selectedSpot.symbol.replace(/USDT|USD/, '')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const amt = Number(amountUsd);
                if (!amt || amt <= 0) return;
                onQuickSpotTrade(selectedSpot.symbol, side, amt, selectedSpot.price);
              }}
              className={`flex-1 py-3.5 rounded-xl font-black text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
                side === 'buy'
                  ? 'bg-[#52a61b] hover:bg-[#479316] text-white'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              <RefreshCw className="w-4 h-4" />
              <span>
                {side === 'buy'
                  ? `Comprar ${selectedSpot.symbol}`
                  : `Vender ${selectedSpot.symbol}`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSelectAssetForContract(selectedSpot)}
              className="px-4 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
            >
              Ver Gráfico
            </button>
          </div>
        </div>

        {/* Right: 3 Daily Signal Windows */}
        <div className="lg:col-span-5 bg-[#0c1427] border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400" />
              <h3 className="font-black text-sm text-white">3 Señales Diarias (5%)</h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1 tabular-nums">
              <Globe className="w-3 h-3" />
              <span>{formatClockWithSecondsInTimezone(effectiveNowMs, userTimezone)}</span>
            </span>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Todos los planes ($10, $20, $40, $60, $80, $200, $300, $400, $500) recuperan en 20 días ganando 5% diario dividido entre estas 3 señales ({userCountry}).
          </p>

          <div className="space-y-2.5">
            {DAILY_SIGNAL_SLOTS.map((slot) => {
              const claimed = claimedSignals[slot.id];
              const { startUtcMs, endUtcMs } = getSignalWindowForToday(slot, nowDate, userTimezone);
              const localTimeLabel = formatTimeInTimezone(startUtcMs, userTimezone);
              const isWindowOpen = effectiveNowMs >= startUtcMs && effectiveNowMs < endUtcMs;
              const isPast = effectiveNowMs >= endUtcMs;
              const isReady = effectiveNowMs >= startUtcMs;
              const remainingMs = Math.max(0, startUtcMs - effectiveNowMs);
              const planBase = activePlanAmount > 0 ? activePlanAmount : userBalance;
              const expectedProfit = computeSignalProfitForSlot(planBase, slot.id);

              return (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="font-bold text-sm text-white">{localTimeLabel}</span>
                      <span className="text-[11px] font-mono text-slate-400">{slot.pair}</span>
                      {!claimed && isWindowOpen && (
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-lime-500/20 text-lime-300 border border-lime-500/40">
                          EN VIVO
                        </span>
                      )}
                    </div>
                    {claimed ? (
                      <div className="text-xs text-emerald-400 font-mono font-bold flex items-center gap-1 tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Completada (+${claimed.profitUsd.toFixed(2)} P/L)</span>
                      </div>
                    ) : userBalance > 0 ? (
                      <div className="text-xs text-lime-400 font-mono font-semibold tabular-nums">
                        Pago estimado: +${expectedProfit.toFixed(2)} USD
                        {!isReady && (
                          <span className="text-amber-300/90 ml-1.5">· En {formatCountdown(remainingMs)}</span>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">
                        {isReady ? 'Deposita un plan para activar ganancia' : `Abre en ${formatCountdown(remainingMs)}`}
                      </div>
                    )}
                  </div>

                  {!claimed && (
                    <button
                      type="button"
                      onClick={() => onTriggerSignal(slot)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 transition-all ${
                        isWindowOpen || isPast
                          ? 'bg-[#52a61b] hover:bg-[#479316] text-white shadow-md shadow-emerald-500/20'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      }`}
                    >
                      {userBalance > 0 ? (isWindowOpen || isPast ? 'Seguir Orden' : 'Programada') : 'Depositar'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex items-center gap-2 text-[11px] text-emerald-300">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Horarios exactos para {userCountry} ({tzOffsetLabel}): {localTimes[0]}, {localTimes[1]} y {localTimes[2]}.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
