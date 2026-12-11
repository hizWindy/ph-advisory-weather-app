import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckIcon,
  LanguageIcon,
  MapPinIcon,
  MoonIcon,
  UserIcon,
  ViewfinderCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { getDefaultDeviceName, useAdlaw } from '../context/AdlawContext';
import { ToggleRow } from './FormControls';
import { UserPreferences } from '../types/adlaw';

interface AvatarMenuModalProps {
  onClose: () => void;
}

/**
 * Single unified Profile, Settings & Preferences drawer accessed via the header avatar icon.
 * No duplicate Settings screens or duplicate toggle sections anywhere in the app.
 */
export const AvatarMenuModal: React.FC<AvatarMenuModalProps> = ({ onClose }) => {
  const {
    preferences,
    updatePreferences,
    makeHomeCity,
    approvedCities,
    locateNearestCity,
    planner,
    savePlanner,
    activeCity,
  } = useAdlaw();

  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [gpsNotice, setGpsNotice] = useState('');

  useEffect(() => {
    setDraft(preferences);
  }, [preferences]);

  const lang = draft.language;

  const handleGpsToggle = async () => {
    const next = !draft.gpsAutoLocation;
    setDraft((p) => ({ ...p, gpsAutoLocation: next }));
    updatePreferences({ gpsAutoLocation: next });
    if (next) {
      setGpsNotice(lang === 'tl' ? 'Kinukuha ang GPS...' : 'Locating...');
      const nearest = await locateNearestCity();
      if (nearest) {
        setDraft((p) => ({ ...p, homeCityId: nearest.id }));
        setGpsNotice(
          lang === 'tl' ? `Lokasyon: ${nearest.name}` : `Detected: ${nearest.name}`
        );
      }
    } else {
      setGpsNotice('');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draft.name.trim() || getDefaultDeviceName();
    updatePreferences({ ...draft, name: cleanedName });
    makeHomeCity(draft.homeCityId);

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
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed lg:absolute inset-0 z-50 flex justify-end items-end lg:items-start p-4 pt-16"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 45%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'tl' ? 'Profile at Settings' : 'Profile and Settings'}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] max-h-[86dvh] rounded-[12px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        {/* Scrollable Settings Body */}
        <div className="scroll-y no-scrollbar p-6 space-y-4 flex-1 min-h-0">
          {/* Header & Profile Summary */}
          <div
            className="flex items-center justify-between gap-3 pb-4 border-b"
            style={{ borderColor: 'var(--adlaw-border)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                <UserIcon className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2
                  className="type-20 font-bold truncate"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {draft.name.trim() || getDefaultDeviceName()}
                </h2>
                <p
                  className="type-16 truncate"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  Home: {activeCity.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'tl' ? 'Isara' : 'Close'}
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center cursor-pointer shrink-0"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* 3 Core Preference Toggles (Title + ON/OFF + Switch only) */}
          <div
            className="rounded-[8px] p-4 border space-y-2"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold pb-1"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Mga Preference' : 'Preferences'}
            </h3>

            <ToggleRow
              id="settings-dark-mode"
              icon={<MoonIcon className="w-6 h-6" />}
              title="Dark Mode"
              checked={draft.darkMode}
              isDarkMode={draft.darkMode}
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
              title={lang === 'tl' ? 'Tagalog / English' : 'Tagalog / English'}
              checked={draft.language === 'tl'}
              isDarkMode={draft.darkMode}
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
              checked={draft.gpsAutoLocation}
              isDarkMode={draft.darkMode}
              onToggle={handleGpsToggle}
            />

            {gpsNotice && (
              <p className="type-16 font-medium" style={{ color: 'var(--adlaw-ink)' }}>
                {gpsNotice}
              </p>
            )}
          </div>

          {/* Profile & Home City (20 Approved Cities) */}
          <div
            className="rounded-[8px] p-4 border space-y-4"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <div className="space-y-1">
              <label
                htmlFor="settings-username"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Username' : 'Username'}
              </label>
              <input
                id="settings-username"
                type="text"
                value={draft.name}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, name: e.target.value }))
                }
                placeholder={getDefaultDeviceName()}
                className="adlaw-input"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="settings-home-city"
                className="block type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                Home City
              </label>
              <div className="relative">
                <MapPinIcon
                  className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                />
                <select
                  id="settings-home-city"
                  value={draft.homeCityId}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, homeCityId: e.target.value }))
                  }
                  className="adlaw-input pl-10"
                >
                  {approvedCities.map((c) => (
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
                className="type-16 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Mga Unit' : 'Units'}
              </div>
              <div className="grid grid-cols-3 gap-2">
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
                  className="adlaw-focus min-h-[44px] px-2 rounded-[8px] border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-surface)',
                    borderColor: 'var(--adlaw-border-strong)',
                    color: 'var(--adlaw-ink)',
                  }}
                >
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>°{draft.units.temp}</span>
                </button>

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
                  className="adlaw-focus min-h-[44px] px-2 rounded-[8px] border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-surface)',
                    borderColor: 'var(--adlaw-border-strong)',
                    color: 'var(--adlaw-ink)',
                  }}
                >
                  <CheckIcon className="w-4 h-4 shrink-0" />
                  <span>{draft.units.wind === 'kmh' ? 'km/h' : 'mph'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      units: {
                        ...p.units,
                        pressure: p.units.pressure === 'hpa' ? 'inhg' : 'hpa',
                      },
                    }))
                  }
                  className="adlaw-focus min-h-[44px] px-2 rounded-[8px] border type-16 font-bold flex items-center justify-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--adlaw-surface)',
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

            {/* Default Oras ng Alis & Oras ng Uwi (explicitly dark #0d192b text on light surface) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="settings-default-alis"
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Alis' : 'Default Depart'}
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
                  className="adlaw-time-input tabular-nums text-[#0d192b]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="settings-default-uwi"
                  className="block type-16 font-bold"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {lang === 'tl' ? 'Oras ng Uwi' : 'Default Return'}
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
                  className="adlaw-time-input tabular-nums text-[#0d192b]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Primary Save Action */}
        <div
          className="p-4 border-t shrink-0"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <button type="submit" className="adlaw-btn-primary w-full">
            {lang === 'tl' ? 'I-save ang Preferences' : 'Save Preferences'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
};
