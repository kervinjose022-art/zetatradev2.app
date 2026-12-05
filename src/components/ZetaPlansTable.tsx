import React, { useState } from 'react';
import { CalendarDays, ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import { INVESTMENT_PLANS_TABLE } from './ZetaSignalModal';

interface ZetaPlansTableProps {
  activePlanAmount?: number;
  showDayByDayDefault?: boolean;
}

export const ZetaPlansTable: React.FC<ZetaPlansTableProps> = ({
  activePlanAmount = 0,
  showDayByDayDefault = false,
}) => {
  const [showAllDays, setShowAllDays] = useState(showDayByDayDefault);
  const days = Array.from({ length: 40 }, (_, idx) => idx + 1);

  return (
    <div className="space-y-4">
      {/* 1. Tabla de Porcentaje Diario por Señal */}
      <div className="bg-[#0c1427] border border-slate-800/80 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
            <h3 className="font-black text-xs sm:text-sm text-white">
              Tabla de Porcentaje Diario por Señal (1.67% / señal · 5% / día)
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full shrink-0">
            3 Señales / Día
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
                <th className="py-2.5 px-3 font-bold">Plan (Inversión)</th>
                <th className="py-2.5 px-3 font-bold">Ganancia por Señal (1.67%)</th>
                <th className="py-2.5 px-3 font-bold">Ganancia Diaria (3 Señales = 5%)</th>
                <th className="py-2.5 px-3 font-bold">Día 20 (Capital Recuperado)</th>
                <th className="py-2.5 px-3 font-bold">Día 40 (Total Retirado)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {INVESTMENT_PLANS_TABLE.map((row) => {
                const isActive = activePlanAmount === row.plan;
                return (
                  <tr
                    key={row.plan}
                    className={
                      isActive
                        ? 'bg-emerald-500/15 text-white'
                        : 'hover:bg-slate-900/50 text-slate-200'
                    }
                  >
                    <td className="py-2.5 px-3 font-mono font-black tabular-nums">
                      <span className="flex items-center gap-1.5">
                        <span>${row.plan}</span>
                        {isActive && (
                          <span className="text-[9px] uppercase font-sans bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded font-black">
                            Activo
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-lime-400 tabular-nums">
                      ${row.perSignalDisplay.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-400 tabular-nums">
                      ${row.dailyTotal.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-white tabular-nums">
                      ${row.day20Total.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-black text-cyan-300 tabular-nums">
                      ${row.day40Total.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Progreso Acumulado Día por Día (Día 1 al Día 40) */}
      <div className="bg-[#0c1427] border border-slate-800/80 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllDays(!showAllDays)}
          className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-slate-900/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CalendarDays className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="min-w-0">
              <h4 className="font-black text-xs sm:text-sm text-white truncate">
                2. Progreso Acumulado Día por Día (Día 1 al Día 40)
              </h4>
              <p className="text-[11px] text-slate-400 truncate">
                Suma diaria tras completar las 3 señales
              </p>
            </div>
          </div>
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
            <span>{showAllDays ? 'Ocultar' : 'Ver 40 días'}</span>
            {showAllDays ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showAllDays && (
          <div className="border-t border-slate-800 overflow-x-auto max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[520px]">
              <thead className="sticky top-0 bg-[#090f1e] text-slate-400 border-b border-slate-800 text-[11px] z-10">
                <tr>
                  <th className="py-2 px-3 font-bold">Día</th>
                  <th className="py-2 px-3 font-bold">Plan $100</th>
                  <th className="py-2 px-3 font-bold">Plan $200</th>
                  <th className="py-2 px-3 font-bold">Plan $300</th>
                  <th className="py-2 px-3 font-bold">Plan $400</th>
                  <th className="py-2 px-3 font-bold">Plan $500</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
                {days.map((day) => {
                  const isMilestone20 = day === 20;
                  const isMilestone40 = day === 40;
                  return (
                    <tr
                      key={day}
                      className={
                        isMilestone20
                          ? 'bg-emerald-500/15 text-emerald-200 font-bold'
                          : isMilestone40
                          ? 'bg-cyan-500/15 text-cyan-200 font-bold'
                          : 'hover:bg-slate-900/50 text-slate-300'
                      }
                    >
                      <td className="py-2 px-3 font-bold text-white">
                        Día {day}
                        {isMilestone20 && (
                          <span className="ml-1.5 text-[9px] font-sans bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded font-black">
                            Recuperado
                          </span>
                        )}
                        {isMilestone40 && (
                          <span className="ml-1.5 text-[9px] font-sans bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                            Total
                          </span>
                        )}
                      </td>
                      {INVESTMENT_PLANS_TABLE.map((row) => (
                        <td key={row.plan} className="py-2 px-3">
                          ${(row.dailyTotal * day).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
