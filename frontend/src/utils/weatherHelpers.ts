import {
  CityWeather,
  DayKey,
  HeatTier,
  HourlyForecast,
  Language,
  TimeOfDay,
  UnitsConfig,
  WeatherCondition,
} from '../types/adlaw';

export function getSystemTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 18 || hour < 6) return 'night';
  if (hour >= 13) return 'afternoon';
  return 'morning';
}

export function formatTimeHeader(date: Date, lang: Language): string {
  const daysTl = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthsTl = [
    'Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun',
    'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis',
  ];
  const monthsEn = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const d = lang === 'tl' ? daysTl[date.getDay()] : daysEn[date.getDay()];
  const m = lang === 'tl' ? monthsTl[date.getMonth()] : monthsEn[date.getMonth()];
  const dayNum = date.getDate();
  const h24 = date.getHours();
  const mins = date.getMinutes().toString().padStart(2, '0');
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${d}, ${m} ${dayNum} · ${h12}:${mins} ${ampm}`;
}

export function formatShortDate(date: Date, lang: Language): string {
  const daysTl = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthsTl = [
    'Ene', 'Peb', 'Mar', 'Abr', 'May', 'Hun',
    'Hul', 'Ago', 'Set', 'Okt', 'Nob', 'Dis',
  ];
  const monthsEn = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const d = lang === 'tl' ? daysTl[date.getDay()] : daysEn[date.getDay()];
  const m = lang === 'tl' ? monthsTl[date.getMonth()] : monthsEn[date.getMonth()];
  return `${d}, ${m} ${date.getDate()}`;
}

export function formatHourLabel(hour: number, lang: Language, isNow = false): string {
  if (isNow) return lang === 'tl' ? 'Ngayon' : 'Now';
  const h = ((hour % 24) + 24) % 24;
  if (h === 12) return '12 NN';
  if (h === 0) return '12 MN';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${ampm}`;
}

export function format12hTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr || 7);
  const m = (mStr || '00').padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12.toString().padStart(2, '0')}:${m} ${ampm}`;
}

export function convertTemp(tempC: number, unit: UnitsConfig['temp']): number {
  if (unit === 'F') return Math.round((tempC * 9) / 5 + 32);
  return Math.round(tempC);
}

export function formatTemp(tempC: number, unit: UnitsConfig['temp']): string {
  return `${convertTemp(tempC, unit)}°`;
}

export function formatWind(kmh: number, unit: UnitsConfig['wind']): string {
  if (unit === 'mph') return `${Math.round(kmh * 0.621371)} mph`;
  return `${Math.round(kmh)} km/h`;
}

export function formatPressure(hpa: number, unit: UnitsConfig['pressure']): string {
  if (unit === 'inhg') return `${(hpa * 0.02953).toFixed(2)} inHg`;
  return `${Math.round(hpa)} hPa`;
}

export function getHeatTier(feelsLikeC: number): HeatTier {
  if (feelsLikeC >= 42) return 'danger';
  if (feelsLikeC >= 33) return 'caution';
  return 'ok';
}

export function getHeatTierLabel(tier: HeatTier, lang: Language): string {
  if (tier === 'danger') return lang === 'tl' ? 'Delikado' : 'Danger';
  if (tier === 'caution') return lang === 'tl' ? 'Mag-ingat' : 'Caution';
  return 'OK';
}

export function getConditionLabel(cond: WeatherCondition, lang: Language): string {
  const map: Record<WeatherCondition, { tl: string; en: string }> = {
    sunny: { tl: 'Maaraw', en: 'Sunny' },
    'partly-cloudy': { tl: 'Bahagyang maulap', en: 'Partly cloudy' },
    cloudy: { tl: 'Maulap', en: 'Cloudy' },
    rainy: { tl: 'Maulan', en: 'Rainy' },
    thunderstorm: { tl: 'Pagkulog-pagkidlat', en: 'Thunderstorm' },
  };
  return map[cond][lang];
}

export function getGreeting(tod: TimeOfDay, lang: Language, name?: string): string {
  const base =
    tod === 'morning'
      ? lang === 'tl'
        ? 'Magandang umaga'
        : 'Good morning'
      : tod === 'afternoon'
      ? lang === 'tl'
        ? 'Magandang hapon'
        : 'Good afternoon'
      : lang === 'tl'
      ? 'Magandang gabi'
      : 'Good evening';
  return name?.trim() ? `${base}, ${name.trim()}` : base;
}

export function getHeatSummary(
  city: CityWeather,
  units: UnitsConfig,
  lang: Language
): string {
  const peakHour = city.hourly.reduce(
    (best, h) => (h.feelsLikeC > best.feelsLikeC ? h : best),
    city.hourly[0]
  );
  const feels = formatTemp(city.feelsLikeC, units.temp);
  const air = formatTemp(city.tempC, units.temp);
  const peakFeels = formatTemp(peakHour.feelsLikeC, units.temp);
  const peakTime = formatHourLabel(peakHour.hour, lang, false);

  if (lang === 'tl') {
    const base = `Ramdam ${feels} ngayon: hangin ${air}, halumigmig ${city.humidity}%.`;
    return peakHour.feelsLikeC > city.feelsLikeC
      ? `${base} Pinakamainit bandang ${peakTime}, ramdam ${peakFeels}.`
      : base;
  }
  const base = `Feels like ${feels} now: air ${air}, humidity ${city.humidity}%.`;
  return peakHour.feelsLikeC > city.feelsLikeC
    ? `${base} Peak heat around ${peakTime}, feels like ${peakFeels}.`
    : base;
}

export function getHeatDetailAdvice(
  city: CityWeather,
  units: UnitsConfig,
  lang: Language
): string[] {
  const tier = getHeatTier(city.feelsLikeC);
  const diff = Math.round(
    convertTemp(city.feelsLikeC, units.temp) - convertTemp(city.tempC, units.temp)
  );
  if (lang === 'tl') {
    const lines = [
      `Nagdaragdag ng +${Math.max(0, diff)}° sa pakiramdam ang ${city.humidity}% halumigmig.`,
    ];
    if (tier === 'danger') {
      lines.push(
        'Mataas ang panganib ng heat cramps at heat exhaustion. Iwasan ang mabigat na gawain sa labas mula 10 AM hanggang 4 PM at uminom ng tubig kada 20 minuto.'
      );
    } else if (tier === 'caution') {
      lines.push(
        'Magsuot ng preskong damit, magdala ng tubig, at magpahinga sa lilim kung matagal sa labas.'
      );
    } else {
      lines.push(
        'Komportable ang antas ng init ngayon. Maganda para sa paglalakad o pag-eehersisyo sa labas.'
      );
    }
    return lines;
  }
  const lines = [
    `${city.humidity}% humidity adds +${Math.max(0, diff)}° to the perceived temperature.`,
  ];
  if (tier === 'danger') {
    lines.push(
      'High risk of heat cramps and exhaustion. Avoid heavy outdoor activity from 10 AM to 4 PM and hydrate every 20 minutes.'
    );
  } else if (tier === 'caution') {
    lines.push(
      'Wear breathable clothing, bring drinking water, and take shade breaks when outdoors.'
    );
  } else {
    lines.push(
      'Heat index is comfortable right now—ideal for walking or outdoor errands.'
    );
  }
  return lines;
}

export function getShortCityPayo(
  city: CityWeather,
  units: UnitsConfig,
  lang: Language
): string {
  const feels = formatTemp(city.feelsLikeC, units.temp);
  const tier = getHeatTier(city.feelsLikeC);
  if (lang === 'tl') {
    if (city.rainProb >= 55) {
      return `Mataas ang tsansa ng ulan (${city.rainProb}%). Magdala ng payong o kapote.`;
    }
    if (tier !== 'ok') {
      return `Mainit, ramdam ${feels}. Uminom ng tubig at umiwas sa tirik na araw.`;
    }
    return `Katamtaman ang init, mga ${feels}; ${city.rainProb}% ang tsansa ng ulan.`;
  }
  if (city.rainProb >= 55) {
    return `High chance of rain (${city.rainProb}%). Bring an umbrella or raincoat.`;
  }
  if (tier !== 'ok') {
    return `Warm, feels like ${feels}. Drink water and avoid direct midday sun.`;
  }
  return `Moderate warmth around ${feels}; ${city.rainProb}% chance of rain.`;
}

export function getDailyPayoBlocks(
  city: CityWeather,
  units: UnitsConfig,
  lang: Language,
  tod: TimeOfDay
): {
  id: string;
  label: string;
  isCurrent: boolean;
  text: string;
}[] {
  const morningHours = city.hourly.filter((h) => h.hour >= 6 && h.hour < 12);
  const afternoonHours = city.hourly.filter((h) => h.hour >= 12 && h.hour < 18);
  const eveningHours = city.hourly.filter((h) => h.hour >= 18 || h.hour < 6);

  const avgTemp = (arr: HourlyForecast[], fallback: number) =>
    arr.length
      ? Math.round(arr.reduce((s, x) => s + x.tempC, 0) / arr.length)
      : fallback;
  const maxRain = (arr: HourlyForecast[], fallback: number) =>
    arr.length ? Math.max(...arr.map((x) => x.rainProb)) : fallback;

  const mTemp = formatTemp(avgTemp(morningHours, city.tempC), units.temp);
  const mRain = maxRain(morningHours, city.rainProb);
  const aTemp = formatTemp(avgTemp(afternoonHours, city.highC), units.temp);
  const aRain = maxRain(afternoonHours, city.rainProb);
  const eTemp = formatTemp(avgTemp(eveningHours, city.lowC), units.temp);
  const eRain = maxRain(eveningHours, city.rainProb);

  if (lang === 'tl') {
    return [
      {
        id: 'morning',
        label: 'Umaga · 6 AM–12 NN',
        isCurrent: tod === 'morning',
        text:
          mRain >= 45
            ? `Maulap at may ${mRain}% tsansa ng ulan, mga ${mTemp}. Magbaon ng payong bago lumabas.`
            : `Magandang umaga, mga ${mTemp}. Tuyong bintana: 8 AM–12 NN, magandang oras para sa lakad at pagsampay.`,
      },
      {
        id: 'afternoon',
        label: 'Hapon · 12 NN–6 PM',
        isCurrent: tod === 'afternoon',
        text:
          aRain >= 40
            ? `Maalinsangan sa ${aTemp} at may ${aRain}% tsansa ng biglaang buhos ng ulan sa hapon. Magdala ng payong.`
            : `Mainit ang hapon sa ${aTemp}. Magsuot ng proteksyon sa araw at uminom ng sapat na tubig.`,
      },
      {
        id: 'night',
        label: 'Gabi · 6 PM–12 MN',
        isCurrent: tod === 'night',
        text:
          eRain >= 45
            ? `Palamig na sa ${eTemp} pero may ${eRain}% tsansa ng pag-ulan sa gabi. Ingat sa madulas na kalsada.`
            : `Presko at kalmado ang gabi sa ${eTemp} (${eRain}% ulan). Maayos ang biyahe pauwi.`,
      },
    ];
  }

  return [
    {
      id: 'morning',
      label: 'Morning · 6 AM–12 PM',
      isCurrent: tod === 'morning',
      text:
        mRain >= 45
          ? `Cloudy morning around ${mTemp} with ${mRain}% rain chance. Carry an umbrella early.`
          : `A good morning, around ${mTemp}. Dry window: 8 AM–12 PM, a good time for errands and laundry.`,
    },
    {
      id: 'afternoon',
      label: 'Afternoon · 12 PM–6 PM',
      isCurrent: tod === 'afternoon',
      text:
        aRain >= 40
          ? `Humid around ${aTemp} with a ${aRain}% chance of afternoon showers. Keep an umbrella handy.`
          : `Warm afternoon near ${aTemp}. Stay hydrated and limit direct sun exposure.`,
    },
    {
      id: 'night',
      label: 'Night · 6 PM–12 AM',
      isCurrent: tod === 'night',
      text:
        eRain >= 45
          ? `Cooling to ${eTemp} with ${eRain}% rain risk tonight. Watch for wet roads on your ride home.`
          : `Breezy and calm tonight at ${eTemp} (${eRain}% rain chance). Smooth commute conditions.`,
    },
  ];
}

export function getHourlyRainAtTime(city: CityWeather, hhmm: string): HourlyForecast {
  const hour = Number((hhmm || '07:00').split(':')[0]);
  return (
    city.hourly.find((h) => h.hour === hour) ||
    city.hourly.reduce((closest, h) =>
      Math.abs(h.hour - hour) < Math.abs(closest.hour - hour) ? h : closest
    )
  );
}

export function getCommuteAdvice(
  rainProb: number,
  timeStr: string,
  destination: string,
  lang: Language,
  isUwi: boolean
): string {
  const t = format12hTime(timeStr);
  if (lang === 'tl') {
    if (rainProb >= 60) {
      return `Mataas (${rainProb}%) ang tsansa ng ulan sa ${destination} bandang ${t}. Magdala ng payong o kapote at maglaan ng dagdag na oras sa biyahe.`;
    }
    if (rainProb >= 35) {
      return `May ${rainProb}% tsansa ng ulan sa ${destination} ${isUwi ? 'pag-uwi' : 'pag-alis'} nang ${t}. Magbaon ng payong para sigurado.`;
    }
    return `Mababa (${rainProb}%) ang tsansa ng ulan sa ${destination} nang ${t}. Maayos ang biyahe.`;
  }
  if (rainProb >= 60) {
    return `High (${rainProb}%) rain chance in ${destination} around ${t}. Bring an umbrella or raincoat and allow extra travel time.`;
  }
  if (rainProb >= 35) {
    return `${rainProb}% chance of rain in ${destination} at ${t}. Pack a foldable umbrella just in case.`;
  }
  return `Low (${rainProb}%) rain chance in ${destination} at ${t}. Clear commute expected.`;
}

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function getDayLabel(dayKey: DayKey, lang: Language): string {
  const map: Record<DayKey, { tl: string; en: string }> = {
    mon: { tl: 'Lun', en: 'Mon' },
    tue: { tl: 'Mar', en: 'Tue' },
    wed: { tl: 'Miy', en: 'Wed' },
    thu: { tl: 'Huw', en: 'Thu' },
    fri: { tl: 'Biy', en: 'Fri' },
    sat: { tl: 'Sab', en: 'Sat' },
    sun: { tl: 'Lin', en: 'Sun' },
  };
  return map[dayKey][lang];
}
