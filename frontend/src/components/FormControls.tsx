import React from 'react';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/solid';

interface ToggleRowProps {
  id: string;
  icon: React.ReactNode;
  title: string;
  checked: boolean;
  isDarkMode?: boolean;
  onToggle: () => void;
}

/**
 * Full-row tappable toggle (min-h 44px):
 * - Displays ONLY title, ON/OFF state label, and switch track/thumb (no sub-text).
 * - ON: explicit Heroicons CheckIcon inside active toggle (#672536/#fff9e1 Light, #d8e96a/#0d192b Dark).
 * - OFF in Light Mode: #672536 outline with #672536 XMarkIcon inside off toggle.
 */
export const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  icon,
  title,
  checked,
  isDarkMode = false,
  onToggle,
}) => {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="adlaw-focus w-full min-h-[44px] py-2 px-1 flex items-center justify-between gap-3 text-left cursor-pointer rounded-[8px]"
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="shrink-0" style={{ color: 'var(--adlaw-ink)' }}>
          {icon}
        </div>
        <span
          className="type-16 font-bold truncate"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {title}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className="type-16 font-bold tabular-nums"
          style={{
            color: checked ? 'var(--adlaw-ink)' : 'var(--adlaw-ink-muted)',
          }}
        >
          {checked ? 'ON' : 'OFF'}
        </span>
        <span
          aria-hidden="true"
          className="w-14 h-8 rounded-full p-1 flex items-center border-2"
          style={{
            backgroundColor: checked
              ? 'var(--adlaw-cta)'
              : isDarkMode
              ? 'var(--adlaw-track)'
              : '#fff9e1',
            borderColor: checked
              ? 'var(--adlaw-cta)'
              : isDarkMode
              ? 'var(--adlaw-border-strong)'
              : '#672536',
            justifyContent: checked ? 'flex-end' : 'flex-start',
          }}
        >
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: checked
                ? 'var(--adlaw-ink-on-cta)'
                : isDarkMode
                ? 'var(--adlaw-ink-muted)'
                : 'transparent',
              border:
                !checked && !isDarkMode ? '1.5px solid #672536' : 'none',
              color: checked
                ? 'var(--adlaw-cta)'
                : isDarkMode
                ? 'var(--adlaw-surface)'
                : '#672536',
            }}
          >
            {checked ? (
              <CheckIcon className="w-3.5 h-3.5" />
            ) : (
              <XMarkIcon className="w-3.5 h-3.5" />
            )}
          </span>
        </span>
      </div>
    </button>
  );
};
