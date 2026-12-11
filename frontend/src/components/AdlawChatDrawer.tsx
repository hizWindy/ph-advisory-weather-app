import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { ChatMessage } from '../types/adlaw';
import {
  DAY_ORDER,
  format12hTime,
  formatTemp,
  formatWind,
  getConditionLabel,
  getHeatTier,
  getHeatTierLabel,
  getHourlyRainAtTime,
  getPayoAccuracyPct,
} from '../utils/weatherHelpers';
import { getManilaDay } from '../utils/manilaTime';
import { AdlawLogo } from './AdlawLogo';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';

interface AdlawChatPanelProps {
  onClose?: () => void;
  embedded?: boolean;
}

/**
 * Shared Tanong kay ADLAW AI Weather Chatbot panel:
 * - Used embedded inside the 16:9 desktop right column (below 7-araw na tanaw)
 * - Used inside AdlawChatDrawer on mobile (< 1024px)
 * - Smooth auto-scroll on send and during streaming
 * - Explicit tabular accuracy + PAGASA verification note on every AI reply
 */
export const AdlawChatPanel: React.FC<AdlawChatPanelProps> = ({
  onClose,
  embedded = false,
}) => {
  const { activeCity, preferences, planner, now } = useAdlaw();
  const { language: lang, units } = preferences;
  const accuracyPct = getPayoAccuracyPct(activeCity);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'adlaw',
      text:
        lang === 'tl'
          ? `Kumusta! Ask me anything tungkol sa ulan, init, hangin, o commute sa ${activeCity.name}.`
          : `Hello! Ask me about rain, heat, wind, or your commute in ${activeCity.name}.`,
      timestamp: 'now',
    },
  ]);
  const [input, setInput] = useState('');
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState('');
  const feedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, streamedText]);

  const buildReply = (question: string): string => {
    const q = question.toLowerCase();
    const todayKey = DAY_ORDER[getManilaDay(now)];
    const todayPlan = planner.days[todayKey] || planner.days.mon;
    const uwiTime = todayPlan.uwiTime;
    const uwiForecast = getHourlyRainAtTime(activeCity, uwiTime);
    const nextHour = getHourlyRainAtTime(
      activeCity,
      `${(Number(uwiTime.split(':')[0]) + 1) % 24}:00`
    );
    const heatTier = getHeatTier(activeCity.feelsLikeC);
    const tomorrow =
      activeCity.daily.find((d) => d.dayOffset === 1) || activeCity.daily[0];

    if (
      q.includes('uwi') ||
      q.includes('home') ||
      q.includes('commute') ||
      q.includes('ulan') ||
      q.includes('rain')
    ) {
      const tStr = format12hTime(uwiTime);
      if (lang === 'tl') {
        const verdict =
          uwiForecast.rainProb >= 35
            ? 'Heads up, may chance ng ulan.'
            : 'Low risk sa ngayon.';
        return `${verdict} ${uwiForecast.rainProb}% ang rain probability sa ${planner.destinationCity} pag-uwi mo ng ${tStr}. Sa ${activeCity.name}, nasa ${activeCity.rainProb}% ngayon at ${nextHour.rainProb}% next hour—magdala ng payong bago umalis.`;
      }
      const verdict = uwiForecast.rainProb >= 35 ? 'Likely.' : 'Low risk.';
      return `${verdict} ${uwiForecast.rainProb}% chance of rain in ${planner.destinationCity} at your ${tStr} commute home. Currently ${activeCity.rainProb}% in ${activeCity.name}. Carry a foldable umbrella just in case.`;
    }

    if (q.includes('sampay') || q.includes('laundry') || q.includes('dry')) {
      const dryHours = activeCity.hourly.filter(
        (h) => h.hour >= 8 && h.hour <= 15 && h.rainProb < 35
      );
      if (lang === 'tl') {
        return dryHours.length >= 3
          ? `Best window para magsampay sa ${activeCity.name}: 8:00 AM–2:00 PM habang mababa ang rain chance (${formatTemp(
              activeCity.tempC,
              units.temp
            )}). Hanguin bago mag-4 PM.`
          : `Maulap at mataas ang humidity (${activeCity.humidity}%) sa ${activeCity.name}. Mas safe magsampay sa covered area dahil may ${activeCity.rainProb}% rain chance.`;
      }
      return dryHours.length >= 3
        ? `Best laundry window in ${activeCity.name} is 8:00 AM to 2:00 PM while rain chance stays low. Bring clothes in before 4:00 PM.`
        : `Humidity is ${activeCity.humidity}% with ${activeCity.rainProb}% rain risk in ${activeCity.name}. Dry laundry in a covered, ventilated area.`;
    }

    if (
      q.includes('suot') ||
      q.includes('wear') ||
      q.includes('bukas') ||
      q.includes('tomorrow') ||
      q.includes('init') ||
      q.includes('heat')
    ) {
      if (lang === 'tl') {
        return `Bukas sa ${activeCity.name}: ${formatTemp(
          tomorrow.lowC,
          units.temp
        )}–${formatTemp(tomorrow.highC, units.temp)}, ${
          tomorrow.rainProb
        }% rain chance. Heat level ngayon ay ${getHeatTierLabel(
          heatTier,
          'tl'
        )} (feels like ${formatTemp(
          activeCity.feelsLikeC,
          units.temp
        )}). Magsuot ng preskong cotton at magbaon ng tubig.`;
      }
      return `Tomorrow in ${activeCity.name}: ${formatTemp(
        tomorrow.lowC,
        units.temp
      )}–${formatTemp(tomorrow.highC, units.temp)} with ${
        tomorrow.rainProb
      }% rain probability. Current heat is ${getHeatTierLabel(
        heatTier,
        'en'
      )} (feels like ${formatTemp(
        activeCity.feelsLikeC,
        units.temp
      )}). Wear breathable light clothing and stay hydrated.`;
    }

    if (
      q.includes('bagyo') ||
      q.includes('typhoon') ||
      q.includes('lpa') ||
      q.includes('storm')
    ) {
      if (lang === 'tl') {
        return activeCity.alert?.active
          ? `May active heavy rain advisory sa ${activeCity.name} (${activeCity.alert.rainProb}% mula ${activeCity.alert.startTime} hanggang ${activeCity.alert.endTime}). Laging sumubaybay sa official DOST-PAGASA bulletin.`
          : `Walang direct Signal ng Bagyo sa ${activeCity.name} ngayon. Easterlies ang nagdadala ng ${activeCity.rainProb}% chance ng ulan at ${formatWind(
              activeCity.windKmh,
              units.wind
            )} wind.`;
      }
      return activeCity.alert?.active
        ? `There is an active heavy rain advisory in ${activeCity.name} (${activeCity.alert.rainProb}% from ${activeCity.alert.startTime} to ${activeCity.alert.endTime}). Monitor official DOST-PAGASA bulletins.`
        : `No Tropical Cyclone Wind Signal is active over ${activeCity.name} right now. Easterlies bring ${activeCity.rainProb}% rain chance and ${formatWind(
            activeCity.windKmh,
            units.wind
          )} winds.`;
    }

    if (lang === 'tl') {
      return `Sa ${activeCity.name} ngayon: ${formatTemp(
        activeCity.tempC,
        units.temp
      )} (${getConditionLabel(
        activeCity.condition,
        'tl'
      )}), feels like ${formatTemp(activeCity.feelsLikeC, units.temp)}, ulan ${
        activeCity.rainProb
      }%, hangin ${formatWind(activeCity.windKmh, units.wind)}.`;
    }
    return `Current weather in ${activeCity.name}: ${formatTemp(
      activeCity.tempC,
      units.temp
    )} (${getConditionLabel(
      activeCity.condition,
      'en'
    )}), feels like ${formatTemp(activeCity.feelsLikeC, units.temp)}, ${
      activeCity.rainProb
    }% rain chance, wind ${formatWind(activeCity.windKmh, units.wind)}.`;
  };

  const sendQuestion = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || streamingId) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: 'now',
    };
    const replyId = `a-${Date.now() + 1}`;
    const fullReply = buildReply(trimmed);

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: replyId, sender: 'adlaw', text: fullReply, timestamp: 'now' },
    ]);
    setInput('');
    setStreamingId(replyId);
    setStreamedText('');

    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 3;
      if (idx >= fullReply.length) {
        setStreamedText(fullReply);
        setStreamingId(null);
        window.clearInterval(timer);
      } else {
        setStreamedText(fullReply.slice(0, idx));
      }
    }, 16);
  };

  const quickPrompts =
    lang === 'tl'
      ? [
          'Uulan ba pag-uwi ko?',
          'Kailan pwedeng magsampay?',
          'Ano ang isusuot bukas?',
          'May bagyo ba?',
        ]
      : [
          'Will it rain on my way home?',
          'When can I dry laundry?',
          'What should I wear tomorrow?',
          'Is there a typhoon?',
        ];

  const accuracyNote =
    lang === 'tl'
      ? `Tinatayang accuracy: ${accuracyPct}% (50%–78%) — i-verify pa rin sa opisyal na ulat ng PAGASA.`
      : `Estimated accuracy: ${accuracyPct}% (50%–78%) — verify with official PAGASA bulletins.`;

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      {/* Header */}
      <div
        className={`${embedded ? 'p-4' : 'p-6 pb-4'} border-b flex items-center justify-between gap-3 shrink-0`}
        style={{ borderColor: 'var(--adlaw-border)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <AdlawLogo size={embedded ? 34 : 40} />
          <div className="min-w-0">
            <h2
              className="type-20 font-bold truncate"
              style={{ color: 'var(--adlaw-ink)' }}
            >
              {lang === 'tl' ? 'Tanong kay ADLAW' : 'Ask ADLAW'}
            </h2>
            <p
              className="type-16 truncate"
              style={{ color: 'var(--adlaw-ink-muted)' }}
            >
              {activeCity.name}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'tl' ? 'Isara' : 'Close'}
            className="adlaw-focus min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center cursor-pointer shrink-0"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Generous Scrollable Messages Feed */}
      <div
        ref={feedRef}
        className={`scroll-y no-scrollbar flex-1 min-h-[240px] ${
          embedded ? 'p-4' : 'p-6'
        } space-y-4`}
      >
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const display =
            msg.id === streamingId ? streamedText || '...' : msg.text;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${
                isUser ? 'items-end' : 'items-start'
              } gap-1`}
            >
              <div
                className="max-w-[90%] rounded-[8px] px-4 py-3 border type-16"
                style={{
                  backgroundColor: isUser
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-tile)',
                  borderColor: isUser
                    ? 'var(--adlaw-cta)'
                    : 'var(--adlaw-border)',
                  color: isUser
                    ? 'var(--adlaw-ink-on-cta)'
                    : 'var(--adlaw-ink)',
                }}
              >
                {display}
              </div>
              {!isUser && (
                <p
                  className="type-16 tabular-nums px-1"
                  style={{ color: 'var(--adlaw-ink-muted)' }}
                >
                  {accuracyNote}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Prompts */}
      <HorizontalScrollStrip
        ariaLabel={lang === 'tl' ? 'Mabilisang tanong' : 'Quick prompts'}
        className={`gap-2 ${embedded ? 'px-4 py-2' : 'px-6 py-3'} border-t shrink-0`}
      >
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendQuestion(prompt)}
            className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-3 rounded-[8px] border type-16 font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--adlaw-tile)',
              borderColor: 'var(--adlaw-border)',
              color: 'var(--adlaw-ink)',
            }}
          >
            {prompt}
          </button>
        ))}
      </HorizontalScrollStrip>

      {/* Input Footer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="p-4 pt-3 border-t space-y-1 shrink-0"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border)',
        }}
      >
        <label
          htmlFor={embedded ? 'adlaw-chat-input-desktop' : 'adlaw-chat-input'}
          className="block type-16 font-bold"
          style={{ color: 'var(--adlaw-ink)' }}
        >
          {lang === 'tl' ? 'Ang tanong mo' : 'Your question'}
        </label>
        <div className="flex items-center gap-2">
          <input
            id={embedded ? 'adlaw-chat-input-desktop' : 'adlaw-chat-input'}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === 'tl' ? 'Hal. May bagyo ba?' : 'e.g. Is there a typhoon?'
            }
            className="adlaw-input flex-1"
          />
          <button
            type="submit"
            aria-label={lang === 'tl' ? 'Ipadala' : 'Send'}
            className="adlaw-btn-primary shrink-0 w-12 px-0"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

interface AdlawChatDrawerProps {
  onClose: () => void;
}

export const AdlawChatDrawer: React.FC<AdlawChatDrawerProps> = ({ onClose }) => {
  const { preferences } = useAdlaw();
  const lang = preferences.language;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col justify-end p-3 pt-10"
      style={{
        backgroundColor: 'color-mix(in oklch, #0d192b 45%, transparent)',
      }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'tl' ? 'Tanong kay ADLAW' : 'Ask ADLAW'}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="w-full h-[86dvh] rounded-[12px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        <AdlawChatPanel onClose={onClose} />
      </motion.div>
    </motion.div>
  );
};
