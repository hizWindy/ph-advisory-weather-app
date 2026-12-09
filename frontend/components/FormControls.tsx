import React from 'react';
import { CheckIcon } from '@heroicons/react/24/solid';

interface ToggleRowProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
}

/**
 * Full-row tappable toggle (min-h 44px) with explicit Heroicon checkmark when active.
 */
export const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  icon,
  title,
  subtitle,
  checked,
  onToggle,
}) => {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="adlaw-focus w-full min-h-[44px] py-2 flex items-center justify-between gap-4 text-left cursor-pointer rounded-2xl transition-colors"
    >
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <div
          className="mt-1 shrink-0"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <div className="type-16 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
            {title}
          </div>
          <div
            className="type-16"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {subtitle}
          </div>
        </div>
      </div>

      <span
        aria-hidden="true"
        className="shrink-0 w-14 h-8 rounded-full p-1 flex items-center transition-colors border"
        style={{
          backgroundColor: checked ? 'var(--adlaw-cta)' : 'var(--adlaw-track)',
          borderColor: 'var(--adlaw-border-strong)',
          justifyContent: checked ? 'flex-end' : 'flex-start',
        }}
      >
        <span
          className="w-6 h-6 rounded-full flex items-center justify-center transition-transform"
          style={{
            backgroundColor: checked
              ? 'var(--adlaw-ink-on-cta)'
              : 'var(--adlaw-ink-muted)',
            color: checked ? 'var(--adlaw-cta)' : 'var(--adlaw-surface)',
          }}
        >
          {checked && <CheckIcon className="w-4 h-4" />}
        </span>
      </span>
    </button>
  );
};
