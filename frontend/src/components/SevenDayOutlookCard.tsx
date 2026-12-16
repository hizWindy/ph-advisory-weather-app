import { useEffect, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import type { WeatherCondition } from '../types/adlaw';
import { formatTemp } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { SkeletonDaily } from './Skeleton';
import { ErrorState } from './ErrorState';

interface ForecastDayItem {
  id: string;
  dayName: string;
  dateLabel: string;
  rawDate: string;
  condition: WeatherCondition;
  highC: number;
  lowC: number;
  rainChance: number;
}

interface SevenDayOutlookCardProps {
  city?: string | { id?: string; name?: string } | null;
  defaultExpanded?: boolean;
  compact?: boolean;
}

const API_BASE = (
  import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '');
const FORECAST_BASE_URL = `${API_BASE}/forecast`;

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

function asRecord(val: unknown): Record<string, unknown> | null {
  return val && typeof val === 'object' ? (val as Record<string, unknown>) : null;
}

function toForecastCityParam(rawCity: string): string {
  const normalized = rawCity
    .trim()
    .toLowerCase()
    .replace(/^metro\s+/, '')
    .replace(/-+metro-+manila$/, '')
    .replace(/\s+metro\s+manila$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || rawCity.trim().toLowerCase();
}

async function fetchDirectForecast(cityParam: string): Promise<unknown> {
  const url = new URL(FORECAST_BASE_URL);
  url.searchParams.set('city', cityParam);

  const response = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(
      `Forecast request failed (${response.status}) for "${cityParam}"`
    );
  }

  return response.json();
}

function parseNumericValue(raw: unknown): number | null {
  if (raw === null || raw === undefined || typeof raw === 'boolean') {
    return null;
  }
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw === 'string') {
    const cleaned = raw.replace('%', '').trim();
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

function toPercentage(val: number): number {
  const pct = val > 0 && val <= 1 ? val * 100 : val;
  return Math.round(Math.max(0, Math.min(100, pct)));
}

function extractMaxHourlyRainChance(item: Record<string, unknown>): number | null {
  const collections = [
    item.hourly,
    item.hours,
    item.rainy_hours,
    item.rainyHours,
  ];

  let maxPct: number | null = null;
  for (const col of collections) {
    if (!Array.isArray(col)) continue;
    for (const entry of col) {
      const rec = asRecord(entry);
      if (!rec) continue;
      const rawVal =
        rec.max_rain_chance ??
        rec.rain_chance ??
        rec.rainChance ??
        rec.rain_prob ??
        rec.precip_prob ??
        rec.precipitation_probability ??
        rec.pop;
      const parsed = parseNumericValue(rawVal);
      if (parsed !== null) {
        const clamped = toPercentage(parsed);
        maxPct = maxPct === null ? clamped : Math.max(maxPct, clamped);
      }
    }
  }

  return maxPct;
}

function normalizeRainPercentage(item: Record<string, unknown>): number {
  const rainObj = asRecord(item.rain);
  const precipObj = asRecord(item.precipitation);
  const weatherObj = asRecord(item.weather);

  const candidates: unknown[] = [
    item.max_rain_chance,
    item.maxRainChance,
    item.rain_chance,
    item.rainChance,
    item.rain_pct,
    item.rainPct,
    item.rain_prob,
    item.rainProb,
    item.precip_prob,
    item.precipProb,
    item.precip_chance,
    item.precipChance,
    item.rain_probability,
    item.rainProbability,
    item.precipitation_probability,
    item.precipitationProbability,
    item.chance_of_rain,
    item.chanceOfRain,
    item.pop,
    item.wet_prob,
    item.wetProb,
    rainObj?.max_chance,
    rainObj?.chance,
    rainObj?.probability,
    rainObj?.prob,
    rainObj?.percent,
    precipObj?.probability,
    precipObj?.prob,
    precipObj?.chance,
    precipObj?.percent,
    weatherObj?.max_rain_chance,
    weatherObj?.rain_chance,
    weatherObj?.precipitation_probability,
    weatherObj?.pop,
  ];

  for (const candidate of candidates) {
    const parsed = parseNumericValue(candidate);
    if (parsed !== null) {
      return toPercentage(parsed);
    }
  }

  const maxHourly = extractMaxHourlyRainChance(item);
  if (maxHourly !== null) {
    return maxHourly;
  }

  return 0;
}

function parseDateParts(
  rawDate: string,
  idx: number,
  fallbackNow?: Date | string | number
): {
  year: number;
  monthIndex: number;
  day: number;
  weekdayIndex: number;
} | null {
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
        Date.UTC(
          Number(parts[1]),
          Number(parts[2]) - 1,
          Number(parts[3]) + idx
        )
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
  const parts = parseDateParts(
    item.rawDate || item.dateLabel,
    idx,
    fallbackNow
  );

  const secondaryLabel = parts
    ? `${
        isTl
          ? SHORT_MONTHS_TL[parts.monthIndex]
          : SHORT_MONTHS_EN[parts.monthIndex]
      } ${parts.day}`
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

function normalizeForecastDays(payload: unknown): ForecastDayItem[] {
  const record = asRecord(payload);
  const dataRecord = asRecord(record?.data);

  const rawList: unknown[] = Array.isArray(payload)
    ? payload
    : Array.isArray(record?.days)
    ? record.days
    : Array.isArray(record?.forecast)
    ? record.forecast
    : Array.isArray(record?.daily)
    ? record.daily
    : Array.isArray(dataRecord?.days)
    ? dataRecord.days
    : Array.isArray(dataRecord?.forecast)
    ? dataRecord.forecast
    : Array.isArray(dataRecord?.daily)
    ? dataRecord.daily
    : [];

  return rawList.slice(0, 7).map((rawItem, idx) => {
    const item = asRecord(rawItem) ?? {};

    const rainyHoursCount = Array.isArray(item.rainy_hours)
      ? item.rainy_hours.length
      : Number(item.rainy_hours ?? item.rainyHours ?? 0);
    const safeRainyHoursCount = Number.isFinite(rainyHoursCount)
      ? rainyHoursCount
      : 0;

    const hasRainyHours = Boolean(
      item.has_rainy_hours ?? item.hasRainyHours ?? safeRainyHoursCount > 0
    );
    const safeRainChance = normalizeRainPercentage(item);
    const rawCondition =
      item.condition ??
      item.weather_condition ??
      item.weatherCondition ??
      asRecord(item.weather)?.condition;
    const condition = toWeatherCondition(
      rawCondition,
      hasRainyHours || safeRainChance >= 50
    );
    const rawDateStr = String(
      item.date ?? item.date_label ?? item.dateLabel ?? ''
    );

    const rawIdPart =
      typeof item.date === 'string' || typeof item.date === 'number'
        ? String(item.date)
        : typeof item.day === 'string' || typeof item.day === 'number'
        ? String(item.day)
        : 'day';

    return {
      id: `${idx}-${rawIdPart}`,
      dayName: String(
        item.day_name ??
          item.dayName ??
          item.day ??
          item.label ??
          `Day ${idx + 1}`
      ),
      dateLabel: String(item.date_label ?? item.dateLabel ?? item.date ?? ''),
      rawDate: rawDateStr,
      condition,
      highC:
        parseNumericValue(
          item.high ??
            item.high_c ??
            item.highC ??
            item.high_temp ??
            item.temp_max ??
            item.max_temp
        ) ?? 0,
      lowC:
        parseNumericValue(
          item.low ??
            item.low_c ??
            item.lowC ??
            item.low_temp ??
            item.temp_min ??
            item.min_temp
        ) ?? 0,
      rainChance: safeRainChance,
    };
  });
}

export const SevenDayOutlookCard: React.FC<SevenDayOutlookCardProps> = ({
  city: cityProp,
  defaultExpanded = false,
  compact = false,
}) => {
  const { activeCity, preferences, now, isLoading: contextLoading } = useAdlaw();
  const lang = preferences?.language ?? 'tl';
  const tempUnit = preferences?.units?.temp ?? 'C';

  const rawCitySource =
    typeof cityProp === 'string'
      ? cityProp
      : cityProp?.id ||
        activeCity?.id ||
        cityProp?.name ||
        activeCity?.name ||
        '';

  const cityId = toForecastCityParam(rawCitySource);

  const cityName =
    typeof cityProp === 'object' && cityProp?.name
      ? cityProp.name
      : activeCity?.name ?? cityId;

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
        const data = await fetchDirectForecast(cityId);
        if (!ignore) {
          setDays(normalizeForecastDays(data));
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
  }, [cityId]);

  if (contextLoading || loading) {
    return <SkeletonDaily count={defaultExpanded ? 7 : 4} />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  const visibleDays = expanded ? days : days.slice(0, 4);

  return (
    <section
      className={`${
        compact ? 'space-y-3' : 'adlaw-card space-y-4'
      } w-full min-w-0`}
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