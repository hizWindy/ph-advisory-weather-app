import React, { useId } from 'react';

interface AdlawLogoProps {
  size?: number;
  fillProgress?: number; // 0 to 1 for pull-to-refresh progressive fill
  className?: string;
}

/**
 * Custom 8-ray Filipino sun-compass weather dial matching the brand logo.
 * Supports progressive vertical fill (0..1) for pull-to-refresh.
 */
export const AdlawLogo: React.FC<AdlawLogoProps> = ({
  size = 40,
  fillProgress = 1,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(1, fillProgress));
  const fillY = 100 - clamped * 100;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-label="ADLAW Logo"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <clipPath id={`adlaw-fill-${uid}`}>
          <rect x="0" y={fillY} width="100" height="100" />
        </clipPath>
      </defs>

      {/* Base outline silhouette */}
      <g stroke="#0d192b" strokeWidth="1.6" strokeLinejoin="round">
        {/* 8 faceted sun rays */}
        <polygon points="50,3 42,24 58,24" fill="none" />
        <polygon points="50,97 42,76 58,76" fill="none" />
        <polygon points="3,50 24,42 24,58" fill="none" />
        <polygon points="97,50 76,42 76,58" fill="none" />
        <polygon points="16.8,16.8 28,36 36,28" fill="none" />
        <polygon points="83.2,16.8 64,28 72,36" fill="none" />
        <polygon points="83.2,83.2 72,64 64,72" fill="none" />
        <polygon points="16.8,83.2 36,72 28,64" fill="none" />
        <circle cx="50" cy="50" r="28" fill="none" />
      </g>

      {/* Progressive filled logo layer */}
      <g clipPath={`url(#adlaw-fill-${uid})`}>
        {/* 8 two-tone sun rays */}
        <g stroke="#0d192b" strokeWidth="1.5" strokeLinejoin="round">
          {/* North */}
          <polygon points="50,3 42,24 50,24" fill="#FEF0A4" />
          <polygon points="50,3 50,24 58,24" fill="#f4f9dc" />
          {/* South */}
          <polygon points="50,97 42,76 50,76" fill="#FEF0A4" />
          <polygon points="50,97 50,76 58,76" fill="#f4f9dc" />
          {/* West */}
          <polygon points="3,50 24,42 24,50" fill="#FEF0A4" />
          <polygon points="3,50 24,50 24,58" fill="#f4f9dc" />
          {/* East */}
          <polygon points="97,50 76,42 76,50" fill="#f4f9dc" />
          <polygon points="97,50 76,50 76,58" fill="#FEF0A4" />
          {/* NW */}
          <polygon points="16.8,16.8 28,36 32,32" fill="#FEF0A4" />
          <polygon points="16.8,16.8 32,32 36,28" fill="#f4f9dc" />
          {/* NE */}
          <polygon points="83.2,16.8 64,28 68,32" fill="#f4f9dc" />
          <polygon points="83.2,16.8 68,32 72,36" fill="#FEF0A4" />
          {/* SE */}
          <polygon points="83.2,83.2 72,64 68,68" fill="#FEF0A4" />
          <polygon points="83.2,83.2 68,68 64,72" fill="#f4f9dc" />
          {/* SW */}
          <polygon points="16.8,83.2 36,72 32,68" fill="#f4f9dc" />
          <polygon points="16.8,83.2 32,68 28,64" fill="#FEF0A4" />
        </g>

        {/* Outer ring (#CAE7DF) with golden bezel */}
        <circle
          cx="50"
          cy="50"
          r="28.5"
          fill="#CAE7DF"
          stroke="#FEF0A4"
          strokeWidth="2.5"
        />
        <circle
          cx="50"
          cy="50"
          r="29.5"
          fill="none"
          stroke="#0d192b"
          strokeWidth="1.4"
        />

        {/* Quadrant divider lines */}
        <g stroke="#0d192b" strokeWidth="0.9" opacity="0.7">
          <line x1="30" y1="30" x2="38" y2="38" />
          <line x1="70" y1="30" x2="62" y2="38" />
          <line x1="70" y1="70" x2="62" y2="62" />
          <line x1="30" y1="70" x2="38" y2="62" />
        </g>

        {/* Top: Sun symbol */}
        <circle
          cx="50"
          cy="28"
          r="2.4"
          fill="#FEF0A4"
          stroke="#0d192b"
          strokeWidth="1"
        />
        <g stroke="#0d192b" strokeWidth="1" strokeLinecap="round">
          <line x1="50" y1="23.4" x2="50" y2="24.4" />
          <line x1="50" y1="31.6" x2="50" y2="32.6" />
          <line x1="45.4" y1="28" x2="46.4" y2="28" />
          <line x1="53.6" y1="28" x2="54.6" y2="28" />
        </g>

        {/* Right: Rain cloud */}
        <path
          d="M68 48.5a2.4 2.4 0 0 1 4.6-.7 1.8 1.8 0 0 1 2.2 1.8 1.9 1.9 0 0 1-1.9 1.9h-4.5a1.8 1.8 0 0 1-.4-3z"
          fill="#f4f9dc"
          stroke="#0d192b"
          strokeWidth="1"
        />
        <g stroke="#0d192b" strokeWidth="1" strokeLinecap="round">
          <line x1="69.5" y1="53.2" x2="69" y2="54.8" />
          <line x1="72" y1="53.2" x2="71.5" y2="54.8" />
          <line x1="74.5" y1="53.2" x2="74" y2="54.8" />
        </g>

        {/* Bottom: Cloud */}
        <path
          d="M46.5 72a2.5 2.5 0 0 1 4.8-.8 2 2 0 0 1 2.4 2 2 2 0 0 1-2 2h-4.8a2 2 0 0 1-.4-3.2z"
          fill="#f4f9dc"
          stroke="#0d192b"
          strokeWidth="1"
        />

        {/* Left: Thunderstorm cloud + bolt */}
        <path
          d="M25.5 48.5a2.3 2.3 0 0 1 4.5-.7 1.8 1.8 0 0 1 2.1 1.8 1.8 1.8 0 0 1-1.8 1.9h-4.4a1.8 1.8 0 0 1-.4-3z"
          fill="#f4f9dc"
          stroke="#0d192b"
          strokeWidth="1"
        />
        <polyline
          points="29,51.5 27.5,53.6 29.3,53.6 28,55.8"
          stroke="#0d192b"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Inner compass dial (#0d192b) */}
        <circle
          cx="50"
          cy="50"
          r="15.5"
          fill="#0d192b"
          stroke="#FEF0A4"
          strokeWidth="1.2"
        />

        {/* Compass needle */}
        <polygon points="50,36.5 47.4,50 50,50" fill="#FEF0A4" />
        <polygon points="50,36.5 50,50 52.6,50" fill="#f4f9dc" />
        <polygon points="50,63.5 47.4,50 50,50" fill="#f4f9dc" />
        <polygon points="50,63.5 50,50 52.6,50" fill="#CAE7DF" />
        <circle cx="50" cy="50" r="1.8" fill="#CAE7DF" stroke="#0d192b" strokeWidth="0.8" />
      </g>
    </svg>
  );
};
