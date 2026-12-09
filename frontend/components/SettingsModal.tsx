import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckIcon,
  LanguageIcon,
  MapPinIcon,
  MoonIcon,
  ViewfinderCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { ToggleRow } from './FormControls';
import { UserPreferences } from '../types/adlaw';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const {
    preferences,
    updatePreferences,
    makeHomeCity,
    cities,
    locateNearestCity,
    planner,
    savePlanner,
  } = useAdlaw();

  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [gpsStatus, setGpsStatus] = useState('');
  const lang = draft.language;

  const handleGpsToggle = async () => {
    const next = !draft.gpsAutoLocation;
    setDraft((p) => ({ ...p, gpsAutoLocation: next }));
    if (next) {
      setGpsStatus(lang === 'tl' ? 'Kinukuha ang lokasyon...' : 'Locating...');
      const nearest = await locateNearestCity();
      if (nearest) {
        setDraft((p) => ({ ...p, homeCityId: nearest.id }));
        setGpsStatus(
          lang === 'tl'
            ? `Nahanap: ${nearest.name}`
            : `Found: ${nearest.name}`
        );
      }
    } else {
      setGpsStatus('');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePreferences(draft);
    makeHomeCity(draft.homeCityId);
    // Sync default commute times to planner weekdays if modified
    if (
      draft.defaultAlisTime !== preferences.defaultAlisTime ||
      draft.defaultUwiTime !== preferences.defaultUwiTime
    ) {
      const nextDays = { ...planner.days };
      (Object.keys(nextDays) as (keyof typeof nextDays)[]).forEach((k) => {
        nextDays[k] = {
          ...nextDays[k],
          alisTime: draft.defaultAlisTime,
          uwiTime: draft.defaultUwiTime,
        };
      });
      savePlanner({ ...planner, days: nextDays });
    }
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
        aria-label="Settings"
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
        <div className="scroll-y no-scrollbar p-6 space-y-4 flex-1">
          <div className="flex items-center justify-between gap-4">
            <h2
              className="type-25 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              Settings
            </h2>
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

          {/* Display at wika card */}
          <div
            className="rounded-3xl p-5 border space-y-3"
            style={{
              backgroundColor: 'var(--adlaw-surface)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Display at wika' : 'Display and language'}
            </h3>

            <ToggleRow
              id="settings-dark-mode"
              icon={<MoonIcon className="w-6 h-6" />}
              title="Dark mode"
              subtitle={
                lang === 'tl'
                  ? 'Awtomatikong naka-on mula 6 PM'
                  : 'Turns on automatically from 6 PM'
              }
              checked={draft.darkMode}
              onToggle={() => {
                const nextDark = !draft.darkMode;
                setDraft((p) => ({
                  ...p,
                  darkMode: nextDark,
                  darkModeAuto: false,
                }));
                updatePreferences({ darkMode: nextDark, darkModeAuto: false });
              }}
            />

            <ToggleRow
              id="settings-language"
              icon={<LanguageIcon className="w-6 h-6" />}
              title={lang === 'tl' ? 'Wikang Tagalog' : 'Tagalog language'}
              subtitle={
                lang === 'tl'
                  ? 'Tagalog ang payo at mga label'
                  : 'Advice and labels in Tagalog'
              }
              checked={draft.language === 'tl'}
              onToggle={() => {
                const nextLang = draft.language === 'tl' ? 'en' : 'tl';
                setDraft((p) => ({ ...p, language: nextLang }));
                updatePreferences({ language: nextLang });
              }}
            />

            <ToggleRow
              id="settings-gps"
              icon={<ViewfinderCircleIcon className="w-6 h-6" />}
              title="GPS Auto-Location"
              subtitle={
                gpsStatus ||
                (lang === 'tl'
                  ? 'Gamitin ang GPS para sa pinakamalapit na lungsod'
                  : 'Use GPS for the nearest city')
              }
              checked={draft.gpsAutoLocation}
              onToggle={handleGpsToggle}
            />
          </div>

          {/* Profile at lokasyon card */}
          <div
            className="rounded-3xl p-5 border space-y-4"
            style={{
              backgroundColor: 'var(--adlaw-surface)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Profile at lokasyon' : 'Profile and location'}
            </h3>

            <div className="space-y-1">
              <label
                htmlFor="settings-name"
                className="block type-16 font-medium"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Pangalan' : 'Name'}
              </label>
              <input
                id="settings-name"
                type="text"
                value={draft.name}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, name: e.target.value }))
                }
                placeholder={lang === 'tl' ? 'Hal. Juan' : 'e.g. Juan'}
                className="adlaw-input"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="settings-home-city"
                className="block type-16 font-medium"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                Home city
              </label>
              <div className="relative">
                <MapPinIcon
                  className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <select
                  id="settings-home-city"
                  value={draft.homeCityId}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, homeCityId: e.target.value }))
                  }
                  className="adlaw-input pl-12"
                >
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.province})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Synced Unit Toggles */}
            <div className="space-y-2">
              <div
                className="type-16 font-medium"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Mga unit' : 'Units'}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* Temp unit */}
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      units: {
                        ...p.units,
                        temp: p.units.temp === 'C' ? 'F' : 'C',
                      },
                    }))
                  }
                  className="adlaw-focus min-h-[44px] px-3 rounded-xl border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-tile)',
                    borderColor: 'var(--adlaw-border-strong)',
                    color: 'var(--adlaw-ink)',
                  }}
                >
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>°{draft.units.temp}</span>
                </button>

                {/* Wind unit */}
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      units: {
                        ...p.units,
                        wind: p.units.wind === 'kmh' ? 'mph' : 'kmh',
                      },
                    }))
                  }
                  className="adlaw-focus min-h-[44px] px-3 rounded-xl border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-tile)',
                    borderColor: 'var(--adlaw-border-strong)',
                    color: 'var(--adlaw-ink)',
                  }}
                >
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>{draft.units.wind === 'kmh' ? 'km/h' : 'mph'}</span>
                </button>

                {/* Pressure unit */}
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      units: {
                        ...p.units,
                        pressure:
                          p.units.pressure === 'hpa' ? 'inhg' : 'hpa',
                      },
                    }))
                  }
                  className="adlaw-focus min-h-[44px] px-3 rounded-xl border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-tile)',
                    borderColor: 'var(--adlaw-border-strong)',
                    color: 'var(--adlaw-ink)',
                  }}
                >
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>
                    {draft.units.pressure === 'hpa' ? 'hPa' : 'inHg'}
                  </span>
                </button>
              </div>
            </div>

            {/* Default commute times */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="settings-default-alis"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Default Alis' : 'Default Depart'}
                </label>
                <input
                  id="settings-default-alis"
                  type="time"
                  value={draft.defaultAlisTime}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      defaultAlisTime: e.target.value,
                    }))
                  }
                  className="adlaw-input tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="settings-default-uwi"
                  className="block type-16 font-medium"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Default Uwi' : 'Default Return'}
                </label>
                <input
                  id="settings-default-uwi"
                  type="time"
                  value={draft.defaultUwiTime}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      defaultUwiTime: e.target.value,
                    }))
                  }
                  className="adlaw-input tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Save Footer */}
        <div
          className="p-4 border-t"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <button type="submit" className="adlaw-btn-primary w-full">
            {lang === 'tl' ? 'I-save ang preferences' : 'Save preferences'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};
