import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { CityWeather, RegionFilter } from '../types/adlaw';
import {
  formatTemp,
  formatWind,
  getConditionLabel,
  getShortCityPayo,
} from '../utils/weatherHelpers';
import { WeatherIcon } from '../components/WeatherIcon';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import { RevealCard } from '../components/RevealCard';
import { SkeletonCard } from '../components/Skeleton';
import { OfflineTimeoutCard } from '../components/OfflineBanner';
import { ErrorState } from '../components/ErrorState';

const REGION_FILTERS: { key: RegionFilter; labelTl: string; labelEn: string }[] = [
  { key: 'top5', labelTl: 'Top 5', labelEn: 'Top 5' },
  { key: 'Metro Manila', labelTl: 'Metro Manila', labelEn: 'Metro Manila' },
  { key: 'Luzon', labelTl: 'Luzon', labelEn: 'Luzon' },
  { key: 'Visayas', labelTl: 'Visayas', labelEn: 'Visayas' },
  { key: 'Mindanao', labelTl: 'Mindanao', labelEn: 'Mindanao' },
];

export const CityPickerView: React.FC = () => {
  const {
<<<<<<< HEAD
    cities,
    citiesLoading,
    citiesError,
=======
    approvedCities,
>>>>>>> 44-api-client
    cityPickerSelected,
    setCityPickerSelectedId,
    setCityForecastModal,
    searchWithGeocoder,
    preferences,
    timeOfDay,
    isLoading,
    offlineTimedOut,
    openLastSavedData,
    dataError,
  } = useAdlaw();

  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('top5');
  const [isSearchingMaps, setIsSearchingMaps] = useState(false);
  const blurTimerRef = useRef<number | null>(null);

  const { language: lang, units } = preferences;
  const isNight = timeOfDay === 'night';

  const comboboxMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return approvedCities;
    return approvedCities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
    );
  }, [approvedCities, query]);

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) return comboboxMatches;
    if (regionFilter === 'top5') {
      return approvedCities.filter((c) => c.isTop5);
    }
    return approvedCities.filter((c) => c.region === regionFilter);
  }, [approvedCities, comboboxMatches, query, regionFilter]);

  if (offlineTimedOut) {
    return (
      <OfflineTimeoutCard lang={lang} onOpenLastSaved={openLastSavedData} />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const featuredCity =
    query.trim() && filteredCities.length > 0
      ? filteredCities[0]
      : cityPickerSelected;

  const selectCity = (city: CityWeather, layoutKey: string) => {
    setCityPickerSelectedId(city.id);
    setQuery(city.name);
    setDropdownOpen(false);
    setCityForecastModal({ city, layoutKey });
  };

  const handleMapsFallback = async () => {
    if (!query.trim()) return;
    setIsSearchingMaps(true);
    const found = await searchWithGeocoder(query);
    setIsSearchingMaps(false);
    setDropdownOpen(false);
    if (found) {
      setCityForecastModal({ city: found, layoutKey: `city-card-${found.id}` });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setDropdownOpen(true);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(comboboxMatches.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && dropdownOpen && comboboxMatches[activeIdx]) {
      e.preventDefault();
      const chosen = comboboxMatches[activeIdx];
      selectCity(chosen, `city-combo-${chosen.id}`);
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="type-25 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? 'Pumili ng lungsod' : 'Choose a city'}
        </h1>
        <p className="type-16 mt-1" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? '20 pangunahing lungsod sa Pilipinas + Google Maps search'
            : '20 approved Philippine cities + Google Maps search'}
        </p>
      </div>

      {dataError && <ErrorState message={dataError} />}

      {/* Externally Labeled 44px Searchable Combobox with Live Dropdown List */}
      <div className="space-y-2 relative z-30">
        <label
          htmlFor="city-search-input"
          className="block type-16 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl'
            ? 'Hanapin ang lungsod o probinsya'
            : 'Search city or province'}
        </label>
        <div className="relative">
          <MagnifyingGlassIcon
            className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          />
          <input
            id="city-search-input"
            type="search"
            value={query}
            onClick={() => {
              if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
              setDropdownOpen(true);
            }}
            onFocus={() => {
              if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
              setDropdownOpen(true);
            }}
            onBlur={() => {
              blurTimerRef.current = window.setTimeout(
                () => setDropdownOpen(false),
                160
              );
            }}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
              setDropdownOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              lang === 'tl'
                ? 'Hal. Manila, Cebu City, Davao City'
                : 'e.g. Manila, Cebu City, Davao City'
            }
            className="adlaw-input pl-12"
            role="combobox"
            aria-expanded={dropdownOpen}
            aria-controls="city-combobox-listbox"
            aria-autocomplete="list"
          />

          {/* Interactive Searchable Dropdown Listbox (z-50 above cards) */}
          {dropdownOpen && (
            <ul
              id="city-combobox-listbox"
              role="listbox"
              className="scroll-y no-scrollbar absolute left-0 right-0 top-full mt-1 max-h-64 rounded-[8px] border shadow-lg divide-y z-50"
              style={{
                backgroundColor: 'var(--adlaw-surface)',
                borderColor: 'var(--adlaw-border-strong)',
              }}
            >
              {comboboxMatches.length > 0 ? (
                comboboxMatches.map((city, idx) => {
                  const isHighlighted = idx === activeIdx;
                  return (
                    <li
                      key={city.id}
                      role="option"
                      aria-selected={isHighlighted}
                      style={{ borderColor: 'var(--adlaw-border)' }}
                    >
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectCity(city, `city-combo-${city.id}`);
                        }}
                        className="w-full min-h-[44px] px-4 py-2 flex items-center justify-between gap-2 text-left cursor-pointer"
                        style={{
                          backgroundColor: isHighlighted
                            ? 'var(--adlaw-cta)'
                            : 'transparent',
                          color: isHighlighted
                            ? 'var(--adlaw-ink-on-cta)'
                            : 'var(--adlaw-ink)',
                        }}
                      >
                        <div className="min-w-0">
                          <div className="type-16 font-bold truncate">
                            {city.name}
                          </div>
                          <div
                            className="type-16 truncate"
                            style={{
                              color: isHighlighted
                                ? 'var(--adlaw-ink-on-cta)'
                                : 'var(--adlaw-ink-muted)',
                            }}
                          >
                            {city.province} · {city.region}
                          </div>
                        </div>
                        <span className="type-16 font-bold tabular-nums shrink-0">
                          {formatTemp(city.tempC, units.temp)}
                        </span>
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="p-3">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleMapsFallback();
                    }}
                    className="adlaw-btn-primary w-full"
                  >
                    <MapPinIcon className="w-5 h-5" />
                    <span>
                      {lang === 'tl'
                        ? `Hanapin sa Google Maps: ${query}`
                        : `Search Google Maps: ${query}`}
                    </span>
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
        <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? 'Wala sa 20 lungsod? Hahanapin ito gamit ang Google Maps.'
            : 'Not in the 20 cities? Look it up using Google Maps.'}
        </p>
      </div>

      {/* Horizontal Scrollable Region Filter Pills */}
      <HorizontalScrollStrip
        ariaLabel={lang === 'tl' ? 'Mga rehiyon' : 'Regions'}
        className="items-center gap-2 py-1"
      >
        {REGION_FILTERS.map((rf) => {
          const active = regionFilter === rf.key && !query.trim();
          return (
            <button
              key={rf.key}
              type="button"
              onClick={() => {
                setQuery('');
                setRegionFilter(rf.key);
              }}
              className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-[8px] type-16 font-bold inline-flex items-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor: active
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-surface)',
                color: active
                  ? 'var(--adlaw-ink-on-cta)'
                  : 'var(--adlaw-ink)',
                borderColor: active
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-border)',
              }}
            >
              {active && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>{lang === 'tl' ? rf.labelTl : rf.labelEn}</span>
            </button>
          );
        })}
      </HorizontalScrollStrip>

<<<<<<< HEAD
      {/* Loading & Error states for /cities */}
      {citiesLoading ? (
        <div
          className="adlaw-card text-center py-6 type-16"
          style={{ color: 'var(--adlaw-ink-muted)' }}
          role="status"
        >
          Loading...
        </div>
      ) : citiesError ? (
        <div
          className="adlaw-card text-center py-6 type-16"
          style={{ color: 'var(--adlaw-ink)' }}
          role="alert"
        >
          {citiesError}
=======
      {/* Google Maps Geocoding fallback when query has no local match */}
      {query.trim() && filteredCities.length === 0 && (
        <div className="adlaw-card space-y-4">
          <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
            {lang === 'tl'
              ? `Walang tugma para sa "${query}" sa 20 lungsod.`
              : `No exact match for "${query}" in the 20-city list.`}
          </p>
          <button
            type="button"
            onClick={handleMapsFallback}
            disabled={isSearchingMaps}
            className="adlaw-btn-primary w-full"
          >
            <MapPinIcon className="w-5 h-5" />
            <span>
              {isSearchingMaps
                ? lang === 'tl'
                  ? 'Hinahanap...'
                  : 'Searching...'
                : lang === 'tl'
                ? `Hanapin sa Google Maps: ${query}`
                : `Search Google Maps: ${query}`}
            </span>
          </button>
        </div>
      )}

      {/* Featured Selected City Card */}
      <RevealCard index={0} tilt className="adlaw-card space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div
              className="inline-flex items-center gap-1.5 type-16 font-medium"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              <MapPinIcon className="w-4 h-4 shrink-0" />
              <span>
                {lang === 'tl' ? 'Napiling lungsod' : 'Selected city'}
              </span>
            </div>
            <h2
              className="type-25 font-bold mt-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {featuredCity.name}
            </h2>
            <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              {featuredCity.province}
            </p>
          </div>

          <div
            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            <WeatherIcon
              condition={featuredCity.condition}
              isNight={isNight}
              size={26}
            />
          </div>
>>>>>>> 44-api-client
        </div>
      ) : (
        <>
          {/* Google Maps Geocoding fallback when query has no local match */}
          {query.trim() && filteredCities.length === 0 && (
            <div className="adlaw-card space-y-4">
              <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
                {lang === 'tl'
                  ? `Walang eksaktong tugma para sa "${query}" sa lokal na listahan.`
                  : `No exact local match for "${query}".`}
              </p>
              <button
                type="button"
                onClick={handleMapsFallback}
                disabled={isSearchingMaps}
                className="adlaw-btn-primary w-full"
              >
                <MapPinIcon className="w-5 h-5" />
                <span>
                  {isSearchingMaps
                    ? lang === 'tl'
                      ? 'Hinahanap...'
                      : 'Searching...'
                    : lang === 'tl'
                    ? `Hanapin sa Google Maps: ${query}`
                    : `Search Google Maps: ${query}`}
                </span>
              </button>
            </div>
          )}

<<<<<<< HEAD
          {/* Featured Selected City Card */}
          <motion.div
            layoutId={`city-featured-${featuredCity.id}`}
            onClick={() =>
              setCityForecastModal({
                city: featuredCity,
                layoutKey: `city-featured-${featuredCity.id}`,
              })
            }
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
=======
        <div className="flex items-baseline gap-3">
          <span
            className="type-39 font-bold tabular-nums"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {formatTemp(featuredCity.tempC, units.temp)}
          </span>
          <span
            className="type-16 tabular-nums"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {getConditionLabel(featuredCity.condition, lang)} ·{' '}
            {lang === 'tl' ? 'Ramdam' : 'Feels like'}{' '}
            {formatTemp(featuredCity.feelsLikeC, units.temp)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="adlaw-tile">
            <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              {lang === 'tl' ? 'Taas/Baba' : 'High/Low'}
            </div>
            <div
              className="type-16 font-bold tabular-nums mt-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {formatTemp(featuredCity.highC, units.temp)}/
              {formatTemp(featuredCity.lowC, units.temp)}
            </div>
          </div>
          <div className="adlaw-tile">
            <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              {lang === 'tl' ? 'Ulan' : 'Rain'}
            </div>
            <div
              className="type-16 font-bold tabular-nums mt-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {featuredCity.rainProb}%
            </div>
          </div>
          <div className="adlaw-tile">
            <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              {lang === 'tl' ? 'Hangin' : 'Wind'}
            </div>
            <div
              className="type-16 font-bold tabular-nums mt-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {formatWind(featuredCity.windKmh, units.wind)}
            </div>
          </div>
        </div>

        <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {getShortCityPayo(featuredCity, units, lang)}
        </p>

        <motion.button
          type="button"
          layoutId={`city-featured-${featuredCity.id}`}
          onClick={() =>
            setCityForecastModal({
              city: featuredCity,
              layoutKey: `city-featured-${featuredCity.id}`,
            })
          }
          className="adlaw-btn-primary w-full"
        >
          {lang === 'tl' ? 'Ipakita ang detalye' : 'Show full forecast'}
        </motion.button>
      </RevealCard>

      {/* City List Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredCities.map((city) => {
          const isSelected = city.id === featuredCity.id;
          return (
            <motion.button
              key={city.id}
              type="button"
              layoutId={`city-card-${city.id}`}
              onClick={() => {
                setCityPickerSelectedId(city.id);
>>>>>>> 44-api-client
                setCityForecastModal({
                  city: featuredCity,
                  layoutKey: `city-featured-${featuredCity.id}`,
                });
<<<<<<< HEAD
              }
            }}
            className="adlaw-card space-y-4 cursor-pointer adlaw-focus"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className="inline-flex items-center gap-1.5 type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
=======
              }}
              className="adlaw-focus w-full text-left rounded-[12px] p-4 border flex items-center justify-between gap-4 cursor-pointer"
              style={{
                backgroundColor: isSelected
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-surface)',
                borderColor: isSelected
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-border)',
                color: isSelected
                  ? 'var(--adlaw-ink-on-cta)'
                  : 'var(--adlaw-ink)',
              }}
            >
              <div className="min-w-0">
                <div className="type-20 font-bold truncate">{city.name}</div>
                <div
                  className="type-16 truncate"
                  style={{
                    color: isSelected
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink-muted)',
                  }}
>>>>>>> 44-api-client
                >
                  <MapPinIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'tl' ? 'Napiling lungsod' : 'Selected city'}
                  </span>
                </div>
<<<<<<< HEAD
                <h2
                  className="type-25 font-bold mt-1"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {featuredCity.name}
                </h2>
                <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                  {featuredCity.province}
                </p>
=======
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <WeatherIcon
                  condition={city.condition}
                  isNight={isNight}
                  size={24}
                />
                <span className="type-25 font-bold tabular-nums">
                  {formatTemp(city.tempC, units.temp)}
                </span>
>>>>>>> 44-api-client
              </div>

              <div
                className="w-14 h-14 rounded-full flex items-center justify-center border shrink-0"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  borderColor: 'var(--adlaw-ink)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                <WeatherIcon
                  condition={featuredCity.condition}
                  isNight={isNight}
                  size={28}
                />
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span
                className="type-39 font-bold tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {formatTemp(featuredCity.tempC, units.temp)}
              </span>
              <span
                className="type-16 tabular-nums"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {getConditionLabel(featuredCity.condition, lang)} ·{' '}
                {lang === 'tl' ? 'Ramdam' : 'Feels like'}{' '}
                {formatTemp(featuredCity.feelsLikeC, units.temp)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="adlaw-tile">
                <div
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {lang === 'tl' ? 'Taas/Baba' : 'High/Low'}
                </div>
                <div
                  className="type-16 font-bold tabular-nums mt-1"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {formatTemp(featuredCity.highC, units.temp)}/
                  {formatTemp(featuredCity.lowC, units.temp)}
                </div>
              </div>
              <div className="adlaw-tile">
                <div
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {lang === 'tl' ? 'Ulan' : 'Rain'}
                </div>
                <div
                  className="type-16 font-bold tabular-nums mt-1"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {featuredCity.rainProb}%
                </div>
              </div>
              <div className="adlaw-tile">
                <div
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {lang === 'tl' ? 'Hangin' : 'Wind'}
                </div>
                <div
                  className="type-16 font-bold tabular-nums mt-1"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {formatWind(featuredCity.windKmh, units.wind)}
                </div>
              </div>
            </div>

            <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
              {getShortCityPayo(featuredCity, units, lang)}
            </p>
          </motion.div>

          {/* City List Results */}
          <div className="space-y-2">
            {filteredCities.map((city) => {
              const isSelected = city.id === featuredCity.id;
              return (
                <motion.button
                  key={city.id}
                  type="button"
                  layoutId={`city-card-${city.id}`}
                  onClick={() => {
                    setCityPickerSelectedId(city.id);
                    setCityForecastModal({
                      city,
                      layoutKey: `city-card-${city.id}`,
                    });
                  }}
                  className="adlaw-focus w-full text-left rounded-[24px] p-4 border flex items-center justify-between gap-4 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--adlaw-tile)'
                      : 'var(--adlaw-surface)',
                    borderColor: isSelected
                      ? 'var(--adlaw-border-strong)'
                      : 'var(--adlaw-border)',
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="type-20 font-bold truncate"
                      style={{ color: 'var(--adlaw-ink)' }}
                    >
                      {city.name}
                    </div>
                    <div
                      className="type-16 truncate"
                      style={{ color: 'var(--adlaw-ink-muted)' }}
                    >
                      {city.province} · {city.rainProb}%{' '}
                      {lang === 'tl' ? 'ulan' : 'rain'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <WeatherIcon
                      condition={city.condition}
                      isNight={isNight}
                      size={24}
                    />
                    <span
                      className="type-25 font-bold tabular-nums"
                      style={{ color: 'var(--adlaw-ink)' }}
                    >
                      {formatTemp(city.tempC, units.temp)}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};