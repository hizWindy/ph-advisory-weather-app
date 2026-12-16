import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface GaugeThreshold {
  value: number;
  label: string;
}

interface GaugeChartProps {
  value: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  thresholds?: GaugeThreshold[];
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Graphify animated semi-circular radial gauge with live threshold markers and interactive tooltip.
 * Uses strictly locked palette tokens.
 */
export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  min = 0,
  max = 11,
  label = 'UV Index',
  unit = '',
  thresholds = [],
  width = 180,
  height = 112,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false);

  const clamped = Math.max(min, Math.min(max, value));
  const pct = (clamped - min) / Math.max(1, max - min);

  const cx = width / 2;
  const cy = height - 14;
  const r = Math.min(width / 2 - 14, height - 26);
  const strokeWidth = 14;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - pct);

  // Arc from left (cx - r, cy) over top to right (cx + r, cy)
  const trackD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  const needleAngle = Math.PI - pct * Math.PI;
  const needleX = cx + r * Math.cos(needleAngle);
  const needleY = cy - r * Math.sin(needleAngle);

  return (
    <div
      className={`relative w-full min-w-0 flex flex-col items-center ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setHovered((v) => !v)}
    >
      <div className="relative" style={{ width: '100%', maxWidth: width }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          className="w-full h-auto block overflow-visible"
          aria-label={`${label}: ${clamped}${unit}`}
          role="img"
        >
          {/* Background arc track */}
          <path
            d={trackD}
            stroke="var(--adlaw-track)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />

          {/* Threshold ticks */}
          {thresholds.map((t) => {
            const tPct = Math.max(
              0,
              Math.min(1, (t.value - min) / Math.max(1, max - min))
            );
            const tAng = Math.PI - tPct * Math.PI;
            const x1 = cx + (r - strokeWidth / 2 - 2) * Math.cos(tAng);
            const y1 = cy - (r - strokeWidth / 2 - 2) * Math.sin(tAng);
            const x2 = cx + (r + strokeWidth / 2 + 2) * Math.cos(tAng);
            const y2 = cy - (r + strokeWidth / 2 + 2) * Math.sin(tAng);
            return (
              <line
                key={t.label}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--adlaw-ink-muted)"
                strokeWidth={2}
                strokeLinecap="round"
              />
            );
          })}

          {/* Animated active value arc */}
          <motion.path
            d={trackD}
            stroke="var(--adlaw-cta)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Animated live needle indicator dot */}
          <motion.circle
            cx={needleX}
            cy={needleY}
            r={5}
            fill="var(--adlaw-surface)"
            stroke="var(--adlaw-ink)"
            strokeWidth={2.5}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.25 }}
          />
        </svg>

        {hovered && (
          <div
            className="absolute left-1/2 -translate-x-1/2 -top-2 z-10 px-3 py-1 rounded-[8px] border type-16 font-bold tabular-nums whitespace-nowrap pointer-events-none"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
              borderColor: 'var(--adlaw-ink)',
            }}
          >
            {clamped}
            {unit} / {max}
            {unit}
          </div>
        )}
      </div>

      <div className="text-center -mt-2">
        <div
          className="type-25 font-bold tabular-nums"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {clamped}
          {unit}
        </div>
        <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {label}
        </div>
      </div>
    </div>
  );
};
