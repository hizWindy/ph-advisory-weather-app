import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion } from 'framer-motion';

const ScrollRootContext = createContext<
  React.RefObject<HTMLElement | null> | undefined
>(undefined);

export const ScrollRootProvider: React.FC<{
  scrollRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}> = ({ scrollRef, children }) => (
  <ScrollRootContext.Provider value={scrollRef}>
    {children}
  </ScrollRootContext.Provider>
);

interface RevealCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  index?: number;
  tilt?: boolean;
  as?: 'section' | 'div' | 'article';
}

/**
 * Scroll-reveal card bound directly to its scrollable parent container via IntersectionObserver +
 * scroll listener with a guaranteed visible fallback so items never remain stuck invisible.
 */
export const RevealCard: React.FC<RevealCardProps> = ({
  children,
  className = '',
  style,
  index = 0,
  tilt = false,
  as = 'section',
}) => {
  const scrollRootRef = useContext(ScrollRootContext);
  const elRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(index < 2);
  const [tiltTransform, setTiltTransform] = useState({ rx: 0, ry: 0 });

  useEffect(() => {
    const el = elRef.current;
    if (!el || visible) return;

    const rootEl = scrollRootRef?.current || null;

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      const rootRect = rootEl
        ? rootEl.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      if (rect.top < rootRect.bottom + 40 && rect.bottom > rootRect.top - 40) {
        setVisible(true);
      }
    };

    checkVisible();

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setVisible(true);
            observer?.disconnect();
          }
        },
        { root: rootEl, threshold: 0.05 }
      );
      observer.observe(el);
    }

    const scrollTarget: HTMLElement | Window = rootEl || window;
    scrollTarget.addEventListener('scroll', checkVisible, { passive: true });
    const safetyTimer = window.setTimeout(() => setVisible(true), 450 + index * 30);

    return () => {
      observer?.disconnect();
      scrollTarget.removeEventListener('scroll', checkVisible);
      window.clearTimeout(safetyTimer);
    };
  }, [scrollRootRef, visible, index]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tilt || e.pointerType !== 'mouse' || !elRef.current) return;
    const rect = elRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const py = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setTiltTransform({ rx: -py * 2.5, ry: px * 2.5 });
  };

  const resetTilt = () => {
    if (tiltTransform.rx !== 0 || tiltTransform.ry !== 0) {
      setTiltTransform({ rx: 0, ry: 0 });
    }
  };

  const MotionComp =
    as === 'article'
      ? motion.article
      : as === 'div'
      ? motion.div
      : motion.section;

  return (
    <MotionComp
      ref={elRef}
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : 10,
        rotateX: tilt ? tiltTransform.rx : 0,
        rotateY: tilt ? tiltTransform.ry : 0,
      }}
      transition={{
        duration: 0.24,
        delay: Math.min(index * 0.03, 0.21),
        ease: 'easeOut',
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      className={className}
      style={{
        transformPerspective: tilt ? 900 : undefined,
        ...style,
      }}
    >
      {children}
    </MotionComp>
  );
};
