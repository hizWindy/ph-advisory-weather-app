import React from 'react';
import { WifiIcon } from '@heroicons/react/24/outline';

interface OfflineBannerProps {
  lang: 'tl' | 'en';
  usingCachedData: boolean;
  lastSavedAt: string | null;
}

/**
 * Quiet status indicator when viewing cached snapshot after 1-minute offline fallback.
 * Never renders any manual Offline toggle or manual Refresh button.
 */
export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  lang,
  usingCachedData,
}) => {
  if (!usingCachedData) return null;
  const msg =
    lang === 'tl'
      ? 'Gamit ang huling naka-save na data'
      : 'Viewing last saved data';
  return (
    <div
      className="flex items-center justify-center gap-2 px-4 py-1.5 border-b shrink-0"
      style={{
        backgroundColor: 'var(--adlaw-surface)',
        borderColor: 'var(--adlaw-border)',
        color: 'var(--adlaw-ink)',
      }}
    >
      <WifiIcon className="w-4 h-4 shrink-0" />
      <p className="type-16 font-medium tabular-nums">{msg}</p>
    </div>
  );
};

interface OfflineTimeoutCardProps {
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
          <h2 className="type-20 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
            {lang === 'tl' ? 'Walang internet connection' : 'No internet connection'}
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
