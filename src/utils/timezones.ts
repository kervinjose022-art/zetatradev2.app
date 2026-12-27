export const MASTER_SIGNAL_TIMEZONE = 'America/Caracas';

export interface CountryTimezoneOption {
  country: string;
  timezone: string;
  flag: string;
}

export const COUNTRY_TIMEZONE_OPTIONS: CountryTimezoneOption[] = [
  { country: 'Afganistán', timezone: 'Asia/Kabul', flag: '🇦🇫' },
  { country: 'Albania', timezone: 'Europe/Tirane', flag: '🇦🇱' },
  { country: 'Alemania', timezone: 'Europe/Berlin', flag: '🇩🇪' },
  { country: 'Andorra', timezone: 'Europe/Andorra', flag: '🇦🇩' },
  { country: 'Angola', timezone: 'Africa/Luanda', flag: '🇦🇴' },
  { country: 'Antigua y Barbuda', timezone: 'America/Antigua', flag: '🇦🇬' },
  { country: 'Arabia Saudita', timezone: 'Asia/Riyadh', flag: '🇸🇦' },
  { country: 'Argelia', timezone: 'Africa/Algiers', flag: '🇩🇿' },
  { country: 'Argentina', timezone: 'America/Argentina/Buenos_Aires', flag: '🇦🇷' },
  { country: 'Armenia', timezone: 'Asia/Yerevan', flag: '🇦🇲' },
  { country: 'Australia (Sídney)', timezone: 'Australia/Sydney', flag: '🇦🇺' },
  { country: 'Australia (Perth)', timezone: 'Australia/Perth', flag: '🇦🇺' },
  { country: 'Austria', timezone: 'Europe/Vienna', flag: '🇦🇹' },
  { country: 'Azerbaiyán', timezone: 'Asia/Baku', flag: '🇦🇿' },
  { country: 'Bahamas', timezone: 'America/Nassau', flag: '🇧🇸' },
  { country: 'Bangladés', timezone: 'Asia/Dhaka', flag: '🇧🇩' },
  { country: 'Barbados', timezone: 'America/Barbados', flag: '🇧🇧' },
  { country: 'Baréin', timezone: 'Asia/Bahrain', flag: '🇧🇭' },
  { country: 'Bélgica', timezone: 'Europe/Brussels', flag: '🇧🇪' },
  { country: 'Belice', timezone: 'America/Belize', flag: '🇧🇿' },
  { country: 'Benín', timezone: 'Africa/Porto-Novo', flag: '🇧🇯' },
  { country: 'Bielorrusia', timezone: 'Europe/Minsk', flag: '🇧🇾' },
  { country: 'Bolivia', timezone: 'America/La_Paz', flag: '🇧🇴' },
  { country: 'Bosnia y Herzegovina', timezone: 'Europe/Sarajevo', flag: '🇧🇦' },
  { country: 'Botsuana', timezone: 'Africa/Gaborone', flag: '🇧🇼' },
  { country: 'Brasil (São Paulo)', timezone: 'America/Sao_Paulo', flag: '🇧🇷' },
  { country: 'Brasil (Manaus)', timezone: 'America/Manaus', flag: '🇧🇷' },
  { country: 'Brunéi', timezone: 'Asia/Brunei', flag: '🇧🇳' },
  { country: 'Bulgaria', timezone: 'Europe/Sofia', flag: '🇧🇬' },
  { country: 'Burkina Faso', timezone: 'Africa/Ouagadougou', flag: '🇧🇫' },
  { country: 'Burundi', timezone: 'Africa/Bujumbura', flag: '🇧🇮' },
  { country: 'Bután', timezone: 'Asia/Thimphu', flag: '🇧🇹' },
  { country: 'Cabo Verde', timezone: 'Atlantic/Cape_Verde', flag: '🇨🇻' },
  { country: 'Camboya', timezone: 'Asia/Phnom_Penh', flag: '🇰🇭' },
  { country: 'Camerún', timezone: 'Africa/Douala', flag: '🇨🇲' },
  { country: 'Canadá (Este · Toronto)', timezone: 'America/Toronto', flag: '🇨🇦' },
  { country: 'Canadá (Pacífico · Vancouver)', timezone: 'America/Vancouver', flag: '🇨🇦' },
  { country: 'Catar', timezone: 'Asia/Qatar', flag: '🇶🇦' },
  { country: 'Chad', timezone: 'Africa/Ndjamena', flag: '🇹🇩' },
  { country: 'Chile', timezone: 'America/Santiago', flag: '🇨🇱' },
  { country: 'China', timezone: 'Asia/Shanghai', flag: '🇨🇳' },
  { country: 'Chipre', timezone: 'Asia/Nicosia', flag: '🇨🇾' },
  { country: 'Colombia', timezone: 'America/Bogota', flag: '🇨🇴' },
  { country: 'Comoras', timezone: 'Indian/Comoro', flag: '🇰🇲' },
  { country: 'Corea del Norte', timezone: 'Asia/Pyongyang', flag: '🇰🇵' },
  { country: 'Corea del Sur', timezone: 'Asia/Seoul', flag: '🇰🇷' },
  { country: 'Costa de Marfil', timezone: 'Africa/Abidjan', flag: '🇨🇮' },
  { country: 'Costa Rica', timezone: 'America/Costa_Rica', flag: '🇨🇷' },
  { country: 'Croacia', timezone: 'Europe/Zagreb', flag: '🇭🇷' },
  { country: 'Cuba', timezone: 'America/Havana', flag: '🇨🇺' },
  { country: 'Dinamarca', timezone: 'Europe/Copenhagen', flag: '🇩🇰' },
  { country: 'Dominica', timezone: 'America/Dominica', flag: '🇩🇲' },
  { country: 'Ecuador', timezone: 'America/Guayaquil', flag: '🇪🇨' },
  { country: 'Egipto', timezone: 'Africa/Cairo', flag: '🇪🇬' },
  { country: 'El Salvador', timezone: 'America/El_Salvador', flag: '🇸🇻' },
  { country: 'Emiratos Árabes Unidos', timezone: 'Asia/Dubai', flag: '🇦🇪' },
  { country: 'Eritrea', timezone: 'Africa/Asmara', flag: '🇪🇷' },
  { country: 'Eslovaquia', timezone: 'Europe/Bratislava', flag: '🇸🇰' },
  { country: 'Eslovenia', timezone: 'Europe/Ljubljana', flag: '🇸🇮' },
  { country: 'España', timezone: 'Europe/Madrid', flag: '🇪🇸' },
  { country: 'España (Canarias)', timezone: 'Atlantic/Canary', flag: '🇪🇸' },
  { country: 'Estados Unidos (Este · NY / Miami)', timezone: 'America/New_York', flag: '🇺🇸' },
  { country: 'Estados Unidos (Centro · Houston)', timezone: 'America/Chicago', flag: '🇺🇸' },
  { country: 'Estados Unidos (Montaña · Denver)', timezone: 'America/Denver', flag: '🇺🇸' },
  { country: 'Estados Unidos (Pacífico · LA)', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
  { country: 'Estonia', timezone: 'Europe/Tallinn', flag: '🇪🇪' },
  { country: 'Esuatini', timezone: 'Africa/Mbabane', flag: '🇸🇿' },
  { country: 'Etiopía', timezone: 'Africa/Addis_Ababa', flag: '🇪🇹' },
  { country: 'Filipinas', timezone: 'Asia/Manila', flag: '🇵🇭' },
  { country: 'Finlandia', timezone: 'Europe/Helsinki', flag: '🇫🇮' },
  { country: 'Fiyi', timezone: 'Pacific/Fiji', flag: '🇫🇯' },
  { country: 'Francia', timezone: 'Europe/Paris', flag: '🇫🇷' },
  { country: 'Gabón', timezone: 'Africa/Libreville', flag: '🇬🇦' },
  { country: 'Gambia', timezone: 'Africa/Banjul', flag: '🇬🇲' },
  { country: 'Georgia', timezone: 'Asia/Tbilisi', flag: '🇬🇪' },
  { country: 'Ghana', timezone: 'Africa/Accra', flag: '🇬🇭' },
  { country: 'Granada', timezone: 'America/Grenada', flag: '🇬🇩' },
  { country: 'Grecia', timezone: 'Europe/Athens', flag: '🇬🇷' },
  { country: 'Guatemala', timezone: 'America/Guatemala', flag: '🇬🇹' },
  { country: 'Guinea', timezone: 'Africa/Conakry', flag: '🇬🇳' },
  { country: 'Guinea Ecuatorial', timezone: 'Africa/Malabo', flag: '🇬🇶' },
  { country: 'Guinea-Bisáu', timezone: 'Africa/Bissau', flag: '🇬🇼' },
  { country: 'Guyana', timezone: 'America/Guyana', flag: '🇬🇾' },
  { country: 'Haití', timezone: 'America/Port-au-Prince', flag: '🇭🇹' },
  { country: 'Honduras', timezone: 'America/Tegucigalpa', flag: '🇭🇳' },
  { country: 'Hungría', timezone: 'Europe/Budapest', flag: '🇭🇺' },
  { country: 'India', timezone: 'Asia/Kolkata', flag: '🇮🇳' },
  { country: 'Indonesia (Yakarta)', timezone: 'Asia/Jakarta', flag: '🇮🇩' },
  { country: 'Irak', timezone: 'Asia/Baghdad', flag: '🇮🇶' },
  { country: 'Irán', timezone: 'Asia/Tehran', flag: '🇮🇷' },
  { country: 'Irlanda', timezone: 'Europe/Dublin', flag: '🇮🇪' },
  { country: 'Islandia', timezone: 'Atlantic/Reykjavik', flag: '🇮🇸' },
  { country: 'Israel', timezone: 'Asia/Jerusalem', flag: '🇮🇱' },
  { country: 'Italia', timezone: 'Europe/Rome', flag: '🇮🇹' },
  { country: 'Jamaica', timezone: 'America/Jamaica', flag: '🇯🇲' },
  { country: 'Japón', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
  { country: 'Jordania', timezone: 'Asia/Amman', flag: '🇯🇴' },
  { country: 'Kazajistán (Almatý)', timezone: 'Asia/Almaty', flag: '🇰🇿' },
  { country: 'Kenia', timezone: 'Africa/Nairobi', flag: '🇰🇪' },
  { country: 'Kirguistán', timezone: 'Asia/Bishkek', flag: '🇰🇬' },
  { country: 'Kuwait', timezone: 'Asia/Kuwait', flag: '🇰🇼' },
  { country: 'Laos', timezone: 'Asia/Vientiane', flag: '🇱🇦' },
  { country: 'Lesoto', timezone: 'Africa/Maseru', flag: '🇱🇸' },
  { country: 'Letonia', timezone: 'Europe/Riga', flag: '🇱🇻' },
  { country: 'Líbano', timezone: 'Asia/Beirut', flag: '🇱🇧' },
  { country: 'Liberia', timezone: 'Africa/Monrovia', flag: '🇱🇷' },
  { country: 'Libia', timezone: 'Africa/Tripoli', flag: '🇱🇾' },
  { country: 'Liechtenstein', timezone: 'Europe/Vaduz', flag: '🇱🇮' },
  { country: 'Lituania', timezone: 'Europe/Vilnius', flag: '🇱🇹' },
  { country: 'Luxemburgo', timezone: 'Europe/Luxembourg', flag: '🇱🇺' },
  { country: 'Macedonia del Norte', timezone: 'Europe/Skopje', flag: '🇲🇰' },
  { country: 'Madagascar', timezone: 'Indian/Antananarivo', flag: '🇲🇬' },
  { country: 'Malasia', timezone: 'Asia/Kuala_Lumpur', flag: '🇲🇾' },
  { country: 'Malaui', timezone: 'Africa/Blantyre', flag: '🇲🇼' },
  { country: 'Maldivas', timezone: 'Indian/Maldives', flag: '🇲🇻' },
  { country: 'Malí', timezone: 'Africa/Bamako', flag: '🇲🇱' },
  { country: 'Malta', timezone: 'Europe/Malta', flag: '🇲🇹' },
  { country: 'Marruecos', timezone: 'Africa/Casablanca', flag: '🇲🇦' },
  { country: 'Mauricio', timezone: 'Indian/Mauritius', flag: '🇲🇺' },
  { country: 'Mauritania', timezone: 'Africa/Nouakchott', flag: '🇲🇷' },
  { country: 'México (Centro / CDMX)', timezone: 'America/Mexico_City', flag: '🇲🇽' },
  { country: 'México (Pacífico · Hermosillo)', timezone: 'America/Hermosillo', flag: '🇲🇽' },
  { country: 'México (Noroeste · Tijuana)', timezone: 'America/Tijuana', flag: '🇲🇽' },
  { country: 'Moldavia', timezone: 'Europe/Chisinau', flag: '🇲🇩' },
  { country: 'Mónaco', timezone: 'Europe/Monaco', flag: '🇲🇨' },
  { country: 'Mongolia', timezone: 'Asia/Ulaanbaatar', flag: '🇲🇳' },
  { country: 'Montenegro', timezone: 'Europe/Podgorica', flag: '🇲🇪' },
  { country: 'Mozambique', timezone: 'Africa/Maputo', flag: '🇲🇿' },
  { country: 'Myanmar', timezone: 'Asia/Yangon', flag: '🇲🇲' },
  { country: 'Namibia', timezone: 'Africa/Windhoek', flag: '🇳🇦' },
  { country: 'Nepal', timezone: 'Asia/Kathmandu', flag: '🇳🇵' },
  { country: 'Nicaragua', timezone: 'America/Managua', flag: '🇳🇮' },
  { country: 'Níger', timezone: 'Africa/Niamey', flag: '🇳🇪' },
  { country: 'Nigeria', timezone: 'Africa/Lagos', flag: '🇳🇬' },
  { country: 'Noruega', timezone: 'Europe/Oslo', flag: '🇳🇴' },
  { country: 'Nueva Zelanda', timezone: 'Pacific/Auckland', flag: '🇳🇿' },
  { country: 'Omán', timezone: 'Asia/Muscat', flag: '🇴🇲' },
  { country: 'Países Bajos', timezone: 'Europe/Amsterdam', flag: '🇳🇱' },
  { country: 'Pakistán', timezone: 'Asia/Karachi', flag: '🇵🇰' },
  { country: 'Panamá', timezone: 'America/Panama', flag: '🇵🇦' },
  { country: 'Papúa Nueva Guinea', timezone: 'Pacific/Port_Moresby', flag: '🇵🇬' },
  { country: 'Paraguay', timezone: 'America/Asuncion', flag: '🇵🇾' },
  { country: 'Perú', timezone: 'America/Lima', flag: '🇵🇪' },
  { country: 'Polonia', timezone: 'Europe/Warsaw', flag: '🇵🇱' },
  { country: 'Portugal', timezone: 'Europe/Lisbon', flag: '🇵🇹' },
  { country: 'Puerto Rico', timezone: 'America/Puerto_Rico', flag: '🇵🇷' },
  { country: 'Reino Unido', timezone: 'Europe/London', flag: '🇬🇧' },
  { country: 'República Centroafricana', timezone: 'Africa/Bangui', flag: '🇨🇫' },
  { country: 'República Checa', timezone: 'Europe/Prague', flag: '🇨🇿' },
  { country: 'República del Congo', timezone: 'Africa/Brazzaville', flag: '🇨🇬' },
  { country: 'República Democrática del Congo', timezone: 'Africa/Kinshasa', flag: '🇨🇩' },
  { country: 'República Dominicana', timezone: 'America/Santo_Domingo', flag: '🇩🇴' },
  { country: 'Ruanda', timezone: 'Africa/Kigali', flag: '🇷🇼' },
  { country: 'Rumania', timezone: 'Europe/Bucharest', flag: '🇷🇴' },
  { country: 'Rusia (Moscú)', timezone: 'Europe/Moscow', flag: '🇷🇺' },
  { country: 'Samoa', timezone: 'Pacific/Apia', flag: '🇼🇸' },
  { country: 'San Cristóbal y Nieves', timezone: 'America/St_Kitts', flag: '🇰🇳' },
  { country: 'San Marino', timezone: 'Europe/San_Marino', flag: '🇸🇲' },
  { country: 'San Vicente y las Granadinas', timezone: 'America/St_Vincent', flag: '🇻🇨' },
  { country: 'Santa Lucía', timezone: 'America/St_Lucia', flag: '🇱🇨' },
  { country: 'Senegal', timezone: 'Africa/Dakar', flag: '🇸🇳' },
  { country: 'Serbia', timezone: 'Europe/Belgrade', flag: '🇷🇸' },
  { country: 'Seychelles', timezone: 'Indian/Mahe', flag: '🇸🇨' },
  { country: 'Sierra Leona', timezone: 'Africa/Freetown', flag: '🇸🇱' },
  { country: 'Singapur', timezone: 'Asia/Singapore', flag: '🇸🇬' },
  { country: 'Siria', timezone: 'Asia/Damascus', flag: '🇸🇾' },
  { country: 'Somalia', timezone: 'Africa/Mogadishu', flag: '🇸🇴' },
  { country: 'Sri Lanka', timezone: 'Asia/Colombo', flag: '🇱🇰' },
  { country: 'Sudáfrica', timezone: 'Africa/Johannesburg', flag: '🇿🇦' },
  { country: 'Sudán', timezone: 'Africa/Khartoum', flag: '🇸🇩' },
  { country: 'Suecia', timezone: 'Europe/Stockholm', flag: '🇸🇪' },
  { country: 'Suiza', timezone: 'Europe/Zurich', flag: '🇨🇭' },
  { country: 'Surinam', timezone: 'America/Paramaribo', flag: '🇸🇷' },
  { country: 'Tailandia', timezone: 'Asia/Bangkok', flag: '🇹🇭' },
  { country: 'Taiwán', timezone: 'Asia/Taipei', flag: '🇹🇼' },
  { country: 'Tanzania', timezone: 'Africa/Dar_es_Salaam', flag: '🇹🇿' },
  { country: 'Tayikistán', timezone: 'Asia/Dushanbe', flag: '🇹🇯' },
  { country: 'Timor Oriental', timezone: 'Asia/Dili', flag: '🇹🇱' },
  { country: 'Togo', timezone: 'Africa/Lome', flag: '🇹🇬' },
  { country: 'Tonga', timezone: 'Pacific/Tongatapu', flag: '🇹🇴' },
  { country: 'Trinidad y Tobago', timezone: 'America/Port_of_Spain', flag: '🇹🇹' },
  { country: 'Túnez', timezone: 'Africa/Tunis', flag: '🇹🇳' },
  { country: 'Turkmenistán', timezone: 'Asia/Ashgabat', flag: '🇹🇲' },
  { country: 'Turquía', timezone: 'Europe/Istanbul', flag: '🇹🇷' },
  { country: 'Ucrania', timezone: 'Europe/Kyiv', flag: '🇺🇦' },
  { country: 'Uganda', timezone: 'Africa/Kampala', flag: '🇺🇬' },
  { country: 'Uruguay', timezone: 'America/Montevideo', flag: '🇺🇾' },
  { country: 'Uzbekistán', timezone: 'Asia/Tashkent', flag: '🇺🇿' },
  { country: 'Venezuela', timezone: 'America/Caracas', flag: '🇻🇪' },
  { country: 'Vietnam', timezone: 'Asia/Ho_Chi_Minh', flag: '🇻🇳' },
  { country: 'Yemen', timezone: 'Asia/Aden', flag: '🇾🇪' },
  { country: 'Yibuti', timezone: 'Africa/Djibouti', flag: '🇩🇯' },
  { country: 'Zambia', timezone: 'Africa/Lusaka', flag: '🇿🇲' },
  { country: 'Zimbabue', timezone: 'Africa/Harare', flag: '🇿🇼' },
];

const TIMEZONE_ALIASES: Record<string, string> = {
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'America/Cordoba': 'America/Argentina/Buenos_Aires',
  'America/Mendoza': 'America/Argentina/Buenos_Aires',
  'America/Detroit': 'America/New_York',
  'America/Indiana/Indianapolis': 'America/New_York',
  'America/Cancun': 'America/Mexico_City',
  'America/Monterrey': 'America/Mexico_City',
  'America/Chihuahua': 'America/Mexico_City',
  'America/Phoenix': 'America/Denver',
  'Europe/Kiev': 'Europe/Kyiv',
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Australia/Melbourne': 'Australia/Sydney',
  'Australia/Brisbane': 'Australia/Sydney',
  'America/Fortaleza': 'America/Sao_Paulo',
  'America/Recife': 'America/Sao_Paulo',
  'America/Belem': 'America/Sao_Paulo',
  'America/Bahia': 'America/Sao_Paulo',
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

export function resolveCountryForTimezone(
  tz?: string | null,
  preferredCountry?: string | null
): CountryTimezoneOption {
  if (preferredCountry) {
    const byName = COUNTRY_TIMEZONE_OPTIONS.find(
      (opt) => opt.country.toLowerCase() === preferredCountry.trim().toLowerCase()
    );
    if (byName && (!tz || byName.timezone === (TIMEZONE_ALIASES[tz] || tz))) {
      return byName;
    }
  }
  if (tz) {
    const normalized = TIMEZONE_ALIASES[tz] || tz;
    const matched = COUNTRY_TIMEZONE_OPTIONS.find((opt) => opt.timezone === normalized);
    if (matched) return matched;
    if (isValidIanaTimezone(normalized)) {
      const city = normalized.split('/').pop()?.replace(/_/g, ' ') || normalized;
      return { country: preferredCountry || city, timezone: normalized, flag: '🌍' };
    }
  }
  return (
    COUNTRY_TIMEZONE_OPTIONS.find((opt) => opt.timezone === MASTER_SIGNAL_TIMEZONE) ||
    COUNTRY_TIMEZONE_OPTIONS[0]
  );
}

export function getCountrySelectOptions(currentTimezone?: string, currentCountry?: string): CountryTimezoneOption[] {
  const resolved = resolveCountryForTimezone(currentTimezone, currentCountry);
  const exists = COUNTRY_TIMEZONE_OPTIONS.some((o) => o.timezone === resolved.timezone);
  return exists ? COUNTRY_TIMEZONE_OPTIONS : [resolved, ...COUNTRY_TIMEZONE_OPTIONS];
}

export function detectUserCountryAndTimezone(): CountryTimezoneOption {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolveCountryForTimezone(resolved);
  } catch {
    return resolveCountryForTimezone(MASTER_SIGNAL_TIMEZONE);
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

export function getTradingDayKey(
  now: Date = new Date(),
  timeZone: string = MASTER_SIGNAL_TIMEZONE
): string {
  const p = getTimeZoneDateParts(now, timeZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `zetatrade_signals_${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

export function getSignalWindowForToday(
  slot: { hour: number; minute: number },
  now: Date = new Date(),
  timeZone: string = MASTER_SIGNAL_TIMEZONE
): { startUtcMs: number; endUtcMs: number } {
  const safeTz = isValidIanaTimezone(timeZone) ? timeZone : MASTER_SIGNAL_TIMEZONE;
  const localDate = getTimeZoneDateParts(now, safeTz);
  const startUtcMs = zonedWallTimeToUtcMs(
    localDate.year,
    localDate.month,
    localDate.day,
    slot.hour,
    slot.minute,
    0,
    safeTz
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
  return 'UTC';
}

export const WITHDRAWAL_DAYS = [10, 20, 30] as const;
export const MIN_WITHDRAWAL_AMOUNT = 50;

export const SPANISH_MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export const SPANISH_MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export interface WithdrawalScheduleInfo {
  isWithdrawalDay: boolean;
  todayYear: number;
  todayMonth: number; // 1-12
  todayDay: number;
  nextYear: number;
  nextMonth: number; // 1-12
  nextDay: number;
  nextLabel: string;
  nextUtcMs: number;
  remainingMs: number;
}

export function getDaysInMonth(year: number, month1To12: number): number {
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

export function getWithdrawalDaysForMonth(year: number, month1To12: number): number[] {
  const daysInMonth = getDaysInMonth(year, month1To12);
  return WITHDRAWAL_DAYS.filter((d) => d <= daysInMonth);
}

export function getWithdrawalScheduleInfo(
  nowMs: number = Date.now(),
  timeZone: string = MASTER_SIGNAL_TIMEZONE
): WithdrawalScheduleInfo {
  const safeTz = isValidIanaTimezone(timeZone) ? timeZone : MASTER_SIGNAL_TIMEZONE;
  const parts = getTimeZoneDateParts(new Date(nowMs), safeTz);
  const currentMonthDays = getWithdrawalDaysForMonth(parts.year, parts.month);
  const isWithdrawalDay = currentMonthDays.includes(parts.day);

  let nextYear = parts.year;
  let nextMonth = parts.month;
  let nextDay: number;

  if (isWithdrawalDay) {
    nextDay = parts.day;
  } else {
    const upcoming = currentMonthDays.find((d) => d > parts.day);
    if (upcoming !== undefined) {
      nextDay = upcoming;
    } else {
      nextMonth = parts.month === 12 ? 1 : parts.month + 1;
      nextYear = parts.month === 12 ? parts.year + 1 : parts.year;
      nextDay = 10;
    }
  }

  const nextUtcMs = isWithdrawalDay
    ? zonedWallTimeToUtcMs(parts.year, parts.month, parts.day, 23, 59, 59, safeTz)
    : zonedWallTimeToUtcMs(nextYear, nextMonth, nextDay, 0, 0, 0, safeTz);

  const remainingMs = Math.max(0, nextUtcMs - nowMs);
  const nextLabel = `${nextDay} de ${SPANISH_MONTHS[nextMonth - 1]}`;

  return {
    isWithdrawalDay,
    todayYear: parts.year,
    todayMonth: parts.month,
    todayDay: parts.day,
    nextYear,
    nextMonth,
    nextDay,
    nextLabel,
    nextUtcMs,
    remainingMs,
  };
}

