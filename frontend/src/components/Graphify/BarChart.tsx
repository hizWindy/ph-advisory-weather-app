import React, { useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface BarChartProps {
  data: { label: string; value: number; unit?: string }[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  minY?: number;
  maxY?: number;
}

/**
 * Graphify animated bar chart with staggered entrance and interactive hover/tap tooltip.
 * Uses strictly locked palette tokens and 16px HTML labels (never tiny SVG labels).
 */
export const BarChart: React.FC<BarChartProps> = ({
  data,
  width = 320,
  height = 120,
  color = 'var(--adlaw-cta)',
  className = '',
  minY: propMinY = 0,
  maxY: propMaxY,
}) => {
  const uid = useId().replace(/:/g, '');
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const safeData = data.length > 0 ? data : [{ label: '-', value: 0 }];
  const computedMax = Math.max(...safeData.map((d) => d.value), 1);
  const maxY = propMaxY ?? computedMax;
  const gap = 10;
  const barWidth = Math.max(
    14,
    (width - 24 - (safeData.length - 1) * gap) / safeData.length
  );

  const bars = useMemo(
    () =>
      safeData.map((d, i) => {
        const ratio = Math.max(
          0.08,
          (d.value - propMinY) / Math.max(1, maxY - propMinY)
        );
        const barHeight = ratio * (height - 16);
        const x = 12 + i * (barWidth + gap);
        const y = height - 8 - barHeight;
        return { x, y, barHeight, label: d.label, value: d.value, unit: d.unit || '' };
      }),
    [safeData, barWidth, height, maxY, propMinY]
  );

  if (data.length === 0) return null;

  const activeBar = activeIdx !== null ? bars[activeIdx] : null;

  return (
    <div className={`w-full min-w-0 space-y-2 ${className}`}>
      <div className="flex items-center justify-between min-h-[24px]">
        <span className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {activeBar
            ? `${activeBar.label}: ${activeBar.value}${activeBar.unit}`
            : 'Tap bar para makita'}
        </span>
        {activeBar && (
          <span
            className="px-2 py-0.5 rounded-[4px] type-16 font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            {activeBar.value}
            {activeBar.unit}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        className="w-full h-auto block"
        aria-label="Graphify animated bar chart"
        role="img"
      >
        <defs>
          <linearGradient
            id={`adlaw-bar-grad-${uid}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor={color} />
            <stop offset="100%" stopColor={color} stopOpacity="0.65" />
          </linearGradient>
        </defs>
        {bars.map((b, i) => {
          const isSelected = activeIdx === i;
          return (
            <motion.rect
              key={b.label}
              x={b.x}
              width={barWidth}
              rx={4}
              fill={isSelected ? 'var(--adlaw-ink)' : `url(#adlaw-bar-grad-${uid})`}
              initial={{ y: height - 8, height: 0 }}
              animate={{ y: b.y, height: b.barHeight }}
              transition={{
                duration: 0.45,
                delay: i * 0.03,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="cursor-pointer"
              onMouseEnter={() => setActiveIdx(i)}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={() => setActiveIdx((prev) => (prev === i ? null : i))}
            />
          );
        })}
      </svg>

      {/* Crisp 16px HTML labels below bars */}
      <div
        className="grid gap-2 text-center"
        style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}
      >
        {bars.map((b, i) => (
          <button
            key={b.label}
            type="button"
            onClick={() => setActiveIdx((prev) => (prev === i ? null : i))}
            className="adlaw-focus rounded-[4px] py-0.5 type-16 tabular-nums truncate cursor-pointer"
            style={{
              color: activeIdx === i ? 'var(--adlaw-ink)' : 'var(--adlaw-ink-muted)',
              fontWeight: activeIdx === i ? 700 : 500,
            }}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
};
