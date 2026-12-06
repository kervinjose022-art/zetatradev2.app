export const MASTER_SIGNAL_TIMEZONE = 'America/Caracas';

export interface CountryTimezoneOption {
  country: string;
  timezone: string;
  flag: string;
}

export const COUNTRY_TIMEZONE_OPTIONS: CountryTimezoneOption[] = [
  { country: 'Venezuela', timezone: 'America/Caracas', flag: '🇻🇪' },
  { country: 'Colombia', timezone: 'America/Bogota', flag: '🇨🇴' },
  { country: 'Perú', timezone: 'America/Lima', flag: '🇵🇪' },
  { country: 'Ecuador', timezone: 'America/Guayaquil', flag: '🇪🇨' },
  { country: 'Panamá', timezone: 'America/Panama', flag: '🇵🇦' },
  { country: 'México (Centro / CDMX)', timezone: 'America/Mexico_City', flag: '🇲🇽' },
  { country: 'México (Noroeste / Tijuana)', timezone: 'America/Tijuana', flag: '🇲🇽' },
  { country: 'Argentina', timezone: 'America/Argentina/Buenos_Aires', flag: '🇦🇷' },
  { country: 'Chile', timezone: 'America/Santiago', flag: '🇨🇱' },
  { country: 'Uruguay', timezone: 'America/Montevideo', flag: '🇺🇾' },
  { country: 'Paraguay', timezone: 'America/Asuncion', flag: '🇵🇾' },
  { country: 'Bolivia', timezone: 'America/La_Paz', flag: '🇧🇴' },
  { country: 'Brasil (São Paulo)', timezone: 'America/Sao_Paulo', flag: '🇧🇷' },
  { country: 'República Dominicana', timezone: 'America/Santo_Domingo', flag: '🇩🇴' },
  { country: 'Puerto Rico', timezone: 'America/Puerto_Rico', flag: '🇵🇷' },
  { country: 'Cuba', timezone: 'America/Havana', flag: '🇨🇺' },
  { country: 'Costa Rica', timezone: 'America/Costa_Rica', flag: '🇨🇷' },
  { country: 'Guatemala', timezone: 'America/Guatemala', flag: '🇬🇹' },
  { country: 'Honduras', timezone: 'America/Tegucigalpa', flag: '🇭🇳' },
  { country: 'El Salvador', timezone: 'America/El_Salvador', flag: '🇸🇻' },
  { country: 'Nicaragua', timezone: 'America/Managua', flag: '🇳🇮' },
  { country: 'Estados Unidos (Este · NY / Miami)', timezone: 'America/New_York', flag: '🇺🇸' },
  { country: 'Estados Unidos (Centro · Houston)', timezone: 'America/Chicago', flag: '🇺🇸' },
  { country: 'Estados Unidos (Montaña · Denver)', timezone: 'America/Denver', flag: '🇺🇸' },
  { country: 'Estados Unidos (Pacífico · LA)', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  { country: 'Canadá (Toronto)', timezone: 'America/Toronto', flag: '🇨🇦' },
  { country: 'España', timezone: 'Europe/Madrid', flag: '🇪🇸' },
  { country: 'Portugal', timezone: 'Europe/Lisbon', flag: '🇵🇹' },
  { country: 'Reino Unido', timezone: 'Europe/London', flag: '🇬🇧' },
  { country: 'Francia / Alemania / Italia', timezone: 'Europe/Paris', flag: '🇪🇺' },
];

const TIMEZONE_ALIASES: Record<string, string> = {
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'America/Cordoba': 'America/Argentina/Buenos_Aires',
  'Europe/Berlin': 'Europe/Paris',
  'Europe/Rome': 'Europe/Paris',
  'America/Detroit': 'America/New_York',
  'America/Cancun': 'America/Mexico_City',
  'America/Monterrey': 'America/Mexico_City',
};

export function isValidIanaTimezone(tz?: string | null): tz is string {
  if (!tz) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function resolveCountryForTimezone(tz?: string | null): CountryTimezoneOption {
  if (tz) {
    const normalized = TIMEZONE_ALIASES[tz] || tz;
    const matched = COUNTRY_TIMEZONE_OPTIONS.find((opt) => opt.timezone === normalized);
    if (matched) return matched;
    if (isValidIanaTimezone(normalized)) {
      const city = normalized.split('/').pop()?.replace(/_/g, ' ') || normalized;
      return { country: city, timezone: normalized, flag: '🌍' };
    }
  }
  return COUNTRY_TIMEZONE_OPTIONS[0];
}

export function detectUserCountryAndTimezone(): CountryTimezoneOption {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolveCountryForTimezone(resolved);
  } catch {
    return COUNTRY_TIMEZONE_OPTIONS[0];
  }
}

export interface ZonedDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function getTimeZoneDateParts(date: Date, timeZone: string): ZonedDateParts {
  const safeTz = isValidIanaTimezone(timeZone) ? timeZone : MASTER_SIGNAL_TIMEZONE;
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour') % 24,
    minute: pick('minute'),
    second: pick('second'),
  };
}

export function zonedWallTimeToUtcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): number {
  const safeTz = isValidIanaTimezone(timeZone) ? timeZone : MASTER_SIGNAL_TIMEZONE;
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  let utcMs = targetUtc;
  for (let i = 0; i < 2; i++) {
    const actual = getTimeZoneDateParts(new Date(utcMs), safeTz);
    const actualUtc = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
      0
    );
    const diff = targetUtc - actualUtc;
    if (diff === 0) break;
    utcMs += diff;
  }
  return utcMs;
}

export function getMasterTradingDayKey(now: Date = new Date()): string {
  const p = getTimeZoneDateParts(now, MASTER_SIGNAL_TIMEZONE);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `zetatrade_signals_${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function getSignalWindowForToday(
  slot: { hour: number; minute: number },
  now: Date = new Date()
): { startUtcMs: number; endUtcMs: number } {
  const masterDate = getTimeZoneDateParts(now, MASTER_SIGNAL_TIMEZONE);
  const startUtcMs = zonedWallTimeToUtcMs(
    masterDate.year,
    masterDate.month,
    masterDate.day,
    slot.hour,
    slot.minute,
    0,
    MASTER_SIGNAL_TIMEZONE
  );
  return {
    startUtcMs,
    endUtcMs: startUtcMs + 60 * 60 * 1000,
  };
}

export function formatTimeInTimezone(utcMs: number, timeZone: string): string {
  const p = getTimeZoneDateParts(new Date(utcMs), timeZone);
  const period = p.hour >= 12 ? 'PM' : 'AM';
  const hour12 = p.hour % 12 || 12;
  const min = String(p.minute).padStart(2, '0');
  return `${hour12}:${min} ${period}`;
}

export function formatClockWithSecondsInTimezone(utcMs: number, timeZone: string): string {
  const p = getTimeZoneDateParts(new Date(utcMs), timeZone);
  const period = p.hour >= 12 ? 'PM' : 'AM';
  const hour12 = p.hour % 12 || 12;
  const min = String(p.minute).padStart(2, '0');
  const sec = String(p.second).padStart(2, '0');
  return `${hour12}:${min}:${sec} ${period}`;
}

export function formatFullTimestampInTimezone(utcMs: number, timeZone: string): string {
  const p = getTimeZoneDateParts(new Date(utcMs), timeZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
}

export function formatCountdown(diffMs: number): string {
  const totalSecs = Math.max(0, Math.ceil(diffMs / 1000));
  const hrs = Math.floor(totalSecs / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
  return `${pad(mins)}m ${pad(secs)}s`;
}

export function getUtcOffsetLabel(timeZone: string, date: Date = new Date()): string {
  try {
    const safeTz = isValidIanaTimezone(timeZone) ? timeZone : MASTER_SIGNAL_TIMEZONE;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: safeTz,
      timeZoneName: 'shortOffset',
    }).formatToParts(date);
    const tzName = parts.find((p) => p.type === 'timeZoneName')?.value;
    if (tzName) {
      return tzName.replace('GMT', 'UTC');
    }
  } catch {}
  return 'UTC-4';
}
