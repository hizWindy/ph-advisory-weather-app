import React from 'react';
import { motion } from 'framer-motion';
import { HomeIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { CityWeather } from '../types/adlaw';
import {
  convertTemp,
  formatHourLabel,
  formatPressure,
  formatTemp,
  formatWind,
  getConditionLabel,
} from '../utils/weatherHelpers';
import {
  buildManila7Days,
  buildNext24Hours,
} from '../utils/manilaTime';
import { WeatherIcon } from './WeatherIcon';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { GaugeChart, LineChart, SparkRing } from './Graphify';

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

  const next12Hours = buildNext24Hours(city, lang, now).slice(0, 12);
  const sevenDays = buildManila7Days(city, lang, now);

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
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed lg:absolute inset-0 z-50 flex flex-col justify-end lg:justify-center lg:items-center p-3 lg:p-6"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 48%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={city.name}
        layoutId={layoutKey}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[680px] max-h-[88dvh] rounded-[12px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        {/* Scrollable Breakdown Body */}
        <div className="scroll-y no-scrollbar p-6 space-y-4 flex-1 min-h-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                className="type-16 font-medium"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl' ? 'Buong Forecast Breakdown' : 'Full Forecast Breakdown'}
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
                {city.province} · {city.region}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'tl' ? 'Isara' : 'Close'}
              className="adlaw-focus min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Current Temp + Condition */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--adlaw-cta)',
                  color: 'var(--adlaw-ink-on-cta)',
                }}
              >
                <WeatherIcon
                  condition={city.condition}
                  isNight={isNight}
                  size={26}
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

          {/* Tabular Metric Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="adlaw-tile">
              <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {lang === 'tl' ? 'Taas/Baba' : 'High/Low'}
              </div>
              <div className="type-16 font-bold tabular-nums mt-1" style={{ color: 'var(--adlaw-ink)' }}>
                {formatTemp(city.highC, units.temp)}/{formatTemp(city.lowC, units.temp)}
              </div>
            </div>
            <div className="adlaw-tile">
              <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {lang === 'tl' ? 'Ulan' : 'Rain'}
              </div>
              <div className="type-16 font-bold tabular-nums mt-1" style={{ color: 'var(--adlaw-ink)' }}>
                {city.rainProb}%
              </div>
            </div>
            <div className="adlaw-tile">
              <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {lang === 'tl' ? 'Hangin' : 'Wind'}
              </div>
              <div className="type-16 font-bold tabular-nums mt-1" style={{ color: 'var(--adlaw-ink)' }}>
                {formatWind(city.windKmh, units.wind)}
              </div>
            </div>
            <div className="adlaw-tile">
              <div className="type-16" style={{ color: 'var(--adlaw-ink-muted)' }}>
                {lang === 'tl' ? 'Presyon' : 'Pressure'}
              </div>
              <div className="type-16 font-bold tabular-nums mt-1" style={{ color: 'var(--adlaw-ink)' }}>
                {formatPressure(city.pressureHpa, units.pressure)}
              </div>
            </div>
          </div>

          {/* Alive Graphify Gauges: UV & Humidity + Rain Probability */}
          <div
            className="rounded-[8px] p-4 border grid grid-cols-1 sm:grid-cols-2 gap-4 items-center"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <GaugeChart
              value={city.uvIndex}
              min={0}
              max={11}
              label="UV Index"
              thresholds={[
                { value: 6, label: 'High' },
                { value: 8, label: 'Very High' },
              ]}
              width={170}
              height={102}
            />
            <div className="flex items-center justify-around gap-3">
              <SparkRing
                value={city.humidity}
                max={100}
                label={lang === 'tl' ? 'Humidity' : 'Humidity'}
                displayValue={`${city.humidity}%`}
              />
              <SparkRing
                value={city.rainProb}
                max={100}
                label={lang === 'tl' ? 'Ulan' : 'Rain'}
                displayValue={`${city.rainProb}%`}
              />
            </div>
          </div>

          {/* Graphify Hourly Temperature Range Band + Rain Arc */}
          <div
            className="rounded-[8px] p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl'
                ? 'Temperatura at Ulan (12 oras)'
                : 'Temperature & Rain Trend (12h)'}
            </h3>
            <LineChart
              data={next12Hours.map((h) => ({
                x: formatHourLabel(h.hour, lang, h.isNow),
                y: convertTemp(h.tempC, units.temp),
                bandLow: convertTemp(h.tempC - 1, units.temp),
                bandHigh: convertTemp(h.feelsLikeC, units.temp),
              }))}
              unit={`°${units.temp}`}
              height={130}
            />
          </div>

          {/* Susunod na 12 oras horizontal strip */}
          <div
            className="rounded-[8px] p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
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
                  className="shrink-0 whitespace-nowrap w-[76px] rounded-[8px] p-2 flex flex-col items-center gap-1 border"
                  style={{
                    backgroundColor: h.isNow
                      ? 'var(--adlaw-cta)'
                      : 'var(--adlaw-surface)',
                    borderColor: h.isNow
                      ? 'var(--adlaw-cta)'
                      : 'var(--adlaw-border)',
                    color: h.isNow
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink)',
                  }}
                >
                  <span className="type-16 tabular-nums font-bold">
                    {formatHourLabel(h.hour, lang, h.isNow)}
                  </span>
                  <WeatherIcon
                    condition={h.condition}
                    isNight={h.hour >= 18 || h.hour < 6}
                    size={22}
                  />
                  <span className="type-16 font-bold tabular-nums">
                    {formatTemp(h.tempC, units.temp)}
                  </span>
                  <span className="type-16 tabular-nums">{h.rainProb}%</span>
                </div>
              ))}
            </HorizontalScrollStrip>
          </div>

          {/* 7-araw na tanaw */}
          <div
            className="rounded-[8px] p-4 border space-y-2"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
            }}
          >
            <h3
              className="type-20 font-bold"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? '7-araw na tanaw' : '7-day outlook'}
            </h3>
            <div className="space-y-1">
              {sevenDays.map((d, idx) => {
                const isToday = idx === 0;
                return (
                  <div
                    key={d.dateLabelEn}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-[8px]"
                    style={{
                      backgroundColor: isToday
                        ? 'var(--adlaw-cta)'
                        : 'transparent',
                      color: isToday
                        ? 'var(--adlaw-ink-on-cta)'
                        : 'var(--adlaw-ink)',
                    }}
                  >
                    <span className="type-16 font-bold w-28 shrink-0">
                      {isToday
                        ? lang === 'tl'
                          ? 'Ngayon'
                          : 'Today'
                        : idx === 1
                        ? lang === 'tl'
                          ? 'Bukas'
                          : 'Tomorrow'
                        : `${lang === 'tl' ? d.dayShortTl : d.dayShortEn} · ${
                            lang === 'tl' ? d.dateLabelTl : d.dateLabelEn
                          }`}
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <WeatherIcon condition={d.condition} size={20} />
                      <span className="type-16">{d.rainProb}%</span>
                    </div>
                    <span className="type-16 font-bold tabular-nums">
                      {formatTemp(d.lowC, units.temp)} /{' '}
                      {formatTemp(d.highC, units.temp)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div
          className="p-4 border-t flex items-center justify-between gap-4 shrink-0"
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
                  ? 'Aktibong Home City'
                  : 'Active Home City'
                : lang === 'tl'
                ? 'Gawing Home City'
                : 'Set as Home City'}
            </span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
