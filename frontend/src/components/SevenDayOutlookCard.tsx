import React, { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { buildManila7Days } from '../utils/manilaTime';
import { formatTemp } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { SkeletonDaily } from './Skeleton';

interface SevenDayOutlookCardProps {
  defaultExpanded?: boolean;
  compact?: boolean;
}

export const SevenDayOutlookCard: React.FC<SevenDayOutlookCardProps> = ({
  defaultExpanded = false,
  compact = false,
}) => {
  const { activeCity, preferences, now, isLoading } = useAdlaw();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const { language: lang, units } = preferences;

  if (isLoading) {
    return <SkeletonDaily count={defaultExpanded ? 7 : 3} />;
  }

  const sevenDays = buildManila7Days(activeCity, lang, now);
  const visibleDays = expanded ? sevenDays : sevenDays.slice(0, 4);

  return (
    <section className={compact ? 'space-y-3' : 'adlaw-card space-y-4'}>
      <div className="flex items-center justify-between gap-2">
        <h2
          className="type-20 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? '7-araw na tanaw' : '7-day outlook'}
        </h2>
        <span
          className="type-16 tabular-nums"
          style={{ color: 'var(--adlaw-ink-muted)' }}
        >
          {activeCity.name}
        </span>
      </div>

      <div className="space-y-1.5">
        {visibleDays.map((d, idx) => {
          const isToday = idx === 0;
          const dayLabel = isToday
            ? lang === 'tl'
              ? 'Ngayon'
              : 'Today'
            : idx === 1
            ? lang === 'tl'
              ? 'Bukas'
              : 'Tomorrow'
            : lang === 'tl'
            ? d.dayShortTl
            : d.dayShortEn;

          return (
            <div
              key={d.dateLabelEn}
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
              <div className="min-w-0 w-28 shrink-0">
                <div className="type-16 font-bold truncate">{dayLabel}</div>
                <div
                  className="type-16 tabular-nums truncate"
                  style={{
                    color: isToday
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink-muted)',
                  }}
                >
                  {lang === 'tl' ? d.dateLabelTl : d.dateLabelEn}
                </div>
              </div>

              <div className="flex items-center gap-2 tabular-nums">
                <WeatherIcon condition={d.condition} size={20} />
                <span className="type-16 font-medium">{d.rainProb}%</span>
              </div>

              <span className="type-16 font-bold tabular-nums shrink-0">
                {formatTemp(d.lowC, units.temp)}/{formatTemp(d.highC, units.temp)}
              </span>
            </div>
          );
        })}
      </div>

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
    </section>
  );
};
