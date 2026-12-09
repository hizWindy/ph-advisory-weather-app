import React from 'react';
import { motion } from 'framer-motion';
import {
  BuildingOffice2Icon,
  CalendarDaysIcon,
  GlobeAltIcon,
  HomeIcon,
  NewspaperIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { NavTab } from '../types/adlaw';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, preferences } = useAdlaw();
  const lang = preferences.language;

  const sideItems: {
    id: Exclude<NavTab, 'planner'>;
    labelTl: string;
    labelEn: string;
    icon: React.ReactNode;
    slot: 'left' | 'right';
  }[] = [
    {
      id: 'dashboard',
      labelTl: 'Dashboard',
      labelEn: 'Dashboard',
      icon: <HomeIcon className="w-5 h-5 shrink-0" />,
      slot: 'left',
    },
    {
      id: 'cities',
      labelTl: 'Lungsod',
      labelEn: 'Cities',
      icon: <BuildingOffice2Icon className="w-5 h-5 shrink-0" />,
      slot: 'left',
    },
    {
      id: 'klima',
      labelTl: 'Klima',
      labelEn: 'Klima',
      icon: <GlobeAltIcon className="w-5 h-5 shrink-0" />,
      slot: 'right',
    },
    {
      id: 'news',
      labelTl: 'Balita',
      labelEn: 'News',
      icon: <NewspaperIcon className="w-5 h-5 shrink-0" />,
      slot: 'right',
    },
  ];

  const renderItem = (item: (typeof sideItems)[number]) => {
    const active = activeTab === item.id;
    const label = lang === 'tl' ? item.labelTl : item.labelEn;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveTab(item.id)}
        aria-label={label}
        aria-current={active ? 'page' : undefined}
        className="adlaw-focus relative min-h-[44px] px-2.5 py-2 rounded-full flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        style={{
          color: active ? 'var(--adlaw-ink-on-cta)' : 'var(--adlaw-ink)',
        }}
      >
        {active && (
          <motion.span
            layoutId="adlaw-liquid-nav-pill"
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="absolute inset-0 rounded-full border"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              borderColor: 'var(--adlaw-ink)',
            }}
          />
        )}
        <span className="relative z-10 flex items-center gap-1.5">
          {item.icon}
          {active && (
            <span className="type-16 font-bold whitespace-nowrap">{label}</span>
          )}
        </span>
      </button>
    );
  };

  const plannerActive = activeTab === 'planner';

  return (
    <nav
      aria-label="Main navigation"
      className="adlaw-safe-bottom relative z-20 px-4 pt-2 shrink-0"
    >
      <div
        className="relative rounded-full px-2 py-1.5 border flex items-center justify-between gap-1"
        style={{
          backgroundColor: 'var(--adlaw-nav-bg)',
          borderColor: 'var(--adlaw-border-strong)',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 8px 28px color-mix(in oklch, #0d192b 16%, transparent)',
        }}
      >
        {/* Left pair: Dashboard, City Picker */}
        <div className="flex items-center gap-1">
          {sideItems.filter((i) => i.slot === 'left').map(renderItem)}
        </div>

        {/* Center prominent circular Planner button */}
        <button
          type="button"
          onClick={() => setActiveTab('planner')}
          aria-label="Planner"
          aria-current={plannerActive ? 'page' : undefined}
          className="adlaw-focus relative -mt-6 flex flex-col items-center cursor-pointer shrink-0"
        >
          <motion.span
            animate={{ scale: plannerActive ? 1.06 : 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className="w-12 h-12 rounded-full border flex items-center justify-center"
            style={{
              backgroundColor: plannerActive
                ? 'var(--adlaw-cta)'
                : 'var(--adlaw-cta-btn)',
              borderColor: 'var(--adlaw-ink)',
              borderWidth: plannerActive ? '2px' : '1.5px',
              color: 'var(--adlaw-ink-on-cta)',
              boxShadow:
                '0 4px 12px color-mix(in oklch, #0d192b 22%, transparent)',
            }}
          >
            <CalendarDaysIcon className="w-6 h-6" />
          </motion.span>
          <span
            className="type-16 font-bold leading-none mt-1"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            Planner
          </span>
        </button>

        {/* Right pair: Klima, News */}
        <div className="flex items-center gap-1">
          {sideItems.filter((i) => i.slot === 'right').map(renderItem)}
        </div>
      </div>
    </nav>
  );
};
