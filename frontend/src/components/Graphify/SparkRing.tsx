import React from 'react';
import { motion } from 'framer-motion';

interface SparkRingProps {
  value: number;
  max: number;
  label: string;
  displayValue: string;
  size?: number;
}

/**
 * Graphify animated circular spark-ring meter for Hero, Heat, Humidity & Rain metrics.
 */
export const SparkRing: React.FC<SparkRingProps> = ({
  value,
  max,
  label,
  displayValue,
  size = 76,
}) => {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0.04, Math.min(1, value / Math.max(1, max)));
  const offset = c * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-1 min-w-0">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--adlaw-track)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--adlaw-cta)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <span
          className="absolute type-16 font-bold tabular-nums"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {displayValue}
        </span>
      </div>
      <span
        className="type-16 text-center truncate max-w-full"
        style={{ color: 'var(--adlaw-ink-muted)' }}
      >
        {label}
      </span>
    </div>
  );
};
