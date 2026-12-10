import {
  CityWeather,
  DailyForecast,
  DayKey,
  HourlyForecast,
  Language,
} from '../types/adlaw';

const MANILA_TZ = 'Asia/Manila';

export function getManilaNow(): Date {
  return new Date();
}

function manilaPart(
  date: Date,
  type: 'hour' | 'day' | 'month' | 'year' | 'weekday'
): number | string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: MANILA_TZ,
    [type]: type === 'weekday' ? 'short' : 'numeric',
    ...(type === 'hour' ? { hourCycle: 'h23' } : {}),
  };
  const parts = new Intl.DateTimeFormat('en-PH', options).formatToParts(date);
  const found = parts.find((p) => p.type === type);
  const val = found ? found.value : '';
  return type === 'weekday' ? val : Number(val);
}

/** Current hour (0-23) in Asia/Manila (UTC+8). */
export function getManilaHour(date: Date = new Date()): number {
  const h = manilaPart(date, 'hour') as number;
  return h === 24 ? 0 : h;
}

/** Current day index (0=Sun..6=Sat) in Asia/Manila (UTC+8). */
export function getManilaDay(date: Date = new Date()): number {
  const weekday = manilaPart(date, 'weekday') as string;
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[weekday] ?? 0;
}

export function getManilaDate(date: Date = new Date()): number {
  return manilaPart(date, 'day') as number;
}

export function getManilaMonth(date: Date = new Date()): number {
  return (manilaPart(date, 'month') as number) - 1;
}

export function getManilaYear(date: Date = new Date()): number {
  return manilaPart(date, 'year') as number;
}

/** Live header readout strictly synced to Asia/Manila (UTC+8). */
export function formatManilaHeader(date: Date, lang: Language): string {
  const formatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: MANILA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const weekday = get('weekday');
  const month = get('month');
  const day = get('day');
  const hour = get('hour');
  const minute = get('minute');
  const period = get('dayPeriod');
  const daysTl: Record<string, string> = {
    Sun: 'Lin',
    Mon: 'Lun',
    Tue: 'Mar',
    Wed: 'Miy',
    Thu: 'Huw',
    Fri: 'Biy',
    Sat: 'Sab',
  };
  const monthsTl: Record<string, string> = {
    Jan: 'Ene',
    Feb: 'Peb',
    Mar: 'Mar',
    Apr: 'Abr',
    May: 'May',
    Jun: 'Hun',
    Jul: 'Hul',
    Aug: 'Ago',
    Sep: 'Set',
    Oct: 'Okt',
    Nov: 'Nob',
    Dec: 'Dis',
  };
  const d = lang === 'tl' ? daysTl[weekday] || weekday : weekday;
  const m = lang === 'tl' ? monthsTl[month] || month : month;
  return `${d}, ${m} ${day} · ${hour}:${minute} ${period} PHT`;
}

export function formatManilaShortDate(date: Date, lang: Language): string {
  const formatter = new Intl.DateTimeFormat('en-PH', {
    timeZone: MANILA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '';
  const weekday = get('weekday');
  const month = get('month');
  const day = get('day');
  const daysTl: Record<string, string> = {
    Sun: 'Lin',
    Mon: 'Lun',
    Tue: 'Mar',
    Wed: 'Miy',
    Thu: 'Huw',
    Fri: 'Biy',
    Sat: 'Sab',
  };
  const monthsTl: Record<string, string> = {
    Jan: 'Ene',
    Feb: 'Peb',
    Mar: 'Mar',
    Apr: 'Abr',
    May: 'May',
    Jun: 'Hun',
    Jul: 'Hul',
    Aug: 'Ago',
    Sep: 'Set',
    Oct: 'Okt',
    Nov: 'Nob',
    Dec: 'Dis',
  };
  const d = lang === 'tl' ? daysTl[weekday] || weekday : weekday;
  const m = lang === 'tl' ? monthsTl[month] || month : month;
  return `${d}, ${m} ${day}`;
}

export function formatManilaHourLabel(
  hour: number,
  lang: Language,
  isNow = false
): string {
  if (isNow) return lang === 'tl' ? 'Ngayon' : 'Now';
  const h = ((hour % 24) + 24) % 24;
  if (h === 12) return '12 NN';
  if (h === 0) return '12 MN';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${ampm}`;
}

/** Build next 24 hours starting at current Asia/Manila hour, marking index 0 as Ngayon. */
export function buildNext24Hours(
  city: CityWeather,
  _lang: Language,
  baseDate: Date = new Date()
): HourlyForecast[] {
  const currentHour = getManilaHour(baseDate);
  return Array.from({ length: 24 }, (_, idx) => {
    const h = (currentHour + idx) % 24;
    const item = city.hourly.find((x) => x.hour === h) || city.hourly[0];
    return { ...item, isNow: idx === 0 };
  });
}

/** Build 7-day outlook anchored strictly to Asia/Manila calendar day (0=Ngayon, 1=Bukas, etc.). */
export function buildManila7Days(
  city: CityWeather,
  _lang: Language,
  baseDate: Date = new Date(),
  includeYesterday = false
): DailyForecast[] {
  const manilaDay = getManilaDay(baseDate);
  const manilaDate = getManilaDate(baseDate);
  const manilaMonth = getManilaMonth(baseDate);
  const manilaYear = getManilaYear(baseDate);

  const dayKeys: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const dayOffsetFromManila = (offset: number) =>
    dayKeys[(((manilaDay + offset) % 7) + 7) % 7];

  const daysTl: Record<DayKey, string> = {
    sun: 'Lin',
    mon: 'Lun',
    tue: 'Mar',
    wed: 'Miy',
    thu: 'Huw',
    fri: 'Biy',
    sat: 'Sab',
  };
  const daysFullTl: Record<DayKey, string> = {
    sun: 'Linggo',
    mon: 'Lunes',
    tue: 'Martes',
    wed: 'Miyerkules',
    thu: 'Huwebes',
    fri: 'Biyernes',
    sat: 'Sabado',
  };
  const daysEn: Record<DayKey, string> = {
    sun: 'Sun',
    mon: 'Mon',
    tue: 'Tue',
    wed: 'Wed',
    thu: 'Thu',
    fri: 'Fri',
    sat: 'Sat',
  };
  const daysFullEn: Record<DayKey, string> = {
    sun: 'Sunday',
    mon: 'Monday',
    tue: 'Tuesday',
    wed: 'Wednesday',
    thu: 'Thursday',
    fri: 'Friday',
    sat: 'Saturday',
  };
  const monthsTl = [
    'Ene',
    'Peb',
    'Mar',
    'Abr',
    'May',
    'Hun',
    'Hul',
    'Ago',
    'Set',
    'Okt',
    'Nob',
    'Dis',
  ];
  const monthsEn = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  const startOffset = includeYesterday ? -1 : 0;
  const result: DailyForecast[] = [];
  for (let offset = startOffset; offset < 7; offset++) {
    const dk = dayOffsetFromManila(offset);
    const calcDate = new Date(
      Date.UTC(manilaYear, manilaMonth, manilaDate + offset)
    );
    const calcDateNum = calcDate.getUTCDate();
    const calcMonth = calcDate.getUTCMonth();

    const source = city.daily.find((d) => d.dayKey === dk) || city.daily[0];
    result.push({
      ...source,
      dayOffset: offset,
      dayKey: dk,
      dayNum: calcDateNum,
      dateLabelTl: `${monthsTl[calcMonth]} ${calcDateNum}`,
      dateLabelEn: `${monthsEn[calcMonth]} ${calcDateNum}`,
      dayShortTl: daysTl[dk],
      dayShortEn: daysEn[dk],
      dayFullTl: daysFullTl[dk],
      dayFullEn: daysFullEn[dk],
    });
  }
  return result;
}

export function getManilaTimeOfDay(
  date: Date = new Date()
): 'morning' | 'afternoon' | 'night' {
  const h = getManilaHour(date);
  if (h >= 18 || h < 6) return 'night';
  if (h >= 13) return 'afternoon';
  return 'morning';
}
