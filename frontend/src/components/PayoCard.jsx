import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { getPayo } from '../api';
import { useAdlaw } from '../context/AdlawContext';
import { formatShortDate, getPayoAccuracyPct } from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { RevealCard } from './RevealCard';

function pickFirstString(obj, keys) {
  if (!obj || typeof obj !== 'object') return '';
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return '';
}

function normalizePayoPayload(raw) {
  if (!raw) {
    return { primaryText: '', extraBlocks: [] };
  }

  // Unwrap common API envelope keys if present
  const root =
    raw && typeof raw === 'object' && raw.data && typeof raw.data === 'object'
      ? raw.data
      : raw;

  if (typeof root === 'string') {
    return { primaryText: root.trim(), extraBlocks: [] };
  }

  const candidateArrays = [
    root?.blocks,
    root?.items,
    root?.windows,
    root?.periods,
    root?.slots,
    root?.sections,
    root?.advice_blocks,
    root?.payo_blocks,
  ];

  const rawArray = candidateArrays.find((arr) => Array.isArray(arr)) || [];

  const normalizedBlocks = rawArray
    .map((item, idx) => {
      if (typeof item === 'string') {
        return {
          id: `block-${idx}`,
          label: '',
          text: item.trim(),
        };
      }
      if (!item || typeof item !== 'object') return null;

      const label = pickFirstString(item, [
        'label',
        'title',
        'window',
        'period',
        'time_window',
        'timeWindow',
        'name',
        'heading',
      ]);

      const text = pickFirstString(item, [
        'text',
        'payo',
        'message',
        'advice',
        'body',
        'detail',
        'description',
        'summary',
        'recommendation',
      ]);

      if (!label && !text) return null;

      return {
        id: item.id ?? item.key ?? `block-${idx}`,
        label,
        text,
      };
    })
    .filter(Boolean);

  let primaryText = pickFirstString(root, [
    'payo',
    'message',
    'advice',
    'text',
    'summary',
    'headline',
    'recommendation',
    'content',
  ]);

  // If no top-level summary exists, use the first block's text so the main card isn't blank
  let extraBlocks = normalizedBlocks;
  if (!primaryText && normalizedBlocks.length > 0) {
    primaryText = normalizedBlocks[0].text;
    extraBlocks = normalizedBlocks.slice(1);
  }

  return { primaryText, extraBlocks };
}

export default function PayoCard({ index = 2, tilt = true }) {
  const { activeCity, preferences, now, timeOfDay } = useAdlaw();
  const city = activeCity?.id ?? activeCity?.slug ?? activeCity?.code ?? activeCity?.name;
  const lang = preferences?.language || 'tl';
  const isNight = timeOfDay === 'night';

  const [payoData, setPayoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payoExpanded, setPayoExpanded] = useState(false);

  useEffect(() => {
    setPayoExpanded(false);

    if (!city) {
      setLoading(false);
      return;
    }

    let isCurrent = true;

    async function fetchPayo() {
      setLoading(true);
      setError(null);

      try {
        const res = await getPayo({ city, lang });
        if (!isCurrent) return;
        setPayoData(res);
      } catch (err) {
        if (!isCurrent) return;
        console.error('[PayoCard] Failed to fetch /payo:', err);
        setPayoData(null);
        setError(
          lang === 'tl'
            ? 'Hindi makuha ang payo ngayon. Subukan ulit mamaya.'
            : 'Unable to load advice right now. Please try again.'
        );
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    }

    fetchPayo();

    return () => {
      isCurrent = false;
    };
  }, [city, lang]);

  const { primaryText, extraBlocks } = useMemo(
    () => normalizePayoPayload(payoData),
    [payoData]
  );

  const payoAccuracy = getPayoAccuracyPct(activeCity);

  return (
    <RevealCard index={index} tilt={tilt} className="adlaw-card space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="type-20 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? 'Payo ngayong araw' : "Today's advice"}
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="px-2.5 py-0.5 rounded-[4px] type-16 font-bold tabular-nums"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            Accuracy: {payoAccuracy}%
          </span>
          <span
            className="type-16 tabular-nums"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {formatShortDate(now, lang)}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <div
          className="adlaw-tile p-4 space-y-2 border"
          style={{ borderColor: 'var(--adlaw-border-strong)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <WeatherIcon
                condition={activeCity?.condition}
                isNight={isNight}
                size={20}
              />
              <span
                className="type-16 font-bold tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {activeCity?.name ?? ''}
              </span>
            </div>
            <span
              className="px-2 py-0.5 rounded-[4px] type-16 font-bold"
              style={{
                backgroundColor: 'var(--adlaw-cta)',
                color: 'var(--adlaw-ink-on-cta)',
              }}
            >
              {lang === 'tl' ? 'Ngayon' : 'Now'}
            </span>
          </div>

          {loading && (
            <p className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
              {lang === 'tl' ? 'Kumukuha ng payo...' : 'Loading advice...'}
            </p>
          )}

          {!loading && error && (
            <p role="alert" className="type-16" style={{ color: 'var(--adlaw-cta)' }}>
              {error}
            </p>
          )}

          {!loading && !error && (
            <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
              {primaryText ||
                (lang === 'tl'
                  ? 'Walang available na payo para sa napiling lungsod.'
                  : 'No advice available for the selected city.')}
            </p>
          )}
        </div>

        {payoExpanded &&
          extraBlocks.map((block, idx) => (
            <div
              key={block.id ?? idx}
              className="adlaw-tile p-4 space-y-2 border"
              style={{ borderColor: 'var(--adlaw-border)' }}
            >
              {block.label && (
                <div
                  className="type-16 font-bold tabular-nums"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {block.label}
                </div>
              )}
              <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
                {block.text}
              </p>
            </div>
          ))}
      </div>

      {extraBlocks.length > 0 && (
        <button
          type="button"
          onClick={() => setPayoExpanded((v) => !v)}
          className="adlaw-btn-ghost -ml-2"
          aria-expanded={payoExpanded}
        >
          <span>
            {payoExpanded
              ? lang === 'tl'
                ? 'Mas kaunting payo'
                : 'Show less advice'
              : lang === 'tl'
              ? 'Buong payo sa araw'
              : 'Full daily advice'}
          </span>
          {payoExpanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      )}
    </RevealCard>
  );
}