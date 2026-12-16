import React from 'react';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface ErrorStateProps {
  message: string;
  className?: string;
}

/**
 * Calm inline Modern Taglish error notice for non-network data issues.
 * Contains zero manual Refresh / Retry buttons per guardrail.
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  message,
  className = '',
}) => {
  return (
    <section
      role="status"
      className={`adlaw-card flex items-start gap-3 ${className}`}
    >
      <ExclamationCircleIcon
        className="w-6 h-6 shrink-0 mt-0.5"
        style={{ color: 'var(--adlaw-ink)' }}
      />
      <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
        {message}
      </p>
    </section>
  );
};
