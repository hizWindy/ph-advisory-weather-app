import React, { useId, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

export interface GraphifyDataPoint {
  x: string | number;
  y: number;
  bandLow?: number;
  bandHigh?: number;
}

interface LineChartProps {
  data: GraphifyDataPoint[];
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  showPoints?: boolean;
  pointRadius?: number;
  unit?: string;
  thresholdY?: number;
  thresholdLabel?: string;
  className?: string;
  minY?: number;
  maxY?: number;
}

/**
 * Graphify animated area/band line chart with interactive hover/tap scrubbing tooltip
 * and optional threshold marker. Uses strictly locked palette tokens.
 */
export const LineChart: React.FC<LineChartProps> = ({
  data,
  width = 320,
  height = 140,
  color = 'var(--adlaw-cta)',
  strokeWidth = 2.5,
  showPoints = true,
  pointRadius = 3.5,
  unit = '',
  thresholdY,
  thresholdLabel,
  className = '',
  minY: propMinY,
  maxY: propMaxY,
}) => {
  const uid = useId().replace(/:/g, '');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const safeData = data.length > 0 ? data : [{ x: 0, y: 0 }];
  const ys = safeData.flatMap((d) =>
    d.bandLow !== undefined && d.bandHigh !== undefined
      ? [d.y, d.bandLow, d.bandHigh]
      : [d.y]
  );
  const minY = propMinY ?? Math.min(...ys);
  const maxY = propMaxY ?? Math.max(...ys);
  const range = maxY - minY || 1;
  const padX = 16;
  const padY = 18;
  const baselineY = height - padY;

  const points = useMemo(() => {
    const stepX = (width - padX * 2) / Math.max(safeData.length - 1, 1);
    return safeData.map((d, i) => {
      const px = padX + i * stepX;
      const toY = (val: number) =>
        baselineY - ((val - minY) / range) * (height - padY * 2);
      return {
        x: px,
        y: toY(d.y),
        yLow: d.bandLow !== undefined ? toY(d.bandLow) : undefined,
        yHigh: d.bandHigh !== undefined ? toY(d.bandHigh) : undefined,
        raw: d,
      };
    });
  }, [safeData, width, height, minY, range, baselineY]);

  const path = useMemo(() => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = i === 0 ? points[0] : points[i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = i + 2 < points.length ? points[i + 2] : points[i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
    }
    return d;
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    return `M ${points[0].x} ${baselineY} L ${points[0].x} ${points[0].y} ${path.slice(
      1
    )} L ${points[points.length - 1].x} ${baselineY} Z`;
  }, [path, points, baselineY]);

  const bandPath = useMemo(() => {
    if (points.some((p) => p.yLow === undefined || p.yHigh === undefined)) {
      return '';
    }
    const upper = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.yHigh}`)
      .join(' ');
    const lower = [...points]
      .reverse()
      .map((p) => `L ${p.x} ${p.yLow}`)
      .join(' ');
    return `${upper} ${lower} Z`;
  }, [points]);

  const thresholdPosY =
    thresholdY !== undefined
      ? baselineY - ((thresholdY - minY) / range) * (height - padY * 2)
      : null;

  if (data.length === 0) return null;

  const yMaxLabel = maxY % 1 === 0 ? maxY.toFixed(0) : maxY.toFixed(1);
  const yMinLabel = minY % 1 === 0 ? minY.toFixed(0) : minY.toFixed(1);
  const activePt = activeIndex !== null ? points[activeIndex] : null;

  return (
    <div className={`w-full min-w-0 space-y-2 ${className}`}>
      <div className="flex items-center justify-between type-16 tabular-nums">
        <span style={{ color: 'var(--adlaw-ink-muted)' }}>
          {yMinLabel}
          {unit} – {yMaxLabel}
          {unit}
        </span>
        {activePt ? (
          <span
            className="px-2 py-0.5 rounded-[4px] font-bold"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            {activePt.raw.x}: {activePt.raw.y}
            {unit}
          </span>
        ) : thresholdLabel ? (
          <span style={{ color: 'var(--adlaw-ink-muted)' }}>
            {thresholdLabel}
          </span>
        ) : null}
      </div>

      <div
        className="relative w-full"
        onMouseLeave={() => setActiveIndex(null)}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          className="w-full h-auto block overflow-visible"
          aria-label="Graphify interactive trend chart"
          role="img"
        >
          <defs>
            <linearGradient
              id={`adlaw-line-grad-${uid}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor={color} stopOpacity="0.34" />
              <stop offset="100%" stopColor={color} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Optional range band */}
          {bandPath && (
            <path
              d={bandPath}
              fill={color}
              fillOpacity={0.14}
              className="pointer-events-none"
            />
          )}

          {/* Area fill */}
          <motion.path
            d={areaPath}
            fill={`url(#adlaw-line-grad-${uid})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="pointer-events-none"
          />

          {/* Threshold reference line */}
          {thresholdPosY !== null &&
            thresholdPosY >= padY &&
            thresholdPosY <= baselineY && (
              <line
                x1={padX}
                y1={thresholdPosY}
                x2={width - padX}
                y2={thresholdPosY}
                stroke="var(--adlaw-ink-muted)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            )}

          {/* Animated smooth line */}
          <motion.path
            d={path}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none"
          />

          {/* Interactive hit columns + points */}
          {points.map((p, i) => {
            const isSelected = activeIndex === i;
            return (
              <g key={i}>
                {showPoints && (i % 3 === 0 || isSelected || points.length <= 12) && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? pointRadius + 2 : pointRadius}
                    fill={isSelected ? 'var(--adlaw-cta)' : color}
                    stroke={isSelected ? 'var(--adlaw-ink)' : 'none'}
                    strokeWidth={1.5}
                    className="pointer-events-none"
                  />
                )}
                <rect
                  x={p.x - 10}
                  y={0}
                  width={20}
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() =>
                    setActiveIndex((prev) => (prev === i ? null : i))
                  }
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
