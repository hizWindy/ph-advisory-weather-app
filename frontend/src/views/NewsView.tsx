import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { NewsCategory } from '../types/adlaw';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import { SkeletonNewsList } from '../components/Skeleton';
import { OfflineTimeoutCard } from '../components/OfflineBanner';

const CATEGORIES: { key: NewsCategory; labelTl: string; labelEn: string }[] = [
  { key: 'all', labelTl: 'Lahat', labelEn: 'All' },
  {
    key: 'pagasa',
    labelTl: 'PAGASA Bulletin',
    labelEn: 'PAGASA Bulletin',
  },
  { key: 'typhoon', labelTl: 'Bagyo at ulan', labelEn: 'Typhoon and Rain' },
  {
    key: 'heat',
    labelTl: 'Init at Panahon',
    labelEn: 'Heat and Weather',
  },
];

export const NewsView: React.FC = () => {
  const {
    newsItems,
    preferences,
    setNewsArticleModal,
    isLoading,
    offlineTimedOut,
    openLastSavedData,
  } = useAdlaw();
  const lang = preferences.language;
  const [category, setCategory] = useState<NewsCategory>('all');

  const filteredNews = useMemo(() => {
    if (category === 'all') return newsItems;
    return newsItems.filter((item) => item.category === category);
  }, [newsItems, category]);

  if (offlineTimedOut) {
    return (
      <OfflineTimeoutCard lang={lang} onOpenLastSaved={openLastSavedData} />
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonNewsList count={3} />
      </div>
    );
  }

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
              className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-4 rounded-[8px] type-16 font-bold inline-flex items-center gap-1.5 cursor-pointer border"
              style={{
                backgroundColor: active
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-surface)',
                color: active
                  ? 'var(--adlaw-ink-on-cta)'
                  : 'var(--adlaw-ink)',
                borderColor: active
                  ? 'var(--adlaw-cta)'
                  : 'var(--adlaw-border)',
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
        {filteredNews.map((item, idx) => (
          <motion.article
            key={item.id}
            layoutId={`news-card-${item.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.22,
              delay: Math.min(idx * 0.03, 0.15),
              ease: 'easeOut',
            }}
            className="adlaw-card space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-block px-3 py-1 rounded-[8px] type-16 font-bold"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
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
