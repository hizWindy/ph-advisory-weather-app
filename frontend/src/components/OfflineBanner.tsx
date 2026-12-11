import React, { useEffect, useState } from 'react';
import { WifiIcon, ClockIcon } from '@heroicons/react/24/outline';

interface OfflineBannerProps {
  lang: 'tl' | 'en';
  usingCachedData?: boolean;
  lastSavedAt?: string | null;
  isStale?: boolean;
  staleTime?: string | null;
}

function formatSavedTime(raw: string | null | undefined, lang: 'tl' | 'en'): string {
  if (!raw) return lang === 'tl' ? 'kanina' : 'earlier';
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return raw;
}

/**
 * Quiet status indicator when offline, viewing cached snapshot, or viewing stale forecast data.
 */
export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  lang,
  usingCachedData = false,
  lastSavedAt = null,
  isStale = false,
  staleTime = null,
}) => {
  const [browserOffline, setBrowserOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const markOffline = () => setBrowserOffline(true);
    const markOnline = () => {
      setBrowserOffline(
        typeof navigator !== 'undefined' ? !navigator.onLine : false
      );
    };

    markOnline();
    window.addEventListener('offline', markOffline);
    window.addEventListener('online', markOnline);

    const intervalId = window.setInterval(() => {
      if (typeof navigator !== 'undefined') {
        setBrowserOffline(!navigator.onLine);
      }
    }, 2000);

    return () => {
      window.removeEventListener('offline', markOffline);
      window.removeEventListener('online', markOnline);
      window.clearInterval(intervalId);
    };
  }, []);

  if (!browserOffline && !usingCachedData && !isStale) return null;

  const displayTime = formatSavedTime(staleTime || lastSavedAt, lang);

  const msg = isStale
    ? lang === 'tl'
      ? `Forecast mula ${displayTime}, hindi pa updated.`
      : `Forecast from ${displayTime}, not yet updated.`
    : browserOffline
      ? lang === 'tl'
        ? `Walang Wi-Fi / internet — gamit ang huling naka-save na data (${displayTime})`
        : `No Wi-Fi / internet — viewing last saved data (${displayTime})`
      : lang === 'tl'
        ? `Gamit ang huling naka-save na data (${displayTime})`
        : `Viewing last saved data (${displayTime})`;

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 px-4 py-1.5 border-b shrink-0"
      style={{
        backgroundColor: 'var(--adlaw-surface)',
        borderColor: 'var(--adlaw-border)',
        color: 'var(--adlaw-ink)',
      }}
    >
      {isStale ? (
        <ClockIcon className="w-4 h-4 shrink-0" />
      ) : (
        <WifiIcon className="w-4 h-4 shrink-0" />
      )}
      <p className="type-16 font-medium tabular-nums">{msg}</p>
    </div>
  );
};

export interface OfflineTimeoutCardProps {
  lang: 'tl' | 'en';
  onOpenLastSaved: () => void;
}

/**
 * Rendered strictly after the 1-minute (60,000ms) offline loading threshold expires.
 */
export const OfflineTimeoutCard: React.FC<OfflineTimeoutCardProps> = ({
  lang,
  onOpenLastSaved,
}) => {
  return (
    <section
      role="alert"
      className="adlaw-card space-y-4 max-w-lg mx-auto my-8"
    >
      <div className="flex items-start gap-3">
        <WifiIcon
          className="w-6 h-6 shrink-0 mt-1"
          style={{ color: 'var(--adlaw-ink)' }}
        />
        <div className="space-y-2">
          <h2
            className="type-20 font-bold"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl'
              ? 'Walang internet connection'
              : 'No internet connection'}
          </h2>
          <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
            {lang === 'tl'
              ? 'Walang internet connection — i-check ang iyong Wi-Fi o mobile data para makita ang latest forecast.'
              : 'No internet connection — check your Wi-Fi or mobile data to load the latest forecast.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenLastSaved}
        className="adlaw-btn-primary w-full"
      >
        {lang === 'tl'
          ? 'Buksan ang huling naka-save na data'
          : 'Open last saved data'}
      </button>
    </section>
  );
};