import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { TOTAL_PLACES_COUNT, TOTAL_PROVINCES_COUNT } from '../data/phLocations';
import { RegionFilter } from '../types/adlaw';
import {
  formatTemp,
  formatWind,
  getConditionLabel,
  getShortCityPayo,
} from '../utils/weatherHelpers';
import { WeatherIcon } from '../components/WeatherIcon';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';

const REGION_FILTERS: { key: RegionFilter; labelTl: string; labelEn: string }[] = [
  { key: 'top5', labelTl: 'Top 5', labelEn: 'Top 5' },
  { key: 'Metro Manila', labelTl: 'Metro Manila', labelEn: 'Metro Manila' },
  { key: 'Luzon', labelTl: 'Luzon', labelEn: 'Luzon' },
  { key: 'Visayas', labelTl: 'Visayas', labelEn: 'Visayas' },
  { key: 'Mindanao', labelTl: 'Mindanao', labelEn: 'Mindanao' },
];

export const CityPickerView: React.FC = () => {
  const {
    cities,
    citiesLoading,
    citiesError,
    cityPickerSelected,
    setCityPickerSelectedId,
    setCityForecastModal,
    searchWithGeocoder,
    preferences,
    timeOfDay,
  } = useAdlaw();

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('top5');
  const [isSearchingMaps, setIsSearchingMaps] = useState(false);

  const { language: lang, units } = preferences;
  const isNight = timeOfDay === 'night';

  const filteredCities = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return cities.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.province.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q)
      );
    }
    if (regionFilter === 'top5') {
      return cities.filter((c) => c.isTop5);
    }
    return cities.filter((c) => c.region === regionFilter);
  }, [cities, query, regionFilter]);

  const featuredCity = useMemo(() => {
    if (query.trim() && filteredCities.length > 0) {
      return filteredCities[0];
    }
    return cityPickerSelected;
  }, [query, filteredCities, cityPickerSelected]);

  const handleMapsFallback = async () => {
    if (!query.trim()) return;
    setIsSearchingMaps(true);
    const found = await searchWithGeocoder(query);
    setIsSearchingMaps(false);
    if (found) {
      setCityForecastModal({ city: found, layoutKey: `city-card-${found.id}` });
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
            ? `${TOTAL_PROVINCES_COUNT} probinsya, ${TOTAL_PLACES_COUNT} lungsod at mga piling bayan`
            : `${TOTAL_PROVINCES_COUNT} provinces, ${TOTAL_PLACES_COUNT} cities & select towns`}
        </p>
      </div>

      {/* Externally labeled 44px searchable combobox */}
      <div className="space-y-2">
        <label
          htmlFor="city-search-input"
          className="block type-16 font-medium"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl'
            ? 'Hanapin ang lungsod, bayan o probinsya'
            : 'Search city, town or province'}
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'tl'
                ? 'Hal. Iloilo, Tagaytay, Davao'
                : 'e.g. Iloilo, Tagaytay, Davao'
            }
            className="adlaw-input pl-12"
            role="combobox"
            aria-expanded={filteredCities.length > 0}
          />
        </div>
        <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? 'Wala sa listahan? Hahanapin ito gamit ang Google Maps.'
            : 'Not listed? Look it up using Google Maps.'}
        </p>
      </div>

      {/* Horizontal scrollable region filter pills */}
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
              className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-full type-16 font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--adlaw-cta)' : 'transparent',
                color: active ? 'var(--adlaw-ink-on-cta)' : 'var(--adlaw-ink)',
                border: active
                  ? '1px solid var(--adlaw-ink)'
                  : '1px solid transparent',
              }}
            >
              {active && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>{lang === 'tl' ? rf.labelTl : rf.labelEn}</span>
            </button>
          );
        })}
      </HorizontalScrollStrip>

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
                setCityForecastModal({
                  city: featuredCity,
                  layoutKey: `city-featured-${featuredCity.id}`,
                });
              }
            }}
            className="adlaw-card space-y-4 cursor-pointer adlaw-focus"
          >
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