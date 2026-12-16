import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowTopRightOnSquareIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  FireIcon,
  MapPinIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { ExclamationTriangleIcon as ExclamationTriangleSolid } from '@heroicons/react/24/solid';
// @ts-ignore
import { getForecast, getPayo } from '../src/api';
import { useAdlaw } from '../src/context/AdlawContext';
import {
  DAY_ORDER,
  format12hTime,
  formatHourLabel,
  formatShortDate,
  formatTemp,
  formatWind,
  getCommuteAdvice,
  getConditionLabel,
  getDailyPayoBlocks,
  getGreeting,
  getHeatDetailAdvice,
  getHeatSummary,
  getHourlyRainAtTime,
} from '../src/utils/weatherHelpers';
import { WeatherIcon } from '../src/components/WeatherIcon';
import { HorizontalScrollStrip } from '../src/components/HorizontalScrollStrip';

const HEAT_CAUTION_MIN_C = 32;
const HEAT_DANGER_MIN_C = 42;

type HeatTierKey = 'ok' | 'caution' | 'danger';

function getHeatTierFromFeelsLike(feelsLikeC: number): HeatTierKey {
  if (!Number.isFinite(feelsLikeC)) return 'ok';
  if (feelsLikeC >= HEAT_DANGER_MIN_C) return 'danger';
  if (feelsLikeC >= HEAT_CAUTION_MIN_C) return 'caution';
  return 'ok';
}

function getTierBadgeLabel(tier: HeatTierKey, lang: 'tl' | 'en'): string {
  if (tier === 'danger') return lang === 'tl' ? 'Delikado' : 'Danger';
  if (tier === 'caution') return lang === 'tl' ? 'Mag-ingat' : 'Caution';
  return 'OK';
}

function toFiniteNumber(val: unknown, fallback: number): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val.replace('%', '').trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export const DashboardView: React.FC = () => {
  const {
    activeCity,
    preferences,
    planner,
    now,
    timeOfDay,
    dismissedAlerts,
    dismissAlert,
    setActiveTab,
  } = useAdlaw();

  const [heatExpanded, setHeatExpanded] = useState(false);
  const [payoExpanded, setPayoExpanded] = useState(false);
  const [sevenDayExpanded, setSevenDayExpanded] = useState(false);
  const [forecastData, setForecastData] = useState<any>(null);
  const [payoText, setPayoText] = useState('');

  const { language: lang, units, name } = preferences;
  const isNight = timeOfDay === 'night';

  const jsDay = now.getDay();
  const dayKey = DAY_ORDER[(jsDay + 6) % 7];
  const todayPlan = planner?.days?.[dayKey];
  const leaveTime = todayPlan?.alisTime || '08:00';
  const returnTime = todayPlan?.uwiTime || '17:00';

  useEffect(() => {
    const cityKey = activeCity?.id || activeCity?.name;
    if (!cityKey) return;
    let cancelled = false;
    setForecastData(null);

    getForecast(cityKey)
      .then((data: any) => {
        if (!cancelled) setForecastData(data);
      })
      .catch(() => {
        if (!cancelled) setForecastData(null);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCity?.id, activeCity?.name]);

  useEffect(() => {
    const cityKey = activeCity?.id || activeCity?.name;
    if (!cityKey) return;
    let cancelled = false;

    getPayo({ city: cityKey, leave: leaveTime, return: returnTime, lang })
      .then((res: any) => {
        if (!cancelled) {
          setPayoText(
            typeof res?.payo === 'string'
              ? res.payo
              : typeof res?.message === 'string'
                ? res.message
                : ''
          );
        }
      })
      .catch(() => {
        if (!cancelled) setPayoText('');
      });

    return () => {
      cancelled = true;
    };
  }, [activeCity?.id, activeCity?.name, leaveTime, returnTime, lang]);

  const liveWeatherSource = useMemo(() => {
    const firstDay = Array.isArray(forecastData?.days) ? forecastData.days[0] : null;
    const current = forecastData?.current || forecastData || {};

    return {
      ...activeCity,
      tempC: toFiniteNumber(current.temp_c ?? current.tempC, activeCity.tempC),
      feelsLikeC: toFiniteNumber(
        current.feels_like_c ??
          current.feelsLikeC ??
          current.heat_index_c ??
          current.heatIndexC,
        activeCity.feelsLikeC
      ),
      highC: toFiniteNumber(
        firstDay?.high_c ?? firstDay?.high ?? current.high_c ?? current.highC,
        activeCity.highC
      ),
      lowC: toFiniteNumber(
        firstDay?.low_c ?? firstDay?.low ?? current.low_c ?? current.lowC,
        activeCity.lowC
      ),
      rainProb: toFiniteNumber(
        firstDay?.max_rain_chance ?? current.rain_prob ?? current.rainProb,
        activeCity.rainProb
      ),
      windKmh: toFiniteNumber(
        current.wind_kmh ?? current.windKmh,
        activeCity.windKmh
      ),
    };
  }, [activeCity, forecastData]);

  const getRainAtHour = useCallback(
    (timeStr: string, fallback: number): number => {
      const hourly = Array.isArray(forecastData)
        ? forecastData
        : Array.isArray(forecastData?.hourly)
          ? forecastData.hourly
          : null;

      if (!hourly?.length || !timeStr.includes(':')) return fallback;
      const targetHour = Number(timeStr.split(':')[0]);
      if (Number.isNaN(targetHour)) return fallback;

      const match = hourly.find((slot: any) => Number(slot?.hour) === targetHour);
      const prob =
        match?.rainProb ??
        match?.rain_prob ??
        match?.rainChance ??
        match?.rain_chance ??
        match?.precipProb;
      return typeof prob === 'number' && Number.isFinite(prob) ? prob : fallback;
    },
    [forecastData]
  );

  const alert = activeCity.alert;
  const showBanner =
    Boolean(alert?.active) && !dismissedAlerts.includes(alert!.id);

  const heatTier = getHeatTierFromFeelsLike(liveWeatherSource.feelsLikeC);
  const heatTierLabel = getTierBadgeLabel(heatTier, lang);
  const heatSummary = getHeatSummary(liveWeatherSource, units, lang);
  const heatDetails = getHeatDetailAdvice(liveWeatherSource, units, lang);
  const payoBlocks = getDailyPayoBlocks(liveWeatherSource, units, lang, timeOfDay);
  const visiblePayoBlocks = payoExpanded
    ? payoBlocks
    : [payoBlocks.find((p) => p.isCurrent) || payoBlocks[0]];

  const alisFallback = getHourlyRainAtTime(liveWeatherSource, leaveTime);
  const uwiFallback = getHourlyRainAtTime(liveWeatherSource, returnTime);
  const alisRainProb = getRainAtHour(
    leaveTime,
    alisFallback?.rainProb ?? liveWeatherSource.rainProb
  );
  const uwiRainProb = getRainAtHour(
    returnTime,
    uwiFallback?.rainProb ?? liveWeatherSource.rainProb
  );

  const currentHour = now.getHours();
  const apiHourly = Array.isArray(forecastData)
    ? forecastData
    : Array.isArray(forecastData?.hourly)
      ? forecastData.hourly
      : null;

  const next24Hours = Array.from({ length: 24 }, (_, idx) => {
    const h = (currentHour + idx) % 24;
    const apiSlot = apiHourly?.find((s: any) => Number(s?.hour) === h);
    const localItem =
      activeCity.hourly.find((x) => x.hour === h) || activeCity.hourly[0];

    return {
      ...localItem,
      hour: h,
      tempC: toFiniteNumber(
        apiSlot?.temp_c ?? apiSlot?.tempC,
        localItem?.tempC ?? liveWeatherSource.tempC
      ),
      rainProb: toFiniteNumber(
        apiSlot?.rainProb ??
          apiSlot?.rain_prob ??
          apiSlot?.rain_chance ??
          apiSlot?.rainChance,
        localItem?.rainProb ?? liveWeatherSource.rainProb
      ),
      isNow: idx === 0,
    };
  });

  const sevenDays = activeCity.daily.filter((d) => d.dayOffset >= 0).slice(0, 7);
  const visibleDays = sevenDayExpanded ? sevenDays : sevenDays.slice(0, 3);

  return (
    <div className="space-y-4">
      {showBanner && alert && (
        <motion.section
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[32px] p-6 border"
          style={{
            backgroundColor: preferences.darkMode
              ? 'var(--adlaw-tile)'
              : 'var(--adlaw-cta)',
            borderColor: preferences.darkMode
              ? 'var(--adlaw-cta)'
              : 'var(--adlaw-border-strong)',
            color: 'var(--adlaw-ink)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <ExclamationTriangleSolid
                className="w-6 h-6 shrink-0 mt-1"
                style={{
                  color: preferences.darkMode
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-ink)',
                }}
              />
              <div>
                <h2 className="type-20 font-bold">
                  {alert.tcws
                    ? lang === 'tl'
                      ? `TCWS #${alert.tcws}: Malakas na hangin at ulan`
                      : `TCWS #${alert.tcws}: Strong winds and heavy rain`
                    : lang === 'tl'
                    ? `Malakas na ulan bandang ${alert.peakTime}`
                    : `Heavy rain around ${alert.peakTime}`}
                </h2>
                <p className="type-16 mt-2">
                  {lang === 'tl'
                    ? `${alert.rainProb}% ang tsansa ng ulan sa ${activeCity.name} mula ${alert.startTime} hanggang ${alert.endTime}. Mag-ingat sa baha at landslide.`
                    : `${alert.rainProb}% chance of rain in ${activeCity.name} from ${alert.startTime} to ${alert.endTime}. Watch out for flooding and landslides.`}
                </p>
                <a
                  href={alert.pagasaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adlaw-focus inline-flex items-center gap-2 type-16 font-bold underline underline-offset-4 mt-4 min-h-[44px]"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  <span>
                    {lang === 'tl'
                      ? 'Tingnan ang abiso ng PAGASA'
                      : 'Check PAGASA advisory'}
                  </span>
                  <ArrowTopRightOnSquareIcon className="w-5 h-5 shrink-0" />
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissAlert(alert.id)}
              aria-label={lang === 'tl' ? 'Isara ang abiso' : 'Dismiss alert'}
              className="adlaw-focus min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full cursor-pointer shrink-0"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </motion.section>
      )}

      <section className="adlaw-card space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p
              className="type-16 font-medium"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {getGreeting(timeOfDay, lang, name)}
            </p>
            <h1
              className="type-25 font-bold mt-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {activeCity.name}
            </h1>
            <div
              className="flex items-center gap-1 mt-1 type-16"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              <MapPinIcon className="w-4 h-4 shrink-0" />
              <span>{activeCity.province}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('cities')}
            className="adlaw-btn-ghost -mt-2 -mr-2 shrink-0"
          >
            {lang === 'tl' ? 'Palitan' : 'Change'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: 'var(--adlaw-cta)',
                borderColor: 'var(--adlaw-ink)',
                color: 'var(--adlaw-ink-on-cta)',
              }}
            >
              <WeatherIcon
                condition={activeCity.condition}
                isNight={isNight}
                size={28}
              />
            </div>
            <span
              className="type-39 font-bold tabular-nums"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {formatTemp(liveWeatherSource.tempC, units.temp)}
            </span>
          </div>

          <div className="text-right min-w-0">
            <div
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {getConditionLabel(activeCity.condition, lang)}
            </div>
            <div
              className="type-16 tabular-nums"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {lang === 'tl' ? 'Ramdam' : 'Feels like'}{' '}
              {formatTemp(liveWeatherSource.feelsLikeC, units.temp)}
            </div>
          </div>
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
              {formatTemp(liveWeatherSource.highC, units.temp)}/
              {formatTemp(liveWeatherSource.lowC, units.temp)}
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
              {liveWeatherSource.rainProb}%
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
              {formatWind(liveWeatherSource.windKmh, units.wind)}
            </div>
          </div>
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="adlaw-card space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FireIcon
              className="w-6 h-6 shrink-0"
              style={{ color: 'var(--adlaw-ink)' }}
            />
            <h2
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Init at alinsangan' : 'Heat and humidity'}
            </h2>
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border type-16 font-bold shrink-0"
            style={{
              backgroundColor:
                heatTier === 'ok' ? 'var(--adlaw-tile)' : 'var(--adlaw-cta)',
              borderColor:
                heatTier === 'ok'
                  ? 'var(--adlaw-border-strong)'
                  : 'var(--adlaw-ink)',
              color:
                heatTier === 'ok'
                  ? 'var(--adlaw-ink)'
                  : 'var(--adlaw-ink-on-cta)',
            }}
          >
            {heatTier === 'ok' ? (
              <CheckIcon className="w-4 h-4 shrink-0" />
            ) : (
              <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
            )}
            <span>{heatTierLabel}</span>
          </span>
        </div>

        <p
          className="type-16 tabular-nums"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {heatSummary}
        </p>

        <p
          className="type-16 tabular-nums"
          style={{ color: 'var(--adlaw-ink-muted)' }}
        >
          OK &lt;{HEAT_CAUTION_MIN_C}°C ·{' '}
          {lang === 'tl' ? 'Mag-ingat' : 'Caution'} {HEAT_CAUTION_MIN_C}–
          {HEAT_DANGER_MIN_C - 1}°C ·{' '}
          {lang === 'tl' ? 'Delikado' : 'Danger'} ≥{HEAT_DANGER_MIN_C}°C
        </p>

        {heatExpanded && (
          <div
            className="adlaw-tile p-4 space-y-2"
            style={{ backgroundColor: 'var(--adlaw-tile)' }}
          >
            {heatDetails.map((line, i) => (
              <p
                key={i}
                className="type-16"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {line}
              </p>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setHeatExpanded((v) => !v)}
          className="adlaw-btn-ghost -ml-3"
          aria-expanded={heatExpanded}
        >
          <span>
            {heatExpanded
              ? lang === 'tl'
                ? 'Itago ang detalye'
                : 'Hide details'
              : lang === 'tl'
              ? 'Ipakita ang detalye'
              : 'Show details'}
          </span>
          {heatExpanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="adlaw-card space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            className="type-20 font-bold"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? 'Payo ngayong araw' : "Today's advice"}
          </h2>
          <span
            className="type-16 tabular-nums shrink-0"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {formatShortDate(now, lang)}
          </span>
        </div>

        <div className="space-y-3">
          {visiblePayoBlocks.map((block) => (
            <div
              key={block.id}
              className="adlaw-tile p-4 space-y-2 border"
              style={{
                backgroundColor: 'var(--adlaw-tile)',
                borderColor: block.isCurrent
                  ? 'var(--adlaw-border-strong)'
                  : 'transparent',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <WeatherIcon
                    condition={activeCity.condition}
                    isNight={block.id === 'night'}
                    size={20}
                  />
                  <span
                    className="type-16 font-bold tabular-nums"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {block.label}
                  </span>
                </div>
                {block.isCurrent && (
                  <span
                    className="px-2 py-0.5 rounded-lg type-16 font-bold border"
                    style={{
                      backgroundColor: 'var(--adlaw-cta)',
                      borderColor: 'var(--adlaw-ink)',
                      color: 'var(--adlaw-ink-on-cta)',
                    }}
                  >
                    {lang === 'tl' ? 'Ngayon' : 'Now'}
                  </span>
                )}
              </div>
              <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
                {block.text}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPayoExpanded((v) => !v)}
          className="adlaw-btn-ghost -ml-3"
          aria-expanded={payoExpanded}
        >
          <span>
            {payoExpanded
              ? lang === 'tl'
                ? 'Mas kaunting payo'
                : 'Show less advice'
              : lang === 'tl'
              ? 'Buong payo sa araw'
              : 'Full daily advice'}
          </span>
          {payoExpanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="adlaw-card space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ClockIcon
              className="w-6 h-6 shrink-0"
              style={{ color: 'var(--adlaw-ink)' }}
            />
            <h2
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Alis at Uwi' : 'Commute Rain Check'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className="adlaw-btn-ghost -mr-2"
          >
            {lang === 'tl' ? 'Ayusin' : 'Edit'}
          </button>
        </div>

        <p
          className="type-16"
          style={{ color: 'var(--adlaw-ink-muted)' }}
        >
          {planner?.originCity} → {planner?.destinationCity}
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="adlaw-tile p-3 space-y-1">
            <div
              className="type-16"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {lang === 'tl' ? 'Oras ng Alis' : 'Departure'}
            </div>
            <div
              className="type-16 font-bold tabular-nums"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {format12hTime(leaveTime)}
            </div>
            <div
              className="type-16 font-bold tabular-nums"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Ulan' : 'Rain'}: {alisRainProb}%
            </div>
          </div>

          <div className="adlaw-tile p-3 space-y-1">
            <div
              className="type-16"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {lang === 'tl' ? 'Oras ng Uwi' : 'Return'}
            </div>
            <div
              className="type-16 font-bold tabular-nums"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {format12hTime(returnTime)}
            </div>
            <div
              className="type-16 font-bold tabular-nums"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Ulan' : 'Rain'}: {uwiRainProb}%
            </div>
          </div>
        </div>

        <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {payoText ||
            getCommuteAdvice(
              Math.max(alisRainProb, uwiRainProb),
              uwiRainProb >= alisRainProb ? returnTime : leaveTime,
              planner?.destinationCity || activeCity.name,
              lang,
              uwiRainProb >= alisRainProb
            )}
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="adlaw-card space-y-4"
      >
        <h2
          className="type-20 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? 'Susunod na 24 oras' : 'Next 24 hours'}
        </h2>
        <HorizontalScrollStrip
          ariaLabel={lang === 'tl' ? 'Susunod na 24 oras' : 'Next 24 hours'}
          className="gap-2 pb-1"
        >
          {next24Hours.map((h, idx) => (
            <div
              key={`${h.hour}-${idx}`}
              className="shrink-0 whitespace-nowrap w-[80px] rounded-xl p-2 flex flex-col items-center gap-1 border"
              style={{
                backgroundColor: h.isNow
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-tile)',
                borderColor: h.isNow
                  ? 'var(--adlaw-ink)'
                  : 'var(--adlaw-border)',
                color: h.isNow ? 'var(--adlaw-ink-on-cta)' : 'var(--adlaw-ink)',
              }}
            >
              <span className="type-16 tabular-nums font-medium">
                {formatHourLabel(h.hour, lang, h.isNow)}
              </span>
              <WeatherIcon
                condition={h.condition}
                isNight={h.hour >= 18 || h.hour < 6}
                size={22}
              />
              <span className="type-16 font-bold tabular-nums">
                {formatTemp(h.tempC, units.temp)}
              </span>
              <span
                className="type-16 tabular-nums"
                style={{
                  color: h.isNow
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink-muted)',
                }}
              >
                {h.rainProb}%
              </span>
            </div>
          ))}
        </HorizontalScrollStrip>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="adlaw-card space-y-4"
      >
        <h2
          className="type-20 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? '7-araw na tanaw' : '7-day outlook'}
        </h2>
        <div className="space-y-2">
          {visibleDays.map((d, idx) => (
            <div
              key={d.dateLabelEn}
              className="flex items-center justify-between gap-2 py-2 border-b last:border-b-0"
              style={{ borderColor: 'var(--adlaw-border)' }}
            >
              <span
                className="type-16 font-bold w-24 shrink-0"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {idx === 0
                  ? lang === 'tl'
                    ? 'Ngayon'
                    : 'Today'
                  : idx === 1
                  ? lang === 'tl'
                    ? 'Bukas'
                    : 'Tomorrow'
                  : lang === 'tl'
                  ? d.dayShortTl
                  : d.dayShortEn}
              </span>
              <div className="flex items-center gap-2 tabular-nums">
                <WeatherIcon condition={d.condition} size={20} />
                <span
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {d.rainProb}%
                </span>
              </div>
              <span
                className="type-16 font-bold tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {formatTemp(d.lowC, units.temp)} /{' '}
                {formatTemp(d.highC, units.temp)}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSevenDayExpanded((v) => !v)}
          className="adlaw-btn-ghost -ml-3"
          aria-expanded={sevenDayExpanded}
        >
          <span>
            {sevenDayExpanded
              ? lang === 'tl'
                ? 'Mas kaunting araw'
                : 'Show fewer days'
              : lang === 'tl'
              ? 'Ipakita ang 7 araw'
              : 'Show 7 days'}
          </span>
          {sevenDayExpanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      </motion.section>
    </div>
  );
};