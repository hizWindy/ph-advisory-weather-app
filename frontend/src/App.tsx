import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import {
  ChatBubbleOvalLeftEllipsisIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { AdlawProvider, useAdlaw } from './context/AdlawContext';
import { TopChrome } from './components/TopChrome';
import { BottomNav } from './components/BottomNav';
import { AdlawLogo } from './components/AdlawLogo';
import { AvatarMenuModal } from './components/AvatarMenuModal';
import { AdlawChatDrawer } from './components/AdlawChatDrawer';
import { PlannerFormModal } from './components/PlannerFormModal';
import { CityForecastModal } from './components/CityForecastModal';
import { NewsArticleModal } from './components/NewsArticleModal';
import { ScrollRootProvider } from './components/RevealCard';
import { DashboardView } from './views/DashboardView';
import { CityPickerView } from './views/CityPickerView';
import { PlannerView } from './views/PlannerView';
import { KlimaView } from './views/KlimaView';
import { NewsView } from './views/NewsView';
import { DesktopLayout } from './views/DesktopLayout';
import { OfflineBanner } from './components/OfflineBanner';

const PULL_THRESHOLD = 72;

const AdlawShell: React.FC = () => {
  const {
    activeTab,
    preferences,
    isRefreshing,
    refreshWeather,
    isChatOpen,
    setIsChatOpen,
    isAvatarMenuOpen,
    setIsAvatarMenuOpen,
    isPlannerFormOpen,
    setIsPlannerFormOpen,
    cityForecastModal,
    setCityForecastModal,
    newsArticleModal,
    setNewsArticleModal,
    usingCachedData,
    lastSavedAt,
  } = useAdlaw();

  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' && window.innerWidth >= 1024
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const pullStartY = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setScrollY(0);
  }, [activeTab]);

  if (isDesktop) {
    return <DesktopLayout />;
  }

  const anyModalOpen =
    isChatOpen ||
    isAvatarMenuOpen ||
    isPlannerFormOpen ||
    Boolean(cityForecastModal) ||
    Boolean(newsArticleModal);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    setScrollY(scrollRef.current.scrollTop);
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startPull = (clientY: number) => {
    if (!scrollRef.current || scrollRef.current.scrollTop > 0 || isRefreshing) {
      pullStartY.current = null;
      return;
    }
    pullStartY.current = clientY;
  };

  const movePull = (clientY: number) => {
    if (pullStartY.current === null) return;
    if (scrollRef.current && scrollRef.current.scrollTop > 0) {
      pullStartY.current = null;
      setPullDistance(0);
      return;
    }
    const delta = clientY - pullStartY.current;
    if (delta > 0) {
      setPullDistance(Math.min(104, delta * 0.65));
    } else {
      setPullDistance(0);
    }
  };

  const endPull = async () => {
    if (pullStartY.current === null) return;
    pullStartY.current = null;
    if (pullDistance >= PULL_THRESHOLD) {
      setPullDistance(PULL_THRESHOLD);
      await refreshWeather();
    }
    setPullDistance(0);
  };

  const pullProgress = isRefreshing
    ? 1
    : Math.min(1, pullDistance / PULL_THRESHOLD);
  const showPullIndicator = isRefreshing || pullDistance > 8;
  const lang = preferences.language;

  return (
    <div
      className={`adlaw-mobile-shell ${
        preferences.darkMode
          ? 'dark adlaw-canvas-dark'
          : 'adlaw-canvas-light'
      }`}
    >
      {/* Subtle feTurbulence Grain Overlay over 60% Primary Canvas */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
        style={{ opacity: preferences.darkMode ? 0.045 : 0.03 }}
      >
        <filter id="adlaw-mobile-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#adlaw-mobile-grain)" />
      </svg>

      {/* Scroll-linked Shrinking Top Header + Single-Link PAGASA Disclaimer */}
      <TopChrome compact={scrollY > 24} />

      {/* Quiet Cached-Mode Indicator (when opened via 1-minute offline fallback) */}
      <OfflineBanner
        lang={lang}
        usingCachedData={usingCachedData}
        lastSavedAt={lastSavedAt}
      />

      {/* Main Scrollable Content Area (4-column rhythm, 16px outer margins) */}
      <main
        ref={scrollRef}
        onScroll={handleScroll}
        onTouchStart={(e) => startPull(e.touches[0].clientY)}
        onTouchMove={(e) => movePull(e.touches[0].clientY)}
        onTouchEnd={endPull}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button === 0) {
            startPull(e.clientY);
          }
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' && pullStartY.current !== null) {
            movePull(e.clientY);
          }
        }}
        onPointerUp={endPull}
        onPointerCancel={endPull}
        className="scroll-y no-scrollbar relative z-10 flex-1 min-h-0 min-w-0 w-full px-4 pb-24"
      >
        {/* Progressive Pull-to-Refresh Custom Filipino Sun Logo */}
        <div
          className="flex items-center justify-center overflow-hidden transition-all duration-150"
          style={{
            height: showPullIndicator
              ? `${Math.max(52, pullDistance)}px`
              : '0px',
            opacity: showPullIndicator ? 1 : 0,
          }}
        >
          <div className={isRefreshing ? 'animate-spin' : ''}>
            <AdlawLogo size={42} fillProgress={pullProgress} />
          </div>
        </div>

        <ScrollRootProvider scrollRef={scrollRef}>
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'cities' && <CityPickerView />}
          {activeTab === 'planner' && <PlannerView />}
          {activeTab === 'klima' && <KlimaView />}
          {activeTab === 'news' && <NewsView />}
        </ScrollRootProvider>
      </main>

      {/* Internal Left Floating AI Chat & Scroll-to-Top Triggers (< 1024px) */}
      {!anyModalOpen && (
        <div className="pointer-events-none absolute left-4 bottom-[86px] z-20 flex flex-col items-center gap-2">
          {scrollY > 40 && (
            <button
              type="button"
              onClick={scrollToTop}
              aria-label={lang === 'tl' ? 'Bumalik sa itaas' : 'Scroll to top'}
              className="pointer-events-auto adlaw-focus w-11 h-11 rounded-[8px] border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--adlaw-surface)',
                borderColor: 'var(--adlaw-border-strong)',
                color: 'var(--adlaw-ink)',
                boxShadow:
                  '0 4px 14px color-mix(in oklch, #0d192b 18%, transparent)',
              }}
            >
              <ChevronUpIcon className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            aria-label={lang === 'tl' ? 'Tanong kay ADLAW' : 'Ask ADLAW'}
            className="pointer-events-auto adlaw-focus w-11 h-11 rounded-[8px] border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--adlaw-cta)',
              borderColor: 'var(--adlaw-cta)',
              color: 'var(--adlaw-ink-on-cta)',
              boxShadow:
                '0 4px 16px color-mix(in oklch, #0d192b 22%, transparent)',
            }}
          >
            <ChatBubbleOvalLeftEllipsisIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Mobile-Only Bottom Navbar (< 1024px) */}
      <BottomNav />

      {/* Overlays & Drawers */}
      <AnimatePresence>
        {isAvatarMenuOpen && (
          <AvatarMenuModal onClose={() => setIsAvatarMenuOpen(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isChatOpen && (
          <AdlawChatDrawer onClose={() => setIsChatOpen(false)} />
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

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AdlawProvider>
        <AdlawShell />
      </AdlawProvider>
    </MotionConfig>
  );
}

export default App;
