import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import {
  ChatBubbleOvalLeftEllipsisIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import { AdlawProvider, useAdlaw } from '../context/AdlawContext';
import { TopChrome } from '../components/TopChrome';
import { BottomNav } from '../components/BottomNav';
import { AdlawLogo } from '../components/AdlawLogo';
import { AvatarMenuModal } from '../components/AvatarMenuModal';
import { SettingsModal } from '../components/SettingsModal';
import { AdlawChatDrawer } from '../components/AdlawChatDrawer';
import { PlannerFormModal } from '../components/PlannerFormModal';
import { CityForecastModal } from '../components/CityForecastModal';
import { NewsArticleModal } from '../components/NewsArticleModal';
import { DashboardView } from '../views/DashboardView';
import { CityPickerView } from '../views/CityPickerView';
import { PlannerView } from '../views/PlannerView';
import { KlimaView } from '../views/KlimaView';
import { NewsView } from '../views/NewsView';

const PULL_THRESHOLD = 72;

const AdlawShell: React.FC = () => {
  const {
    activeTab,
    preferences,
    isRefreshing,
    refreshWeather,
    isSettingsOpen,
    setIsSettingsOpen,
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
  } = useAdlaw();

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [pullDistance, setPullDistance] = useState(0);
  const pullStartY = useRef<number | null>(null);

  // Reset scroll position when switching tabs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setScrollY(0);
  }, [activeTab]);

  const anyModalOpen =
    isSettingsOpen ||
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

  // Touch & pointer pull-to-refresh at top of scrollable view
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
    <div className="adlaw-stage">
      <div
        className={`adlaw-phone-frame ${
          preferences.darkMode
            ? 'dark adlaw-canvas-dark'
            : 'adlaw-canvas-light'
        }`}
      >
        {/* Subtle feTurbulence Grain Overlay over 60% canvas, behind text surfaces */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
          style={{ opacity: preferences.darkMode ? 0.045 : 0.03 }}
        >
          <filter id="adlaw-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#adlaw-grain)" />
        </svg>

        {/* Scroll-linked Shrinking Top Header + PAGASA Disclaimer */}
        <TopChrome compact={scrollY > 24} />

        {/* Main Scrollable Content Area */}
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
          className="scroll-y no-scrollbar relative z-10 flex-1 min-w-0 w-full px-4 pb-28"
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

          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'cities' && <CityPickerView />}
          {activeTab === 'planner' && <PlannerView />}
          {activeTab === 'klima' && <KlimaView />}
          {activeTab === 'news' && <NewsView />}
        </main>

        {/* Internal Left Floating Controls (above bottom nav, inside 9:16 frame) */}
        {!anyModalOpen && (
          <div className="pointer-events-none absolute left-4 bottom-[78px] z-20 flex flex-col items-center gap-2">
            {scrollY > 0 && (
              <button
                type="button"
                onClick={scrollToTop}
                aria-label={lang === 'tl' ? 'Bumalik sa itaas' : 'Scroll to top'}
                className="pointer-events-auto adlaw-focus w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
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
              className="pointer-events-auto adlaw-focus w-11 h-11 rounded-full border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: preferences.darkMode
                  ? 'var(--adlaw-tile)'
                  : 'var(--adlaw-surface)',
                borderColor: 'var(--adlaw-border-strong)',
                color: 'var(--adlaw-ink)',
                boxShadow:
                  '0 4px 16px color-mix(in oklch, #0d192b 22%, transparent)',
              }}
            >
              <ChatBubbleOvalLeftEllipsisIcon className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Liquid Floating Pill Bottom Navigation */}
        <BottomNav />

        {/* Internal Frame Overlays & Drawers */}
        <AnimatePresence>
          {isAvatarMenuOpen && (
            <AvatarMenuModal
              onClose={() => setIsAvatarMenuOpen(false)}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isSettingsOpen && (
            <SettingsModal onClose={() => setIsSettingsOpen(false)} />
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
