import React, { useEffect, useState } from 'react';
import { getForecast } from '../api';
import { useAdlaw } from '../context/AdlawContext';
import { formatTemp } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { SkeletonDaily } from './Skeleton';
import { ErrorState } from './ErrorState';

function normalizeForecastDays(payload) {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.days)
    ? payload.days
    : Array.isArray(payload?.forecast)
    ? payload.forecast
    : Array.isArray(payload?.daily)
    ? payload.daily
    : [];

  return rawList.slice(0, 7).map((item, idx) => {
    const rainyHoursCount = Array.isArray(item.rainy_hours)
      ? item.rainy_hours.length
      : Number(item.rainy_hours ?? item.rainyHours ?? 0);

    return {
      id: item.date ?? item.day ?? idx,
      dayName:
        item.day_name ??
        item.dayName ??
        item.day ??
        item.label ??
        `Day ${idx + 1}`,
      dateLabel: item.date_label ?? item.dateLabel ?? item.date ?? '',
      highC: Number(item.high ?? item.high_c ?? item.highC ?? item.temp_max ?? 0),
      lowC: Number(item.low ?? item.low_c ?? item.lowC ?? item.temp_min ?? 0),
      rainChance: Math.round(
        Number(
          item.rain_chance ??
            item.rainChance ??
            item.rain_prob ??
            item.rainProb ??
            item.pop ??
            0
        )
      ),
      hasRainyHours: Boolean(item.has_rainy_hours ?? rainyHoursCount > 0),
    };
  });
}

export default function ForecastList({ city: cityProp }) {
  const { activeCity, preferences } = useAdlaw();
  const lang = preferences?.language ?? 'en';
  const tempUnit = preferences?.units?.temp ?? 'C';

  // Supports either a direct `city` prop (string ID or city object) or `activeCity` from context
  const cityId =
    typeof cityProp === 'string'
      ? cityProp
      : cityProp?.id ?? activeCity?.id ?? '';

  const cityName =
    typeof cityProp === 'object' && cityProp?.name
      ? cityProp.name
      : activeCity?.name ?? cityId;

  const [days, setDays] = useState([]);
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
    return <SkeletonDaily count={7} />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => setRetryKey((prev) => prev + 1)}
      />
    );
  }

  return (
    <section className="adlaw-card space-y-3 w-full max-w-[360px] mx-auto">
      <div className="flex items-center justify-between gap-2">
        <h2
          className="type-20 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? '7-araw na tanaw' : '7-day forecast'}
        </h2>
        {cityName && (
          <span
            className="type-16 tabular-nums truncate"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {cityName}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {days.map((d, idx) => {
          const isToday = idx === 0;

          return (
            <div
              key={d.id}
              data-today={isToday ? 'true' : 'false'}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] border"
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
              {/* Day name */}
              <div className="min-w-0 w-24 shrink-0">
                <div className="type-16 font-bold truncate">{d.dayName}</div>
                {d.dateLabel && (
                  <div
                    className="text-xs tabular-nums truncate"
                    style={{
                      color: isToday
                        ? 'var(--adlaw-ink-on-cta)'
                        : 'var(--adlaw-ink-muted)',
                    }}
                  >
                    {d.dateLabel}
                  </div>
                )}
              </div>

              {/* Rain icon (only when day has rainy hours) + rain chance */}
              <div className="flex items-center justify-end gap-1.5 w-16 shrink-0 tabular-nums">
                {d.hasRainyHours ? (
                  <WeatherIcon condition="rainy" size={20} />
                ) : (
                  <span className="w-5 h-5 inline-block" aria-hidden="true" />
                )}
                <span className="type-16 font-medium">{d.rainChance}%</span>
              </div>

              {/* Low / High temperatures */}
              <span className="type-16 font-bold tabular-nums shrink-0 text-right">
                {formatTemp(d.lowC, tempUnit)}/{formatTemp(d.highC, tempUnit)}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}