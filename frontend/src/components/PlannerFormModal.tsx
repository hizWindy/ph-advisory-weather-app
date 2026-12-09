import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowsRightLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  HomeIcon,
  MapPinIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { DayKey, PlannerConfig } from '../types/adlaw';
import { DAY_ORDER, getDayLabel } from '../utils/weatherHelpers';

interface PlannerFormModalProps {
  onClose: () => void;
}

export const PlannerFormModal: React.FC<PlannerFormModalProps> = ({
  onClose,
}) => {
  const { planner, savePlanner, preferences, cities } = useAdlaw();
  const lang = preferences.language;

  const [draft, setDraft] = useState<PlannerConfig>(() =>
    JSON.parse(JSON.stringify(planner))
  );
  const [bulkAlis, setBulkAlis] = useState(planner.days.mon.alisTime);
  const [bulkUwi, setBulkUwi] = useState(planner.days.mon.uwiTime);
  const [perDayOpen, setPerDayOpen] = useState(false);

  const cityNames = cities.slice(0, 30).map((c) => c.name);

  const toggleDay = (d: DayKey) => {
    setDraft((prev) => ({
      ...prev,
      days: {
        ...prev.days,
        [d]: { ...prev.days[d], enabled: !prev.days[d].enabled },
      },
    }));
  };

  const selectMonFri = () => {
    setDraft((prev) => {
      const next = { ...prev.days };
      DAY_ORDER.forEach((d) => {
        next[d] = { ...next[d], enabled: d !== 'sat' && d !== 'sun' };
      });
      return { ...prev, days: next };
    });
  };

  const selectAll = () => {
    setDraft((prev) => {
      const next = { ...prev.days };
      DAY_ORDER.forEach((d) => {
        next[d] = { ...next[d], enabled: true };
      });
      return { ...prev, days: next };
    });
  };

  const clearAll = () => {
    setDraft((prev) => {
      const next = { ...prev.days };
      DAY_ORDER.forEach((d) => {
        next[d] = { ...next[d], enabled: false };
      });
      return { ...prev, days: next };
    });
  };

  const handleBulkTimeChange = (field: 'alisTime' | 'uwiTime', val: string) => {
    if (field === 'alisTime') setBulkAlis(val);
    else setBulkUwi(val);
    setDraft((prev) => {
      const next = { ...prev.days };
      DAY_ORDER.forEach((d) => {
        if (next[d].enabled) {
          next[d] = { ...next[d], [field]: val };
        }
      });
      return { ...prev, days: next };
    });
  };

  const swapRoute = () => {
    setDraft((prev) => ({
      ...prev,
      originCity: prev.destinationCity,
      destinationCity: prev.originCity,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePlanner(draft);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex flex-col justify-end p-2 pt-8"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 45%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-label="Planner form"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-full rounded-[32px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        {/* Scrollable body */}
        <div className="scroll-y no-scrollbar p-6 space-y-6 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                className="type-25 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Planner form' : 'Planner form'}
              </h2>
              <p
                className="type-16 mt-1"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl'
                  ? 'Itakda ang lingguhang alis at uwi mo.'
                  : 'Set your weekly departure and return times.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'tl' ? 'Isara' : 'Close'}
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Aling mga araw? */}
          <div className="space-y-3">
            <div
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Aling mga araw?' : 'Which days?'}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DAY_ORDER.map((d) => {
                const active = draft.days[d].enabled;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className="adlaw-focus min-h-[44px] px-2 rounded-xl type-16 font-bold inline-flex items-center justify-center gap-1 cursor-pointer border transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--adlaw-cta)'
                        : 'transparent',
                      borderColor: active
                        ? 'var(--adlaw-ink)'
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

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={selectMonFri}
                className="adlaw-btn-ghost px-1"
              >
                {lang === 'tl' ? 'Piliin Lun–Biy' : 'Select Mon–Fri'}
              </button>
              <button
                type="button"
                onClick={selectAll}
                className="adlaw-btn-ghost px-1"
              >
                {lang === 'tl' ? 'Piliin lahat' : 'Select all'}
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="adlaw-btn-ghost px-1"
              >
                {lang === 'tl' ? 'Alisin lahat' : 'Clear all'}
              </button>
            </div>
          </div>

          {/* Oras ng biyahe */}
          <div className="space-y-3">
            <div
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Oras ng biyahe' : 'Commute times'}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="bulk-alis-time"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Alis' : 'Departure'}
                </label>
                <input
                  id="bulk-alis-time"
                  type="time"
                  value={bulkAlis}
                  onChange={(e) =>
                    handleBulkTimeChange('alisTime', e.target.value)
                  }
                  className="adlaw-input tabular-nums"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="bulk-uwi-time"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Uwi' : 'Return'}
                </label>
                <input
                  id="bulk-uwi-time"
                  type="time"
                  value={bulkUwi}
                  onChange={(e) =>
                    handleBulkTimeChange('uwiTime', e.target.value)
                  }
                  className="adlaw-input tabular-nums"
                />
              </div>
            </div>

            <div
              className="flex items-center gap-2 type-16"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              <ClockIcon className="w-5 h-5 shrink-0" />
              <span>
                {lang === 'tl'
                  ? 'Ilalapat sa bawat napiling araw.'
                  : 'Applied to each selected day.'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setPerDayOpen((v) => !v)}
              className="adlaw-btn-ghost -ml-2"
            >
              <span>
                {lang === 'tl'
                  ? 'Itakda kada araw (Lun–Lin)'
                  : 'Customize per day (Mon–Sun)'}
              </span>
              {perDayOpen ? (
                <ChevronUpIcon className="w-5 h-5" />
              ) : (
                <ChevronDownIcon className="w-5 h-5" />
              )}
            </button>

            {perDayOpen && (
              <div className="space-y-3 pt-1">
                {DAY_ORDER.map((d) => (
                  <div
                    key={d}
                    className="adlaw-tile p-3 space-y-2 border"
                    style={{ borderColor: 'var(--adlaw-border)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="type-16 font-bold"
                        style={{ color: 'var(--adlaw-ink)' }}
                      >
                        {getDayLabel(d, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDay(d)}
                        className="adlaw-btn-ghost min-h-[44px]"
                      >
                        {draft.days[d].enabled
                          ? lang === 'tl'
                            ? 'Aktibo'
                            : 'Active'
                          : lang === 'tl'
                          ? 'Walang biyahe'
                          : 'Off'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label
                          htmlFor={`alis-${d}`}
                          className="block type-16"
                          style={{ color: 'var(--adlaw-ink-muted)' }}
                        >
                          {lang === 'tl' ? 'Alis' : 'Depart'}
                        </label>
                        <input
                          id={`alis-${d}`}
                          type="time"
                          value={draft.days[d].alisTime}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              days: {
                                ...prev.days,
                                [d]: { ...prev.days[d], alisTime: e.target.value },
                              },
                            }))
                          }
                          className="adlaw-input tabular-nums"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`uwi-${d}`}
                          className="block type-16"
                          style={{ color: 'var(--adlaw-ink-muted)' }}
                        >
                          {lang === 'tl' ? 'Uwi' : 'Return'}
                        </label>
                        <input
                          id={`uwi-${d}`}
                          type="time"
                          value={draft.days[d].uwiTime}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              days: {
                                ...prev.days,
                                [d]: { ...prev.days[d], uwiTime: e.target.value },
                              },
                            }))
                          }
                          className="adlaw-input tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ruta */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div
                className="type-20 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Ruta' : 'Route'}
              </div>
              <button
                type="button"
                onClick={swapRoute}
                className="adlaw-btn-ghost -mr-2"
              >
                <ArrowsRightLeftIcon className="w-5 h-5" />
                <span>
                  {lang === 'tl' ? 'Pagpalitin ang ruta' : 'Swap route'}
                </span>
              </button>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="route-origin"
                className="block type-16 font-medium"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Aalis mula sa' : 'Departing from'}
              </label>
              <div className="relative">
                <HomeIcon
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <input
                  id="route-origin"
                  list="adlaw-route-cities"
                  value={draft.originCity}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, originCity: e.target.value }))
                  }
                  className="adlaw-input pl-12"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="route-destination"
                className="block type-16 font-medium"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Papunta sa' : 'Going to'}
              </label>
              <div className="relative">
                <MapPinIcon
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <input
                  id="route-destination"
                  list="adlaw-route-cities"
                  value={draft.destinationCity}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      destinationCity: e.target.value,
                    }))
                  }
                  className="adlaw-input pl-12"
                />
              </div>
            </div>

            <datalist id="adlaw-route-cities">
              {cityNames.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Sticky Footer */}
        <div
          className="p-4 border-t flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="adlaw-btn-ghost shrink-0"
          >
            {lang === 'tl' ? 'Kanselahin' : 'Cancel'}
          </button>
          <button type="submit" className="adlaw-btn-primary flex-1">
            <CheckIcon className="w-5 h-5 shrink-0" />
            <span>{lang === 'tl' ? 'I-save ang plano' : 'Save plan'}</span>
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};
