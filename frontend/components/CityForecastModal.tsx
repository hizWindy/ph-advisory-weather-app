import React from 'react';
import { motion } from 'framer-motion';
import { HomeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { CityWeather } from '../types/adlaw';
import {
  formatHourLabel,
  formatTemp,
  formatWind,
  getConditionLabel,
} from '../utils/weatherHelpers';
import { WeatherIcon } from './WeatherIcon';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';

interface CityForecastModalProps {
  city: CityWeather;
  layoutKey: string;
  onClose: () => void;
}

export const CityForecastModal: React.FC<CityForecastModalProps> = ({
  city,
  layoutKey,
  onClose,
}) => {
  const {
    preferences,
    makeHomeCity,
    activeCity,
    now,
    timeOfDay,
    setActiveTab,
  } = useAdlaw();
  const { language: lang, units } = preferences;
  const isHome = activeCity.id === city.id;
  const isNight = timeOfDay === 'night';

  const currentHour = now.getHours();
  const next12Hours = Array.from({ length: 12 }, (_, idx) => {
    const h = (currentHour + idx) % 24;
    const item = city.hourly.find((x) => x.hour === h) || city.hourly[0];
    return { ...item, isNow: idx === 0 };
  });

  const sevenDays = city.daily.filter((d) => d.dayOffset >= 0).slice(0, 7);

  const handleSetHome = () => {
    makeHomeCity(city.id);
    onClose();
    setActiveTab('dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-40 flex flex-col justify-end p-2 pt-8"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 45%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={city.name}
        layoutId={layoutKey}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-h-full rounded-[32px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: preferences.darkMode ? '#192e43' : '#f4f9dc',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        {/* Modal Scrollable Body */}
        <div className="scroll-y no-scrollbar p-6 space-y-4 flex-1">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                className="type-16 font-medium"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Forecast ng lungsod' : 'City forecast'}
              </p>
              <h2
                className="type-25 font-bold mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {city.name}
              </h2>
              <p
                className="type-16"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {city.province}
              </p>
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

          {/* Current temp + condition */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center border shrink-0"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  borderColor: 'var(--adlaw-ink)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                <WeatherIcon
                  condition={city.condition}
                  isNight={isNight}
                  size={28}
                />
              </div>
              <span
                className="type-39 font-bold tabular-nums"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {formatTemp(city.tempC, units.temp)}
              </span>
            </div>
            <div className="text-right">
              <div
                className="type-20 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {getConditionLabel(city.condition, lang)}
              </div>
              <div
                className="type-16 tabular-nums"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Ramdam' : 'Feels like'}{' '}
                {formatTemp(city.feelsLikeC, units.temp)}
              </div>
            </div>
          </div>

          {/* 3 metric tiles */}
          <div className="grid grid-cols-3 gap-2">
            <div className="adlaw-tile">
              <div
                className="type-16"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Taas/Baba' : 'High/Low'}
              </div>
              <div
                className="type-16 font-bold tabular-nums mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {formatTemp(city.highC, units.temp)}/
                {formatTemp(city.lowC, units.temp)}
              </div>
            </div>
            <div className="adlaw-tile">
              <div
                className="type-16"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Ulan' : 'Rain'}
              </div>
              <div
                className="type-16 font-bold tabular-nums mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {city.rainProb}%
              </div>
            </div>
            <div className="adlaw-tile">
              <div
                className="type-16"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Hangin' : 'Wind'}
              </div>
              <div
                className="type-16 font-bold tabular-nums mt-1"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {formatWind(city.windKmh, units.wind)}
              </div>
            </div>
          </div>

          {/* Susunod na 12 oras */}
          <div
            className="rounded-3xl p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--adlaw-surface)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Susunod na 12 oras' : 'Next 12 hours'}
            </h3>
            <HorizontalScrollStrip
              ariaLabel={lang === 'tl' ? 'Susunod na 12 oras' : 'Next 12 hours'}
              className="gap-2 pb-1"
            >
              {next12Hours.map((h, idx) => (
                <div
                  key={`${h.hour}-${idx}`}
                  className="shrink-0 whitespace-nowrap w-[76px] rounded-xl p-2 flex flex-col items-center gap-1 border"
                  style={{
                    backgroundColor: 'var(--adlaw-tile)',
                    borderColor: 'var(--adlaw-border)',
                  }}
                >
                  <span
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {formatHourLabel(h.hour, lang, h.isNow)}
                  </span>
                  <WeatherIcon
                    condition={h.condition}
                    isNight={h.hour >= 18 || h.hour < 6}
                    size={22}
                  />
                  <span
                    className="type-16 font-bold tabular-nums"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {formatTemp(h.tempC, units.temp)}
                  </span>
                  <span
                    className="type-16 tabular-nums"
                    style={{ color: 'var(--adlaw-ink-muted)' }}
                  >
                    {h.rainProb}%
                  </span>
                </div>
              ))}
            </HorizontalScrollStrip>
          </div>

          {/* 7-araw na tanaw */}
          <div
            className="rounded-3xl p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--adlaw-surface)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? '7-araw na tanaw' : '7-day outlook'}
            </h3>
            <div className="space-y-2">
              {sevenDays.map((d, idx) => (
                <div
                  key={d.dateLabelEn}
                  className="flex items-center justify-between gap-2 py-2 border-b last:border-b-0"
                  style={{ borderColor: 'var(--adlaw-border)' }}
                >
                  <span
                    className="type-16 font-bold w-24 shrink-0"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {idx === 0
                      ? lang === 'tl'
                        ? 'Ngayon'
                        : 'Today'
                      : idx === 1
                      ? lang === 'tl'
                        ? 'Bukas'
                        : 'Tomorrow'
                      : lang === 'tl'
                      ? d.dayShortTl
                      : d.dayShortEn}
                  </span>
                  <div className="flex items-center gap-2 tabular-nums">
                    <WeatherIcon condition={d.condition} size={20} />
                    <span
                      className="type-16"
                      style={{ color: 'var(--adlaw-ink-muted)' }}
                    >
                      {d.rainProb}%
                    </span>
                  </div>
                  <span
                    className="type-16 font-bold tabular-nums"
                    style={{ color: 'var(--adlaw-ink)' }}
                  >
                    {formatTemp(d.lowC, units.temp)} /{' '}
                    {formatTemp(d.highC, units.temp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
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
            {lang === 'tl' ? 'Isara' : 'Close'}
          </button>
          <button
            type="button"
            onClick={handleSetHome}
            className="adlaw-btn-primary flex-1"
          >
            <HomeIcon className="w-5 h-5 shrink-0" />
            <span>
              {isHome
                ? lang === 'tl'
                  ? 'Aktibong home city'
                  : 'Active home city'
                : lang === 'tl'
                ? 'Gawing home city'
                : 'Set as home city'}
            </span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
