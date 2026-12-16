import { useEffect, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { getForecast } from '../api';
import { useAdlaw } from '../context/AdlawContext';
import type { WeatherCondition } from '../types/adlaw';
import { formatTemp } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { SkeletonDaily } from './Skeleton';
import { ErrorState } from './ErrorState';

interface ForecastDayItem {
  id: string | number;
  dayName: string;
  dateLabel: string;
  rawDate: string;
  condition: WeatherCondition;
  highC: number;
  lowC: number;
  rainChance: number;
}

interface SevenDayOutlookCardProps {
  city?: string | { id?: string; slug?: string; name?: string } | null;
  defaultExpanded?: boolean;
  compact?: boolean;
  fallbackRainProb?: number;
}

const SHORT_WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_WEEKDAYS_TL = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];

const SHORT_MONTHS_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const SHORT_MONTHS_TL = [
  'Ene',
  'Peb',
  'Mar',
  'Abr',
  'May',
  'Hun',
  'Hul',
  'Ago',
  'Set',
  'Okt',
  'Nob',
  'Dis',
];

function parseDateParts(
  rawDate: string,
  idx: number,
  fallbackNow?: Date | string | number
): { year: number; monthIndex: number; day: number; weekdayIndex: number } | null {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate.trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const utcDate = new Date(Date.UTC(year, monthIndex, day));
    if (!Number.isNaN(utcDate.getTime())) {
      return {
        year,
        monthIndex,
        day,
        weekdayIndex: utcDate.getUTCDay(),
      };
    }
  }

  const parsed = rawDate ? new Date(rawDate) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) {
    const manilaStr = parsed.toLocaleDateString('en-CA', {
      timeZone: 'Asia/Manila',
    });
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(manilaStr);
    if (parts) {
      const year = Number(parts[1]);
      const monthIndex = Number(parts[2]) - 1;
      const day = Number(parts[3]);
      const utcDate = new Date(Date.UTC(year, monthIndex, day));
      return {
        year,
        monthIndex,
        day,
        weekdayIndex: utcDate.getUTCDay(),
      };
    }
  }

  const base = fallbackNow ? new Date(fallbackNow) : new Date();
  if (!Number.isNaN(base.getTime())) {
    const manilaStr = base.toLocaleDateString('en-CA', {
      timeZone: 'Asia/Manila',
    });
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(manilaStr);
    if (parts) {
      const utcDate = new Date(
        Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]) + idx)
      );
      return {
        year: utcDate.getUTCFullYear(),
        monthIndex: utcDate.getUTCMonth(),
        day: utcDate.getUTCDate(),
        weekdayIndex: utcDate.getUTCDay(),
      };
    }
  }

  return null;
}

function formatDayAndDate(
  item: ForecastDayItem,
  idx: number,
  lang: string,
  fallbackNow?: Date | string | number
): { primaryLabel: string; secondaryLabel: string } {
  const isTl = lang === 'tl';
  const parts = parseDateParts(item.rawDate || item.dateLabel, idx, fallbackNow);

  const secondaryLabel = parts
    ? `${isTl ? SHORT_MONTHS_TL[parts.monthIndex] : SHORT_MONTHS_EN[parts.monthIndex]} ${parts.day}`
    : item.dateLabel;

  if (idx === 0) {
    return {
      primaryLabel: isTl ? 'Ngayon' : 'Today',
      secondaryLabel,
    };
  }

  if (idx === 1) {
    return {
      primaryLabel: isTl ? 'Bukas' : 'Tomorrow',
      secondaryLabel,
    };
  }

  const weekdayLabel = parts
    ? isTl
      ? SHORT_WEEKDAYS_TL[parts.weekdayIndex]
      : SHORT_WEEKDAYS_EN[parts.weekdayIndex]
    : item.dayName;

  return {
    primaryLabel: weekdayLabel,
    secondaryLabel,
  };
}

function toWeatherCondition(
  raw: unknown,
  fallbackIsRainy: boolean
): WeatherCondition {
  const normalized =
    typeof raw === 'string' ? raw.trim().toLowerCase() : '';

  if (
    normalized === 'sunny' ||
    normalized === 'partly-cloudy' ||
    normalized === 'cloudy' ||
    normalized === 'rainy' ||
    normalized === 'thunderstorm'
  ) {
    return normalized;
  }

  return fallbackIsRainy ? 'rainy' : 'partly-cloudy';
}

function parsePercentOrNull(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.round(raw) : null;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace('%', '').trim();
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? Math.round(parsed) : null;
  }
  return null;
}

function pickRainChance(
  item: Record<string, unknown>,
  fallback: number
): number {
  const rainObj =
    item.rain && typeof item.rain === 'object'
      ? (item.rain as Record<string, unknown>)
      : null;
  const precipObj =
    item.precipitation && typeof item.precipitation === 'object'
      ? (item.precipitation as Record<string, unknown>)
      : null;

  const candidates: unknown[] = [
    item.max_rain_chance,
    item.maxRainChance,
    item.rain_chance,
    item.rainChance,
    item.rain_prob,
    item.rainProb,
    item.rain_probability,
    item.rainProbability,
    item.rain_percent,
    item.rainPercent,
    item.chance_of_rain,
    item.chanceOfRain,
    item.precipitation_probability,
    item.precipitation_chance,
    item.precip_prob,
    item.precipProb,
    item.precipChance,
    item.pop,
    rainObj?.chance,
    rainObj?.probability,
    precipObj?.probability,
  ];

  for (const rawVal of candidates) {
    const parsed = parsePercentOrNull(rawVal);
    if (parsed !== null) {
      return parsed;
    }
  }

  return fallback;
}

function normalizeForecastDays(
  payload: unknown,
  defaultTodayRain = 0
): ForecastDayItem[] {
  const record =
    payload && typeof payload === 'object'
      ? (payload as Record<string, unknown>)
      : null;

  const rawList: unknown[] = Array.isArray(payload)
    ? payload
    : Array.isArray(record?.days)
    ? record.days
    : Array.isArray(record?.forecast)
    ? record.forecast
    : Array.isArray(record?.daily)
    ? record.daily
    : [];

  return rawList.slice(0, 7).map((rawItem, idx) => {
    const item =
      rawItem && typeof rawItem === 'object'
        ? (rawItem as Record<string, unknown>)
        : {};

    const rainyHoursCount = Array.isArray(item.rainy_hours)
      ? item.rainy_hours.length
      : Number(item.rainy_hours ?? item.rainyHours ?? 0);

    const hasRainyHours = Boolean(item.has_rainy_hours ?? rainyHoursCount > 0);
    const dayFallbackRain = idx === 0 ? defaultTodayRain : 0;
    const safeRainChance = pickRainChance(item, dayFallbackRain);

    const rawCondition = item.condition ?? item.weather_condition;
    const rawDateStr = String(item.date ?? item.date_label ?? item.dateLabel ?? '');

    return {
      id:
        typeof item.date === 'string' || typeof item.date === 'number'
          ? item.date
          : typeof item.day === 'string' || typeof item.day === 'number'
          ? item.day
          : idx,
      dayName: String(
        item.day_name ??
          item.dayName ??
          item.day ??
          item.label ??
          `Day ${idx + 1}`
      ),
      dateLabel: String(item.date_label ?? item.dateLabel ?? item.date ?? ''),
      rawDate: rawDateStr,
      condition: toWeatherCondition(
        rawCondition,
        hasRainyHours || safeRainChance >= 50
      ),
      highC: Number(
        item.high ??
          item.high_c ??
          item.highC ??
          item.high_temp ??
          item.temp_max ??
          item.max_temp ??
          0
      ),
      lowC: Number(
        item.low ??
          item.low_c ??
          item.lowC ??
          item.low_temp ??
          item.temp_min ??
          item.min_temp ??
          0
      ),
      rainChance: safeRainChance,
    };
  });
}

export const SevenDayOutlookCard: React.FC<SevenDayOutlookCardProps> = ({
  city: cityProp,
  defaultExpanded = false,
  compact = false,
  fallbackRainProb,
}) => {
  const { activeCity, preferences, now, isLoading: contextLoading } = useAdlaw();
  const lang = preferences?.language ?? 'tl';
  const tempUnit = preferences?.units?.temp ?? 'C';

  const cityId =
    typeof cityProp === 'string'
      ? cityProp
      : cityProp?.id ?? cityProp?.slug ?? activeCity?.id ?? '';

  const cityName =
    typeof cityProp === 'object' && cityProp?.name
      ? cityProp.name
      : activeCity?.name ?? cityId;

  const todayFallbackRain =
    parsePercentOrNull(fallbackRainProb ?? activeCity?.rainProb) ?? 0;

  const [days, setDays] = useState<ForecastDayItem[]>([]);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!cityId) return;
    let ignore = false;

    async function fetchCityForecast() {
      setLoading(true);
      setError(null);
      try {
        const data = await getForecast(cityId);
        if (!ignore) {
          setDays(normalizeForecastDays(data, todayFallbackRain));
        }
      } catch (err) {
        if (!ignore) {
          setDays([]);
          setError(
            err instanceof Error ? err.message : 'Unable to load forecast.'
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchCityForecast();
    return () => {
      ignore = true;
    };
  }, [cityId, todayFallbackRain]);

  if (contextLoading || loading) {
    return <SkeletonDaily count={defaultExpanded ? 7 : 4} />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  const visibleDays = expanded ? days : days.slice(0, 4);

  return (
    <section
      className={`${compact ? 'space-y-3' : 'adlaw-card space-y-4'} w-full min-w-0`}
    >
      <div className="flex items-center justify-between gap-2 min-w-0">
        <h2
          className="type-20 font-bold truncate"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? '7-araw na tanaw' : '7-day outlook'}
        </h2>
        {cityName && (
          <span
            className="type-16 tabular-nums truncate shrink-0 max-w-[45%]"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {cityName}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {visibleDays.map((d, idx) => {
          const isToday = idx === 0;
          const { primaryLabel, secondaryLabel } = formatDayAndDate(
            d,
            idx,
            lang,
            now
          );

          return (
            <div
              key={d.id}
              data-today={isToday ? 'true' : 'false'}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border min-w-0"
              style={{
                backgroundColor: isToday
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-tile)',
                borderColor: isToday
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-border)',
                color: isToday
                  ? 'var(--adlaw-ink-on-cta)'
                  : 'var(--adlaw-ink)',
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="type-16 font-bold truncate">{primaryLabel}</div>
                {secondaryLabel && (
                  <div
                    className="type-16 tabular-nums truncate"
                    style={{
                      color: isToday
                        ? 'var(--adlaw-ink-on-cta)'
                        : 'var(--adlaw-ink-muted)',
                    }}
                  >
                    {secondaryLabel}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <WeatherIcon condition={d.condition} size={20} />
                <span className="type-16 font-medium">{d.rainChance}%</span>
              </div>

              <span className="type-16 font-bold tabular-nums shrink-0">
                {formatTemp(d.lowC, tempUnit)}/{formatTemp(d.highC, tempUnit)}
              </span>
            </div>
          );
        })}
      </div>

      {days.length > 4 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="adlaw-btn-ghost -ml-2"
          aria-expanded={expanded}
        >
          <span>
            {expanded
              ? lang === 'tl'
                ? 'Mas kaunting araw'
                : 'Show fewer days'
              : lang === 'tl'
              ? 'Ipakita ang 7 araw'
              : 'Show 7 days'}
          </span>
          {expanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      )}
    </section>
  );
};