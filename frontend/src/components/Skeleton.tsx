import React from 'react';

interface SkeletonProps {
  className?: string;
  h?: string;
  w?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className = '',
  h,
  w,
}) => {
  return (
    <div
      className={`animate-pulse rounded-[8px] ${className}`}
      style={{
        ...(h ? { height: h } : {}),
        ...(w ? { width: w } : {}),
        backgroundColor: 'var(--adlaw-tile)',
      }}
    />
  );
};

export const SkeletonCard: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div className={`adlaw-card space-y-4 ${className}`} aria-hidden="true">
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-2 flex-1">
        <Skeleton h="18px" w="45%" />
        <Skeleton h="28px" w="65%" />
        <Skeleton h="18px" w="40%" />
      </div>
      <Skeleton h="44px" w="72px" />
    </div>
    <div className="grid grid-cols-3 gap-2">
      <Skeleton h="56px" />
      <Skeleton h="56px" />
      <Skeleton h="56px" />
    </div>
  </div>
);

export const SkeletonGraphCard: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <div className={`adlaw-card space-y-4 ${className}`} aria-hidden="true">
    <div className="flex items-center justify-between gap-2">
      <Skeleton h="24px" w="50%" />
      <Skeleton h="28px" w="96px" />
    </div>
    <Skeleton h="110px" w="100%" />
    <Skeleton h="18px" w="80%" />
  </div>
);

export const SkeletonHourly: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="adlaw-card space-y-4" aria-hidden="true">
    <Skeleton h="24px" w="48%" />
    <div className="flex flex-row gap-2 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="shrink-0 w-[80px] rounded-[8px] p-2 flex flex-col items-center gap-2 border animate-pulse"
          style={{
            backgroundColor: 'var(--adlaw-tile)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <Skeleton h="18px" w="52px" />
          <Skeleton h="24px" w="24px" className="rounded-full" />
          <Skeleton h="20px" w="40px" />
          <Skeleton h="16px" w="36px" />
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonDaily: React.FC<{ count?: number }> = ({ count = 7 }) => (
  <div className="adlaw-card space-y-4" aria-hidden="true">
    <Skeleton h="24px" w="55%" />
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between gap-2 py-2 border-b last:border-b-0"
          style={{ borderColor: 'var(--adlaw-border)' }}
        >
          <Skeleton h="20px" w="72px" />
          <Skeleton h="20px" w="56px" />
          <Skeleton h="20px" w="76px" />
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonNewsList: React.FC<{ count?: number }> = ({
  count = 3,
}) => (
  <div className="space-y-4" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="adlaw-card space-y-3 animate-pulse">
        <Skeleton h="28px" w="140px" />
        <Skeleton h="18px" w="180px" />
        <Skeleton h="24px" w="90%" />
        <Skeleton h="40px" w="100%" />
        <Skeleton h="44px" w="100%" />
      </div>
    ))}
  </div>
);
