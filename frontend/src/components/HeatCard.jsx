import React from 'react';

const HEAT_LEVELS = {
  OK: {
    label: 'OK',
    threshold: '<32°C',
    badgeBg: '#2E6F6D',
    badgeText: '#FFF9E1',
    accentBorder: '#79B7B5',
    tips: [
      'Mag-hydrate pa rin nang regular lalo na kapag lumalabas at may errands.',
      'Okay naman mag-outdoor activities ngayon, pero medyo mainit pa rin kapag tirik ang araw.',
    ],
    tipsEn: [
      'Stay hydrated with regular sips of water during outdoor errands.',
      'Normal outdoor activities are comfortable, though midday sun can still feel warm.',
    ],
  },
  'Mag-ingat': {
    label: 'Mag-ingat',
    threshold: '33–41°C',
    badgeBg: '#6B2135',
    badgeText: '#FFF9E1',
    accentBorder: '#6B2135',
    tips: [
      'Uminom ng tubig kahit hindi pa nauuhaw, at mag-rest sa lilim kapag kaya.',
      'Magsuot ng presko at light-colored na damit, at iwasan muna ang matinding init sa tanghali.',
    ],
    tipsEn: [
      'Drink water regularly even before feeling thirsty and rest in shaded areas.',
      'Wear light, breathable clothing and limit strenuous activity under direct midday sun.',
    ],
  },
  Delikado: {
    label: 'Delikado',
    threshold: '≥42°C',
    badgeBg: '#850021',
    badgeText: '#FFF9E1',
    accentBorder: '#850021',
    tips: [
      'Iwasan ang matagal na exposure sa labas at manatili sa malamig o maayos ang hangin na lugar.',
      'Bantayan ang sarili at iba kung may signs ng heat exhaustion tulad ng hilo, sakit ng ulo, o sobrang pagpapawis.',
    ],
    tipsEn: [
      'Avoid prolonged outdoor exposure and stay in cool, well-ventilated spaces.',
      'Watch closely for heat exhaustion signs like dizziness, headache, or heavy sweating.',
    ],
  },
};

export default function HeatCard({ forecast, mockLevel, lang = 'tl' }) {
  const rawLevel = mockLevel || forecast?.heat_level || forecast?.heatLevel || 'OK';
  const levelConfig = HEAT_LEVELS[rawLevel] || HEAT_LEVELS.OK;

  const feelsLike =
    forecast?.feels_like ??
    forecast?.feelsLike ??
    forecast?.heat_index ??
    forecast?.heatIndex;

  const activeTips = lang === 'en' ? levelConfig.tipsEn : levelConfig.tips;

  return (
    <div
      className="component-card"
      style={{
        backgroundColor: '#FFF9E1',
        color: '#1E1815',
        border: `1.5px solid ${levelConfig.accentBorder}`,
        borderRadius: '12px',
        padding: '1.25rem',
      }}
    >
      {/* Header matching "Init at alinsangan" + level pill */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#1E1815' }}>
          Init at alinsangan
        </h3>
        <span
          style={{
            backgroundColor: levelConfig.badgeBg,
            color: levelConfig.badgeText,
            padding: '0.25rem 0.7rem',
            borderRadius: '6px',
            fontSize: '0.8rem',
            fontWeight: 600,
          }}
        >
          {levelConfig.label}
        </span>
      </div>

      {/* Feels-like reading */}
      <div style={{ margin: '0.85rem 0' }}>
        <span style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1E1815' }}>
          {feelsLike != null ? `${Math.round(feelsLike)}°C` : '--°C'}
        </span>
        <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem', color: '#5C5147' }}>
          Feels like ({levelConfig.threshold})
        </span>
      </div>

      {/* 2 Tips box matching the warm sand inner container */}
      <div
        style={{
          backgroundColor: '#F3EAD2',
          border: '1px solid #DFD2B2',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
        }}
      >
        <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.85rem', color: '#1E1815', lineHeight: 1.5 }}>
          {activeTips.slice(0, 2).map((tip, index) => (
            <li key={index} style={{ marginBottom: index === 0 ? '0.35rem' : 0 }}>
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Required disclaimer from Issue #71 */}
      <p style={{ fontSize: '0.75rem', color: '#5C5147', marginTop: '0.75rem', marginBottom: 0 }}>
        Estimate only. Check PAGASA for heat warnings.
      </p>
    </div>
  );
}