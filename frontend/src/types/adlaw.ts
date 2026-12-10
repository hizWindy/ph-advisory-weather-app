export type Language = 'tl' | 'en';
export type TimeOfDay = 'morning' | 'afternoon' | 'night';
export type RegionName = 'Metro Manila' | 'Luzon' | 'Visayas' | 'Mindanao';
export type RegionFilter = 'top5' | RegionName;
export type NavTab = 'dashboard' | 'cities' | 'planner' | 'klima' | 'news';
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type PlannerFilter = '7days' | 'yesterday' | 'today' | 'upcoming';
export type NewsCategory = 'all' | 'pagasa' | 'typhoon' | 'heat';

export type WeatherCondition =
  | 'sunny'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rainy'
  | 'thunderstorm';

export type HeatTier = 'ok' | 'caution' | 'danger';

export interface HourlyForecast {
  hour: number; // 0-23
  tempC: number;
  feelsLikeC: number;
  rainProb: number;
  humidity: number;
  windKmh: number;
  condition: WeatherCondition;
  isNow?: boolean;
}

export interface DailyForecast {
  dayOffset: number; // -1 yesterday, 0 today, 1..6 upcoming
  dayKey: DayKey;
  dateLabelTl: string;
  dateLabelEn: string;
  dayShortTl: string;
  dayShortEn: string;
  dayFullTl: string;
  dayFullEn: string;
  dayNum: number;
  lowC: number;
  highC: number;
  rainProb: number;
  condition: WeatherCondition;
  windKmh: number;
  humidity: number;
  uvIndex: number;
}

export interface SevereAlert {
  id: string;
  active: boolean;
  tcws?: number;
  peakTime: string;
  startTime: string;
  endTime: string;
  rainProb: number;
  pagasaUrl: string;
}

export interface CityWeather {
  id: string;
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
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alert?: SevereAlert;
  isCustomGeocoded?: boolean;
}

export interface ProvincePlace {
  name: string;
  type: 'city' | 'municipality';
  lat: number;
  lng: number;
  isTop5?: boolean;
}

export interface ProvinceEntry {
  name: string;
  region: RegionName;
  places: ProvincePlace[];
}

export interface PlannerDayConfig {
  enabled: boolean;
  alisTime: string; // HH:mm 24h
  uwiTime: string; // HH:mm 24h
}

export interface PlannerConfig {
  days: Record<DayKey, PlannerDayConfig>;
  originCity: string;
  destinationCity: string;
}

export interface UnitsConfig {
  temp: 'C' | 'F';
  wind: 'kmh' | 'mph';
  pressure: 'hpa' | 'inhg';
}

export interface UserPreferences {
  name: string;
  homeCityId: string;
  darkMode: boolean;
  darkModeAuto: boolean;
  language: Language;
  gpsAutoLocation: boolean;
  units: UnitsConfig;
  defaultAlisTime: string;
  defaultUwiTime: string;
}

export interface NewsItem {
  id: string;
  source:
    | 'DOST-PAGASA'
    | 'GMA Integrated News'
    | 'ABS-CBN News'
    | 'Inquirer.net'
    | 'Rappler';
  category: Exclude<NewsCategory, 'all'>;
  author?: string;
  timeLabel: string;
  dateLabelTl: string;
  dateLabelEn: string;
  titleTl: string;
  titleEn: string;
  summaryTl: string;
  summaryEn: string;
  leadTl: string;
  leadEn: string;
  bodyTl: string[];
  bodyEn: string[];
  url: string;
}

export interface ChatMessage {
  id: string;
  sender: 'adlaw' | 'user';
  text: string;
  timestamp: string;
}
