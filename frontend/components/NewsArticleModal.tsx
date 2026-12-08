import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowTopRightOnSquareIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { NewsItem } from '../types/adlaw';

interface NewsArticleModalProps {
  article: NewsItem;
  onClose: () => void;
}

export const NewsArticleModal: React.FC<NewsArticleModalProps> = ({
  article,
  onClose,
}) => {
  const { preferences } = useAdlaw();
  const lang = preferences.language;

  const categoryLabel = (cat: NewsItem['category']) => {
    if (cat === 'pagasa') return 'PAGASA Bulletins';
    if (cat === 'typhoon')
      return lang === 'tl' ? 'Bagyo at Ulan' : 'Typhoon and Rain';
    return lang === 'tl' ? 'Init at Kapaligiran' : 'Heat and Environment';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex flex-col justify-end p-2 pt-8"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 50%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'tl' ? article.titleTl : article.titleEn}
        layoutId={`news-card-${article.id}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-full rounded-[32px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: preferences.darkMode ? '#192e43' : '#f4f9dc',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        <div className="scroll-y no-scrollbar p-6 space-y-4 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-3 py-1 rounded-xl border type-16 font-bold"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  borderColor: 'var(--adlaw-ink)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                {article.source}
              </span>
              <span
                className="type-16"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {categoryLabel(article.category)}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'tl' ? 'Isara' : 'Close'}
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <h2
            className="type-25 font-bold"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? article.titleTl : article.titleEn}
          </h2>

          <div
            className="type-16 tabular-nums"
            style={{ color: 'var(--adlaw-ink-muted)' }}
          >
            {article.author ? `${article.author} · ` : ''}
            {article.timeLabel} ·{' '}
            {lang === 'tl' ? article.dateLabelTl : article.dateLabelEn}
          </div>

          <p
            className="type-20 font-medium"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? article.leadTl : article.leadEn}
          </p>

          <div className="space-y-4 pt-2">
            {(lang === 'tl' ? article.bodyTl : article.bodyEn).map(
              (para, idx) => (
                <p
                  key={idx}
                  className="type-16"
                  style={{ color: 'var(--adlaw-ink)' }}
                >
                  {para}
                </p>
              )
            )}
          </div>
        </div>

        <div
          className="p-4 border-t flex items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="adlaw-btn-ghost shrink-0"
          >
            {lang === 'tl' ? 'Bumalik' : 'Back'}
          </button>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="adlaw-btn-primary flex-1 no-underline"
          >
            <span>
              {lang === 'tl'
                ? `Basahin sa ${article.source}`
                : `Read on ${article.source}`}
            </span>
            <ArrowTopRightOnSquareIcon className="w-5 h-5 shrink-0" />
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
};
