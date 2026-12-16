import React from 'react';
import { MoonIcon, SunIcon, UserIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { formatTimeHeader } from '../utils/weatherHelpers';
import { AdlawLogo } from './AdlawLogo';

interface TopChromeProps {
  compact: boolean;
}

export const PagasaDisclaimerBar: React.FC<{ lang: 'tl' | 'en' }> = ({
  lang,
}) => (
  <div className="text-center pb-1">
    <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
      {lang === 'tl'
        ? 'Hindi opisyal na ulat ng panahon. Tingnan ang '
        : 'Not an official weather forecast. Check '}
      <a
        href="https://www.pagasa.dost.gov.ph/"
        target="_blank"
        rel="noopener noreferrer"
        className="adlaw-focus font-bold underline underline-offset-4"
        style={{ color: 'var(--adlaw-ink)' }}
      >
        PAGASA
      </a>
      .
    </p>
  </div>
);

export const TopChrome: React.FC<TopChromeProps> = ({ compact }) => {
  const {
    now,
    timeOfDay,
    preferences,
    setIsAvatarMenuOpen,
    setActiveTab,
  } = useAdlaw();
  const lang = preferences.language;
  const isNight = timeOfDay === 'night';

  return (
    <header
      className="adlaw-safe-top shrink-0 z-20 px-4 transition-all duration-200"
      style={{
        paddingBottom: compact ? '4px' : '8px',
      }}
    >
      {/* Persistent Single-Link PAGASA Disclaimer inside Safe Area */}
      <PagasaDisclaimerBar lang={lang} />

      {/* Scroll-linked Shrinking Top Header */}
      <div
        className="flex items-center justify-between gap-2 transition-all duration-200"
        style={{
          minHeight: compact ? '44px' : '52px',
        }}
      >
        {/* Left: Custom ADLAW Sun Logo */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          aria-label="ADLAW Dashboard"
          className="adlaw-focus min-w-[44px] min-h-[44px] flex items-center justify-start cursor-pointer rounded-full"
        >
          <AdlawLogo size={compact ? 32 : 40} />
        </button>

        {/* Center: Persistent Live Asia/Manila (UTC+8) Date & Time */}
        <div
          className="flex items-center justify-center gap-1.5 min-w-0"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {isNight ? (
            <MoonIcon className="w-5 h-5 shrink-0" />
          ) : (
            <SunIcon className="w-5 h-5 shrink-0" />
          )}
          <span className="type-16 font-bold tabular-nums truncate">
            {formatTimeHeader(now, lang)}
          </span>
        </div>

        {/* Right: Avatar Settings Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsAvatarMenuOpen(true)}
          aria-label={lang === 'tl' ? 'Profile at Settings' : 'Profile and Settings'}
          className="adlaw-focus rounded-full border flex items-center justify-center cursor-pointer shrink-0 transition-transform duration-150"
          style={{
            width: compact ? '40px' : '44px',
            height: compact ? '40px' : '44px',
            backgroundColor: 'var(--adlaw-cta)',
            borderColor: 'var(--adlaw-cta)',
            color: 'var(--adlaw-ink-on-cta)',
          }}
        >
          <UserIcon className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
