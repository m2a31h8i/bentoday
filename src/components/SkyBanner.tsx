import React from 'react';
import { Flame, Sparkles, Sun, Sunrise, Sunset, Moon } from 'lucide-react';
import { SkyTime } from '../types';
import { FoodDoodle } from './FoodDoodles';

export type ResolvedSky = 'sunrise' | 'day' | 'golden' | 'night';

export function resolveSky(pref: SkyTime): ResolvedSky {
  if (pref !== 'auto') return pref;
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return 'sunrise';
  if (h >= 10 && h < 16) return 'day';
  if (h >= 16 && h < 20) return 'golden';
  return 'night';
}

const SKY_STYLES: Record<
  ResolvedSky,
  {
    bg: string;
    greeting: string;
    subtitle: string;
    hill1: string;
    hill2: string;
    cloud: string;
    text: string;
    subtext: string;
    orb: string;
    badgeBg: string;
  }
> = {
  sunrise: {
    bg: 'linear-gradient(180deg, #ffd6d6 0%, #ffe9c8 60%, #fff6d9 100%)',
    greeting: 'Good morning',
    subtitle: 'Breakfast sky — time to cook up a happy day!',
    hill1: '#b8e09e',
    hill2: '#95ca7e',
    cloud: '#fffaf4',
    text: '#463529',
    subtext: '#6e5242',
    orb: '#ffbc5e',
    badgeBg: 'rgba(255, 253, 247, 0.85)',
  },
  day: {
    bg: 'linear-gradient(180deg, #bfe6ff 0%, #e1f5ff 62%, #fff9e6 100%)',
    greeting: 'Good afternoon',
    subtitle: 'Fresh lunch breeze — one yummy win at a time!',
    hill1: '#a8de8e',
    hill2: '#80c46b',
    cloud: '#ffffff',
    text: '#383028',
    subtext: '#584b3e',
    orb: '#ffd15c',
    badgeBg: 'rgba(255, 253, 247, 0.88)',
  },
  golden: {
    bg: 'linear-gradient(180deg, #ffae9d 0%, #ffd0a1 55%, #ffefc2 100%)',
    greeting: 'Good evening',
    subtitle: 'Golden tea-time — savor every little win today!',
    hill1: '#a2c97e',
    hill2: '#7fa864',
    cloud: '#fff2e6',
    text: '#4a2f2a',
    subtext: '#6f483e',
    orb: '#ff9666',
    badgeBg: 'rgba(255, 248, 238, 0.85)',
  },
  night: {
    bg: 'linear-gradient(180deg, #21294b 0%, #333c69 58%, #4d4e78 100%)',
    greeting: 'Good night',
    subtitle: 'Midnight snack sky — wrap up gently & rest well!',
    hill1: '#2f4558',
    hill2: '#243548',
    cloud: '#4a5582',
    text: '#fff4e4',
    subtext: '#dfd5e8',
    orb: '#ffe399',
    badgeBg: 'rgba(34, 41, 68, 0.78)',
  },
};

interface SkyBannerProps {
  name: string;
  skyPref: SkyTime;
  onChangeSky: (s: SkyTime) => void;
  doneToday: number;
  totalToday: number;
  streak: number;
  xp: number;
  level: number;
  chefTitle: string;
  foodsToday: number;
}

export const SkyBanner: React.FC<SkyBannerProps> = ({
  name,
  skyPref,
  onChangeSky,
  doneToday,
  totalToday,
  streak,
  xp,
  level,
  chefTitle,
  foodsToday,
}) => {
  const sky = resolveSky(skyPref);
  const s = SKY_STYLES[sky];
  const pct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const skyButtons: { id: SkyTime; label: string; icon: React.ReactNode }[] = [
    { id: 'sunrise', label: 'Morning', icon: <Sunrise size={13} /> },
    { id: 'day', label: 'Day', icon: <Sun size={13} /> },
    { id: 'golden', label: 'Tea', icon: <Sunset size={13} /> },
    { id: 'night', label: 'Night', icon: <Moon size={13} /> },
  ];

  return (
    <div
      className="relative overflow-hidden border-[2.5px] border-[var(--ink)] shadow-[4px_6px_0_var(--shadow)] rounded-[28px_24px_26px_22px/24px_28px_22px_26px] p-5 sm:p-6"
      style={{ background: s.bg, color: s.text }}
    >
      {/* Decorative Doodle Sky SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 220"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        {/* Night stars */}
        {sky === 'night' && (
          <g fill="#fff5cb">
            <circle cx="90" cy="36" r="2.2" />
            <circle cx="190" cy="24" r="1.6" />
            <circle cx="310" cy="48" r="2" />
            <circle cx="430" cy="22" r="2.5" />
            <circle cx="540" cy="44" r="1.8" />
            <circle cx="620" cy="26" r="2.2" />
            <circle cx="745" cy="52" r="2" />
          </g>
        )}

        {/* Sun / Croissant Moon */}
        {sky === 'night' ? (
          <g transform="translate(650, 44)" className="animate-float-slow">
            <path
              d="M12 -18 C-10 -22 -24 4 -6 20 C8 32 28 24 30 10 C12 20 -2 4 12 -18 Z"
              fill={s.orb}
              stroke="#463529"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          <g transform="translate(665, 58)">
            <circle cx="0" cy="0" r="28" fill={s.orb} stroke="#463529" strokeWidth="2.5" />
            <circle cx="-8" cy="-2" r="2.4" fill="#463529" />
            <circle cx="8" cy="-2" r="2.4" fill="#463529" />
            <path d="M-4 5 Q0 9 4 5" fill="none" stroke="#463529" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="-12" cy="4" rx="3" ry="1.8" fill="#ff8f8f" opacity="0.65" />
            <ellipse cx="12" cy="4" rx="3" ry="1.8" fill="#ff8f8f" opacity="0.65" />
          </g>
        )}

        {/* Cute fluffy doodle clouds */}
        <g className="animate-cloud" fill={s.cloud} stroke="#463529" strokeWidth="2" opacity="0.92">
          <path d="M470 72 C470 60 484 55 494 60 C500 50 518 52 522 62 C533 61 538 72 530 78 L476 78 C471 78 470 75 470 72 Z" />
        </g>
        <g fill={s.cloud} stroke="#463529" strokeWidth="2" opacity="0.72">
          <path d="M560 42 C560 34 570 30 577 34 C582 27 595 28 597 35 C604 35 608 42 602 47 L564 47 Z" />
        </g>

        {/* Rolling picnic hills */}
        <path
          d="M0 175 Q170 135 370 172 T800 158 L800 220 L0 220 Z"
          fill={s.hill1}
          stroke="#463529"
          strokeWidth="2.5"
        />
        <path
          d="M0 192 Q260 158 510 188 T800 176 L800 220 L0 220 Z"
          fill={s.hill2}
          stroke="#463529"
          strokeWidth="2.5"
        />

        {/* Little Doodle Bakery Café Cottage */}
        <g transform="translate(690, 118)">
          <rect x="6" y="22" width="54" height="36" rx="4" fill="#fff8ea" stroke="#463529" strokeWidth="2.5" />
          <path d="M0 24 L33 2 L66 24 Z" fill="#ff8e72" stroke="#463529" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Striped awning */}
          <path d="M6 26 L60 26 L56 34 L10 34 Z" fill="#ffd166" stroke="#463529" strokeWidth="2" />
          {/* Door */}
          <rect x="26" y="38" width="14" height="20" rx="6" fill="#c98b5b" stroke="#463529" strokeWidth="2" />
          {/* Chimney steam */}
          <circle cx="50" cy="-2" r="4" fill="#fffdf8" opacity="0.8" className="animate-steam" />
          {/* Warm window */}
          <rect x="12" y="39" width="9" height="9" rx="2" fill={sky === 'night' ? '#ffe07d' : '#b8e8ff'} stroke="#463529" strokeWidth="1.8" />
        </g>
      </svg>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#463529] px-3 py-1 text-xs font-bold"
              style={{ background: s.badgeBg, color: s.text }}
            >
              <Sparkles size={13} className="text-[#f29d38]" />
              {dateLabel}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#463529] px-2.5 py-1 text-xs font-bold"
              style={{ background: s.badgeBg, color: s.text }}
            >
              <Flame size={13} className="text-[#ff6f59]" />
              {streak}d streak
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border-2 border-[#463529] px-2.5 py-1 text-xs font-bold"
              style={{ background: s.badgeBg, color: s.text }}
            >
              Lv.{level} · {chefTitle} ({xp} XP)
            </span>
          </div>

          {/* Sky switcher pills */}
          <div
            className="inline-flex items-center gap-1 rounded-full border-2 border-[#463529] p-1"
            style={{ background: s.badgeBg }}
          >
            {skyButtons.map((b) => {
              const active = sky === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onChangeSky(b.id)}
                  title={`Switch sky to ${b.label}`}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#463529] text-[#fff8ea]'
                      : 'hover:bg-black/10'
                  }`}
                  style={!active ? { color: s.text } : undefined}
                >
                  {b.icon}
                  <span className="hidden sm:inline">{b.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pr-0 sm:pr-28">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.3)]">
              {s.greeting}, {name || 'Friend'}!
            </h1>
            <p className="font-hand text-lg sm:text-xl mt-0.5" style={{ color: s.subtext }}>
              {s.subtitle}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-3 self-start sm:self-end rounded-2xl border-2 border-[#463529] px-3.5 py-2 shadow-[2px_3px_0_rgba(70,53,41,0.2)]"
            style={{ background: s.badgeBg, color: s.text }}
          >
            <FoodDoodle food={foodsToday >= 5 ? 'ramen' : foodsToday >= 2 ? 'boba' : 'onigiri'} size={36} className="animate-wiggle" />
            <div>
              <div className="font-display text-sm font-bold">
                {foodsToday} yummy {foodsToday === 1 ? 'bite' : 'bites'} plated
              </div>
              <div className="w-32 h-2.5 rounded-full bg-black/10 border border-[#463529] overflow-hidden mt-1">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, pct)}%`,
                    background: 'linear-gradient(90deg, #ffbe55, #7ab86b)',
                  }}
                />
              </div>
              <div className="text-[11px] font-bold opacity-80 mt-0.5">
                {doneToday} of {totalToday} items done ({pct}%)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
