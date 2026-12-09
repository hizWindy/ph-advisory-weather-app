import React, { useMemo, useState } from 'react';
import { PencilSquareIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { PlannerFilter } from '../types/adlaw';
import {
  format12hTime,
  formatTemp,
  getCommuteAdvice,
  getHourlyRainAtTime,
  getShortCityPayo,
} from '../utils/weatherHelpers';
import { WeatherIcon } from '../components/WeatherIcon';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';

export const PlannerView: React.FC = () => {
  const {
    activeCity,
    planner,
    updateDayPlanner,
    preferences,
    setIsPlannerFormOpen,
  } = useAdlaw();

  const [filter, setFilter] = useState<PlannerFilter>('7days');
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);

  const { language: lang, units } = preferences;

  const weekDays = useMemo(
    () => activeCity.daily.filter((d) => d.dayOffset >= 0).slice(0, 7),
    [activeCity]
  );

  // Commute risk summary across enabled days
  const summaryStats = useMemo(() => {
    let enabledCount = 0;
    let rainRiskCount = 0;
    for (const d of weekDays) {
      const cfg = planner.days[d.dayKey];
      if (!cfg?.enabled) continue;
      enabledCount++;
      const alis = getHourlyRainAtTime(activeCity, cfg.alisTime);
      const uwi = getHourlyRainAtTime(activeCity, cfg.uwiTime);
      if (Math.max(alis.rainProb, uwi.rainProb, d.rainProb) >= 40) {
        rainRiskCount++;
      }
    }
    return { enabledCount, rainRiskCount };
  }, [weekDays, planner, activeCity]);

  const filteredDays = useMemo(() => {
    if (filter === 'yesterday') {
      return activeCity.daily.filter((d) => d.dayOffset === -1);
    }
    if (filter === 'today') {
      return activeCity.daily.filter((d) => d.dayOffset === 0);
    }
    if (filter === 'upcoming') {
      return activeCity.daily.filter((d) => d.dayOffset >= 1);
    }
    return weekDays;
  }, [activeCity, filter, weekDays]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="type-25 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          Planner
        </h1>
        <p className="type-16 mt-1" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? 'Alis at uwi mo araw-araw, may payo sa ulan'
            : 'Daily departure and return with rain advice'}
        </p>
      </div>

      {/* Ngayong linggo card */}
      <section className="adlaw-card space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            className="type-20 font-bold"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? 'Ngayong linggo' : 'This week'}
          </h2>
          <span
            className="type-16 tabular-nums"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {lang === 'tl' ? 'Dis 7–13' : 'Dec 7–13'}
          </span>
        </div>

        {/* Horizontal scrollable 7-day strip */}
        <HorizontalScrollStrip
          ariaLabel={lang === 'tl' ? 'Ngayong linggo' : 'This week'}
          className="gap-2 pb-1"
        >
          {weekDays.map((d) => {
            const active = selectedDayOffset === d.dayOffset;
            return (
              <button
                key={d.dateLabelEn}
                type="button"
                onClick={() => setSelectedDayOffset(d.dayOffset)}
                className="adlaw-focus shrink-0 whitespace-nowrap w-[68px] py-3 px-2 rounded-2xl flex flex-col items-center gap-1.5 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--adlaw-cta)'
                    : 'transparent',
                  color: active
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
                }}
              >
                <span className="type-16 font-bold">
                  {lang === 'tl' ? d.dayShortTl : d.dayShortEn}
                </span>
                <span className="type-16 tabular-nums">{d.dayNum}</span>
                <WeatherIcon condition={d.condition} size={22} />
                <span className="type-16 font-bold tabular-nums">
                  {d.rainProb}%
                </span>
              </button>
            );
          })}
        </HorizontalScrollStrip>

        <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl'
            ? `${summaryStats.rainRiskCount} sa ${summaryStats.enabledCount} araw na may biyahe ang may tsansa ng ulan sa alis o uwi.`
            : `${summaryStats.rainRiskCount} of ${summaryStats.enabledCount} commute days have a chance of rain on departure or return.`}
        </p>

        <button
          type="button"
          onClick={() => setIsPlannerFormOpen(true)}
          className="adlaw-btn-primary w-full"
        >
          <PencilSquareIcon className="w-5 h-5 shrink-0" />
          <span>
            {lang === 'tl' ? 'Punan ang Planner form' : 'Fill out Planner form'}
          </span>
        </button>
      </section>

      {/* Externally labeled 44px filter dropdown */}
      <div className="space-y-2">
        <label
          htmlFor="planner-filter-select"
          className="block type-16 font-medium"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? 'Ipakita' : 'Show'}
        </label>
        <select
          id="planner-filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value as PlannerFilter)}
          className="adlaw-input"
        >
          <option value="7days">
            {lang === 'tl' ? '7 Araw' : '7 Days'}
          </option>
          <option value="yesterday">
            {lang === 'tl' ? 'Kahapon' : 'Yesterday'}
          </option>
          <option value="today">
            {lang === 'tl' ? 'Ngayon' : 'Today'}
          </option>
          <option value="upcoming">
            {lang === 'tl' ? 'Susunod na mga Araw' : 'Upcoming Days'}
          </option>
        </select>
      </div>

      {/* Daily Commute + Full Daily Payo Cards */}
      <div className="space-y-4">
        {filteredDays.map((d) => {
          const dayCfg = planner.days[d.dayKey];
          const alis = getHourlyRainAtTime(activeCity, dayCfg.alisTime);
          const uwi = getHourlyRainAtTime(activeCity, dayCfg.uwiTime);
          const isToday = d.dayOffset === 0;
          const isSelected = d.dayOffset === selectedDayOffset;

          return (
            <section
              key={`${d.dayOffset}-${d.dateLabelEn}`}
              className="adlaw-card space-y-4"
              style={{
                borderColor: isSelected
                  ? 'var(--adlaw-border-strong)'
                  : 'var(--adlaw-border)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3
                    className="type-20 font-bold"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {lang === 'tl' ? d.dayFullTl : d.dayFullEn}
                  </h3>
                  <p
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl' ? d.dateLabelTl : d.dateLabelEn} ·{' '}
                    {formatTemp(d.lowC, units.temp)}/
                    {formatTemp(d.highC, units.temp)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isToday && (
                    <span
                      className="px-3 py-1 rounded-xl border type-16 font-bold"
                      style={{
                        backgroundColor: 'var(--adlaw-cta)',
                        borderColor: 'var(--adlaw-ink)',
                        color: 'var(--adlaw-ink-on-cta)',
                      }}
                    >
                      {lang === 'tl' ? 'Ngayon' : 'Today'}
                    </span>
                  )}
                  <WeatherIcon condition={d.condition} size={24} />
                </div>
              </div>

              {/* Literal Alis & Uwi Time Configuration per day */}
              <div className="grid grid-cols-2 gap-2">
                <div className="adlaw-tile space-y-1">
                  <label
                    htmlFor={`day-alis-${d.dayOffset}`}
                    className="block type-16 font-medium"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl' ? 'Alis' : 'Depart'} · {alis.rainProb}%
                  </label>
                  <input
                    id={`day-alis-${d.dayOffset}`}
                    type="time"
                    value={dayCfg.alisTime}
                    onChange={(e) =>
                      updateDayPlanner(d.dayKey, { alisTime: e.target.value })
                    }
                    className="adlaw-input tabular-nums"
                  />
                  <div
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {format12hTime(dayCfg.alisTime)}
                  </div>
                </div>

                <div className="adlaw-tile space-y-1">
                  <label
                    htmlFor={`day-uwi-${d.dayOffset}`}
                    className="block type-16 font-medium"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {lang === 'tl' ? 'Uwi' : 'Return'} · {uwi.rainProb}%
                  </label>
                  <input
                    id={`day-uwi-${d.dayOffset}`}
                    type="time"
                    value={dayCfg.uwiTime}
                    onChange={(e) =>
                      updateDayPlanner(d.dayKey, { uwiTime: e.target.value })
                    }
                    className="adlaw-input tabular-nums"
                  />
                  <div
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {format12hTime(dayCfg.uwiTime)}
                  </div>
                </div>
              </div>

              {/* Commute & Full Daily Payo */}
              <div className="space-y-2">
                <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
                  {dayCfg.enabled
                    ? getCommuteAdvice(
                        Math.max(alis.rainProb, uwi.rainProb),
                        uwi.rainProb >= alis.rainProb
                          ? dayCfg.uwiTime
                          : dayCfg.alisTime,
                        planner.destinationCity,
                        lang,
                        uwi.rainProb >= alis.rainProb
                      )
                    : lang === 'tl'
                    ? 'Walang naka-iskedyul na biyahe sa araw na ito.'
                    : 'No commute scheduled for this day.'}
                </p>
                <p
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {getShortCityPayo(
                    {
                      ...activeCity,
                      rainProb: d.rainProb,
                      tempC: d.highC,
                      feelsLikeC: d.highC + 3,
                    },
                    units,
                    lang
                  )}
                </p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
