import React, { useEffect, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { getForecast } from '../api';
import { useAdlaw } from '../context/AdlawContext';
import { formatTemp } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { SkeletonDaily } from './Skeleton';
import { ErrorState } from './ErrorState';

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

function toCitySlug(rawCity) {
  if (!rawCity) return '';
  return String(rawCity)
    .trim()
    .toLowerCase()
    .replace(/^metro\s+/, '')
    .replace(/-+metro-+manila$/, '')
    .replace(/\s+metro\s+manila$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseDateParts(rawDate, idx, fallbackNow) {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(rawDate || '').trim());
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const monthIndex = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const utcDate = new Date(Date.UTC(year, monthIndex, day));
    if (!Number.isNaN(utcDate.getTime())) {
      return {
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
      const utcDate = new Date(
        Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
      );
      return {
        monthIndex: utcDate.getUTCMonth(),
        day: utcDate.getUTCDate(),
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
        monthIndex: utcDate.getUTCMonth(),
        day: utcDate.getUTCDate(),
        weekdayIndex: utcDate.getUTCDay(),
      };
    }
  }

  return null;
}

function formatDayAndDate(item, idx, lang, fallbackNow) {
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

function toWeatherCondition(raw, fallbackIsRainy) {
  const normalized = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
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

function parseRainPercent(item) {
  const candidates = [
    item?.max_rain_chance,
    item?.maxRainChance,
    item?.rain_chance,
    item?.rainChance,
    item?.rain_prob,
    item?.rainProb,
    item?.rain_probability,
    item?.precipitation_probability,
    item?.pop,
  ];

  for (const raw of candidates) {
    if (raw === null || raw === undefined || typeof raw === 'boolean') continue;
    const num = Number(typeof raw === 'string' ? raw.replace('%', '').trim() : raw);
    if (Number.isFinite(num)) {
      const scaled = num > 0 && num <= 1 ? num * 100 : num;
      return Math.round(Math.max(0, Math.min(100, scaled)));
    }
  }

  return 0;
}

function normalizeForecastDays(payload) {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.days)
    ? payload.days
    : Array.isArray(payload?.forecast)
    ? payload.forecast
    : Array.isArray(payload?.daily)
    ? payload.daily
    : Array.isArray(payload?.data?.days)
    ? payload.data.days
    : [];

  return rawList.slice(0, 7).map((item, idx) => {
    const rainyHoursCount = Array.isArray(item.rainy_hours)
      ? item.rainy_hours.length
      : Number(item.rainy_hours ?? item.rainyHours ?? 0);

    const hasRainyHours = Boolean(item.has_rainy_hours ?? rainyHoursCount > 0);
    const safeRainChance = parseRainPercent(item);
    const rawDateStr = String(item.date ?? item.date_label ?? item.dateLabel ?? '');

    return {
      id: item.date ?? item.day ?? idx,
      dayName:
        item.day_name ??
        item.dayName ??
        item.day ??
        item.label ??
        `Day ${idx + 1}`,
      dateLabel: item.date_label ?? item.dateLabel ?? item.date ?? '',
      rawDate: rawDateStr,
      condition: toWeatherCondition(
        item.condition ?? item.weather_condition,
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

export default function ForecastList({ city: cityProp, defaultExpanded = false }) {
  const { activeCity, preferences, now } = useAdlaw();
  const lang = preferences?.language ?? 'tl';
  const tempUnit = preferences?.units?.temp ?? 'C';

  const rawCity =
    typeof cityProp === 'string'
      ? cityProp
      : cityProp?.id || activeCity?.id || cityProp?.name || activeCity?.name || '';

  const cityId = toCitySlug(rawCity);

  const cityName =
    typeof cityProp === 'object' && cityProp?.name
      ? cityProp.name
      : activeCity?.name ?? cityId;

  const [days, setDays] = useState([]);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!cityId) return;
    let ignore = false;

    async function fetchCityForecast() {
      setLoading(true);
      setError(null);
      try {
        const data = await getForecast(cityId);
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
  }, [cityId, retryKey]);

  if (loading) {
    return <SkeletonDaily count={defaultExpanded ? 7 : 4} />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryKey((prev) => prev + 1)}
      />
    );
  }

  const visibleDays = expanded ? days : days.slice(0, 4);

  return (
    <section className="adlaw-card space-y-4 w-full min-w-0">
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
}