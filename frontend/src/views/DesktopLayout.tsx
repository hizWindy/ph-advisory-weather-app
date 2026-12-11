import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BuildingOffice2Icon,
  CalendarDaysIcon,
  GlobeAltIcon,
  HomeIcon,
  MoonIcon,
  NewspaperIcon,
  SunIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { NavTab } from '../types/adlaw';
import { formatTimeHeader } from '../utils/weatherHelpers';
import { AdlawLogo } from '../components/AdlawLogo';
import { PagasaDisclaimerBar } from '../components/TopChrome';
import { OfflineBanner } from '../components/OfflineBanner';
import { SevenDayOutlookCard } from '../components/SevenDayOutlookCard';
import { AdlawChatPanel } from '../components/AdlawChatDrawer';
import { AvatarMenuModal } from '../components/AvatarMenuModal';
import { CityForecastModal } from '../components/CityForecastModal';
import { NewsArticleModal } from '../components/NewsArticleModal';
import { PlannerFormModal } from '../components/PlannerFormModal';
import { ScrollRootProvider } from '../components/RevealCard';
import { DashboardView } from './DashboardView';
import { CityPickerView } from './CityPickerView';
import { PlannerView } from './PlannerView';
import { KlimaView } from './KlimaView';
import { NewsView } from './NewsView';

export const DesktopLayout: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    preferences,
    now,
    timeOfDay,
    usingCachedData,
    lastSavedAt,
    isAvatarMenuOpen,
    setIsAvatarMenuOpen,
    isPlannerFormOpen,
    setIsPlannerFormOpen,
    cityForecastModal,
    setCityForecastModal,
    newsArticleModal,
    setNewsArticleModal,
  } = useAdlaw();

  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const centerScrollRef = useRef<HTMLElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (centerScrollRef.current) {
      centerScrollRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!preferences.darkMode) return;
    setPointerPos({ x: e.clientX, y: e.clientY });
  };

  const { language: lang } = preferences;
  const isNight = timeOfDay === 'night';

  const railItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <HomeIcon className="w-5 h-5 shrink-0" />,
    },
    {
      id: 'cities',
      label: lang === 'tl' ? 'Lungsod' : 'Cities',
      icon: <BuildingOffice2Icon className="w-5 h-5 shrink-0" />,
    },
    {
      id: 'planner',
      label: 'Planner',
      icon: <CalendarDaysIcon className="w-5 h-5 shrink-0" />,
    },
    {
      id: 'klima',
      label: 'Klima',
      icon: <GlobeAltIcon className="w-5 h-5 shrink-0" />,
    },
    {
      id: 'news',
      label: lang === 'tl' ? 'Balita' : 'News',
      icon: <NewspaperIcon className="w-5 h-5 shrink-0" />,
    },
  ];

  return (
    <div
      className={`relative w-full h-screen max-h-screen overflow-hidden flex flex-col ${
        preferences.darkMode
          ? 'dark adlaw-canvas-dark'
          : 'adlaw-canvas-light'
      }`}
      onPointerMove={handlePointerMove}
    >
      {/* Subtle feTurbulence Grain Overlay over 60% Primary Canvas */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        style={{ opacity: preferences.darkMode ? 0.04 : 0.03 }}
      >
        <filter id="adlaw-desktop-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#adlaw-desktop-grain)" />
      </svg>

      {/* Desktop Dark-Mode Cursor Spotlight strictly interpolated in oklch between #192e43 and #0d192b */}
      {preferences.darkMode && pointerPos && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5]"
          style={{
            background: `radial-gradient(560px 560px at ${pointerPos.x}px ${pointerPos.y}px, color-mix(in oklch, #192e43 65%, #0d192b) 0%, color-mix(in oklch, #192e43 22%, #0d192b) 45%, transparent 72%)`,
            opacity: 0.45,
          }}
        />
      )}

      {/* Top Safe-Area Header & Persistent Single-Link PAGASA Disclaimer */}
      <header
        className="adlaw-safe-top relative z-20 shrink-0 px-6 py-3 border-b"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border)',
        }}
      >
        <PagasaDisclaimerBar lang={lang} />

        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              aria-label="ADLAW Dashboard"
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer shrink-0"
            >
              <AdlawLogo size={38} />
            </button>
            <div className="min-w-0">
              <div
                className="type-20 font-bold leading-none"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                ADLAW
              </div>
              <div
                className="type-16 truncate"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                Payo Adlaw, Kasama mo sa bawat sikat ng araw
              </div>
            </div>
          </div>

          {/* Persistent Live Asia/Manila (UTC+8) Date & Time Across All Tabs */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-[8px] border shrink-0"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
              color: 'var(--adlaw-ink)',
            }}
          >
            {isNight ? (
              <MoonIcon className="w-5 h-5 shrink-0" />
            ) : (
              <SunIcon className="w-5 h-5 shrink-0" />
            )}
            <span className="type-16 font-bold tabular-nums">
              {formatTimeHeader(now, lang)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAvatarMenuOpen(true)}
            aria-label={
              lang === 'tl' ? 'Profile at Settings' : 'Profile and Settings'
            }
            className="adlaw-focus min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              borderColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
            }}
          >
            <UserIcon className="w-5 h-5" />
          </button>
        </div>
      </header>

      <OfflineBanner
        lang={lang}
        usingCachedData={usingCachedData}
        lastSavedAt={lastSavedAt}
        isStale={false}
        staleTime={null}
      />

      {/* 16:9 Three-Column Contained Workspace */}
      <div className="relative z-10 flex-1 min-h-0 flex overflow-hidden">
        {/* Left Column: Scrollable Navigation Rail */}
        <aside
          className="w-60 shrink-0 border-r p-4 scroll-y no-scrollbar min-h-0"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <nav aria-label="Primary navigation" className="space-y-2">
            {railItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className="adlaw-focus relative w-full text-left min-h-[44px] px-4 py-2 rounded-[8px] flex items-center gap-3 cursor-pointer"
                  style={{
                    color: active
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink)',
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="adlaw-desktop-nav-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 440,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[8px]"
                      style={{ backgroundColor: 'var(--adlaw-cta)' }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span className="type-16 font-bold">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Center Column: Scrollable Bento Workspace / Active View */}
        <main
          ref={centerScrollRef}
          className="flex-1 min-w-0 min-h-0 scroll-y no-scrollbar p-6"
        >
          <ScrollRootProvider scrollRef={centerScrollRef}>
            <div className="max-w-5xl mx-auto">
              {activeTab === 'dashboard' && <DashboardView desktopBento />}
              {activeTab === 'cities' && <CityPickerView />}
              {activeTab === 'planner' && <PlannerView />}
              {activeTab === 'klima' && <KlimaView />}
              {activeTab === 'news' && <NewsView />}
            </div>
          </ScrollRootProvider>
        </main>

        {/* Right Column: Scoped 7-araw na tanaw on top + Tanong kay ADLAW AI Chatbot below */}
        <aside
          ref={rightScrollRef}
          className="w-[380px] xl:w-[410px] shrink-0 border-l p-4 scroll-y no-scrollbar min-h-0 flex flex-col gap-4"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          {activeTab === 'dashboard' && (
            <div
              className="rounded-[12px] p-4 border shrink-0"
              style={{
                backgroundColor: 'var(--adlaw-surface)',
                borderColor: 'var(--adlaw-border)',
              }}
            >
              <SevenDayOutlookCard compact />
            </div>
          )}

          <div
            className="flex-1 min-h-[360px] rounded-[12px] border flex flex-col overflow-hidden"
            style={{
              backgroundColor: 'var(--adlaw-surface)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <AdlawChatPanel embedded />
          </div>
        </aside>
      </div>

      {/* Overlays & Dialogs */}
      <AnimatePresence>
        {isAvatarMenuOpen && (
          <AvatarMenuModal onClose={() => setIsAvatarMenuOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPlannerFormOpen && (
          <PlannerFormModal onClose={() => setIsPlannerFormOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cityForecastModal && (
          <CityForecastModal
            city={cityForecastModal.city}
            layoutKey={cityForecastModal.layoutKey}
            onClose={() => setCityForecastModal(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {newsArticleModal && (
          <NewsArticleModal
            article={newsArticleModal}
            onClose={() => setNewsArticleModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DesktopLayout;