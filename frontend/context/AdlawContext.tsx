import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  buildAllCitiesCatalog,
  geocodePhilippineLocation,
} from '../data/citiesWeather';
import {
  CityWeather,
  DayKey,
  NavTab,
  NewsItem,
  PlannerConfig,
  TimeOfDay,
  UserPreferences,
} from '../types/adlaw';
import { DAY_ORDER, getSystemTimeOfDay } from '../utils/weatherHelpers';

const STORAGE_KEY = 'adlaw_pwa_state_v1';
const API_BASE_URL =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_API_URL?.replace(/\/+$/, '') || '';

const DEFAULT_PREFS: UserPreferences = {
  name: '',
  homeCityId: 'manila-metro-manila',
  darkMode: getSystemTimeOfDay() === 'night',
  darkModeAuto: true,
  language: 'tl',
  gpsAutoLocation: false,
  units: {
    temp: 'C',
    wind: 'kmh',
    pressure: 'hpa',
  },
  defaultAlisTime: '07:00',
  defaultUwiTime: '18:00',
};

const DEFAULT_PLANNER: PlannerConfig = {
  days: {
    mon: { enabled: true, alisTime: '07:00', uwiTime: '18:00' },
    tue: { enabled: true, alisTime: '07:00', uwiTime: '18:00' },
    wed: { enabled: true, alisTime: '07:00', uwiTime: '18:00' },
    thu: { enabled: true, alisTime: '07:00', uwiTime: '18:00' },
    fri: { enabled: true, alisTime: '07:00', uwiTime: '18:00' },
    sat: { enabled: false, alisTime: '08:00', uwiTime: '17:00' },
    sun: { enabled: false, alisTime: '09:00', uwiTime: '17:00' },
  },
  originCity: 'Quezon City',
  destinationCity: 'Makati',
};

interface PersistedState {
  activeCityId: string;
  cityPickerSelectedId: string;
  klimaCityId: string;
  preferences: UserPreferences;
  planner: PlannerConfig;
  customCities: CityWeather[];
  dismissedAlerts: string[];
  lastSavedAt: string | null;
}

function loadPersisted(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function formatTimeLabel(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export interface AdlawContextValue {
  cities: CityWeather[];
  activeCity: CityWeather;
  cityPickerSelected: CityWeather;
  klimaCity: CityWeather;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  setActiveCityId: (id: string) => void;
  setCityPickerSelectedId: (id: string) => void;
  setKlimaCityId: (id: string) => void;
  makeHomeCity: (id: string) => void;
  searchWithGeocoder: (query: string) => Promise<CityWeather | null>;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleDarkModeInstant: () => void;
  planner: PlannerConfig;
  savePlanner: (next: PlannerConfig) => void;
  updateDayPlanner: (
    day: DayKey,
    patch: Partial<PlannerConfig['days'][DayKey]>
  ) => void;
  dismissedAlerts: string[];
  dismissAlert: (id: string) => void;
  now: Date;
  timeOfDay: TimeOfDay;
  isRefreshing: boolean;
  refreshWeather: () => Promise<void>;
  usingCachedData: boolean;
  lastSavedAt: string | null;
  isStale: boolean;
  staleTime: string | null;
  hasError: boolean;
  setStaleForecast: (stale: boolean, time?: string | null) => void;
  locateNearestCity: () => Promise<CityWeather | null>;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (v: boolean) => void;
  isChatOpen: boolean;
  setIsChatOpen: (v: boolean) => void;
  isAvatarMenuOpen: boolean;
  setIsAvatarMenuOpen: (v: boolean) => void;
  isPlannerFormOpen: boolean;
  setIsPlannerFormOpen: (v: boolean) => void;
  cityForecastModal: { city: CityWeather; layoutKey: string } | null;
  setCityForecastModal: (
    v: { city: CityWeather; layoutKey: string } | null
  ) => void;
  newsArticleModal: NewsItem | null;
  setNewsArticleModal: (v: NewsItem | null) => void;
}

const AdlawContext = createContext<AdlawContextValue | null>(null);

export const AdlawProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initial = useMemo(() => loadPersisted(), []);
  const baseCatalog = useMemo(() => buildAllCitiesCatalog(), []);

  const [customCities, setCustomCities] = useState<CityWeather[]>(
    initial.customCities || []
  );
  const [refreshOffset, setRefreshOffset] = useState(0);

  const cities = useMemo(() => {
    const merged = [...baseCatalog, ...customCities];
    if (refreshOffset === 0) return merged;
    return merged.map((c, idx) => ({
      ...c,
      humidity: Math.min(
        95,
        Math.max(50, c.humidity + ((idx + refreshOffset) % 2 === 0 ? 1 : -1))
      ),
    }));
  }, [baseCatalog, customCities, refreshOffset]);

  const [activeCityId, setActiveCityId] = useState<string>(
    initial.activeCityId || 'manila-metro-manila'
  );
  const [cityPickerSelectedId, setCityPickerSelectedId] = useState<string>(
    initial.cityPickerSelectedId || 'cebu-city-cebu'
  );
  const [klimaCityId, setKlimaCityId] = useState<string>(
    initial.klimaCityId || 'manila-metro-manila'
  );
  const [preferences, setPreferences] = useState<UserPreferences>({
    ...DEFAULT_PREFS,
    ...(initial.preferences || {}),
    units: {
      ...DEFAULT_PREFS.units,
      ...(initial.preferences?.units || {}),
    },
  });
  const [planner, setPlanner] = useState<PlannerConfig>(() => {
    const saved = initial.planner;
    if (!saved) return DEFAULT_PLANNER;
    const days = { ...DEFAULT_PLANNER.days };
    for (const d of DAY_ORDER) {
      if (saved.days?.[d]) days[d] = saved.days[d];
    }
    return {
      days,
      originCity: saved.originCity || DEFAULT_PLANNER.originCity,
      destinationCity: saved.destinationCity || DEFAULT_PLANNER.destinationCity,
    };
  });
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>(
    initial.dismissedAlerts || []
  );

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [now, setNow] = useState<Date>(() => new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const initialOffline =
    typeof navigator !== 'undefined' ? !navigator.onLine : false;

  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initial.lastSavedAt || formatTimeLabel(new Date())
  );
  const [usingCachedData, setUsingCachedData] =
    useState<boolean>(initialOffline);
  const [isStale, setIsStale] = useState<boolean>(false);
  const [staleTime, setStaleTime] = useState<string | null>(null);
  const [hasError, setHasError] = useState<boolean>(initialOffline);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isPlannerFormOpen, setIsPlannerFormOpen] = useState(false);
  const [cityForecastModal, setCityForecastModal] = useState<{
    city: CityWeather;
    layoutKey: string;
  } | null>(null);
  const [newsArticleModal, setNewsArticleModal] = useState<NewsItem | null>(
    null
  );

  const setStaleForecast = useCallback(
    (stale: boolean, time: string | null = null) => {
      setIsStale(stale);
      setStaleTime(stale ? time : null);
    },
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOffline = () => {
      setUsingCachedData(true);
      setHasError(true);
    };

    const handleOnline = () => {
      setUsingCachedData(false);
      setHasError(false);
    };

    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow);
      setPreferences((prev) => {
        if (!prev.darkModeAuto) return prev;
        const shouldDark = getSystemTimeOfDay(nextNow) === 'night';
        return prev.darkMode === shouldDark
          ? prev
          : { ...prev, darkMode: shouldDark };
      });
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const state: PersistedState = {
      activeCityId,
      cityPickerSelectedId,
      klimaCityId,
      preferences,
      planner,
      customCities,
      dismissedAlerts,
      lastSavedAt,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [
    activeCityId,
    cityPickerSelectedId,
    klimaCityId,
    preferences,
    planner,
    customCities,
    dismissedAlerts,
    lastSavedAt,
  ]);

  const timeOfDay = useMemo(() => getSystemTimeOfDay(now), [now]);

  const activeCity = useMemo(
    () => cities.find((c) => c.id === activeCityId) || cities[0],
    [cities, activeCityId]
  );

  const cityPickerSelected = useMemo(
    () => cities.find((c) => c.id === cityPickerSelectedId) || cities[0],
    [cities, cityPickerSelectedId]
  );

  const klimaCity = useMemo(
    () => cities.find((c) => c.id === klimaCityId) || cities[0],
    [cities, klimaCityId]
  );

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({
      ...prev,
      ...patch,
      units: patch.units ? { ...prev.units, ...patch.units } : prev.units,
    }));
  }, []);

  const toggleDarkModeInstant = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      darkMode: !prev.darkMode,
      darkModeAuto: false,
    }));
  }, []);

  const makeHomeCity = useCallback((id: string) => {
    setActiveCityId(id);
    setPreferences((prev) => ({ ...prev, homeCityId: id }));
  }, []);

  const searchWithGeocoder = useCallback(
    async (query: string): Promise<CityWeather | null> => {
      const result = await geocodePhilippineLocation(query);
      if (!result) return null;
      setCustomCities((prev) => {
        if (prev.some((c) => c.id === result.id)) return prev;
        return [...prev, result];
      });
      setCityPickerSelectedId(result.id);
      return result;
    },
    []
  );

  const savePlanner = useCallback((next: PlannerConfig) => {
    setPlanner(next);
  }, []);

  const updateDayPlanner = useCallback(
    (day: DayKey, patch: Partial<PlannerConfig['days'][DayKey]>) => {
      setPlanner((prev) => ({
        ...prev,
        days: {
          ...prev.days,
          [day]: { ...prev.days[day], ...patch },
        },
      }));
    },
    []
  );

  const dismissAlert = useCallback((id: string) => {
    setDismissedAlerts((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const refreshWeather = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setHasError(true);
        setUsingCachedData(true);
        return;
      }

      if (API_BASE_URL) {
        const res = await fetch(`${API_BASE_URL}/cities`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data = (await res.json()) as {
          stale?: boolean;
          updated_at_formatted?: string;
        };
        if (data.stale) {
          setStaleForecast(true, data.updated_at_formatted || lastSavedAt);
        } else {
          setStaleForecast(false, null);
        }
      } else {
        await new Promise((r) => setTimeout(r, 400));
        setStaleForecast(false, null);
      }

      const updatedAt = new Date();
      setNow(updatedAt);
      setLastSavedAt(formatTimeLabel(updatedAt));
      setRefreshOffset((v) => v + 1);
      setUsingCachedData(false);
      setHasError(false);
    } catch {
      setHasError(true);
      setUsingCachedData(true);
    } finally {
      setIsRefreshing(false);
    }
  }, [lastSavedAt, setStaleForecast]);

  const locateNearestCity = useCallback(async (): Promise<CityWeather | null> => {
    if (!('geolocation' in navigator)) return activeCity;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          let best = cities[0];
          let bestDist = Infinity;
          for (const c of cities) {
            const d = (c.lat - latitude) ** 2 + (c.lng - longitude) ** 2;
            if (d < bestDist) {
              bestDist = d;
              best = c;
            }
          }
          setActiveCityId(best.id);
          setPreferences((prev) => ({ ...prev, homeCityId: best.id }));
          resolve(best);
        },
        () => resolve(activeCity),
        { timeout: 5000 }
      );
    });
  }, [cities, activeCity]);

  const value = useMemo(
    () => ({
      cities,
      activeCity,
      cityPickerSelected,
      klimaCity,
      activeTab,
      setActiveTab,
      setActiveCityId,
      setCityPickerSelectedId,
      setKlimaCityId,
      makeHomeCity,
      searchWithGeocoder,
      preferences,
      updatePreferences,
      toggleDarkModeInstant,
      planner,
      savePlanner,
      updateDayPlanner,
      dismissedAlerts,
      dismissAlert,
      now,
      timeOfDay,
      isRefreshing,
      refreshWeather,
      usingCachedData,
      lastSavedAt,
      isStale,
      staleTime,
      hasError,
      setStaleForecast,
      locateNearestCity,
      isSettingsOpen,
      setIsSettingsOpen,
      isChatOpen,
      setIsChatOpen,
      isAvatarMenuOpen,
      setIsAvatarMenuOpen,
      isPlannerFormOpen,
      setIsPlannerFormOpen,
      cityForecastModal,
      setCityForecastModal,
      newsArticleModal,
      setNewsArticleModal,
    }),
    [
      cities,
      activeCity,
      cityPickerSelected,
      klimaCity,
      activeTab,
      makeHomeCity,
      searchWithGeocoder,
      preferences,
      updatePreferences,
      toggleDarkModeInstant,
      planner,
      savePlanner,
      updateDayPlanner,
      dismissedAlerts,
      dismissAlert,
      now,
      timeOfDay,
      isRefreshing,
      refreshWeather,
      usingCachedData,
      lastSavedAt,
      isStale,
      staleTime,
      hasError,
      setStaleForecast,
      locateNearestCity,
      isSettingsOpen,
      isChatOpen,
      isAvatarMenuOpen,
      isPlannerFormOpen,
      cityForecastModal,
      newsArticleModal,
    ]
  );

  return (
    <AdlawContext.Provider value={value}>{children}</AdlawContext.Provider>
  );
};

export function useAdlaw(): AdlawContextValue {
  const ctx = useContext(AdlawContext);
  if (!ctx) throw new Error('useAdlaw must be used inside AdlawProvider');
  return ctx;
}