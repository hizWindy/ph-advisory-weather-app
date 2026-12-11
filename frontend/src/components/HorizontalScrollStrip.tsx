import React, { useEffect, useRef } from 'react';

interface HorizontalScrollStripProps {
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  alignSelector?: string;
  alignDependency?: string | number;
}

/**
 * Reliable horizontal scroll container for touch, wheel, and pointer drag:
 * - Translates vertical mouse wheel (deltaY) to horizontal scrollLeft
 * - Pointer drag with 6px click-suppression threshold
 * - Optionally auto-scroll-aligns a matching child element (e.g. [data-now="true"])
 * - Hides scrollbars across all browsers
 */
export const HorizontalScrollStrip: React.FC<HorizontalScrollStripProps> = ({
  children,
  className = '',
  ariaLabel,
  alignSelector,
  alignDependency,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (!alignSelector || !ref.current) return;
    const container = ref.current;
    const target = container.querySelector<HTMLElement>(alignSelector);
    if (target) {
      const left = Math.max(0, target.offsetLeft - container.offsetLeft);
      container.scrollTo({ left, behavior: 'smooth' });
    }
  }, [alignSelector, alignDependency]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

      const maxScroll = el.scrollWidth - el.clientWidth;
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
      const atEnd = el.scrollLeft >= maxScroll - 1 && e.deltaY > 0;
      if (atStart || atEnd) return;

      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;

    e.stopPropagation();
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;

    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) {
      dragState.current.moved = true;
    }
    if (dragState.current.moved) {
      el.scrollLeft = dragState.current.startScrollLeft - dx;
    }
  };

  const endDrag = () => {
    if (!dragState.current.active) return;
    if (dragState.current.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
    dragState.current.active = false;
    dragState.current.moved = false;
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  return (
    <div
      ref={ref}
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      onClickCapture={handleClickCapture}
      onTouchStart={(e) => e.stopPropagation()}
      className={`flex flex-row flex-nowrap items-stretch overflow-x-auto overscroll-x-contain touch-pan-x min-w-0 w-full no-scrollbar [&::-webkit-scrollbar]:hidden select-none ${className}`}
    >
      {children}
    </div>
  );
};
