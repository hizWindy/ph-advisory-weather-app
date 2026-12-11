import React from 'react';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/**
 * Inline Modern Taglish error notice with optional Retry action when the backend is unreachable.
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  message,
  onRetry,
  retryLabel = 'Retry',
  className = '',
}) => {
  return (
    <section
      role="status"
      className={`adlaw-card flex items-start justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <ExclamationCircleIcon
          className="w-6 h-6 shrink-0 mt-0.5"
          style={{ color: 'var(--adlaw-ink)' }}
        />
        <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
          {message}
        </p>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium border transition-opacity hover:opacity-80 active:opacity-70"
          style={{
            borderColor: 'var(--adlaw-ink)',
            color: 'var(--adlaw-ink)',
          }}
        >
          {retryLabel}
        </button>
      )}
    </section>
  );
};