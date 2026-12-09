import React, { useMemo, useState } from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import {
  ArrowsRightLeftIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  FireIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { PH_PROVINCES } from '../data/phLocations';
import {
  convertTemp,
  formatPressure,
  formatTemp,
  formatWind,
  getHeatTier,
  getHeatTierLabel,
} from '../utils/weatherHelpers';

type KlimaMetricKey =
  | 'humidity'
  | 'wind'
  | 'uv'
  | 'pressure'
  | 'visibility'
  | 'rain';

interface KlimaMetricDef {
  key: KlimaMetricKey;
  labelTl: string;
  labelEn: string;
  displayValue: string;
  normalizedPct: number;
}

export const KlimaView: React.FC = () => {
  const { klimaCity, setKlimaCityId, cities, preferences } = useAdlaw();
  const { language: lang, units } = preferences;

  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState(klimaCity.province);
  const [placeSearch, setPlaceSearch] = useState('');
  const [selectedMetrics, setSelectedMetrics] = useState<KlimaMetricKey[]>([]);

  const provinceEntry = useMemo(
    () =>
      PH_PROVINCES.find((p) => p.name === selectedProvince) || PH_PROVINCES[0],
    [selectedProvince]
  );

  const provincePlaces = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    return provinceEntry.places.filter((pl) =>
      q ? pl.name.toLowerCase().includes(q) : true
    );
  }, [provinceEntry, placeSearch]);

  const selectKlimaPlace = (placeName: string, provName: string) => {
    const match = cities.find(
      (c) =>
        c.name.toLowerCase() === placeName.toLowerCase() &&
        c.province.toLowerCase() === provName.toLowerCase()
    );
    if (match) {
      setKlimaCityId(match.id);
      setPickerOpen(false);
      setPlaceSearch('');
    }
  };

  const tier = getHeatTier(klimaCity.feelsLikeC);
  const feelsNum = convertTemp(klimaCity.feelsLikeC, units.temp);
  const airNum = convertTemp(klimaCity.tempC, units.temp);
  const diffNum = Math.max(0, feelsNum - airNum);
  const maxBar = units.temp === 'F' ? 120 : 50;
  const feelsPct = Math.min(100, Math.max(15, (feelsNum / maxBar) * 100));
  const airPct = Math.min(100, Math.max(15, (airNum / maxBar) * 100));

  const uvCategory =
    klimaCity.uvIndex >= 8
      ? lang === 'tl'
        ? 'Napakataas'
        : 'Very High'
      : klimaCity.uvIndex >= 6
      ? lang === 'tl'
        ? 'Mataas'
        : 'High'
      : lang === 'tl'
      ? 'Katamtaman'
      : 'Moderate';

  const metrics: KlimaMetricDef[] = useMemo(
    () => [
      {
        key: 'humidity',
        labelTl: 'Halumigmig',
        labelEn: 'Humidity',
        displayValue: `${klimaCity.humidity}%`,
        normalizedPct: Math.min(100, Math.max(12, klimaCity.humidity)),
      },
      {
        key: 'wind',
        labelTl: 'Hangin',
        labelEn: 'Wind',
        displayValue: formatWind(klimaCity.windKmh, units.wind),
        normalizedPct: Math.min(
          100,
          Math.max(12, Math.round((klimaCity.windKmh / 45) * 100))
        ),
      },
      {
        key: 'uv',
        labelTl: 'UV Index',
        labelEn: 'UV Index',
        displayValue: `${klimaCity.uvIndex} · ${uvCategory}`,
        normalizedPct: Math.min(
          100,
          Math.max(12, Math.round((klimaCity.uvIndex / 11) * 100))
        ),
      },
      {
        key: 'pressure',
        labelTl: 'Presyon',
        labelEn: 'Pressure',
        displayValue: formatPressure(klimaCity.pressureHpa, units.pressure),
        normalizedPct: Math.min(
          100,
          Math.max(20, Math.round(((klimaCity.pressureHpa - 990) / 35) * 100))
        ),
      },
      {
        key: 'visibility',
        labelTl: 'Visibility',
        labelEn: 'Visibility',
        displayValue: `${klimaCity.visibilityKm} km`,
        normalizedPct: Math.min(
          100,
          Math.max(15, Math.round((klimaCity.visibilityKm / 12) * 100))
        ),
      },
      {
        key: 'rain',
        labelTl: 'Tsansa ng ulan',
        labelEn: 'Precipitation',
        displayValue: `${klimaCity.rainProb}%`,
        normalizedPct: Math.min(100, Math.max(12, klimaCity.rainProb)),
      },
    ],
    [klimaCity, units, uvCategory]
  );

  const toggleMetric = (key: KlimaMetricKey) => {
    setSelectedMetrics((prev) => {
      if (prev.includes(key)) {
        return prev.filter((item) => item !== key);
      }
      if (prev.length < 2) {
        return [...prev, key];
      }
      return [prev[1], key];
    });
  };

  const handleResetComparison = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setSelectedMetrics([]);
  };

  const isComparingTwo = selectedMetrics.length === 2;
  const metricA = isComparingTwo
    ? metrics.find((m) => m.key === selectedMetrics[0])
    : undefined;
  const metricB = isComparingTwo
    ? metrics.find((m) => m.key === selectedMetrics[1])
    : undefined;

  const getComparisonInsight = () => {
    if (!metricA || !metricB) return '';
    const keys = new Set([metricA.key, metricB.key]);
    if (keys.has('humidity') && keys.has('wind')) {
      return lang === 'tl'
        ? `${klimaCity.humidity}% ang halumigmig habang ${formatWind(
            klimaCity.windKmh,
            units.wind
          )} ang hangin sa ${klimaCity.name} — ${
            klimaCity.windKmh < 16
              ? 'mas ramdam ang alinsangan dahil banayad ang simoy.'
              : 'nakatutulong ang malakas na hangin para mabawasan ang alinsangan.'
          }`
        : `${klimaCity.humidity}% humidity with ${formatWind(
            klimaCity.windKmh,
            units.wind
          )} wind in ${klimaCity.name} — ${
            klimaCity.windKmh < 16
              ? 'light breeze keeps air feeling muggy.'
              : 'brisk breeze helps ease the humidity.'
          }`;
    }
    const labelA = lang === 'tl' ? metricA.labelTl : metricA.labelEn;
    const labelB = lang === 'tl' ? metricB.labelTl : metricB.labelEn;
    return lang === 'tl'
      ? `Pinaghahambing sa ${klimaCity.name}: ${labelA} (${metricA.displayValue}) at ${labelB} (${metricB.displayValue}).`
      : `Comparing in ${klimaCity.name}: ${labelA} (${metricA.displayValue}) vs ${labelB} (${metricB.displayValue}).`;
  };

  return (
    <LayoutGroup id="klima-comparison-group">
      <div className="space-y-4">
        <div>
          <h1 className="type-25 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
            Klima
          </h1>
          <p className="type-16 mt-1" style={{ color: 'var(--adlaw-ink-muted)' }}>
            {lang === 'tl'
              ? 'Kapaligiran ngayon: init, hangin, UV at iba pa'
              : 'Environment now: heat, wind, UV and more'}
          </p>
        </div>

        {/* Independent Cascading City Selector Card */}
        <section className="adlaw-card space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {lang === 'tl' ? 'Ipinapakita' : 'Showing'}
              </p>
              <h2
                className="type-25 font-bold mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {klimaCity.name}
              </h2>
              <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {klimaCity.province}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className="adlaw-btn-ghost -mr-2 shrink-0"
              aria-expanded={pickerOpen}
            >
              <ArrowsRightLeftIcon className="w-5 h-5 shrink-0" />
              <span>
                {lang === 'tl' ? 'Palitan ang lungsod' : 'Switch city'}
              </span>
            </button>
          </div>

          {/* Independent Cascading Comboboxes (Province -> City) */}
          {pickerOpen && (
            <div
              className="space-y-4 pt-2 border-t"
              style={{ borderColor: 'var(--adlaw-border)' }}
            >
              <div className="space-y-1">
                <label
                  htmlFor="klima-province-select"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Probinsya o rehiyon' : 'Select a Province'}
                </label>
                <select
                  id="klima-province-select"
                  value={selectedProvince}
                  onChange={(e) => {
                    setSelectedProvince(e.target.value);
                    setPlaceSearch('');
                  }}
                  className="adlaw-input"
                >
                  {PH_PROVINCES.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="klima-city-combobox"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Lungsod o bayan' : 'Select a City'}
                </label>
                <input
                  id="klima-city-combobox"
                  type="text"
                  value={placeSearch}
                  onChange={(e) => setPlaceSearch(e.target.value)}
                  placeholder={
                    lang === 'tl'
                      ? `Hal. ${provinceEntry.places[0]?.name || 'Baguio'}`
                      : `e.g. ${provinceEntry.places[0]?.name || 'Baguio'}`
                  }
                  className="adlaw-input"
                  role="combobox"
                  aria-expanded={provincePlaces.length > 0}
                />

                <div
                  className="rounded-2xl border overflow-hidden divide-y"
                  style={{
                    borderColor: 'var(--adlaw-border-strong)',
                    backgroundColor: 'var(--adlaw-tile)',
                  }}
                >
                  {provincePlaces.map((pl) => (
                    <button
                      key={pl.name}
                      type="button"
                      onClick={() =>
                        selectKlimaPlace(pl.name, provinceEntry.name)
                      }
                      className="adlaw-focus w-full min-h-[44px] px-4 py-2 flex items-center justify-between text-left cursor-pointer"
                      style={{ borderColor: 'var(--adlaw-border)' }}
                    >
                      <span
                        className="type-16 font-medium"
                        style={{ color: 'var(--adlaw-ink)' }}
                      >
                        {pl.name}
                      </span>
                      <span
                        className="type-16"
                        style={{ color: 'var(--adlaw-ink-muted)' }}
                      >
                        {pl.type === 'city'
                          ? lang === 'tl'
                            ? 'Lungsod'
                            : 'City'
                          : lang === 'tl'
                          ? 'Bayan'
                          : 'Town'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Heat Index vs Temperatura / Dynamic Two-Card Comparison Card */}
        <motion.section layout className="adlaw-card space-y-4 relative z-10">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <FireIcon
                className="w-6 h-6 shrink-0 mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              />
              <h2
                className="type-20 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {isComparingTwo && metricA && metricB
                  ? `${lang === 'tl' ? metricA.labelTl : metricA.labelEn} vs ${
                      lang === 'tl' ? metricB.labelTl : metricB.labelEn
                    }`
                  : lang === 'tl'
                  ? 'Heat index vs temperatura'
                  : 'Heat index vs temperature'}
              </h2>
            </div>

            {selectedMetrics.length > 0 ? (
              <button
                type="button"
                onClick={handleResetComparison}
                disabled={!isComparingTwo}
                aria-label="OK"
                className="adlaw-focus relative z-20 pointer-events-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[76px] px-4 rounded-xl border type-16 font-bold shrink-0 transition-all"
                style={{
                  backgroundColor: isComparingTwo
                    ? 'var(--adlaw-cta-btn)'
                    : 'var(--adlaw-tile)',
                  borderColor: isComparingTwo
                    ? 'var(--adlaw-ink)'
                    : 'var(--adlaw-border-strong)',
                  color: isComparingTwo
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink-muted)',
                  opacity: isComparingTwo ? 1 : 0.7,
                  cursor: isComparingTwo ? 'pointer' : 'not-allowed',
                }}
              >
                <CheckIcon className="w-4 h-4 shrink-0" />
                <span>OK</span>
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border type-16 font-bold shrink-0"
                style={{
                  backgroundColor:
                    tier === 'ok' ? 'var(--adlaw-tile)' : 'var(--adlaw-cta)',
                  borderColor:
                    tier === 'ok'
                      ? 'var(--adlaw-border-strong)'
                      : 'var(--adlaw-ink)',
                  color:
                    tier === 'ok'
                      ? 'var(--adlaw-ink)'
                      : 'var(--adlaw-ink-on-cta)',
                }}
              >
                {tier === 'ok' ? (
                  <CheckIcon className="w-4 h-4 shrink-0" />
                ) : (
                  <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
                )}
                <span>{getHeatTierLabel(tier, lang)}</span>
              </span>
            )}
          </div>

          {isComparingTwo && metricA && metricB ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div
                    className="type-16"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl' ? metricA.labelTl : metricA.labelEn}
                  </div>
                  <div
                    className="type-31 font-bold tabular-nums mt-1"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {metricA.displayValue}
                  </div>
                </div>
                <div>
                  <div
                    className="type-16"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl' ? metricB.labelTl : metricB.labelEn}
                  </div>
                  <div
                    className="type-31 font-bold tabular-nums mt-1"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {metricB.displayValue}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div
                  className="h-3.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${metricA.normalizedPct}%`,
                      backgroundColor: preferences.darkMode
                        ? 'var(--adlaw-cta)'
                        : 'var(--adlaw-ink)',
                    }}
                  />
                </div>
                <div
                  className="h-3.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${metricB.normalizedPct}%`,
                      backgroundColor: 'var(--adlaw-ink-muted)',
                    }}
                  />
                </div>
              </div>

              <p
                className="type-16 tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {getComparisonInsight()}
              </p>
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div
                    className="type-16"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl'
                      ? 'Ramdam (heat index)'
                      : 'Feels like (heat index)'}
                  </div>
                  <div
                    className="type-31 font-bold tabular-nums mt-1"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {formatTemp(klimaCity.feelsLikeC, units.temp)}
                  </div>
                </div>
                <div>
                  <div
                    className="type-16"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl'
                      ? 'Temperatura ng hangin'
                      : 'Air temperature'}
                  </div>
                  <div
                    className="type-31 font-bold tabular-nums mt-1"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {formatTemp(klimaCity.tempC, units.temp)}
                  </div>
                </div>
              </div>

              {/* Dual comparison bars strictly using locked tokens */}
              <div className="space-y-2">
                <div
                  className="h-3.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${feelsPct}%`,
                      backgroundColor: preferences.darkMode
                        ? 'var(--adlaw-cta)'
                        : 'var(--adlaw-ink)',
                    }}
                  />
                </div>
                <div
                  className="h-3.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${airPct}%`,
                      backgroundColor: 'var(--adlaw-ink-muted)',
                    }}
                  />
                </div>
              </div>

              <p
                className="type-16 tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {selectedMetrics.length === 1
                  ? lang === 'tl'
                    ? '1/2 napili — pumili pa ng 1 card sa ibaba para paghambingin.'
                    : '1/2 selected — choose 1 more card below to compare.'
                  : lang === 'tl'
                  ? `Dagdag na ${diffNum}° ang ramdam dahil sa ${klimaCity.humidity}% halumigmig.`
                  : `${klimaCity.humidity}% humidity adds ${diffNum}° to how hot it feels.`}
              </p>
            </>
          )}
        </motion.section>

        {/* Selection Hint + Interactive Environmental Metrics Grid (Up to 2 cards) */}
        <div className="space-y-2">
          <p
            className="type-16 font-medium px-1"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {lang === 'tl'
              ? `Pumili ng hanggang 2 card para paghambingin (${selectedMetrics.length}/2)`
              : `Select up to 2 cards to compare (${selectedMetrics.length}/2)`}
          </p>

          <div className="grid grid-cols-2 gap-4">
            {metrics.map((metric) => {
              const selIndex = selectedMetrics.indexOf(metric.key);
              const isSelected = selIndex !== -1;
              return (
                <motion.button
                  key={metric.key}
                  layout
                  type="button"
                  onClick={() => toggleMetric(metric.key)}
                  aria-pressed={isSelected}
                  className="adlaw-card adlaw-focus text-left space-y-2 cursor-pointer relative z-10 transition-colors"
                  style={{
                    borderWidth: isSelected ? '2px' : '1px',
                    borderColor: isSelected
                      ? 'var(--adlaw-ink)'
                      : 'var(--adlaw-border)',
                    backgroundColor: isSelected
                      ? 'var(--adlaw-tile)'
                      : 'var(--adlaw-surface)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="type-16"
                      style={{ color: 'var(--adlaw-ink-muted)' }}
                    >
                      {lang === 'tl' ? metric.labelTl : metric.labelEn}
                    </span>
                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border type-16 font-bold tabular-nums shrink-0"
                        style={{
                          backgroundColor: 'var(--adlaw-cta)',
                          borderColor: 'var(--adlaw-ink)',
                          color: 'var(--adlaw-ink-on-cta)',
                        }}
                      >
                        <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{selIndex + 1}</span>
                      </span>
                    )}
                  </div>
                  <div
                    className="type-25 font-bold tabular-nums"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {metric.displayValue}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </LayoutGroup>
  );
};
