import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  buildAllCitiesCatalog,
  geocodePhilippineLocation,
  getApproved20Cities,
} from '../data/citiesWeather';
import { getCities } from '../api';
import { NEWS_ITEMS } from '../data/newsData';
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
const SNAPSHOT_KEY = 'adlaw_cached_snapshot_v1';
export const OFFLINE_TIMEOUT_MS = 60_000;

export function getDefaultDeviceName(): string {
  if (typeof navigator === 'undefined') return 'My Device';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android Phone';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Linux/i.test(ua)) return 'Linux PC';
  return 'My Device';
}

const DEFAULT_PREFS: UserPreferences = {
  name: getDefaultDeviceName(),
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
  destinationCity: 'Makati City',
};

interface PersistedState {
  activeCityId: string;
  cityPickerSelectedId: string;
  klimaCityId: string;
  preferences: UserPreferences;
  planner: PlannerConfig;
  customCities: CityWeather[];
  dismissedAlerts: string[];
}

interface CachedSnapshot {
  savedAt: string;
  customCities: CityWeather[];
  news: NewsItem[];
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

function loadSnapshot(): CachedSnapshot | null {
  try {
    const raw = localStorage.getItem(SNAPSHOT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedSnapshot;
  } catch {
    return null;
  }
}

function saveSnapshot(customCities: CityWeather[], news: NewsItem[]): void {
  try {
    const payload: CachedSnapshot = {
      savedAt: new Date().toISOString(),
      customCities,
      news,
    };
    localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function mapRawCities(
  rawCities: unknown[],
  fallbackCatalog: CityWeather[]
): CityWeather[] {
  const byId = new Map(fallbackCatalog.map((c) => [c.id, c]));
  const byName = new Map(fallbackCatalog.map((c) => [c.name.toLowerCase(), c]));

  return rawCities.map((item: unknown) => {
    const obj =
      typeof item === 'object' && item !== null
        ? (item as Record<string, unknown>)
        : {};
    const rawId =
      typeof item === 'string'
        ? item
        : (obj.id ?? obj.slug ?? obj.name ?? '');
    const rawName =
      typeof item === 'string'
        ? item
        : (obj.name ?? obj.city ?? String(rawId));

    const template =
      byId.get(String(rawId)) ||
      byName.get(String(rawName).toLowerCase()) ||
      fallbackCatalog[0];

    return {
      ...template,
      ...obj,
      id: String(rawId),
      name: String(rawName),
    } as CityWeather;
  });
}

interface AdlawContextValue {
  cities: CityWeather[];
  citiesLoading: boolean;
  citiesError: string | null;
  approvedCities: CityWeather[];
  newsItems: NewsItem[];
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
  isOnline: boolean;
  isLoading: boolean;
  offlineTimedOut: boolean;
  hasCachedSnapshot: boolean;
  lastSavedAt: string | null;
  usingCachedData: boolean;
  openLastSavedData: () => void;
  dataError: string | null;
  setDataError: (msg: string | null) => void;
  locateNearestCity: () => Promise<CityWeather | null>;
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
  const fallbackCatalog = useMemo(() => buildAllCitiesCatalog(), []);
  const initialSnapshot = useMemo(() => loadSnapshot(), []);

  const [apiCities, setApiCities] = useState<CityWeather[]>([]);
  const [citiesLoading, setCitiesLoading] = useState<boolean>(true);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [customCities, setCustomCities] = useState<CityWeather[]>(
    initial.customCities || []
  );
  const [newsItems, setNewsItems] = useState<NewsItem[]>(NEWS_ITEMS);
  const [refreshOffset, setRefreshOffset] = useState(0);

  const [activeCityId, setActiveCityId] = useState<string>(
    initial.activeCityId || 'manila-metro-manila'
  );
  const [cityPickerSelectedId, setCityPickerSelectedId] = useState<string>(
    initial.cityPickerSelectedId || 'cebu-city-cebu'
  );
  const [klimaCityId, setKlimaCityId] = useState<string>(
    initial.klimaCityId || 'manila-metro-manila'
  );
  const [preferences, setPreferences] = useState<UserPreferences>(() => ({
    ...DEFAULT_PREFS,
    ...(initial.preferences || {}),
    name: initial.preferences?.name?.trim()
      ? initial.preferences.name
      : getDefaultDeviceName(),
    units: {
      ...DEFAULT_PREFS.units,
      ...(initial.preferences?.units || {}),
    },
  }));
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
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [offlineTimedOut, setOfflineTimedOut] = useState(false);
  const [usingCachedData, setUsingCachedData] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initialSnapshot?.savedAt || null
  );
  const [dataError, setDataError] = useState<string | null>(null);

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

  const offlineTimerRef = useRef<number | null>(null);

  const fetchCitiesData = useCallback(async () => {
    setCitiesLoading(true);
    setCitiesError(null);
    try {
      const rawCities = await getCities();
      const mapped = mapRawCities(rawCities, fallbackCatalog);
      setApiCities(mapped);
      setUsingCachedData(false);
      setOfflineTimedOut(false);
    } catch {
      setApiCities([]);
      setCitiesError(
        preferences.language === 'tl'
          ? 'Hindi ma-load ang mga lungsod. Pakisuri ang koneksyon.'
          : 'Could not load cities. Please check your connection.'
      );
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setUsingCachedData(true);
      }
    } finally {
      setCitiesLoading(false);
    }
  }, [fallbackCatalog, preferences.language]);

  useEffect(() => {
    let active = true;
    (async () => {
      await fetchCitiesData();
      if (!active) return;
    })();
    return () => {
      active = false;
    };
  }, [fetchCitiesData]);

  // Initial load + offline/online transitions
  useEffect(() => {
    const clearOfflineTimer = () => {
      if (offlineTimerRef.current !== null) {
        window.clearTimeout(offlineTimerRef.current);
        offlineTimerRef.current = null;
      }
    };

    const startOfflineTimeout = () => {
      clearOfflineTimer();
      offlineTimerRef.current = window.setTimeout(() => {
        setIsLoading(false);
        setOfflineTimedOut(true);
      }, OFFLINE_TIMEOUT_MS);
    };

    const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;

    let initTimer: number | null = null;
    if (onlineNow) {
      initTimer = window.setTimeout(() => {
        const savedIso = new Date().toISOString();
        saveSnapshot(customCities, NEWS_ITEMS);
        setLastSavedAt(savedIso);
        setIsLoading(false);
        setOfflineTimedOut(false);
        setUsingCachedData(false);
      }, 420);
    } else {
      setIsLoading(true);
      setOfflineTimedOut(false);
      if (loadSnapshot()) {
        setUsingCachedData(true);
      }
      startOfflineTimeout();
    }

    const clockId = window.setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow);
      setPreferences((prev) => {
        if (!prev.darkModeAuto) return prev;
        const shouldDark = getSystemTimeOfDay(nextNow) === 'night';
        return prev.darkMode === shouldDark
          ? prev
          : { ...prev, darkMode: shouldDark };
      });
    }, 15000);

    const handleOnline = () => {
      setIsOnline(true);
      clearOfflineTimer();
      setOfflineTimedOut(false);
      setUsingCachedData(false);
      setIsLoading(false);
      const savedIso = new Date().toISOString();
      saveSnapshot(customCities, NEWS_ITEMS);
      setLastSavedAt(savedIso);
      void fetchCitiesData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (loadSnapshot()) {
        setUsingCachedData(true);
      }
      setCitiesError(
        preferences.language === 'tl'
          ? 'Walang koneksyon sa internet. Naka-offline mode.'
          : 'You are offline. Showing cached data when available.'
      );
      startOfflineTimeout();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      if (initTimer !== null) window.clearTimeout(initTimer);
      clearOfflineTimer();
      window.clearInterval(clockId);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openLastSavedData = useCallback(() => {
    const snap = loadSnapshot();
    if (snap) {
      if (Array.isArray(snap.customCities)) {
        setCustomCities(snap.customCities);
      }
      if (Array.isArray(snap.news) && snap.news.length > 0) {
        setNewsItems(snap.news);
      }
      setLastSavedAt(snap.savedAt);
    }
    setOfflineTimedOut(false);
    setUsingCachedData(true);
    setIsLoading(false);
  }, []);

  const cities = useMemo(() => {
    const source =
      apiCities.length > 0
        ? apiCities
        : !isOnline || citiesError
          ? fallbackCatalog
          : [];
    const merged = [...source, ...customCities];
    if (refreshOffset === 0) return merged;
    return merged.map((c, idx) => ({
      ...c,
      humidity: Math.min(
        95,
        Math.max(50, c.humidity + ((idx + refreshOffset) % 2 === 0 ? 1 : -1))
      ),
    }));
  }, [apiCities, customCities, refreshOffset, isOnline, citiesError, fallbackCatalog]);

  const approvedCities = useMemo(() => getApproved20Cities(cities), [cities]);

  // Persist user state to localStorage
  useEffect(() => {
    const state: PersistedState = {
      activeCityId,
      cityPickerSelectedId,
      klimaCityId,
      preferences,
      planner,
      customCities,
      dismissedAlerts,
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
  ]);

  const timeOfDay = useMemo(() => getSystemTimeOfDay(now), [now]);

  const activeCity = useMemo(
    () =>
      cities.find((c) => c.id === activeCityId) ||
      approvedCities[0] ||
      cities[0] ||
      fallbackCatalog[0],
    [cities, approvedCities, activeCityId, fallbackCatalog]
  );

  const cityPickerSelected = useMemo(
    () =>
      cities.find((c) => c.id === cityPickerSelectedId) ||
      approvedCities[8] ||
      cities[0] ||
      fallbackCatalog[0],
    [cities, approvedCities, cityPickerSelectedId, fallbackCatalog]
  );

  const klimaCity = useMemo(
    () =>
      cities.find((c) => c.id === klimaCityId) ||
      cities[0] ||
      fallbackCatalog[0],
    [cities, klimaCityId, fallbackCatalog]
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
      try {
        const result = await geocodePhilippineLocation(query);
        if (!result) return null;
        setCustomCities((prev) => {
          if (prev.some((c) => c.id === result.id)) return prev;
          return [...prev, result];
        });
        setCityPickerSelectedId(result.id);
        setDataError(null);
        return result;
      } catch {
        setDataError(
          preferences.language === 'tl'
            ? 'Hindi mahanap ang lokasyon sa ngayon. Pumili na lang mula sa listahan.'
            : 'Unable to look up that location right now. Choose from the city list instead.'
        );
        return null;
      }
    },
    [preferences.language]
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
      const online = typeof navigator === 'undefined' ? true : navigator.onLine;
      if (!online) {
        if (loadSnapshot()) {
          setUsingCachedData(true);
        }
        setCitiesError(
          preferences.language === 'tl'
            ? 'Walang koneksyon sa internet. Naka-offline mode.'
            : 'You are offline. Showing cached data when available.'
        );
        return;
      }

      await fetchCitiesData();
      setNow(new Date());
      setRefreshOffset((v) => v + 1);
      const savedIso = new Date().toISOString();
      saveSnapshot(customCities, newsItems);
      setLastSavedAt(savedIso);
      setUsingCachedData(false);
    } finally {
      setIsRefreshing(false);
    }
  }, [customCities, newsItems, fetchCitiesData, preferences.language]);

  const locateNearestCity = useCallback(async (): Promise<CityWeather | null> => {
    if (!('geolocation' in navigator)) return activeCity;
    const pool =
      approvedCities.length > 0
        ? approvedCities
        : cities.length > 0
          ? cities
          : fallbackCatalog;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          let best = pool[0];
          let bestDist = Infinity;
          for (const c of pool) {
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
  }, [approvedCities, cities, activeCity, fallbackCatalog]);

  const value = useMemo(
    () => ({
      cities,
      citiesLoading,
      citiesError,
      approvedCities,
      newsItems,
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
      isOnline,
      isLoading,
      offlineTimedOut,
      hasCachedSnapshot: Boolean(initialSnapshot),
      lastSavedAt,
      usingCachedData,
      openLastSavedData,
      dataError,
      setDataError,
      locateNearestCity,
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
      citiesLoading,
      citiesError,
      approvedCities,
      newsItems,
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
      isOnline,
      isLoading,
      offlineTimedOut,
      initialSnapshot,
      lastSavedAt,
      usingCachedData,
      openLastSavedData,
      dataError,
      locateNearestCity,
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