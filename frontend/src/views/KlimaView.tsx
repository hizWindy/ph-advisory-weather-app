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
  formatHourLabel,
  formatPressure,
  formatTemp,
  formatWind,
  getHeatTier,
  getHeatTierLabel,
} from '../utils/weatherHelpers';
import {
  BarChart,
  GaugeChart,
  LineChart,
  SparkRing,
  WindCompass,
} from '../components/Graphify';
import { RevealCard } from '../components/RevealCard';
import { SkeletonCard, SkeletonGraphCard } from '../components/Skeleton';
import { OfflineTimeoutCard } from '../components/OfflineBanner';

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

type HeatLevelBucket = 'ok' | 'caution' | 'danger';

const HEAT_TIPS: Record<
  HeatLevelBucket,
  { tl: [string, string]; en: [string, string] }
> = {
  ok: {
    tl: [
      'Mag-hydrate pa rin nang regular lalo na kapag lumalabas at may errands.',
      'Okay naman mag-outdoor activities ngayon, pero medyo mainit pa rin kapag tirik ang araw.',
    ],
    en: [
      'Stay hydrated with regular sips of water during outdoor errands.',
      'Normal outdoor activities are comfortable, though midday sun can still feel warm.',
    ],
  },
  caution: {
    tl: [
      'Uminom ng tubig kahit hindi pa nauuhaw, at mag-rest sa lilim kapag kaya.',
      'Magsuot ng presko at light-colored na damit, at iwasan muna ang matinding init sa tanghali.',
    ],
    en: [
      'Drink water regularly even before feeling thirsty and rest in shaded areas.',
      'Wear light, breathable clothing and limit strenuous activity under direct midday sun.',
    ],
  },
  danger: {
    tl: [
      'Iwasan ang matagal na exposure sa labas at manatili sa malamig o maayos ang hangin na lugar.',
      'Bantayan ang sarili at iba kung may signs ng heat exhaustion tulad ng hilo, sakit ng ulo, o sobrang pagpapawis.',
    ],
    en: [
      'Avoid prolonged outdoor exposure and stay in cool, well-ventilated spaces.',
      'Watch closely for heat exhaustion signs like dizziness, headache, or heavy sweating.',
    ],
  },
};

function resolveHeatBucket(tier: string): HeatLevelBucket {
  const normalized = tier.trim().toLowerCase();
  if (
    normalized.includes('danger') ||
    normalized.includes('delikado') ||
    normalized === 'high'
  ) {
    return 'danger';
  }
  if (
    normalized.includes('caution') ||
    normalized.includes('mag-ingat') ||
    normalized === 'moderate'
  ) {
    return 'caution';
  }
  return 'ok';
}

export const KlimaView: React.FC = () => {
  const {
    klimaCity,
    setKlimaCityId,
    cities,
    preferences,
    isLoading,
    offlineTimedOut,
    openLastSavedData,
  } = useAdlaw();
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
        labelTl: 'Humidity',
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
        labelTl: 'Chance ng ulan',
        labelEn: 'Precipitation',
        displayValue: `${klimaCity.rainProb}%`,
        normalizedPct: Math.min(100, Math.max(12, klimaCity.rainProb)),
      },
    ],
    [klimaCity, units, uvCategory]
  );

  if (offlineTimedOut) {
    return (
      <OfflineTimeoutCard lang={lang} onOpenLastSaved={openLastSavedData} />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonGraphCard />
        <SkeletonGraphCard />
      </div>
    );
  }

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

  const tier = getHeatTier(klimaCity.feelsLikeC);
  const heatBucket = resolveHeatBucket(tier);
  const activeHeatTips = HEAT_TIPS[heatBucket][lang];
  const feelsNum = convertTemp(klimaCity.feelsLikeC, units.temp);
  const airNum = convertTemp(klimaCity.tempC, units.temp);
  const diffNum = Math.max(0, feelsNum - airNum);
  const maxBar = units.temp === 'F' ? 120 : 50;
  const feelsPct = Math.min(100, Math.max(15, (feelsNum / maxBar) * 100));
  const airPct = Math.min(100, Math.max(15, (airNum / maxBar) * 100));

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
        ? `${klimaCity.humidity}% humidity at ${formatWind(
            klimaCity.windKmh,
            units.wind
          )} wind sa ${klimaCity.name} — ${
            klimaCity.windKmh < 16
              ? 'mas ramdam ang alinsangan dahil mahina ang simoy.'
              : 'nakatutulong ang hangin para presko pa rin.'
          }`
        : `${klimaCity.humidity}% humidity with ${formatWind(
            klimaCity.windKmh,
            units.wind
          )} wind in ${klimaCity.name}.`;
    }
    const labelA = lang === 'tl' ? metricA.labelTl : metricA.labelEn;
    const labelB = lang === 'tl' ? metricB.labelTl : metricB.labelEn;
    return lang === 'tl'
      ? `Comparison sa ${klimaCity.name}: ${labelA} (${metricA.displayValue}) vs ${labelB} (${metricB.displayValue}).`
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
              ? 'Environmental monitor: heat index, UV, hangin, presyon at visibility'
              : 'Environmental monitor: heat index, UV, wind, pressure and visibility'}
          </p>
        </div>

        {/* Independent Cascading City Selector Card (Unlinked from City Picker) */}
        <RevealCard index={0} className="adlaw-card space-y-4">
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
              <span>{lang === 'tl' ? 'Switch City' : 'Switch City'}</span>
            </button>
          </div>

          {pickerOpen && (
            <div
              className="space-y-4 pt-2 border-t"
              style={{ borderColor: 'var(--adlaw-border)' }}
            >
              <div className="space-y-1">
                <label
                  htmlFor="klima-province-select"
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Select a Province' : 'Select a Province'}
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
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Select a City' : 'Select a City'}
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
                  className="rounded-[8px] border overflow-hidden divide-y max-h-56 scroll-y no-scrollbar"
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
                        className="type-16 font-bold"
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
        </RevealCard>

        {/* Heat Index vs Temperature + 2-Metric Comparison Card */}
        <motion.section layout className="adlaw-card space-y-4">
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
                className="adlaw-focus min-h-[44px] min-w-[72px] px-4 rounded-[8px] border type-16 font-bold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: isComparingTwo
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-tile)',
                  borderColor: 'var(--adlaw-border-strong)',
                  color: isComparingTwo
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink-muted)',
                }}
              >
                Reset
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] border type-16 font-bold shrink-0"
                style={{
                  backgroundColor:
                    tier === 'ok' ? 'var(--adlaw-tile)' : 'var(--adlaw-cta)',
                  borderColor:
                    tier === 'ok'
                      ? 'var(--adlaw-border-strong)'
                      : 'var(--adlaw-cta)',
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
                  className="h-3.5 w-full rounded-[4px] overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-[4px] transition-all duration-300"
                    style={{
                      width: `${metricA.normalizedPct}%`,
                      backgroundColor: 'var(--adlaw-cta)',
                    }}
                  />
                </div>
                <div
                  className="h-3.5 w-full rounded-[4px] overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-[4px] transition-all duration-300"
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

              <div className="space-y-2">
                <div
                  className="h-3.5 w-full rounded-[4px] overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-[4px] transition-all duration-300"
                    style={{
                      width: `${feelsPct}%`,
                      backgroundColor: 'var(--adlaw-cta)',
                    }}
                  />
                </div>
                <div
                  className="h-3.5 w-full rounded-[4px] overflow-hidden"
                  style={{ backgroundColor: 'var(--adlaw-track)' }}
                >
                  <div
                    className="h-full rounded-[4px] transition-all duration-300"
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
                    ? '1/2 napili — pumili pa ng 1 metric sa ibaba para i-compare.'
                    : '1/2 selected — tap 1 more metric below to compare.'
                  : lang === 'tl'
                  ? `Dagdag na ${diffNum}° ang ramdam dahil sa ${klimaCity.humidity}% humidity.`
                  : `${klimaCity.humidity}% humidity adds ${diffNum}° to how hot it feels.`}
              </p>
            </>
          )}

          <div
            className="pt-3 border-t space-y-2"
            style={{ borderColor: 'var(--adlaw-border)' }}
          >
            <ul
              className="list-disc pl-5 space-y-1 type-16"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <li>{activeHeatTips[0]}</li>
              <li>{activeHeatTips[1]}</li>
            </ul>
            <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              Estimate only. Check PAGASA for heat warnings.
            </p>
          </div>
        </motion.section>

        {/* Interactive Metric Comparison Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {metrics.map((m) => {
            const selected = selectedMetrics.includes(m.key);
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => toggleMetric(m.key)}
                className="adlaw-focus text-left rounded-[12px] p-4 border cursor-pointer"
                style={{
                  backgroundColor: selected
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-surface)',
                  borderColor: selected
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-border)',
                  color: selected
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
                }}
              >
                <div
                  className="type-16"
                  style={{
                    color: selected
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink-muted)',
                  }}
                >
                  {lang === 'tl' ? m.labelTl : m.labelEn}
                </div>
                <div className="type-20 font-bold tabular-nums mt-1">
                  {m.displayValue}
                </div>
              </button>
            );
          })}
        </div>

        {/* Alive Graphify Radial Gauges: UV Exposure + Comfort Humidity Arc */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <RevealCard index={1} className="adlaw-card space-y-3">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'UV Exposure Dial' : 'UV Exposure Dial'}
            </h3>
            <GaugeChart
              value={klimaCity.uvIndex}
              min={0}
              max={11}
              label={`UV · ${uvCategory}`}
              thresholds={[
                { value: 6, label: 'High' },
                { value: 8, label: 'Very High' },
              ]}
            />
          </RevealCard>

          <RevealCard index={2} className="adlaw-card space-y-3">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Humidity Comfort Arc' : 'Humidity Comfort Arc'}
            </h3>
            <GaugeChart
              value={klimaCity.humidity}
              min={0}
              max={100}
              unit="%"
              label={lang === 'tl' ? 'Halumigmig' : 'Humidity'}
              thresholds={[
                { value: 60, label: 'Comfort' },
                { value: 80, label: 'Humid' },
              ]}
            />
          </RevealCard>
        </div>

        {/* Wind Compass + Pressure/Visibility/Precipitation SparkRings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <RevealCard index={3} className="adlaw-card space-y-4">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Hangin at Direksyon' : 'Wind Vector'}
            </h3>
            <WindCompass
              speedText={formatWind(klimaCity.windKmh, units.wind)}
              directionLabel="ENE · Easterlies"
            />
          </RevealCard>

          <RevealCard index={4} className="adlaw-card space-y-4">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Atmospheric Readings' : 'Atmospheric Readings'}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <SparkRing
                value={klimaCity.pressureHpa - 990}
                max={35}
                label={lang === 'tl' ? 'Presyon' : 'Pressure'}
                displayValue={`${Math.round(klimaCity.pressureHpa)}`}
              />
              <SparkRing
                value={klimaCity.visibilityKm}
                max={12}
                label="Visibility"
                displayValue={`${klimaCity.visibilityKm}km`}
              />
              <SparkRing
                value={klimaCity.rainProb}
                max={100}
                label={lang === 'tl' ? 'Ulan' : 'Rain'}
                displayValue={`${klimaCity.rainProb}%`}
              />
            </div>
          </RevealCard>
        </div>

        {/* Graphify Range Band LineChart + Environmental BarChart */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <RevealCard index={5} className="adlaw-card space-y-4">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl'
                ? '24h Temperatura at Heat Range'
                : '24h Temperature & Heat Range'}
            </h3>
            <LineChart
              data={klimaCity.hourly.map((h) => ({
                x: formatHourLabel(h.hour, lang, false),
                y: convertTemp(h.tempC, units.temp),
                bandLow: convertTemp(h.tempC - 1, units.temp),
                bandHigh: convertTemp(h.feelsLikeC, units.temp),
              }))}
              unit={`°${units.temp}`}
              thresholdY={convertTemp(33, units.temp)}
              thresholdLabel={`Caution ${formatTemp(33, units.temp)}`}
              height={145}
            />
          </RevealCard>

          <RevealCard index={6} className="adlaw-card space-y-4">
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl'
                ? 'Katangian ng kapaligiran'
                : 'Environmental indices'}
            </h3>
            <BarChart
              data={[
                { label: 'UV', value: klimaCity.uvIndex },
                { label: 'Ulan', value: klimaCity.rainProb, unit: '%' },
                { label: 'Humid', value: klimaCity.humidity, unit: '%' },
                { label: 'Vis', value: klimaCity.visibilityKm, unit: 'km' },
                { label: 'Wind', value: Math.round(klimaCity.windKmh) },
              ]}
              height={136}
            />
          </RevealCard>
        </div>
      </div>
    </LayoutGroup>
  );
};