import {
  CityWeather,
  DailyForecast,
  DayKey,
  HourlyForecast,
  ProvincePlace,
  RegionName,
  SevereAlert,
  WeatherCondition,
} from '../types/adlaw';
import { PH_PROVINCES } from './phLocations';

function makeCityId(name: string, province: string): string {
  return `${name}-${province}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function buildHourly(
  baseTemp: number,
  highC: number,
  lowC: number,
  baseRain: number,
  baseHumidity: number,
  windKmh: number,
  baseCondition: WeatherCondition,
  seed: number
): HourlyForecast[] {
  const hours: HourlyForecast[] = [];
  for (let h = 0; h < 24; h++) {
    // Diurnal curve peaking around 1-3 PM (13-15), coolest around 5 AM
    const phase = Math.cos(((h - 14) / 24) * 2 * Math.PI);
    const temp = Math.round(
      lowC + ((highC - lowC) * (phase + 1)) / 2 + ((seed % 3) - 1) * 0.3
    );
    const humidity = Math.min(
      95,
      Math.max(48, Math.round(baseHumidity - phase * 10))
    );
    const heatBoost = humidity >= 65 ? 4 : humidity >= 55 ? 3 : 1;
    const feelsLikeC = temp >= 25 ? temp + heatBoost : temp;
    const afternoonRainBoost = h >= 15 && h <= 20 ? 15 : 0;
    const rainProb = Math.min(
      90,
      Math.max(5, Math.round(baseRain + afternoonRainBoost * (baseRain > 20 ? 1 : 0.4)))
    );

    let condition: WeatherCondition = baseCondition;
    if (rainProb >= 60) condition = 'thunderstorm';
    else if (rainProb >= 45) condition = 'rainy';
    else if (rainProb >= 25) condition = 'cloudy';
    else if (h >= 7 && h <= 16 && rainProb < 20) condition = 'partly-cloudy';
    if (baseTemp <= 23 && rainProb < 35) condition = 'cloudy';

    hours.push({
      hour: h,
      tempC: temp,
      feelsLikeC,
      rainProb,
      humidity,
      windKmh: Math.max(6, Math.round(windKmh + (h >= 12 && h <= 17 ? 2 : -1))),
      condition,
    });
  }
  return hours;
}

function buildDaily(
  lowC: number,
  highC: number,
  baseRain: number,
  windKmh: number,
  humidity: number,
  uvIndex: number,
  seed: number
): DailyForecast[] {
  // Base week around Mon Dis 7 (matching PDF) or relative to today
  const meta: {
    dayOffset: number;
    dayKey: DayKey;
    dateLabelTl: string;
    dateLabelEn: string;
    dayShortTl: string;
    dayShortEn: string;
    dayFullTl: string;
    dayFullEn: string;
    dayNum: number;
  }[] = [
    {
      dayOffset: -1,
      dayKey: 'sun',
      dateLabelTl: 'Dis 6',
      dateLabelEn: 'Dec 6',
      dayShortTl: 'Lin',
      dayShortEn: 'Sun',
      dayFullTl: 'Linggo',
      dayFullEn: 'Sunday',
      dayNum: 6,
    },
    {
      dayOffset: 0,
      dayKey: 'mon',
      dateLabelTl: 'Dis 7',
      dateLabelEn: 'Dec 7',
      dayShortTl: 'Lun',
      dayShortEn: 'Mon',
      dayFullTl: 'Lunes',
      dayFullEn: 'Monday',
      dayNum: 7,
    },
    {
      dayOffset: 1,
      dayKey: 'tue',
      dateLabelTl: 'Dis 8',
      dateLabelEn: 'Dec 8',
      dayShortTl: 'Mar',
      dayShortEn: 'Tue',
      dayFullTl: 'Martes',
      dayFullEn: 'Tuesday',
      dayNum: 8,
    },
    {
      dayOffset: 2,
      dayKey: 'wed',
      dateLabelTl: 'Dis 9',
      dateLabelEn: 'Dec 9',
      dayShortTl: 'Miy',
      dayShortEn: 'Wed',
      dayFullTl: 'Miyerkules',
      dayFullEn: 'Wednesday',
      dayNum: 9,
    },
    {
      dayOffset: 3,
      dayKey: 'thu',
      dateLabelTl: 'Dis 10',
      dateLabelEn: 'Dec 10',
      dayShortTl: 'Huw',
      dayShortEn: 'Thu',
      dayFullTl: 'Huwebes',
      dayFullEn: 'Thursday',
      dayNum: 10,
    },
    {
      dayOffset: 4,
      dayKey: 'fri',
      dateLabelTl: 'Dis 11',
      dateLabelEn: 'Dec 11',
      dayShortTl: 'Biy',
      dayShortEn: 'Fri',
      dayFullTl: 'Biyernes',
      dayFullEn: 'Friday',
      dayNum: 11,
    },
    {
      dayOffset: 5,
      dayKey: 'sat',
      dateLabelTl: 'Dis 12',
      dateLabelEn: 'Dec 12',
      dayShortTl: 'Sab',
      dayShortEn: 'Sat',
      dayFullTl: 'Sabado',
      dayFullEn: 'Saturday',
      dayNum: 12,
    },
    {
      dayOffset: 6,
      dayKey: 'sun',
      dateLabelTl: 'Dis 13',
      dateLabelEn: 'Dec 13',
      dayShortTl: 'Lin',
      dayShortEn: 'Sun',
      dayFullTl: 'Linggo',
      dayFullEn: 'Sunday',
      dayNum: 13,
    },
  ];

  const rainCurve = [5, 0, -5, -15, -25, -25, -20, -10];
  return meta.map((m, idx) => {
    const rain = Math.min(
      85,
      Math.max(10, baseRain + rainCurve[idx] + ((seed + idx) % 3) * 5 - 5)
    );
    const cond: WeatherCondition =
      rain >= 60
        ? 'thunderstorm'
        : rain >= 45
        ? 'rainy'
        : rain >= 25
        ? 'cloudy'
        : rain >= 15
        ? 'partly-cloudy'
        : 'sunny';
    return {
      ...m,
      lowC: lowC + ((idx + seed) % 2 === 0 ? 0 : 1),
      highC: highC + (rain < 20 ? 1 : 0),
      rainProb: rain,
      condition: cond,
      windKmh: Math.max(8, windKmh + (idx % 3) - 1),
      humidity: Math.min(92, Math.max(55, humidity + (rain > 40 ? 6 : -3))),
      uvIndex: rain < 25 ? Math.min(11, uvIndex + 1) : Math.max(4, uvIndex - 1),
    };
  });
}

interface PresetSpec {
  name: string;
  province: string;
  region: RegionName;
  isTop5?: boolean;
  type: 'city' | 'municipality';
  lat: number;
  lng: number;
  tempC: number;
  feelsLikeC: number;
  highC: number;
  lowC: number;
  rainProb: number;
  windKmh: number;
  humidity: number;
  uvIndex: number;
  pressureHpa: number;
  visibilityKm: number;
  condition: WeatherCondition;
  alert?: SevereAlert;
  customDailyRain?: number[];
}

const PRESETS: PresetSpec[] = [
  {
    name: 'Manila',
    province: 'Metro Manila',
    region: 'Metro Manila',
    isTop5: true,
    type: 'city',
    lat: 14.5995,
    lng: 120.9842,
    tempC: 30,
    feelsLikeC: 34,
    highC: 32,
    lowC: 24,
    rainProb: 40,
    windKmh: 13,
    humidity: 65,
    uvIndex: 7,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'cloudy',
    customDailyRain: [30, 40, 35, 25, 15, 15, 20, 25],
  },
  {
    name: 'Quezon City',
    province: 'Metro Manila',
    region: 'Metro Manila',
    isTop5: true,
    type: 'city',
    lat: 14.676,
    lng: 121.0437,
    tempC: 30,
    feelsLikeC: 34,
    highC: 32,
    lowC: 24,
    rainProb: 35,
    windKmh: 12,
    humidity: 64,
    uvIndex: 8,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'partly-cloudy',
  },
  {
    name: 'Makati City',
    province: 'Metro Manila',
    region: 'Metro Manila',
    type: 'city',
    lat: 14.5547,
    lng: 121.0244,
    tempC: 31,
    feelsLikeC: 35,
    highC: 33,
    lowC: 25,
    rainProb: 40,
    windKmh: 13,
    humidity: 63,
    uvIndex: 8,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'cloudy',
  },
  {
    name: 'Cebu City',
    province: 'Cebu',
    region: 'Visayas',
    isTop5: true,
    type: 'city',
    lat: 10.3157,
    lng: 123.8854,
    tempC: 30,
    feelsLikeC: 35,
    highC: 31,
    lowC: 26,
    rainProb: 35,
    windKmh: 13,
    humidity: 68,
    uvIndex: 8,
    pressureHpa: 1009,
    visibilityKm: 10,
    condition: 'cloudy',
  },
  {
    name: 'Davao City',
    province: 'Davao del Sur',
    region: 'Mindanao',
    isTop5: true,
    type: 'city',
    lat: 7.1907,
    lng: 125.4553,
    tempC: 31,
    feelsLikeC: 36,
    highC: 32,
    lowC: 24,
    rainProb: 30,
    windKmh: 11,
    humidity: 70,
    uvIndex: 8,
    pressureHpa: 1009,
    visibilityKm: 10,
    condition: 'partly-cloudy',
  },
  {
    name: 'Baguio',
    province: 'Benguet',
    region: 'Luzon',
    isTop5: true,
    type: 'city',
    lat: 16.4023,
    lng: 120.596,
    tempC: 22,
    feelsLikeC: 22,
    highC: 24,
    lowC: 16,
    rainProb: 25,
    windKmh: 14,
    humidity: 72,
    uvIndex: 6,
    pressureHpa: 1014,
    visibilityKm: 8,
    condition: 'cloudy',
  },
  {
    name: 'Iloilo City',
    province: 'Iloilo',
    region: 'Visayas',
    isTop5: true,
    type: 'city',
    lat: 10.7202,
    lng: 122.5621,
    tempC: 30,
    feelsLikeC: 35,
    highC: 32,
    lowC: 25,
    rainProb: 25,
    windKmh: 16,
    humidity: 67,
    uvIndex: 8,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'partly-cloudy',
  },
  {
    name: 'Butuan City',
    province: 'Agusan del Norte',
    region: 'Mindanao',
    isTop5: true,
    type: 'city',
    lat: 8.9475,
    lng: 125.5406,
    tempC: 27,
    feelsLikeC: 30,
    highC: 29,
    lowC: 22,
    rainProb: 65,
    windKmh: 21,
    humidity: 83,
    uvIndex: 4,
    pressureHpa: 1006,
    visibilityKm: 6,
    condition: 'thunderstorm',
    alert: {
      id: 'butuan-rain-alert',
      active: true,
      peakTime: '10 PM',
      startTime: '3 PM',
      endTime: '3 AM',
      rainProb: 70,
      pagasaUrl: 'https://www.pagasa.dost.gov.ph/',
    },
  },
  {
    name: 'Tagaytay',
    province: 'Cavite',
    region: 'Luzon',
    type: 'city',
    lat: 14.1153,
    lng: 120.9621,
    tempC: 25,
    feelsLikeC: 26,
    highC: 27,
    lowC: 20,
    rainProb: 25,
    windKmh: 15,
    humidity: 74,
    uvIndex: 7,
    pressureHpa: 1013,
    visibilityKm: 9,
    condition: 'partly-cloudy',
  },
  {
    name: 'Zamboanga City',
    province: 'Zamboanga del Sur',
    region: 'Mindanao',
    type: 'city',
    lat: 6.9214,
    lng: 122.079,
    tempC: 31,
    feelsLikeC: 35,
    highC: 33,
    lowC: 24,
    rainProb: 35,
    windKmh: 14,
    humidity: 69,
    uvIndex: 8,
    pressureHpa: 1009,
    visibilityKm: 10,
    condition: 'cloudy',
  },
  {
    name: 'Cagayan de Oro',
    province: 'Misamis Oriental',
    region: 'Mindanao',
    type: 'city',
    lat: 8.4542,
    lng: 124.6319,
    tempC: 29,
    feelsLikeC: 34,
    highC: 31,
    lowC: 23,
    rainProb: 45,
    windKmh: 13,
    humidity: 73,
    uvIndex: 7,
    pressureHpa: 1008,
    visibilityKm: 9,
    condition: 'rainy',
  },
  {
    name: 'Tacloban',
    province: 'Leyte',
    region: 'Visayas',
    type: 'city',
    lat: 11.2543,
    lng: 124.9617,
    tempC: 28,
    feelsLikeC: 32,
    highC: 30,
    lowC: 24,
    rainProb: 55,
    windKmh: 19,
    humidity: 79,
    uvIndex: 5,
    pressureHpa: 1007,
    visibilityKm: 8,
    condition: 'rainy',
  },
  {
    name: 'Legazpi',
    province: 'Albay',
    region: 'Luzon',
    type: 'city',
    lat: 13.1391,
    lng: 123.7438,
    tempC: 29,
    feelsLikeC: 33,
    highC: 31,
    lowC: 24,
    rainProb: 45,
    windKmh: 18,
    humidity: 76,
    uvIndex: 6,
    pressureHpa: 1008,
    visibilityKm: 9,
    condition: 'cloudy',
  },
  {
    name: 'Puerto Princesa',
    province: 'Palawan',
    region: 'Luzon',
    type: 'city',
    lat: 9.7392,
    lng: 118.7353,
    tempC: 31,
    feelsLikeC: 35,
    highC: 32,
    lowC: 25,
    rainProb: 20,
    windKmh: 12,
    humidity: 66,
    uvIndex: 9,
    pressureHpa: 1011,
    visibilityKm: 10,
    condition: 'partly-cloudy',
  },
  {
    name: 'Laoag',
    province: 'Ilocos Norte',
    region: 'Luzon',
    type: 'city',
    lat: 18.1987,
    lng: 120.5936,
    tempC: 31,
    feelsLikeC: 34,
    highC: 33,
    lowC: 23,
    rainProb: 10,
    windKmh: 17,
    humidity: 58,
    uvIndex: 9,
    pressureHpa: 1012,
    visibilityKm: 10,
    condition: 'sunny',
  },
  {
    name: 'Tuguegarao',
    province: 'Cagayan',
    region: 'Luzon',
    type: 'city',
    lat: 17.6132,
    lng: 121.727,
    tempC: 34,
    feelsLikeC: 42,
    highC: 36,
    lowC: 24,
    rainProb: 15,
    windKmh: 11,
    humidity: 62,
    uvIndex: 10,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'sunny',
  },
  {
    name: 'Bacolod',
    province: 'Negros Occidental',
    region: 'Visayas',
    type: 'city',
    lat: 10.6765,
    lng: 122.9509,
    tempC: 30,
    feelsLikeC: 34,
    highC: 32,
    lowC: 24,
    rainProb: 30,
    windKmh: 15,
    humidity: 68,
    uvIndex: 8,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'partly-cloudy',
  },
  {
    name: 'General Santos',
    province: 'South Cotabato',
    region: 'Mindanao',
    type: 'city',
    lat: 6.1164,
    lng: 125.1716,
    tempC: 33,
    feelsLikeC: 38,
    highC: 35,
    lowC: 24,
    rainProb: 15,
    windKmh: 14,
    humidity: 61,
    uvIndex: 9,
    pressureHpa: 1010,
    visibilityKm: 10,
    condition: 'sunny',
  },
];

function hydratePreset(spec: PresetSpec, seed: number): CityWeather {
  const daily = buildDaily(
    spec.lowC,
    spec.highC,
    spec.rainProb,
    spec.windKmh,
    spec.humidity,
    spec.uvIndex,
    seed
  );
  if (spec.customDailyRain) {
    daily.forEach((d, idx) => {
      if (spec.customDailyRain && spec.customDailyRain[idx] !== undefined) {
        d.rainProb = spec.customDailyRain[idx];
        d.condition =
          d.rainProb >= 60
            ? 'thunderstorm'
            : d.rainProb >= 45
            ? 'rainy'
            : d.rainProb >= 25
            ? 'cloudy'
            : d.rainProb >= 15
            ? 'partly-cloudy'
            : 'sunny';
      }
    });
  }
  return {
    id: makeCityId(spec.name, spec.province),
    name: spec.name,
    province: spec.province,
    region: spec.region,
    isTop5: spec.isTop5,
    type: spec.type,
    lat: spec.lat,
    lng: spec.lng,
    tempC: spec.tempC,
    feelsLikeC: spec.feelsLikeC,
    highC: spec.highC,
    lowC: spec.lowC,
    rainProb: spec.rainProb,
    windKmh: spec.windKmh,
    humidity: spec.humidity,
    uvIndex: spec.uvIndex,
    pressureHpa: spec.pressureHpa,
    visibilityKm: spec.visibilityKm,
    condition: spec.condition,
    hourly: buildHourly(
      spec.tempC,
      spec.highC,
      spec.lowC,
      spec.rainProb,
      spec.humidity,
      spec.windKmh,
      spec.condition,
      seed
    ),
    daily,
    alert: spec.alert,
  };
}

export function buildCityWeatherFromPlace(
  place: ProvincePlace,
  province: string,
  region: RegionName,
  isCustomGeocoded = false
): CityWeather {
  const seed = Array.from(place.name + province).reduce(
    (acc, ch) => acc + ch.charCodeAt(0),
    0
  );
  // Highland detection for Cordillera / Tagaytay / Bukidnon
  const isHighland =
    ['Benguet', 'Mountain Province', 'Ifugao', 'Bukidnon'].includes(province) ||
    ['Baguio', 'La Trinidad', 'Sagada', 'Bontoc', 'Banaue', 'Tagaytay'].includes(
      place.name
    );

  const tempC = isHighland ? 22 + (seed % 3) : 28 + (seed % 5);
  const humidity = isHighland ? 72 + (seed % 8) : 62 + (seed % 16);
  const feelsLikeC = tempC + (humidity >= 70 ? 4 : humidity >= 60 ? 3 : 2);
  const highC = tempC + 2;
  const lowC = isHighland ? 16 : 23 + (seed % 3);
  const rainProb = 15 + (seed % 8) * 5;
  const windKmh = 10 + (seed % 11);
  const uvIndex = rainProb >= 45 ? 5 : 8;
  const condition: WeatherCondition =
    rainProb >= 55
      ? 'rainy'
      : rainProb >= 30
      ? 'cloudy'
      : rainProb >= 20
      ? 'partly-cloudy'
      : 'sunny';

  return {
    id: makeCityId(place.name, province),
    name: place.name,
    province,
    region,
    isTop5: place.isTop5,
    type: place.type,
    lat: place.lat,
    lng: place.lng,
    tempC,
    feelsLikeC,
    highC,
    lowC,
    rainProb,
    windKmh,
    humidity,
    uvIndex,
    pressureHpa: 1009 + (seed % 5),
    visibilityKm: rainProb >= 50 ? 7 : 10,
    condition,
    hourly: buildHourly(
      tempC,
      highC,
      lowC,
      rainProb,
      humidity,
      windKmh,
      condition,
      seed
    ),
    daily: buildDaily(lowC, highC, rainProb, windKmh, humidity, uvIndex, seed),
    isCustomGeocoded,
  };
}

export const APPROVED_20_CITY_NAMES = [
  'Manila',
  'Quezon City',
  'Makati City',
  'Pasig City',
  'Taguig City',
  'Pasay City',
  'Paranaque City',
  'Muntinlupa City',
  'Cebu City',
  'Mandaue City',
  'Lapu-Lapu City',
  'Talisay City',
  'Danao City',
  'Naga City',
  'Davao City',
  'Panabo City',
  'Tagum City',
  'Digos City',
  'Mati City',
  'Butuan City',
] as const;

export function getApproved20Cities(allCities: CityWeather[]): CityWeather[] {
  const byName = new Map(allCities.map((c) => [c.name, c]));
  const result: CityWeather[] = [];
  for (const name of APPROVED_20_CITY_NAMES) {
    const found = byName.get(name);
    if (found) result.push(found);
  }
  return result;
}

export function buildAllCitiesCatalog(): CityWeather[] {
  const presetMap = new Map<string, CityWeather>();
  PRESETS.forEach((p, idx) => {
    const city = hydratePreset(p, idx + 7);
    presetMap.set(city.id, city);
  });

  const all: CityWeather[] = [];
  for (const prov of PH_PROVINCES) {
    for (const place of prov.places) {
      const id = makeCityId(place.name, prov.name);
      const existing = presetMap.get(id);
      if (existing) {
        all.push(existing);
      } else {
        all.push(buildCityWeatherFromPlace(place, prov.name, prov.region));
      }
    }
  }
  return all;
}

export async function geocodePhilippineLocation(
  query: string
): Promise<CityWeather | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ph&limit=1&addressdetails=1&q=${encodeURIComponent(
      trimmed
    )}`;
    const res = await fetch(url, {
      headers: { 'Accept-Language': 'en' },
    });
    if (!res.ok) throw new Error('Geocoder unavailable');
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const hit = data[0];
      const addr = hit.address || {};
      const name =
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.village ||
        hit.name ||
        trimmed;
      const province =
        addr.province || addr.state || addr.region || 'Philippines';
      const lat = parseFloat(hit.lat) || 14.5995;
      const lng = parseFloat(hit.lon) || 120.9842;
      const region: RegionName =
        lat > 13.2
          ? 'Luzon'
          : lat > 9.5
          ? 'Visayas'
          : 'Mindanao';
      return buildCityWeatherFromPlace(
        { name, type: 'municipality', lat, lng },
        province,
        region,
        true
      );
    }
  } catch {
    // Offline or blocked: create clean geocoded local fallback for valid PH search
  }

  // Deterministic fallback when offline so search never hits a dead end
  const cleanName = trimmed
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
  return buildCityWeatherFromPlace(
    { name: cleanName, type: 'municipality', lat: 14.5, lng: 121.0 },
    'Philippines (Google Maps)',
    'Luzon',
    true
  );
}
