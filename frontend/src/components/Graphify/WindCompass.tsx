import React from 'react';
import { motion } from 'framer-motion';

interface WindCompassProps {
  speedText: string;
  angleDeg?: number;
  directionLabel?: string;
}

/**
 * Graphify animated Wind Compass / Vector dial using strictly locked tokens.
 */
export const WindCompass: React.FC<WindCompassProps> = ({
  speedText,
  angleDeg = 70, // prevailing Easterlies (ENE)
  directionLabel = 'ENE · Amihan/Easterlies',
}) => {
  return (
    <div className="flex items-center gap-4 min-w-0">
      <svg
        width={84}
        height={84}
        viewBox="0 0 84 84"
        fill="none"
        className="shrink-0"
        aria-label={`Wind vector ${speedText} ${directionLabel}`}
        role="img"
      >
        <circle
          cx="42"
          cy="42"
          r="34"
          stroke="var(--adlaw-border-strong)"
          strokeWidth="2"
          fill="var(--adlaw-tile)"
        />
        <circle
          cx="42"
          cy="42"
          r="24"
          stroke="var(--adlaw-border)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <motion.g
          style={{ originX: '42px', originY: '42px' }}
          initial={{ rotate: angleDeg - 35 }}
          animate={{ rotate: angleDeg }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <polygon points="42,14 37,42 47,42" fill="var(--adlaw-cta)" />
          <polygon points="42,70 38,42 46,42" fill="var(--adlaw-ink-muted)" opacity="0.55" />
          <circle cx="42" cy="42" r="4" fill="var(--adlaw-ink)" />
        </motion.g>
      </svg>
      <div className="min-w-0">
        <div className="type-25 font-bold tabular-nums" style={{ color: 'var(--adlaw-ink)' }}>
          {speedText}
        </div>
        <div className="type-16 truncate" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {directionLabel}
        </div>
      </div>
    </div>
  );
};
