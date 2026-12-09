import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAdlaw } from '../context/AdlawContext';
import { ChatMessage } from '../types/adlaw';
import {
  format12hTime,
  formatTemp,
  formatWind,
  getConditionLabel,
  getHeatTier,
  getHeatTierLabel,
  getHourlyRainAtTime,
} from '../utils/weatherHelpers';
import { AdlawLogo } from './AdlawLogo';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';

interface AdlawChatDrawerProps {
  onClose: () => void;
}

export const AdlawChatDrawer: React.FC<AdlawChatDrawerProps> = ({
  onClose,
}) => {
  const { activeCity, preferences, planner } = useAdlaw();
  const { language: lang, units } = preferences;

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'adlaw',
      text:
        lang === 'tl'
          ? 'Kumusta! Itanong mo ang tungkol sa ulan, init, hangin o biyahe mo ngayon.'
          : 'Hello! Ask me about rain, heat, wind, or your commute today.',
      timestamp: 'now',
    },
  ]);
  const [input, setInput] = useState('');
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamedText]);

  const buildReply = (question: string): string => {
    const q = question.toLowerCase();
    const uwiTime = planner.days.mon.uwiTime;
    const uwiForecast = getHourlyRainAtTime(activeCity, uwiTime);
    const nextHour = getHourlyRainAtTime(
      activeCity,
      `${(Number(uwiTime.split(':')[0]) + 1) % 24}:00`
    );
    const heatTier = getHeatTier(activeCity.feelsLikeC);
    const tomorrow = activeCity.daily.find((d) => d.dayOffset === 1) || activeCity.daily[0];

    if (q.includes('uwi') || q.includes('home') || q.includes('commute') || q.includes('ulan') || q.includes('rain')) {
      const tStr = format12hTime(uwiTime);
      if (lang === 'tl') {
        const verdict =
          uwiForecast.rainProb >= 35 ? 'Malamang.' : 'Mababa lang.';
        return `${verdict} ${uwiForecast.rainProb}% ang tsansa ng ulan sa ${planner.destinationCity} pag-uwi mo nang ${tStr}. Sa ${activeCity.name}, nasa ${activeCity.rainProb}% ang ulan ngayon at ${nextHour.rainProb}% pagsapit ng kasunod na oras. Magdala ng payong o umuwi nang mas maaga kung kinakailangan.`;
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
          ? `Pinakamagandang magsampay sa ${activeCity.name} mula 8:00 AM hanggang 2:00 PM habang mababa ang ulan at nasa ${formatTemp(activeCity.tempC, units.temp)} ang init. Hanguin bago mag-4 PM.`
          : `Maulap at mataas ang halumigmig (${activeCity.humidity}%) ngayon sa ${activeCity.name}. Mas mabuting magsampay sa may bubong na lugar dahil may ${activeCity.rainProb}% tsansa ng ulan.`;
      }
      return dryHours.length >= 3
        ? `Best laundry window in ${activeCity.name} is 8:00 AM to 2:00 PM while rain chance stays low. Bring clothes in before 4:00 PM.`
        : `Humidity is ${activeCity.humidity}% with ${activeCity.rainProb}% rain risk in ${activeCity.name}. Dry laundry in a covered, ventilated area.`;
    }

    if (q.includes('suot') || q.includes('wear') || q.includes('bukas') || q.includes('tomorrow') || q.includes('init') || q.includes('heat')) {
      if (lang === 'tl') {
        return `Bukas sa ${activeCity.name}: ${formatTemp(tomorrow.lowC, units.temp)}–${formatTemp(tomorrow.highC, units.temp)}, ${tomorrow.rainProb}% tsansa ng ulan. Ang init ngayon ay nasa antas na ${getHeatTierLabel(heatTier, 'tl')} (ramdam ${formatTemp(activeCity.feelsLikeC, units.temp)}). Magsuot ng preskong cotton at magbaon ng tubig.`;
      }
      return `Tomorrow in ${activeCity.name}: ${formatTemp(tomorrow.lowC, units.temp)}–${formatTemp(tomorrow.highC, units.temp)} with ${tomorrow.rainProb}% rain probability. Current heat is ${getHeatTierLabel(heatTier, 'en')} (feels like ${formatTemp(activeCity.feelsLikeC, units.temp)}). Wear breathable light clothing and stay hydrated.`;
    }

    if (q.includes('bagyo') || q.includes('typhoon') || q.includes('lpa') || q.includes('storm')) {
      if (lang === 'tl') {
        return activeCity.alert?.active
          ? `May aktibong abiso ng malakas na ulan sa ${activeCity.name} (${activeCity.alert.rainProb}% mula ${activeCity.alert.startTime} hanggang ${activeCity.alert.endTime}). Laging sumubaybay sa opisyal na bulletin ng DOST-PAGASA.`
          : `Walang direktang Signal ng Bagyo sa ${activeCity.name} ngayon, ngunit umiiral ang easterlies na may ${activeCity.rainProb}% tsansa ng pulu-pulong ulan at hangin na ${formatWind(activeCity.windKmh, units.wind)}. Tingnan ang DOST-PAGASA para sa opisyal na update.`;
      }
      return activeCity.alert?.active
        ? `There is an active heavy rain advisory in ${activeCity.name} (${activeCity.alert.rainProb}% from ${activeCity.alert.startTime} to ${activeCity.alert.endTime}). Monitor official DOST-PAGASA bulletins.`
        : `No Tropical Cyclone Wind Signal is active over ${activeCity.name} right now. Easterlies bring ${activeCity.rainProb}% rain chance and ${formatWind(activeCity.windKmh, units.wind)} winds. Check DOST-PAGASA for official advisories.`;
    }

    // General summary
    if (lang === 'tl') {
      return `Sa ${activeCity.name} ngayon: ${formatTemp(activeCity.tempC, units.temp)} (${getConditionLabel(activeCity.condition, 'tl')}), ramdam ${formatTemp(activeCity.feelsLikeC, units.temp)}, ulan ${activeCity.rainProb}%, hangin ${formatWind(activeCity.windKmh, units.wind)}.`;
    }
    return `Current weather in ${activeCity.name}: ${formatTemp(activeCity.tempC, units.temp)} (${getConditionLabel(activeCity.condition, 'en')}), feels like ${formatTemp(activeCity.feelsLikeC, units.temp)}, ${activeCity.rainProb}% rain chance, wind ${formatWind(activeCity.windKmh, units.wind)}.`;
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
    }, 18);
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
        aria-label={lang === 'tl' ? 'Tanong kay ADLAW' : 'Ask ADLAW'}
        initial={{ y: 48, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 48, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full h-[88%] rounded-[32px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--adlaw-surface)',
          borderColor: 'var(--adlaw-border-strong)',
          boxShadow: '0 20px 48px color-mix(in oklch, #0d192b 35%, transparent)',
        }}
      >
        {/* Header */}
        <div
          className="p-6 pb-4 border-b flex items-start justify-between gap-3"
          style={{ borderColor: 'var(--adlaw-border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <AdlawLogo size={40} />
            <div className="min-w-0">
              <h2
                className="type-20 font-bold"
                style={{ color: 'var(--adlaw-ink)' }}
              >
                {lang === 'tl' ? 'Tanong kay ADLAW' : 'Ask ADLAW'}
              </h2>
              <p
                className="type-16 truncate"
                style={{ color: 'var(--adlaw-ink-muted)' }}
              >
                {lang === 'tl'
                  ? `Batay sa forecast para sa ${activeCity.name}`
                  : `Based on the forecast for ${activeCity.name}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'tl' ? 'Isara' : 'Close'}
            className="adlaw-focus min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer shrink-0"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div className="scroll-y no-scrollbar flex-1 p-6 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const display =
              msg.id === streamingId ? streamedText || '...' : msg.text;
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[85%] rounded-2xl px-4 py-3 border type-16"
                  style={{
                    backgroundColor: isUser
                      ? 'var(--adlaw-cta)'
                      : 'var(--adlaw-tile)',
                    borderColor: isUser
                      ? 'var(--adlaw-ink)'
                      : 'var(--adlaw-border)',
                    color: isUser
                      ? 'var(--adlaw-ink-on-cta)'
                      : 'var(--adlaw-ink)',
                  }}
                >
                  {display}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Quick prompts */}
        <HorizontalScrollStrip
          ariaLabel={lang === 'tl' ? 'Mabilisang tanong' : 'Quick prompts'}
          className="gap-2 px-6 py-3 border-t shrink-0"
        >
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendQuestion(prompt)}
              className="adlaw-focus shrink-0 whitespace-nowrap min-h-[44px] px-3 rounded-xl border type-16 font-medium cursor-pointer"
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
          className="p-4 pt-3 border-t space-y-1"
          style={{
            backgroundColor: 'var(--adlaw-surface)',
            borderColor: 'var(--adlaw-border)',
          }}
        >
          <label
            htmlFor="adlaw-chat-input"
            className="block type-16 font-medium"
            style={{ color: 'var(--adlaw-ink)' }}
          >
            {lang === 'tl' ? 'Ang tanong mo' : 'Your question'}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="adlaw-chat-input"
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
      </motion.div>
    </motion.div>
  );
};
