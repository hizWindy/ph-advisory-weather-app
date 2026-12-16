import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowsRightLeftIcon,
  CheckIcon,
  HomeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { DayKey, PlannerConfig, PlannerFilter } from '../types/adlaw';
import {
  DAY_ORDER,
  format12hTime,
  formatTemp,
  getCommuteAdvice,
  getDayLabel,
  getHourlyRainAtTime,
  getPayoAccuracyPct,
  getShortCityPayo,
} from '../utils/weatherHelpers';
import { WeatherIcon } from '../components/WeatherIcon';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import { RevealCard } from '../components/RevealCard';
import { buildManila7Days, getManilaDay } from '../utils/manilaTime';
import { SkeletonCard } from '../components/Skeleton';
import { OfflineTimeoutCard } from '../components/OfflineBanner';

export const PlannerView: React.FC = () => {
  const {
    activeCity,
    approvedCities,
    planner,
    savePlanner,
    updateDayPlanner,
    preferences,
    now,
    isLoading,
    offlineTimedOut,
    openLastSavedData,
  } = useAdlaw();

  const currentDayKey = DAY_ORDER[getManilaDay(now)];
  const initialDay = planner?.days?.[currentDayKey] ?? planner?.days?.mon;

  const [filter, setFilter] = useState<PlannerFilter>('7days');
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [draft, setDraft] = useState<PlannerConfig>(() =>
    JSON.parse(JSON.stringify(planner))
  );
  const [bulkAlis, setBulkAlis] = useState<string>(initialDay?.alisTime || '08:00');
  const [bulkUwi, setBulkUwi] = useState<string>(initialDay?.uwiTime || '17:00');
  const [savedNotice, setSavedNotice] = useState(false);

  const { language: lang, units } = preferences;

  // Keep draft synced with external planner changes, and sync bulk inputs when the active day changes
  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(planner)));
  }, [planner]);

  useEffect(() => {
    const activeDay = planner?.days?.[currentDayKey] ?? planner?.days?.mon;
    if (activeDay?.alisTime) setBulkAlis(activeDay.alisTime);
    if (activeDay?.uwiTime) setBulkUwi(activeDay.uwiTime);
  }, [currentDayKey]);

  const weekDays = useMemo(
    () => buildManila7Days(activeCity, lang, now, filter === 'yesterday'),
    [activeCity, lang, now, filter]
  );

  const forwardWeekDays = useMemo(
    () => buildManila7Days(activeCity, lang, now, false),
    [activeCity, lang, now]
  );

  const summaryStats = useMemo(() => {
    let enabledCount = 0;
    let rainRiskCount = 0;
    for (const d of forwardWeekDays) {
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
  }, [forwardWeekDays, planner, activeCity]);

  const filteredDays = useMemo(() => {
    if (filter === 'yesterday') {
      return weekDays.filter((d) => d.dayOffset === -1);
    }
    if (filter === 'today') {
      return weekDays.filter((d) => d.dayOffset === 0);
    }
    if (filter === 'upcoming') {
      return weekDays.filter((d) => d.dayOffset >= 1);
    }
    return forwardWeekDays;
  }, [weekDays, forwardWeekDays, filter]);

  if (offlineTimedOut) {
    return (
      <OfflineTimeoutCard lang={lang} onOpenLastSaved={openLastSavedData} />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  const cityNames = approvedCities.map((c) => c.name);
  const accuracyPct = getPayoAccuracyPct(activeCity);

  const toggleDraftDay = (d: DayKey) => {
    setDraft((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [d]: { ...prev.days[d], enabled: !prev.days[d].enabled },
      },
    }));
  };

  const handleBulkTime = (field: 'alisTime' | 'uwiTime', val: string) => {
    if (!val) return;
    if (field === 'alisTime') setBulkAlis(val);
    else setBulkUwi(val);

    setDraft((prev) => {
      const nextDays = { ...prev.days };
      let updatedAny = false;
      DAY_ORDER.forEach((d) => {
        if (nextDays[d]?.enabled) {
          nextDays[d] = { ...nextDays[d], [field]: val };
          updatedAny = true;
        }
      });
      // If no day is toggled on yet, still update today's dayKey so saving reflects it
      if (!updatedAny && nextDays[currentDayKey]) {
        nextDays[currentDayKey] = { ...nextDays[currentDayKey], [field]: val };
      }
      return { ...prev, days: nextDays };
    });
  };

  const handleDailyTimeChange = (
    dayKey: DayKey,
    field: 'alisTime' | 'uwiTime',
    val: string
  ) => {
    if (!val) return;
    updateDayPlanner(dayKey, { [field]: val });
    setDraft((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [dayKey]: { ...prev.days[dayKey], [field]: val },
      },
    }));
    if (dayKey === currentDayKey) {
      if (field === 'alisTime') setBulkAlis(val);
      else setBulkUwi(val);
    }
  };

  const handleSavePlannerForm = (e: React.FormEvent) => {
    e.preventDefault();
    const nextPlan: PlannerConfig = {
      ...draft,
      days: {
        ...draft.days,
        [currentDayKey]: {
          ...draft.days[currentDayKey],
          alisTime: bulkAlis || draft.days[currentDayKey]?.alisTime || '08:00',
          uwiTime: bulkUwi || draft.days[currentDayKey]?.uwiTime || '17:00',
        },
      },
    };
    savePlanner(nextPlan);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="type-25 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          Planner
        </h1>
        <p className="type-16 mt-1" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? 'Alis at uwi schedule na synced sa Dashboard mo'
            : 'Daily departure and return synced live to your Dashboard'}
        </p>
      </div>

      {/* Inline Interactive Planner Editor Form */}
      <RevealCard index={0} className="adlaw-card space-y-4">
        <form onSubmit={handleSavePlannerForm} className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'I-setup ang Biyahe' : 'Commute Planner'}
            </h2>
            {savedNotice && (
              <span
                className="px-2.5 py-0.5 rounded-[4px] type-16 font-bold"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                {lang === 'tl' ? 'Naka-save!' : 'Saved!'}
              </span>
            )}
          </div>

          {/* Select Days (Lun - Lin) */}
          <div className="space-y-2">
            <div
              className="type-16 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Mga Araw ng Biyahe' : 'Commute Days'}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {DAY_ORDER.map((d) => {
                const active = draft.days[d].enabled;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDraftDay(d)}
                    className="adlaw-focus min-h-[44px] px-2 rounded-[8px] type-16 font-bold inline-flex items-center justify-center gap-1 cursor-pointer border"
                    style={{
                      backgroundColor: active
                        ? 'var(--adlaw-cta)'
                        : 'var(--adlaw-tile)',
                      borderColor: active
                        ? 'var(--adlaw-cta)'
                        : 'var(--adlaw-border)',
                      color: active
                        ? 'var(--adlaw-ink-on-cta)'
                        : 'var(--adlaw-ink)',
                    }}
                  >
                    {active && <CheckIcon className="w-4 h-4 shrink-0" />}
                    <span>{getDayLabel(d, lang)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Literal Oras ng Alis & Oras ng Uwi */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="planner-alis-time"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Oras ng Alis' : 'Departure Time'}
              </label>
              <input
                id="planner-alis-time"
                type="time"
                value={bulkAlis}
                onChange={(e) => handleBulkTime('alisTime', e.target.value)}
                className="adlaw-time-input tabular-nums text-[#0d192b]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="planner-uwi-time"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Oras ng Uwi' : 'Return Time'}
              </label>
              <input
                id="planner-uwi-time"
                type="time"
                value={bulkUwi}
                onChange={(e) => handleBulkTime('uwiTime', e.target.value)}
                className="adlaw-time-input tabular-nums text-[#0d192b]"
              />
            </div>
          </div>

          {/* Commute Route Cities + Swap */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className="type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Ruta ng Biyahe' : 'Commute Route'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    originCity: p.destinationCity,
                    destinationCity: p.originCity,
                  }))
                }
                className="adlaw-btn-ghost -mr-2"
              >
                <ArrowsRightLeftIcon className="w-5 h-5" />
                <span>{lang === 'tl' ? 'Pagpalitin' : 'Swap'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="planner-origin-city"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {lang === 'tl' ? 'Mula sa' : 'From'}
                </label>
                <div className="relative">
                  <HomeIcon
                    className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  />
                  <select
                    id="planner-origin-city"
                    value={draft.originCity}
                    onChange={(e) =>
                      setDraft((p) => ({ ...p, originCity: e.target.value }))
                    }
                    className="adlaw-input pl-10"
                  >
                    {cityNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="planner-dest-city"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {lang === 'tl' ? 'Papunta sa' : 'Route City'}
                </label>
                <div className="relative">
                  <MapPinIcon
                    className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  />
                  <select
                    id="planner-dest-city"
                    value={draft.destinationCity}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        destinationCity: e.target.value,
                      }))
                    }
                    className="adlaw-input pl-10"
                  >
                    {cityNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="adlaw-btn-primary w-full">
            <CheckIcon className="w-5 h-5 shrink-0" />
            <span>{lang === 'tl' ? 'I-save ang plano' : 'Save plan'}</span>
          </button>
        </form>
      </RevealCard>

      {/* Ngayong Linggo Overview Strip */}
      <RevealCard index={1} className="adlaw-card space-y-4">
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
            {forwardWeekDays.length > 0
              ? `${forwardWeekDays[0].dateLabelTl} – ${forwardWeekDays[6].dateLabelTl}`
              : ''}
          </span>
        </div>

        <HorizontalScrollStrip
          ariaLabel={lang === 'tl' ? 'Ngayong linggo' : 'This week'}
          className="gap-2 pb-1"
        >
          {forwardWeekDays.map((d) => {
            const active = selectedDayOffset === d.dayOffset;
            return (
              <button
                key={d.dateLabelEn}
                type="button"
                onClick={() => setSelectedDayOffset(d.dayOffset)}
                className="adlaw-focus shrink-0 whitespace-nowrap w-[72px] py-3 px-2 rounded-[8px] flex flex-col items-center gap-1.5 cursor-pointer border"
                style={{
                  backgroundColor: active
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-tile)',
                  borderColor: active
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-border)',
                  color: active
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
                }}
              >
                <span className="type-16 font-bold">
                  {d.dayOffset === 0
                    ? lang === 'tl'
                      ? 'Ngayon'
                      : 'Today'
                    : lang === 'tl'
                    ? d.dayShortTl
                    : d.dayShortEn}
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
            ? `${summaryStats.rainRiskCount} sa ${summaryStats.enabledCount} araw na may biyahe ang may chance ng ulan sa alis o uwi.`
            : `${summaryStats.rainRiskCount} of ${summaryStats.enabledCount} commute days have a chance of rain on departure or return.`}
        </p>
      </RevealCard>

      {/* Externally Labeled 44px Filter Dropdown */}
      <div className="space-y-2">
        <label
          htmlFor="planner-filter-select"
          className="block type-16 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? 'Ipakita' : 'Filter Days'}
        </label>
        <select
          id="planner-filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value as PlannerFilter)}
          className="adlaw-input"
        >
          <option value="7days">
            {lang === 'tl' ? '7 Days (Lahat)' : '7 Days'}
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
        {filteredDays.map((d, idx) => {
          const dayCfg = planner.days[d.dayKey];
          const alis = getHourlyRainAtTime(activeCity, dayCfg.alisTime);
          const uwi = getHourlyRainAtTime(activeCity, dayCfg.uwiTime);
          const isToday = d.dayOffset === 0;
          const isSelected = d.dayOffset === selectedDayOffset;

          return (
            <RevealCard
              key={`${d.dayOffset}-${d.dateLabelEn}`}
              index={idx}
              className="adlaw-card space-y-4"
              style={{
                borderColor:
                  isToday || isSelected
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
                    {d.dayOffset === -1
                      ? lang === 'tl'
                        ? `Kahapon · ${d.dayFullTl}`
                        : `Yesterday · ${d.dayFullEn}`
                      : lang === 'tl'
                      ? d.dayFullTl
                      : d.dayFullEn}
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
                      className="px-3 py-1 rounded-[8px] type-16 font-bold"
                      style={{
                        backgroundColor: 'var(--adlaw-cta)',
                        color: 'var(--adlaw-ink-on-cta)',
                      }}
                    >
                      {lang === 'tl' ? 'Ngayon' : 'Today'}
                    </span>
                  )}
                  <span
                    className="px-2.5 py-1 rounded-[8px] type-16 font-bold tabular-nums border"
                    style={{
                      backgroundColor: 'var(--adlaw-tile)',
                      borderColor: 'var(--adlaw-border)',
                      color: 'var(--adlaw-ink)',
                    }}
                  >
                    {accuracyPct}%
                  </span>
                  <WeatherIcon condition={d.condition} size={24} />
                </div>
              </div>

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
                      handleDailyTimeChange(d.dayKey, 'alisTime', e.target.value)
                    }
                    className="adlaw-time-input tabular-nums text-[#0d192b]"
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
                      handleDailyTimeChange(d.dayKey, 'uwiTime', e.target.value)
                    }
                    className="adlaw-time-input tabular-nums text-[#0d192b]"
                  />
                  <div
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {format12hTime(dayCfg.uwiTime)}
                  </div>
                </div>
              </div>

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
                    ? 'Walang naka-schedule na biyahe sa araw na ito.'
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
            </RevealCard>
          );
        })}
      </div>
    </div>
  );
};