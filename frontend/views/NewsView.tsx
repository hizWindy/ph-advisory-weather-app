import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { NEWS_ITEMS } from '../data/newsData';
import { NewsCategory } from '../types/adlaw';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';

const CATEGORIES: { key: NewsCategory; labelTl: string; labelEn: string }[] = [
  { key: 'all', labelTl: 'Lahat', labelEn: 'All' },
  {
    key: 'pagasa',
    labelTl: 'PAGASA Bulletins',
    labelEn: 'PAGASA Bulletins',
  },
  { key: 'typhoon', labelTl: 'Bagyo at Ulan', labelEn: 'Typhoon and Rain' },
  {
    key: 'heat',
    labelTl: 'Init at Kapaligiran',
    labelEn: 'Heat and Environment',
  },
];

export const NewsView: React.FC = () => {
  const { preferences, setNewsArticleModal } = useAdlaw();
  const lang = preferences.language;
  const [category, setCategory] = useState<NewsCategory>('all');

  const filteredNews = useMemo(() => {
    if (category === 'all') return NEWS_ITEMS;
    return NEWS_ITEMS.filter((item) => item.category === category);
  }, [category]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="type-25 font-bold" style={{ color: 'var(--adlaw-ink)' }}>
          {lang === 'tl' ? 'Balita' : 'News'}
        </h1>
        <p className="type-16 mt-1" style={{ color: 'var(--adlaw-ink-muted)' }}>
          {lang === 'tl'
            ? 'Mula sa DOST-PAGASA, GMA, ABS-CBN, Inquirer at Rappler'
            : 'From DOST-PAGASA, GMA, ABS-CBN, Inquirer and Rappler'}
        </p>
      </div>

      {/* Horizontal Category Pills */}
      <HorizontalScrollStrip
        ariaLabel={lang === 'tl' ? 'Mga kategorya ng balita' : 'News categories'}
        className="items-center gap-2 py-1"
      >
        {CATEGORIES.map((c) => {
          const active = category === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-full type-16 font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? 'var(--adlaw-cta)' : 'transparent',
                color: active ? 'var(--adlaw-ink-on-cta)' : 'var(--adlaw-ink)',
                border: active
                  ? '1px solid var(--adlaw-ink)'
                  : '1px solid transparent',
              }}
            >
              {active && <CheckIcon className="w-4 h-4 shrink-0" />}
              <span>{lang === 'tl' ? c.labelTl : c.labelEn}</span>
            </button>
          );
        })}
      </HorizontalScrollStrip>

      {/* News Cards */}
      <div className="space-y-4">
        {filteredNews.map((item) => (
          <motion.article
            key={item.id}
            layoutId={`news-card-${item.id}`}
            className="adlaw-card space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-block px-3 py-1 rounded-xl border type-16 font-bold"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  borderColor: 'var(--adlaw-ink)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                {item.source}
              </span>
            </div>

            <div
              className="type-16 tabular-nums"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {lang === 'tl' ? 'Inilabas ' : 'Released '}
              {item.timeLabel} ·{' '}
              {lang === 'tl' ? item.dateLabelTl : item.dateLabelEn}
            </div>

            <h2
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? item.titleTl : item.titleEn}
            </h2>

            <p className="type-16" style={{ color: 'var(--adlaw-ink)' }}>
              {lang === 'tl' ? item.summaryTl : item.summaryEn}
            </p>

            <button
              type="button"
              onClick={() => setNewsArticleModal(item)}
              className="adlaw-btn-primary w-full"
            >
              {lang === 'tl' ? 'Basahin ang buong ulat' : 'Read full report'}
            </button>
          </motion.article>
        ))}
      </div>
    </div>
  );
};
