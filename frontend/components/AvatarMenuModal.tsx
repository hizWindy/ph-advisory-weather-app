import React from 'react';
import { motion } from 'framer-motion';
import {
  CheckIcon,
  ChevronRightIcon,
  Cog6ToothIcon,
  LanguageIcon,
  MoonIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';

interface AvatarMenuModalProps {
  onClose: () => void;
  onOpenSettings: () => void;
}

export const AvatarMenuModal: React.FC<AvatarMenuModalProps> = ({
  onClose,
  onOpenSettings,
}) => {
  const {
    preferences,
    updatePreferences,
    toggleDarkModeInstant,
    activeCity,
  } = useAdlaw();
  const lang = preferences.language;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-30 p-4 pt-20 flex justify-end items-start"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 25%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: -8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[320px] rounded-[32px] p-6 border space-y-4"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 16px 40px color-mix(in oklch, #0d192b 28%, transparent)',
        }}
      >
        {/* User Profile Summary */}
        <div className="flex items-center gap-3 pb-2 border-b" style={{ borderColor: 'var(--adlaw-border)' }}>
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center border shrink-0"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              borderColor: 'var(--adlaw-ink)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            <UserIcon className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div
              className="type-20 font-bold truncate"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {preferences.name.trim() || (lang === 'tl' ? 'Bisita' : 'Guest')}
            </div>
            <div
              className="type-16 truncate"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              Home: {activeCity.name}
            </div>
          </div>
        </div>

        {/* Settings button */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenSettings();
          }}
          className="adlaw-focus w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-1 cursor-pointer"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          <span className="flex items-center gap-3 type-16 font-medium">
            <Cog6ToothIcon className="w-6 h-6 shrink-0" />
            <span>Settings</span>
          </span>
          <ChevronRightIcon className="w-5 h-5 shrink-0" />
        </button>

        {/* Instant Dark mode toggle */}
        <button
          type="button"
          role="switch"
          aria-checked={preferences.darkMode}
          onClick={toggleDarkModeInstant}
          className="adlaw-focus w-full min-h-[44px] flex items-center justify-between gap-3 rounded-xl px-1 cursor-pointer"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          <span className="flex items-center gap-3 type-16 font-medium">
            <MoonIcon className="w-6 h-6 shrink-0" />
            <span>Dark mode</span>
          </span>
          <span
            aria-hidden="true"
            className="shrink-0 w-14 h-8 rounded-full p-1 flex items-center border transition-colors"
            style={{
              backgroundColor: preferences.darkMode
                ? 'var(--adlaw-cta)'
                : 'var(--adlaw-track)',
              borderColor: 'var(--adlaw-border-strong)',
              justifyContent: preferences.darkMode ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{
                backgroundColor: preferences.darkMode
                  ? 'var(--adlaw-ink-on-cta)'
                  : 'var(--adlaw-ink-muted)',
                color: preferences.darkMode
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-surface)',
              }}
            >
              {preferences.darkMode && <CheckIcon className="w-4 h-4" />}
            </span>
          </span>
        </button>

        {/* Language switcher */}
        <div className="space-y-2 pt-1">
          <div
            className="flex items-center gap-3 px-1 type-16 font-medium"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            <LanguageIcon className="w-6 h-6 shrink-0" />
            <span>{lang === 'tl' ? 'Wika' : 'Language'}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => updatePreferences({ language: 'tl' })}
              className="adlaw-focus min-h-[44px] px-3 rounded-xl type-16 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor:
                  lang === 'tl' ? 'var(--adlaw-cta)' : 'transparent',
                borderColor:
                  lang === 'tl' ? 'var(--adlaw-ink)' : 'transparent',
                color:
                  lang === 'tl'
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
              }}
            >
              {lang === 'tl' && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>Tagalog</span>
            </button>

            <button
              type="button"
              onClick={() => updatePreferences({ language: 'en' })}
              className="adlaw-focus min-h-[44px] px-3 rounded-xl type-16 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor:
                  lang === 'en' ? 'var(--adlaw-cta)' : 'transparent',
                borderColor:
                  lang === 'en' ? 'var(--adlaw-ink)' : 'transparent',
                color:
                  lang === 'en'
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
              }}
            >
              {lang === 'en' && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>English</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
