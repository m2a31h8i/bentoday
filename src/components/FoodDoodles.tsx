import React from 'react';
import { FoodId } from '../types';

export interface FoodMeta {
  id: FoodId;
  label: string;
  color: string;
  vibe: string;
}

export const FOOD_CATALOG: FoodMeta[] = [
  { id: 'onigiri', label: 'Onigiri', color: '#e8f4e2', vibe: 'Cozy classic' },
  { id: 'ramen', label: 'Ramen', color: '#ffe5c4', vibe: 'Big win fuel' },
  { id: 'boba', label: 'Boba Tea', color: '#f4dec8', vibe: 'Sweet reward' },
  { id: 'croissant', label: 'Croissant', color: '#ffefc2', vibe: 'Morning magic' },
  { id: 'pancake', label: 'Pancakes', color: '#ffe7be', vibe: 'Warm stack' },
  { id: 'shortcake', label: 'Shortcake', color: '#ffe0ea', vibe: 'Celebration' },
  { id: 'dumpling', label: 'Dumpling', color: '#fff1db', vibe: 'Little win' },
  { id: 'donut', label: 'Donut', color: '#ffd9e8', vibe: 'Sprinkle joy' },
  { id: 'sushi', label: 'Sushi', color: '#ffe2d8', vibe: 'Sharp focus' },
  { id: 'taco', label: 'Taco', color: '#fff0be', vibe: 'Fun energy' },
  { id: 'matcha', label: 'Matcha', color: '#d9f0cb', vibe: 'Calm sip' },
  { id: 'toast', label: 'Avo Toast', color: '#e4f2cd', vibe: 'Fresh start' },
  { id: 'egg', label: 'Sunny Egg', color: '#fff4c7', vibe: 'Bright mood' },
  { id: 'apple', label: 'Apple', color: '#ffdcd6', vibe: 'Healthy bite' },
  { id: 'cookie', label: 'Cookie', color: '#f5dfc2', vibe: 'Tiny treat' },
  { id: 'pizza', label: 'Pizza', color: '#ffe4c4', vibe: 'Party slice' },
  { id: 'icecream', label: 'Soft Serve', color: '#e6f2ff', vibe: 'Chill break' },
  { id: 'cupcake', label: 'Cupcake', color: '#ffe3f1', vibe: 'Birthday vibe' },
];

export const FOOD_MAP: Record<FoodId, FoodMeta> = Object.fromEntries(
  FOOD_CATALOG.map((f) => [f.id, f])
) as Record<FoodId, FoodMeta>;

const INK = '#463529';

interface FoodDoodleProps {
  food: FoodId;
  size?: number;
  className?: string;
}

const Face: React.FC<{ cx?: number; cy?: number; spread?: number; smile?: boolean }> = ({
  cx = 32,
  cy = 34,
  spread = 8,
  smile = true,
}) => (
  <g>
    <circle cx={cx - spread} cy={cy} r="2.2" fill={INK} />
    <circle cx={cx + spread} cy={cy} r="2.2" fill={INK} />
    <circle cx={cx - spread - 0.6} cy={cy - 0.7} r="0.7" fill="#fff" />
    <circle cx={cx + spread - 0.6} cy={cy - 0.7} r="0.7" fill="#fff" />
    <ellipse cx={cx - spread - 4} cy={cy + 3.5} rx="3.2" ry="1.9" fill="#ff9eb1" opacity="0.75" />
    <ellipse cx={cx + spread + 4} cy={cy + 3.5} rx="3.2" ry="1.9" fill="#ff9eb1" opacity="0.75" />
    {smile && (
      <path
        d={`M${cx - 3.2} ${cy + 2.5} Q${cx} ${cy + 6.2} ${cx + 3.2} ${cy + 2.5}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
  </g>
);

export const FoodDoodle: React.FC<FoodDoodleProps> = ({ food, size = 40, className = '' }) => {
  const renderSvg = () => {
    switch (food) {
      case 'onigiri':
        return (
          <>
            <path
              d="M32 10 C24 10 8 42 13 50 C17 55 47 55 51 50 C56 42 40 10 32 10 Z"
              fill="#fffdf8"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M22 42 L42 42 L42 54 C35 55 29 55 22 54 Z"
              fill="#4d6045"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <Face cx={32} cy={31} spread={7.5} />
          </>
        );
      case 'ramen':
        return (
          <>
            <path d="M22 14 Q20 10 23 7" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            <path d="M32 12 Q30 8 33 5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            <path d="M42 14 Q40 10 43 7" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
            <ellipse cx="32" cy="27" rx="22" ry="8" fill="#ffd98a" stroke={INK} strokeWidth="3" />
            <ellipse cx="22" cy="25" rx="6" ry="4.5" fill="#fffdf8" stroke={INK} strokeWidth="2" />
            <circle cx="22" cy="25" r="2.2" fill="#ff9f2e" />
            <circle cx="41" cy="25" r="4.5" fill="#fffdf8" stroke={INK} strokeWidth="2" />
            <path d="M39 25 Q41 22 43 25 Q41 28 39.8 25.5" fill="none" stroke="#ff7ba5" strokeWidth="1.6" />
            <path d="M10 27 C10 46 20 53 32 53 C44 53 54 46 54 27 Z" fill="#ff8e72" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M13 33 Q32 37 51 33" fill="none" stroke="#ffd2c2" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="23" y="52" width="18" height="4" rx="2" fill="#e66c50" stroke={INK} strokeWidth="2.2" />
            <Face cx={32} cy={41} spread={7.5} />
          </>
        );
      case 'boba':
        return (
          <>
            <path d="M35 8 L40 8 L35 28 L30 28 Z" fill="#ff8ba7" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M17 20 L47 20 L42 54 C42 55 37 56 32 56 C27 56 22 55 22 54 Z" fill="#efd2b4" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="32" cy="20" rx="16" ry="4.5" fill="#fff8ef" stroke={INK} strokeWidth="2.8" />
            <circle cx="26" cy="48" r="2.8" fill="#5b3e31" stroke={INK} strokeWidth="1.4" />
            <circle cx="33" cy="50" r="2.8" fill="#5b3e31" stroke={INK} strokeWidth="1.4" />
            <circle cx="39" cy="47.5" r="2.6" fill="#5b3e31" stroke={INK} strokeWidth="1.4" />
            <circle cx="29.5" cy="44" r="2.4" fill="#5b3e31" stroke={INK} strokeWidth="1.4" />
            <Face cx={32} cy={34} spread={7} />
          </>
        );
      case 'croissant':
        return (
          <>
            <path
              d="M9 39 C8 27 18 18 32 18 C46 18 56 27 55 39 C54 45 47 47 43 43 C40 40 37 44 32 44 C27 44 24 40 21 43 C17 47 10 45 9 39 Z"
              fill="#f7be65"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M21 20 Q23 30 19 42" fill="none" stroke="#c9802b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M43 20 Q41 30 45 42" fill="none" stroke="#c9802b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M26 23 Q32 21 38 23" fill="none" stroke="#ffefc4" strokeWidth="2.4" strokeLinecap="round" />
            <Face cx={32} cy={33} spread={7} />
          </>
        );
      case 'pancake':
        return (
          <>
            <ellipse cx="32" cy="46" rx="22" ry="8" fill="#e8a75d" stroke={INK} strokeWidth="2.8" />
            <ellipse cx="32" cy="39" rx="21" ry="8" fill="#f2ba6e" stroke={INK} strokeWidth="2.8" />
            <ellipse cx="32" cy="31" rx="20" ry="8" fill="#f9cd83" stroke={INK} strokeWidth="2.8" />
            <path
              d="M17 30 C19 36 22 39 24 34 C26 30 29 40 32 35 C35 30 39 39 41 34 C43 30 46 33 47 29 C45 25 39 24 32 24 C25 24 19 26 17 30 Z"
              fill="#b5672c"
              stroke={INK}
              strokeWidth="1.8"
            />
            <rect x="26" y="20" width="12" height="7" rx="2.5" fill="#fff3b0" stroke={INK} strokeWidth="2.4" transform="rotate(-6 32 23)" />
            <Face cx={32} cy={44} spread={7} />
          </>
        );
      case 'shortcake':
        return (
          <>
            <path d="M12 31 L48 20 L52 46 L14 50 Z" fill="#fff3dc" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M13 40 L50 32 L51 39 L13.5 46 Z" fill="#ff9bb5" stroke={INK} strokeWidth="2" />
            <path d="M11 31 Q18 22 32 19 Q45 16 50 22 Q45 28 38 26 Q32 32 25 29 Q18 35 11 31 Z" fill="#fffdf8" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M32 11 C28 11 26 16 32 21 C38 16 36 11 32 11 Z" fill="#ff5e7e" stroke={INK} strokeWidth="2.4" />
            <path d="M29 11 Q32 8 35 11" fill="none" stroke="#6aa84f" strokeWidth="2.2" strokeLinecap="round" />
            <Face cx={32} cy={41} spread={6.5} />
          </>
        );
      case 'dumpling':
        return (
          <>
            <path
              d="M12 40 C10 27 20 18 32 18 C44 18 54 27 52 40 C51 47 43 50 32 50 C21 50 13 47 12 40 Z"
              fill="#fff3db"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M22 20 Q25 14 28 20 Q32 13 36 20 Q39 14 42 20" fill="#fff3db" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M19 46 Q32 48.5 45 46" fill="none" stroke="#e2b980" strokeWidth="2.2" strokeLinecap="round" />
            <Face cx={32} cy={35} spread={7.5} />
          </>
        );
      case 'donut':
        return (
          <>
            <circle cx="32" cy="33" r="21" fill="#e9b574" stroke={INK} strokeWidth="3" />
            <path
              d="M12 31 C13 20 22 12 32 12 C42 12 51 20 52 31 C50 35 46 31 43 35 C40 39 36 33 32 37 C28 40 23 32 19 36 C16 39 13 35 12 31 Z"
              fill="#ff8db5"
              stroke={INK}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="30" r="6.5" fill="var(--surface, #fff8ea)" stroke={INK} strokeWidth="2.8" />
            <rect x="20" y="19" width="5" height="2.2" rx="1" fill="#fff18a" transform="rotate(-25 22 20)" />
            <rect x="39" y="18" width="5" height="2.2" rx="1" fill="#8be8cb" transform="rotate(20 41 19)" />
            <rect x="29" y="16" width="5" height="2.2" rx="1" fill="#fff" transform="rotate(5 31 17)" />
            <rect x="16" y="27" width="4.5" height="2.2" rx="1" fill="#a2d2ff" transform="rotate(35 18 28)" />
            <rect x="44" y="27" width="4.5" height="2.2" rx="1" fill="#ffe066" transform="rotate(-30 46 28)" />
            <Face cx={32} cy={43} spread={6} />
          </>
        );
      case 'sushi':
        return (
          <>
            <rect x="11" y="29" width="42" height="19" rx="9" fill="#fffdf8" stroke={INK} strokeWidth="3" />
            <path d="M9 32 C9 20 18 16 32 16 C46 16 55 20 55 32 C55 35 9 35 9 32 Z" fill="#ff8f6e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M18 20 Q23 26 20 31" fill="none" stroke="#ffd2c2" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M29 18 Q34 25 31 31" fill="none" stroke="#ffd2c2" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M40 20 Q45 25 42 31" fill="none" stroke="#ffd2c2" strokeWidth="2.4" strokeLinecap="round" />
            <Face cx={32} cy={40} spread={8} />
          </>
        );
      case 'taco':
        return (
          <>
            <path d="M10 41 C12 24 22 18 32 18 C42 18 52 24 54 41 Z" fill="#8cc665" stroke={INK} strokeWidth="2.5" />
            <circle cx="24" cy="24" r="4" fill="#ff6f59" stroke={INK} strokeWidth="2" />
            <circle cx="38" cy="23" r="4" fill="#ff6f59" stroke={INK} strokeWidth="2" />
            <circle cx="31" cy="21" r="3.5" fill="#ffe066" stroke={INK} strokeWidth="1.8" />
            <path d="M8 43 C8 27 19 22 32 22 C45 22 56 27 56 43 C56 46 53 48 49 48 L15 48 C11 48 8 46 8 43 Z" fill="#f9d06e" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <circle cx="17" cy="39" r="1.4" fill="#d99f26" />
            <circle cx="48" cy="38" r="1.4" fill="#d99f26" />
            <Face cx={32} cy={36} spread={7.5} />
          </>
        );
      case 'matcha':
        return (
          <>
            <path d="M47 28 C54 28 55 40 47 41" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M14 23 L48 23 L45 49 C44 52 38 54 31 54 C24 54 18 52 17 49 Z" fill="#fffdf8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="31" cy="23" rx="17" ry="5.5" fill="#9fd383" stroke={INK} strokeWidth="2.8" />
            <path d="M27 23 C25 20 29 19 31 22 C33 19 37 20 35 23 C33 25 29 25 27 23 Z" fill="#fffdf8" />
            <path d="M26 13 Q24 9 27 6" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <path d="M36 12 Q34 8 37 5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
            <Face cx={31} cy={38} spread={7} />
          </>
        );
      case 'toast':
        return (
          <>
            <path
              d="M14 24 C10 20 13 12 22 12 L42 12 C51 12 54 20 50 24 L49 48 C49 51 46 53 43 53 L21 53 C18 53 15 51 15 48 Z"
              fill="#d89d60"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M18 24 C15 21 17 16 23 16 L41 16 C47 16 49 21 46 24 L45 46 C45 48 43 49 41 49 L23 49 C21 49 19 48 19 46 Z"
              fill="#b8dc8e"
              stroke={INK}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <Face cx={32} cy={34} spread={7} />
          </>
        );
      case 'egg':
        return (
          <>
            <path
              d="M13 36 C8 25 18 14 31 15 C42 11 54 19 53 31 C57 42 46 53 33 50 C22 53 12 46 13 36 Z"
              fill="#fffdf8"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="33" r="12" fill="#ffbe3b" stroke={INK} strokeWidth="2.8" />
            <ellipse cx="27" cy="27" rx="3.2" ry="1.8" fill="#fff6cc" transform="rotate(-30 27 27)" />
            <Face cx={32} cy={34} spread={5} />
          </>
        );
      case 'apple':
        return (
          <>
            <path d="M32 18 Q32 10 36 8" fill="none" stroke="#6d4c3d" strokeWidth="3" strokeLinecap="round" />
            <path d="M34 14 C39 9 46 11 45 16 C40 19 35 17 34 14 Z" fill="#85c763" stroke={INK} strokeWidth="2.2" />
            <path
              d="M32 21 C26 15 13 18 12 32 C11 44 21 54 29 52 C31 51 33 51 35 52 C43 54 53 44 52 32 C51 18 38 15 32 21 Z"
              fill="#ff726a"
              stroke={INK}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <ellipse cx="20" cy="28" rx="2.5" ry="4.5" fill="#ffc4c0" transform="rotate(20 20 28)" />
            <Face cx={32} cy={36} spread={7.5} />
          </>
        );
      case 'cookie':
        return (
          <>
            <circle cx="32" cy="33" r="20" fill="#e6b174" stroke={INK} strokeWidth="3" />
            <circle cx="22" cy="22" r="2.6" fill="#5e3c2c" />
            <circle cx="40" cy="21" r="2.4" fill="#5e3c2c" />
            <circle cx="44" cy="39" r="2.6" fill="#5e3c2c" />
            <circle cx="21" cy="43" r="2.4" fill="#5e3c2c" />
            <circle cx="32" cy="46" r="2.2" fill="#5e3c2c" />
            <Face cx={32} cy={33} spread={7} />
          </>
        );
      case 'pizza':
        return (
          <>
            <path d="M12 20 Q32 8 52 20 L32 54 Z" fill="#ffd166" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d="M11 20 Q32 6 53 20 Q50 25 46 22 Q32 14 18 22 Q14 25 11 20 Z" fill="#e39d5b" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <circle cx="26" cy="26" r="3.4" fill="#e85d52" stroke={INK} strokeWidth="1.8" />
            <circle cx="40" cy="28" r="3.2" fill="#e85d52" stroke={INK} strokeWidth="1.8" />
            <circle cx="32" cy="43" r="2.8" fill="#e85d52" stroke={INK} strokeWidth="1.8" />
            <Face cx={32} cy={34} spread={5.5} />
          </>
        );
      case 'icecream':
        return (
          <>
            <path d="M21 32 L43 32 L32 55 Z" fill="#e8b272" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M25 38 L39 38 M28 45 L36 45" stroke="#c78a4a" strokeWidth="1.8" strokeLinecap="round" />
            <path
              d="M19 32 C17 24 23 21 25 21 C23 14 31 9 35 12 C39 14 40 20 39 21 C44 22 47 26 45 32 Z"
              fill="#b8e4ff"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <Face cx={32} cy={27} spread={6} />
          </>
        );
      case 'cupcake':
        return (
          <>
            <path d="M17 34 L47 34 L43 52 C42 54 22 54 21 52 Z" fill="#ffb8cc" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M25 35 L27 52 M32 35 L32 53 M39 35 L37 52" stroke="#e48ea7" strokeWidth="2" />
            <path
              d="M14 33 C14 25 21 22 25 22 C26 14 36 12 39 20 C45 20 50 25 50 33 C47 37 41 34 38 37 C34 34 29 37 26 34 C22 37 16 36 14 33 Z"
              fill="#fff7fa"
              stroke={INK}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="12" r="4" fill="#ff5e7e" stroke={INK} strokeWidth="2.2" />
            <Face cx={32} cy={29} spread={6.5} />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={FOOD_MAP[food]?.label || food}
    >
      {renderSvg()}
    </svg>
  );
};

export const FoodBadge: React.FC<{
  food: FoodId;
  size?: number;
  className?: string;
}> = ({ food, size = 40, className = '' }) => {
  const meta = FOOD_MAP[food] || FOOD_CATALOG[0];
  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow)] shrink-0 ${className}`}
      style={{
        width: size + 12,
        height: size + 12,
        backgroundColor: meta.color,
      }}
      title={meta.label}
    >
      <FoodDoodle food={food} size={size} />
    </span>
  );
};
