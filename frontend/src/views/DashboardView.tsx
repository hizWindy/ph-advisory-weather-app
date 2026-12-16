import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getForecast, getPayo } from '../api';
// @ts-ignore
import PayoCard from '../components/PayoCard';
// @ts-ignore
import ForecastList from '../components/ForecastList';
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
import { useAdlaw } from '../context/AdlawContext';
import {
  DAY_ORDER,
  format12hTime,
  formatHourLabel,
  formatPressure,
  formatTemp,
  formatWind,
  getCommuteAdvice,
  getConditionLabel,
  getGreeting,
  getHeatDetailAdvice,
  getHeatSummary,
  getHourlyRainAtTime,
} from '../utils/weatherHelpers';
import { buildNext24Hours, getManilaDay, getManilaHour } from '../utils/manilaTime';
import { WeatherIcon } from '../components/WeatherIcon';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import { RevealCard } from '../components/RevealCard';
import { GaugeChart, SparkRing, WindCompass } from '../components/Graphify';
import {
  SkeletonCard,
  SkeletonDaily,
  SkeletonGraphCard,
  SkeletonHourly,
} from '../components/Skeleton';
import { OfflineTimeoutCard } from '../components/OfflineBanner';
import { ErrorState } from '../components/ErrorState';

interface DashboardViewProps {
  desktopBento?: boolean;
}

interface HourlyForecastSlot {
  hour?: number | string;
  rainProb?: number | string;
  rain_prob?: number | string;
  rainChance?: number | string;
  rain_chance?: number | string;
  max_rain_chance?: number | string;
  rain_probability?: number | string;
  precipProb?: number | string;
}

type HeatLevelBucket = 'ok' | 'caution' | 'danger';

const HEAT_CAUTION_MIN_C = 32;
const HEAT_DANGER_MIN_C = 42;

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

function getHeatBucketFromIndex(feelsLikeC: number): HeatLevelBucket {
  if (!Number.isFinite(feelsLikeC)) return 'ok';
  if (feelsLikeC >= HEAT_DANGER_MIN_C) return 'danger';
  if (feelsLikeC >= HEAT_CAUTION_MIN_C) return 'caution';
  return 'ok';
}

function getHeatTierText(bucket: HeatLevelBucket, lang: 'tl' | 'en'): string {
  if (bucket === 'danger') {
    return lang === 'tl' ? 'Delikado' : 'Danger';
  }
  if (bucket === 'caution') {
    return lang === 'tl' ? 'Mag-ingat' : 'Caution';
  }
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

function parseTimeToMinutes(timeStr: string | undefined): number | null {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [hours, minutes] = timeStr.split(':').map(Number);
  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  desktopBento = false,
}) => {
  const {
    activeCity,
    preferences,
    planner,
    now,
    timeOfDay,
    dismissedAlerts,
    dismissAlert,
    setActiveTab,
    newsItems,
    setNewsArticleModal,
    isLoading,
    offlineTimedOut,
    openLastSavedData,
    dataError,
  } = useAdlaw();

  const { language: lang, units, name } = preferences;
  const isNight = timeOfDay === 'night';

  const [heatExpanded, setHeatExpanded] = useState(false);
  const [forecastData, setForecastData] = useState<any>(null);
  const [payoText, setPayoText] = useState('');
  const [payoLoading, setPayoLoading] = useState(false);

  const manilaDay = getManilaDay(now);
  const manilaHour = getManilaHour(now);
  const dayKey = DAY_ORDER[manilaDay];
  const todayPlan = planner?.days?.[dayKey];

  const leaveTime = todayPlan?.alisTime || '08:00';
  const returnTime = todayPlan?.uwiTime || '17:00';

  const timeValidationError = useMemo(() => {
    const leaveMins = parseTimeToMinutes(leaveTime);
    const returnMins = parseTimeToMinutes(returnTime);

    if (leaveMins === null || returnMins === null) {
      return lang === 'tl' ? 'Pumili ng wastong oras.' : 'Pick valid times.';
    }
    if (returnMins < leaveMins) {
      return lang === 'tl'
        ? 'Mas maaga ang oras ng uwi kaysa sa alis. Pumili ng mas huling oras.'
        : 'Return time is earlier than leave time. Pick a later time today.';
    }
    return '';
  }, [leaveTime, returnTime, lang]);

  useEffect(() => {
    const cityKey = activeCity?.id || activeCity?.name;
    if (!cityKey) return;
    let cancelled = false;
    setForecastData(null);

    getForecast(cityKey)
      .then((data) => {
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
    if (timeValidationError || !cityKey) {
      setPayoText('');
      setPayoLoading(false);
      return;
    }

    let cancelled = false;
    setPayoLoading(true);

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
        if (!cancelled) {
          setPayoText('');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setPayoLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeCity?.id, activeCity?.name, leaveTime, returnTime, lang, timeValidationError]);

  const getRainProbAtTime = useCallback(
    (timeStr: string, fallback: number): number => {
      const hourly: HourlyForecastSlot[] | null = Array.isArray(forecastData)
        ? forecastData
        : Array.isArray(forecastData?.hourly)
          ? forecastData.hourly
          : null;

      if (!hourly?.length || !timeStr.includes(':')) return fallback;

      const targetHour = Number(timeStr.split(':')[0]);
      if (Number.isNaN(targetHour)) return fallback;

      const slot =
        hourly.find((s) => Number(s.hour) === targetHour) ||
        hourly.reduce((best, current) => {
          if (!best) return current;
          const bestDiff = Math.abs(Number(best.hour) - targetHour);
          const currentDiff = Math.abs(Number(current.hour) - targetHour);
          return currentDiff < bestDiff ? current : best;
        }, null as HourlyForecastSlot | null);

      const prob =
        slot?.rainProb ??
        slot?.rain_prob ??
        slot?.rainChance ??
        slot?.rain_chance ??
        slot?.max_rain_chance ??
        slot?.rain_probability ??
        slot?.precipProb;
      return toFiniteNumber(prob, fallback);
    },
    [forecastData]
  );

  if (offlineTimedOut) {
    return (
      <OfflineTimeoutCard lang={lang} onOpenLastSaved={openLastSavedData} />
    );
  }

  if (isLoading) {
    return (
      <div className={desktopBento ? 'grid grid-cols-2 gap-4' : 'space-y-4'}>
        <SkeletonCard />
        <SkeletonGraphCard />
        <SkeletonCard />
        <SkeletonCard />
        <div className={desktopBento ? 'col-span-2' : ''}>
          <SkeletonHourly />
        </div>
        {!desktopBento && <SkeletonDaily count={4} />}
      </div>
    );
  }

  const firstDay = Array.isArray(forecastData?.days) ? forecastData.days[0] : null;
  const currentPayload = forecastData?.current || forecastData || {};

  const liveTempC = toFiniteNumber(
    currentPayload.temp_c ?? currentPayload.tempC,
    activeCity.tempC
  );
  const liveFeelsLikeC = toFiniteNumber(
    currentPayload.feels_like_c ??
      currentPayload.feelsLikeC ??
      currentPayload.heat_index_c ??
      currentPayload.heatIndexC,
    activeCity.feelsLikeC
  );
  const liveHumidity = toFiniteNumber(
    currentPayload.humidity,
    activeCity.humidity
  );
  const liveUvIndex = toFiniteNumber(
    currentPayload.uv_index ?? currentPayload.uvIndex,
    activeCity.uvIndex
  );
  const liveVisibilityKm = toFiniteNumber(
    currentPayload.visibility_km ?? currentPayload.visibilityKm,
    activeCity.visibilityKm
  );
  const liveWindKmh = toFiniteNumber(
    currentPayload.wind_kmh ?? currentPayload.windKmh,
    activeCity.windKmh
  );
  const livePressureHpa = toFiniteNumber(
    currentPayload.pressure_hpa ?? currentPayload.pressureHpa,
    activeCity.pressureHpa
  );
  const liveHighC = toFiniteNumber(
    firstDay?.high_c ?? firstDay?.high ?? currentPayload.high_c ?? currentPayload.highC,
    activeCity.highC
  );
  const liveLowC = toFiniteNumber(
    firstDay?.low_c ?? firstDay?.low ?? currentPayload.low_c ?? currentPayload.lowC,
    activeCity.lowC
  );
  const liveRainProb = toFiniteNumber(
    firstDay?.max_rain_chance ?? currentPayload.rain_prob ?? currentPayload.rainProb,
    activeCity.rainProb
  );

  const liveWeatherSource = {
    ...activeCity,
    tempC: liveTempC,
    feelsLikeC: liveFeelsLikeC,
    humidity: liveHumidity,
    uvIndex: liveUvIndex,
    visibilityKm: liveVisibilityKm,
    windKmh: liveWindKmh,
    pressureHpa: livePressureHpa,
    highC: liveHighC,
    lowC: liveLowC,
    rainProb: liveRainProb,
  };

  const alert = activeCity.alert;
  const showBanner =
    Boolean(alert?.active) && !dismissedAlerts.includes(alert!.id);

  const heatBucket = getHeatBucketFromIndex(liveFeelsLikeC);
  const heatTierLabel = getHeatTierText(heatBucket, lang);
  const activeHeatTips = HEAT_TIPS[heatBucket][lang];
  const heatSummary = getHeatSummary(liveWeatherSource, units, lang);
  const heatDetails = getHeatDetailAdvice(liveWeatherSource, units, lang);

  const alisForecast = getHourlyRainAtTime(liveWeatherSource, leaveTime);
  const uwiForecast = getHourlyRainAtTime(liveWeatherSource, returnTime);

  const alisRainProb = getRainProbAtTime(
    leaveTime,
    alisForecast?.rainProb ?? liveRainProb
  );
  const uwiRainProb = getRainProbAtTime(
    returnTime,
    uwiForecast?.rainProb ?? liveRainProb
  );

  const peakRainProb = Math.max(alisRainProb, uwiRainProb);
  const isReturnHigherRisk = uwiRainProb >= alisRainProb;
  const referenceTime = isReturnHigherRisk ? returnTime : leaveTime;
  const fallbackCommuteAdvice = getCommuteAdvice(
    peakRainProb,
    referenceTime,
    planner?.destinationCity || activeCity.name,
    lang,
    isReturnHigherRisk
  );

  const next24Hours = buildNext24Hours(liveWeatherSource, lang, now);
  const topNews = newsItems[0];

  const heroCard = (
    <RevealCard index={0} tilt className="adlaw-card space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className="type-16 font-medium truncate"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {getGreeting(timeOfDay, lang, name)}
          </p>
          <h1
            className="type-25 font-bold mt-1 truncate"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {activeCity.name}
          </h1>
          <div
            className="flex items-center gap-1 mt-1 type-16"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            <MapPinIcon className="w-4 h-4 shrink-0" />
            <span className="truncate">{activeCity.province}</span>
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

      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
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
            {formatTemp(liveTempC, units.temp)}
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
            {formatTemp(liveFeelsLikeC, units.temp)}
          </div>
        </div>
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
            {formatTemp(liveHighC, units.temp)}/
            {formatTemp(liveLowC, units.temp)}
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
            {liveRainProb}%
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
            {formatWind(liveWindKmh, units.wind)}
          </div>
        </div>
      </div>
    </RevealCard>
  );

  const heatCard = (
    <RevealCard index={1} tilt className="adlaw-card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FireIcon
            className="w-6 h-6 shrink-0"
            style={{ color: 'var(--adlaw-ink)' }}
          />
          <h2
            className="type-20 font-bold truncate"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? 'Init at alinsangan' : 'Heat and humidity'}
          </h2>
        </div>

        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[8px] border type-16 font-bold shrink-0"
          style={{
            backgroundColor:
              heatBucket === 'ok' ? 'var(--adlaw-tile)' : 'var(--adlaw-cta)',
            borderColor:
              heatBucket === 'ok'
                ? 'var(--adlaw-border-strong)'
                : 'var(--adlaw-cta)',
            color:
              heatBucket === 'ok'
                ? 'var(--adlaw-ink)'
                : 'var(--adlaw-ink-on-cta)',
          }}
        >
          {heatBucket === 'ok' ? (
            <CheckIcon className="w-4 h-4 shrink-0" />
          ) : (
            <ExclamationTriangleIcon className="w-4 h-4 shrink-0" />
          )}
          <span>{heatTierLabel}</span>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="w-full sm:w-44 shrink-0">
          <GaugeChart
            value={liveFeelsLikeC}
            min={20}
            max={50}
            unit="°C"
            label={lang === 'tl' ? 'Heat Index' : 'Heat Index'}
            thresholds={[
              {
                value: HEAT_CAUTION_MIN_C,
                label: lang === 'tl' ? 'Mag-ingat' : 'Caution',
              },
              {
                value: HEAT_DANGER_MIN_C,
                label: lang === 'tl' ? 'Delikado' : 'Danger',
              },
            ]}
            width={176}
            height={102}
          />
        </div>
        <div className="flex-1 space-y-2 min-w-0">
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
        </div>
      </div>

      <div className="adlaw-tile p-4 space-y-2">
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

      {heatExpanded && (
        <div className="adlaw-tile p-4 space-y-2">
          {heatDetails.map((line, i) => (
            <p key={i} className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
              {line}
            </p>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setHeatExpanded((v) => !v)}
        className="adlaw-btn-ghost -ml-2"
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
    </RevealCard>
  );

  const commuteCard = (
    <RevealCard index={3} tilt className="adlaw-card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ClockIcon
            className="w-6 h-6 shrink-0"
            style={{ color: 'var(--adlaw-ink)' }}
          />
          <h2
            className="type-20 font-bold truncate"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? 'Alis at Uwi' : 'Commute Rain Check'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('planner')}
          className="adlaw-btn-ghost -mr-2 shrink-0"
        >
          {lang === 'tl' ? 'Ayusin' : 'Edit'}
        </button>
      </div>

      <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
        {planner?.originCity} → {planner?.destinationCity}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <div className="adlaw-tile p-3 space-y-1">
          <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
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
          <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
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

      {timeValidationError ? (
        <p role="status" className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {timeValidationError}
        </p>
      ) : (
        <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {payoLoading
            ? lang === 'tl'
              ? 'Kinukuha ang payo...'
              : 'Checking advice...'
            : payoText || fallbackCommuteAdvice}
        </p>
      )}
    </RevealCard>
  );

  const hourlyStripCard = (
    <RevealCard
      index={4}
      className={`adlaw-card space-y-4 ${desktopBento ? 'col-span-2' : ''}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          className="type-20 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? 'Susunod na 24 oras' : 'Next 24 hours'}
        </h2>
        <span
          className="type-16 tabular-nums"
          style={{ color: 'var(--adlaw-ink-muted)' }}
        >
          Asia/Manila (UTC+8)
        </span>
      </div>
      <HorizontalScrollStrip
        ariaLabel={lang === 'tl' ? 'Susunod na 24 oras' : 'Next 24 hours'}
        alignSelector='[data-now="true"]'
        alignDependency={`${activeCity.id}-${manilaHour}`}
        className="gap-2 pb-1"
      >
        {next24Hours.map((h, idx) => (
          <div
            key={`${h.hour}-${idx}`}
            data-now={h.isNow ? 'true' : 'false'}
            className="shrink-0 whitespace-nowrap w-[82px] rounded-[8px] p-2.5 flex flex-col items-center gap-1 border"
            style={{
              backgroundColor: h.isNow
                ? 'var(--adlaw-cta)'
                : 'var(--adlaw-tile)',
              borderColor: h.isNow
                ? 'var(--adlaw-cta)'
                : 'var(--adlaw-border)',
              color: h.isNow
                ? 'var(--adlaw-ink-on-cta)'
                : 'var(--adlaw-ink)',
            }}
          >
            <span className="type-16 tabular-nums font-bold">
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
    </RevealCard>
  );

  const mobileSevenDayCard = !desktopBento && (
    <RevealCard index={5} className="space-y-4">
      <ForecastList city={activeCity} />
    </RevealCard>
  );

  const klimaPreviewCard = (
    <RevealCard index={6} tilt className="adlaw-card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-20 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? 'Klima at Mga Index' : 'Klima & Indices'}
        </h2>
        <button
          type="button"
          onClick={() => setActiveTab('klima')}
          className="adlaw-btn-ghost -mr-2"
        >
          {lang === 'tl' ? 'Buksan' : 'Open'}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <SparkRing
          value={liveUvIndex}
          max={11}
          label="UV Index"
          displayValue={`${liveUvIndex}`}
        />
        <SparkRing
          value={liveHumidity}
          max={100}
          label={lang === 'tl' ? 'Humidity' : 'Humidity'}
          displayValue={`${liveHumidity}%`}
        />
        <SparkRing
          value={liveVisibilityKm}
          max={12}
          label="Visibility"
          displayValue={`${liveVisibilityKm}km`}
        />
      </div>

      <div className="pt-1 border-t" style={{ borderColor: 'var(--adlaw-border)' }}>
        <WindCompass
          speedText={formatWind(liveWindKmh, units.wind)}
          directionLabel={`Presyon: ${formatPressure(
            livePressureHpa,
            units.pressure
          )}`}
        />
      </div>
    </RevealCard>
  );

  const newsPreviewCard = topNews && (
    <RevealCard index={7} tilt className="adlaw-card space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="type-20 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? 'Mabilisang Balita' : 'Weather Brief'}
        </h2>
        <button
          type="button"
          onClick={() => setActiveTab('news')}
          className="adlaw-btn-ghost -mr-2"
        >
          {lang === 'tl' ? 'Lahat' : 'All'}
        </button>
      </div>

      <div className="adlaw-tile p-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span
            className="px-2.5 py-0.5 rounded-[4px] type-16 font-bold"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            {topNews.source}
          </span>
          <span
            className="type-16 tabular-nums"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {topNews.timeLabel}
          </span>
        </div>
        <p className="type-16 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? topNews.titleTl : topNews.titleEn}
        </p>
        <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl' ? topNews.summaryTl : topNews.summaryEn}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setNewsArticleModal(topNews)}
        className="adlaw-btn-primary w-full"
      >
        {lang === 'tl' ? 'Basahin ang buong ulat' : 'Read full report'}
      </button>
    </RevealCard>
  );

  return (
    <div className={desktopBento ? 'space-y-4' : 'space-y-4'}>
      {dataError && <ErrorState message={dataError} />}

      {showBanner && alert && (
        <motion.section
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[12px] p-6 border"
          style={{
            backgroundColor: 'var(--adlaw-cta)',
            borderColor: 'var(--adlaw-cta)',
            color: 'var(--adlaw-ink-on-cta)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-3">
              <ExclamationTriangleSolid className="w-6 h-6 shrink-0 mt-1" />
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
                    ? `${alert.rainProb}% ang chance ng ulan sa ${activeCity.name} mula ${alert.startTime} hanggang ${alert.endTime}. Mag-ingat sa baha at landslide.`
                    : `${alert.rainProb}% chance of rain in ${activeCity.name} from ${alert.startTime} to ${alert.endTime}. Watch out for flooding and landslides.`}
                </p>
                <a
                  href={alert.pagasaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adlaw-focus inline-flex items-center gap-2 type-16 font-bold underline underline-offset-4 mt-4 min-h-[44px]"
                  style={{ color: 'var(--adlaw-ink-on-cta)' }}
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
              className="adlaw-focus min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-[8px] cursor-pointer shrink-0"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </motion.section>
      )}

      {desktopBento ? (
        <div className="grid grid-cols-2 gap-4 items-start">
          {heroCard}
          {heatCard}
          <PayoCard index={2} tilt />
          {commuteCard}
          {hourlyStripCard}
          {klimaPreviewCard}
          {newsPreviewCard}
        </div>
      ) : (
        <div className="space-y-4">
          {heroCard}
          {heatCard}
          <PayoCard index={2} tilt />
          {commuteCard}
          {hourlyStripCard}
          {mobileSevenDayCard}
          {klimaPreviewCard}
          {newsPreviewCard}
        </div>
      )}
    </div>
  );
};