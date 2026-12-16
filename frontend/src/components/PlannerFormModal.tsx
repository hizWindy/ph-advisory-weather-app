import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowsRightLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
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
  const { planner, savePlanner, preferences, approvedCities } = useAdlaw();
  const lang = preferences.language;

  const [draft, setDraft] = useState<PlannerConfig>(() =>
    JSON.parse(JSON.stringify(planner))
  );
  const [bulkAlis, setBulkAlis] = useState(planner.days.mon.alisTime);
  const [bulkUwi, setBulkUwi] = useState(planner.days.mon.uwiTime);
  const [perDayOpen, setPerDayOpen] = useState(false);

  const cityNames = approvedCities.map((c) => c.name);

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
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed lg:absolute inset-0 z-50 flex flex-col justify-end lg:justify-center lg:items-center p-3 lg:p-6"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 45%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-label="Planner form"
        initial={{ y: 36, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 36, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[88dvh] rounded-[12px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        <div className="scroll-y no-scrollbar p-6 space-y-6 flex-1 min-h-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                className="type-25 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'I-edit ang Planner' : 'Edit Planner'}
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
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div
                className="type-20 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Mga Araw (Lun–Lin)' : 'Days (Mon–Sun)'}
              </div>
              <button
                type="button"
                onClick={selectMonFri}
                className="adlaw-btn-ghost px-1"
              >
                {lang === 'tl' ? 'Lun–Biy' : 'Mon–Fri'}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {DAY_ORDER.map((d) => {
                const active = draft.days[d].enabled;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDay(d)}
                    className="adlaw-focus min-h-[44px] px-2 rounded-[8px] type-16 font-bold inline-flex items-center justify-center gap-1 cursor-pointer border"
                    style={{
                      backgroundColor: active
                        ? 'var(--adlaw-cta)'
                        : 'transparent',
                      borderColor: active
                        ? 'var(--adlaw-cta)'
                        : 'var(--adlaw-border-strong)',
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

          <div className="space-y-3">
            <div
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Oras ng Biyahe' : 'Commute Times'}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="modal-bulk-alis"
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Alis' : 'Departure'}
                </label>
                <input
                  id="modal-bulk-alis"
                  type="time"
                  value={bulkAlis}
                  onChange={(e) =>
                    handleBulkTimeChange('alisTime', e.target.value)
                  }
                  className="adlaw-time-input tabular-nums text-[#0d192b]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="modal-bulk-uwi"
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Uwi' : 'Return'}
                </label>
                <input
                  id="modal-bulk-uwi"
                  type="time"
                  value={bulkUwi}
                  onChange={(e) =>
                    handleBulkTimeChange('uwiTime', e.target.value)
                  }
                  className="adlaw-time-input tabular-nums text-[#0d192b]"
                />
              </div>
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
                      <input
                        aria-label={`${getDayLabel(d, lang)} Alis`}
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
                        className="adlaw-time-input tabular-nums text-[#0d192b]"
                      />
                      <input
                        aria-label={`${getDayLabel(d, lang)} Uwi`}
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
                        className="adlaw-time-input tabular-nums text-[#0d192b]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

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
                htmlFor="modal-route-origin"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Aalis mula sa' : 'Departing from'}
              </label>
              <div className="relative">
                <HomeIcon
                  className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <select
                  id="modal-route-origin"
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
                htmlFor="modal-route-destination"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Papunta sa' : 'Going to'}
              </label>
              <div className="relative">
                <MapPinIcon
                  className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <select
                  id="modal-route-destination"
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

        <div
          className="p-4 border-t flex items-center justify-between gap-4 shrink-0"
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
