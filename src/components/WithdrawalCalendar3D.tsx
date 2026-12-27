import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  CheckCircle2,
  Rotate3d,
  Sparkles,
} from 'lucide-react';
import {
  getDaysInMonth,
  getUtcOffsetLabel,
  getWithdrawalDaysForMonth,
  getWithdrawalScheduleInfo,
  MASTER_SIGNAL_TIMEZONE,
  MIN_WITHDRAWAL_AMOUNT,
  SPANISH_MONTHS,
} from '../utils/timezones';

interface WithdrawalCalendar3DProps {
  nowMs?: number;
  userTimezone?: string;
  userCountry?: string;
  compact?: boolean;
  onWithdrawClick?: () => void;
}

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function formatCountdownDays(diffMs: number): string {
  const totalSecs = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSecs / 86400);
  const hrs = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hrs)}h ${pad(mins)}m`;
  return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
}

export const WithdrawalCalendar3D: React.FC<WithdrawalCalendar3DProps> = ({
  nowMs,
  userTimezone = MASTER_SIGNAL_TIMEZONE,
  userCountry = 'Venezuela',
  compact = false,
  onWithdrawClick,
}) => {
  const effectiveNowMs = nowMs ?? Date.now();
  const schedule = useMemo(
    () => getWithdrawalScheduleInfo(effectiveNowMs, userTimezone),
    [effectiveNowMs, userTimezone]
  );

  const [viewOffset, setViewOffset] = useState(0);
  const [flipDirection, setFlipDirection] = useState<number>(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({
    rx: compact ? 8 : 11,
    ry: compact ? -5 : -7,
  });
  const [isFlat, setIsFlat] = useState(false);

  const viewDate = useMemo(() => {
    let m = schedule.todayMonth + viewOffset;
    let y = schedule.todayYear;
    while (m > 12) {
      m -= 12;
      y += 1;
    }
    while (m < 1) {
      m += 12;
      y -= 1;
    }
    return { year: y, month: m };
  }, [schedule.todayYear, schedule.todayMonth, viewOffset]);

  const calendarCells = useMemo(() => {
    const daysCount = getDaysInMonth(viewDate.year, viewDate.month);
    // Monday-first weekday index (0 = Mon ... 6 = Sun)
    const firstUtcDay = new Date(Date.UTC(viewDate.year, viewDate.month - 1, 1)).getUTCDay();
    const leadingBlanks = (firstUtcDay + 6) % 7;
    const cells: Array<number | null> = Array.from({ length: leadingBlanks }, () => null);
    for (let d = 1; d <= daysCount; d++) {
      cells.push(d);
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewDate.year, viewDate.month]);

  const payoutDays = getWithdrawalDaysForMonth(viewDate.year, viewDate.month);
  const isCurrentMonthView =
    viewDate.year === schedule.todayYear && viewDate.month === schedule.todayMonth;

  const handleMonthStep = (dir: -1 | 1) => {
    setFlipDirection(dir * 12);
    setViewOffset((prev) => prev + dir);
    setTimeout(() => setFlipDirection(0), 220);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFlat) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-16, Math.min(18, -py * 22)),
      ry: Math.max(-18, Math.min(18, px * 24)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({
      rx: compact ? 8 : 11,
      ry: compact ? -5 : -7,
    });
  };

  const activeRotateX = isFlat ? 0 : tilt.rx;
  const activeRotateY = isFlat ? 0 : tilt.ry + flipDirection;

  return (
    <div
      className={`w-full ${compact ? 'py-1' : 'py-2'}`}
      style={{ perspective: '1150px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div
        className="relative transition-transform duration-300 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${activeRotateX}deg) rotateY(${activeRotateY}deg)`,
        }}
      >
        {/* Layered 3D Backplate Depth Shadow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-950 via-slate-950 to-amber-950 border border-emerald-500/20"
          style={{
            transform: 'translateZ(-18px) translateY(10px) scale(0.985)',
            boxShadow: '0 22px 45px rgba(0, 0, 0, 0.72), 0 0 36px rgba(16, 185, 129, 0.16)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl bg-[#071121] border border-slate-700/40"
          style={{
            transform: 'translateZ(-9px) translateY(5px) scale(0.992)',
          }}
        />

        {/* Front 3D Calendar Slab */}
        <div
          className={`relative rounded-2xl bg-gradient-to-br from-[#0e1a30] via-[#091224] to-[#0a1a22] border border-emerald-500/35 shadow-2xl ${
            compact ? 'p-3 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
          }`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Metallic Corner Shine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_15%_0%,rgba(16,185,129,0.18),transparent_48%),radial-gradient(circle_at_88%_100%,rgba(245,158,11,0.18),transparent_45%)]"
          />

          {/* Top Header */}
          <div
            className="relative flex items-start justify-between gap-2"
            style={{ transform: 'translateZ(14px)' }}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-amber-400 shrink-0" />
                <h3 className={`font-black text-white truncate ${compact ? 'text-xs' : 'text-sm sm:text-base'}`}>
                  Calendario de Retiros 3D
                </h3>
              </div>
              <p className={`text-slate-400 ${compact ? 'text-[10px]' : 'text-[11px]'} mt-0.5`}>
                Días 10, 20 y 30 de cada mes · Solo ganancias (mín. ${MIN_WITHDRAWAL_AMOUNT})
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsFlat((v) => !v)}
                title={isFlat ? 'Activar vista 3D' : 'Vista plana'}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isFlat
                    ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    : 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                }`}
              >
                <Rotate3d className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMonthStep(-1)}
                aria-label="Mes anterior"
                className="p-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white hover:border-emerald-500/50 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMonthStep(1)}
                aria-label="Mes siguiente"
                className="p-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80 text-slate-300 hover:text-white hover:border-emerald-500/50 cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Month Title & Live Status Bar */}
          <div
            className="relative flex flex-wrap items-center justify-between gap-2 bg-slate-950/75 border border-slate-800/90 rounded-xl px-3 py-2"
            style={{ transform: 'translateZ(10px)' }}
          >
            <div className="flex items-center gap-2">
              <span className={`font-black text-white tracking-wide ${compact ? 'text-xs' : 'text-sm'}`}>
                {SPANISH_MONTHS[viewDate.month - 1]} {viewDate.year}
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                {userCountry} ({getUtcOffsetLabel(userTimezone, new Date(effectiveNowMs))})
              </span>
            </div>

            {schedule.isWithdrawalDay ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] font-black uppercase">
                <CheckCircle2 className="w-3 h-3" />
                Hoy retiro habilitado
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-bold tabular-nums">
                <Sparkles className="w-3 h-3 shrink-0" />
                Próx: {schedule.nextLabel} · {formatCountdownDays(schedule.remainingMs)}
              </span>
            )}
          </div>

          {/* Weekday Labels */}
          <div className="relative grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((wd, idx) => (
              <div
                key={`${wd}-${idx}`}
                className={`font-black text-slate-500 uppercase ${compact ? 'text-[9px]' : 'text-[10px]'}`}
              >
                {wd}
              </div>
            ))}
          </div>

          {/* 3D Day Grid */}
          <div
            className={`relative grid grid-cols-7 ${compact ? 'gap-1' : 'gap-1.5 sm:gap-2'}`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <div key={`blank-${idx}`} className={compact ? 'h-7' : 'h-9 sm:h-10'} />;
              }

              const isPayoutDay = payoutDays.includes(day);
              const isToday = isCurrentMonthView && day === schedule.todayDay;
              const isNextTarget =
                viewDate.year === schedule.nextYear &&
                viewDate.month === schedule.nextMonth &&
                day === schedule.nextDay &&
                !schedule.isWithdrawalDay;

              if (isPayoutDay) {
                return (
                  <div
                    key={day}
                    className={`relative flex flex-col items-center justify-center rounded-xl font-mono font-black tabular-nums select-none transition-transform duration-200 ${
                      compact ? 'h-7 text-[11px]' : 'h-9 sm:h-10 text-xs sm:text-sm'
                    } ${
                      isToday
                        ? 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-slate-950 border border-emerald-200'
                        : isNextTarget
                        ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-slate-950 border border-amber-100'
                        : 'bg-gradient-to-b from-amber-400/90 via-amber-500/90 to-amber-700 text-slate-950 border border-amber-300/80'
                    }`}
                    style={{
                      transform: isToday
                        ? 'translateZ(20px) translateY(-2px)'
                        : isNextTarget
                        ? 'translateZ(17px) translateY(-1.5px)'
                        : 'translateZ(13px)',
                      boxShadow: isToday
                        ? '0 5px 0 #065f46, 0 10px 18px rgba(16, 185, 129, 0.5)'
                        : '0 4px 0 #92400e, 0 8px 14px rgba(245, 158, 11, 0.35)',
                    }}
                    title={`Día ${day}: Día oficial de retiro`}
                  >
                    <span className="leading-none">{day}</span>
                    {!compact && (
                      <span className="text-[7px] font-sans font-black uppercase tracking-tighter leading-none mt-0.5 opacity-85">
                        {isToday ? 'HOY' : 'PAGO'}
                      </span>
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={day}
                  className={`relative flex items-center justify-center rounded-lg font-mono tabular-nums border ${
                    compact ? 'h-7 text-[10px]' : 'h-9 sm:h-10 text-xs'
                  } ${
                    isToday
                      ? 'bg-cyan-500/20 border-cyan-400/70 text-cyan-200 font-black'
                      : 'bg-slate-900/70 border-slate-800/80 text-slate-400 font-semibold'
                  }`}
                  style={{
                    transform: isToday ? 'translateZ(6px)' : 'translateZ(1px)',
                    boxShadow: isToday ? '0 2px 0 rgba(34,211,238,0.4)' : 'none',
                  }}
                >
                  {day}
                </div>
              );
            })}
          </div>

          {/* Footer Legend + Optional Action */}
          <div
            className="relative flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px]"
            style={{ transform: 'translateZ(10px)' }}
          >
            <div className="flex items-center gap-3 text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-b from-amber-300 to-amber-600 shadow-sm" />
                <span>Días de retiro (10, 20, 30)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500/30 border border-cyan-400" />
                <span>Hoy ({schedule.todayDay})</span>
              </span>
            </div>

            {onWithdrawClick && (
              <button
                type="button"
                onClick={onWithdrawClick}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer transition-colors"
              >
                Retirar Ganancias
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
