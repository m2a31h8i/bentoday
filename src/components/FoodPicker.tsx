import React from 'react';
import { BuiltInTab, CustomThemeColors, FoodId, ThemeId } from '../types';
import { FOOD_CATALOG, FoodDoodle } from './FoodDoodles';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  desc: string;
  swatches: [string, string, string];
}

export const DEFAULT_CUSTOM_COLORS: CustomThemeColors = {
  bg: '#fff7ee',
  surface: '#fffdf9',
  ink: '#463529',
  accent: '#7ab86b',
  accent2: '#ff8e72',
  accent3: '#ffd166',
};

export const THEME_OPTIONS: ThemeMeta[] = [
  { id: 'matcha', name: 'Matcha Picnic', desc: 'Cream paper & sage', swatches: ['#fff8ea', '#7ab86b', '#ff8e72'] },
  { id: 'strawberry', name: 'Strawberry Café', desc: 'Blush gingham & berry', swatches: ['#fff2f6', '#f06e95', '#ffd166'] },
  { id: 'honey', name: 'Honey Toast', desc: 'Warm oat & apricot', swatches: ['#fff5e1', '#f29d38', '#84b86b'] },
  { id: 'blueberry', name: 'Blueberry Milk', desc: 'Soft sky & periwinkle', swatches: ['#eef5ff', '#6ea8f5', '#ff9482'] },
  { id: 'lavender', name: 'Taro Boba', desc: 'Lilac cream & plum ink', swatches: ['#f6f1ff', '#a685e2', '#ff8fb8'] },
  { id: 'mint', name: 'Mint Choco', desc: 'Mint cream & cocoa chip', swatches: ['#eefbf7', '#52c4a0', '#e6926c'] },
  { id: 'peach', name: 'Peach Mochi', desc: 'Juicy peach & coral', swatches: ['#fff4ee', '#ff9472', '#f4b95f'] },
  { id: 'midnight', name: 'Midnight Ramen', desc: 'Cozy lantern dark mode', swatches: ['#1b2033', '#95d57e', '#ff9c7d'] },
  { id: 'custom', name: 'Custom Colors', desc: 'Pick your own palette!', swatches: ['#ff9472', '#ffd166', '#6ea8f5'] },
];

export function applyCustomColorsToRoot(theme: ThemeId, custom?: CustomThemeColors): void {
  const root = document.documentElement;
  const vars = [
    '--bg',
    '--bg-dot',
    '--surface',
    '--surface-2',
    '--surface-3',
    '--ink',
    '--ink-soft',
    '--ink-faint',
    '--accent',
    '--accent-deep',
    '--accent-soft',
    '--accent-2',
    '--accent-2-soft',
    '--accent-3',
    '--accent-3-soft',
    '--shadow',
    '--shadow-strong',
    '--tape',
    '--tape-2',
  ];

  if (theme !== 'custom') {
    vars.forEach((v) => root.style.removeProperty(v));
    return;
  }

  const c = custom || DEFAULT_CUSTOM_COLORS;
  root.style.setProperty('--bg', c.bg);
  root.style.setProperty('--bg-dot', `color-mix(in srgb, ${c.ink} 14%, ${c.bg})`);
  root.style.setProperty('--surface', c.surface);
  root.style.setProperty('--surface-2', `color-mix(in srgb, ${c.accent} 10%, ${c.bg})`);
  root.style.setProperty('--surface-3', `color-mix(in srgb, ${c.accent3} 18%, ${c.surface})`);
  root.style.setProperty('--ink', c.ink);
  root.style.setProperty('--ink-soft', `color-mix(in srgb, ${c.ink} 72%, ${c.bg})`);
  root.style.setProperty('--ink-faint', `color-mix(in srgb, ${c.ink} 45%, ${c.bg})`);
  root.style.setProperty('--accent', c.accent);
  root.style.setProperty('--accent-deep', `color-mix(in srgb, ${c.accent} 78%, #000)`);
  root.style.setProperty('--accent-soft', `color-mix(in srgb, ${c.accent} 24%, ${c.surface})`);
  root.style.setProperty('--accent-2', c.accent2);
  root.style.setProperty('--accent-2-soft', `color-mix(in srgb, ${c.accent2} 22%, ${c.surface})`);
  root.style.setProperty('--accent-3', c.accent3);
  root.style.setProperty('--accent-3-soft', `color-mix(in srgb, ${c.accent3} 28%, ${c.surface})`);
  root.style.setProperty('--shadow', `color-mix(in srgb, ${c.ink} 16%, transparent)`);
  root.style.setProperty('--shadow-strong', `color-mix(in srgb, ${c.ink} 24%, transparent)`);
  root.style.setProperty('--tape', `color-mix(in srgb, ${c.accent3} 60%, transparent)`);
  root.style.setProperty('--tape-2', `color-mix(in srgb, ${c.accent2} 55%, transparent)`);
}

export interface ModuleMeta {
  id: BuiltInTab;
  label: string;
  shortLabel: string;
  food: FoodId;
  desc: string;
  group: 'Daily' | 'Growth' | 'Life' | 'System';
}

export const MODULE_META: ModuleMeta[] = [
  { id: 'overview', label: 'Today’s Kitchen', shortLabel: 'Today', food: 'onigiri', desc: 'Bento plate, tasks, little wins & water', group: 'Daily' },
  { id: 'calendar', label: 'Calendar & Tasks', shortLabel: 'Calendar', food: 'croissant', desc: 'Day, week & month schedule', group: 'Daily' },
  { id: 'habits', label: 'Daily Menu (Habits)', shortLabel: 'Habits', food: 'ramen', desc: 'Streaks & 21-week waffle map', group: 'Daily' },
  { id: 'goals', label: 'Goals & Fun Bingo', shortLabel: 'Goals', food: 'cupcake', desc: 'Progress rings & interactive bingo', group: 'Growth' },
  { id: 'journal', label: 'Journal & Letters', shortLabel: 'Journal', food: 'matcha', desc: 'Gratitude, mood & weekly love letter', group: 'Growth' },
  { id: 'health', label: 'Health & Body OS', shortLabel: 'Health', food: 'apple', desc: 'Sleep, water, meals, workouts & breathe', group: 'Growth' },
  { id: 'books', label: 'Reading Café', shortLabel: 'Books', food: 'pancake', desc: 'Wooden shelf & reading notes', group: 'Life' },
  { id: 'budget', label: 'Budget & Cookie Jars', shortLabel: 'Budget', food: 'cookie', desc: 'Spending chart & coin savings jars', group: 'Life' },
  { id: 'selfcare', label: 'Treat Tray (Self-Care)', shortLabel: 'Self-Care', food: 'shortcake', desc: 'Cozy rituals + random picker', group: 'Life' },
  { id: 'photos', label: 'Photos & Vision Board', shortLabel: 'Photos', food: 'donut', desc: 'Polaroid wall & vision board', group: 'Life' },
  { id: 'home', label: 'Home & Chores', shortLabel: 'Home', food: 'dumpling', desc: 'Room-by-room cozy resets', group: 'Life' },
  { id: 'travel', label: 'Trips & Packing', shortLabel: 'Travel', food: 'icecream', desc: 'Trip countdown & packing lists', group: 'Life' },
  { id: 'yearbook', label: 'Yearbook', shortLabel: 'Yearbook', food: 'pizza', desc: 'Mood pixels & monthly highlights', group: 'Growth' },
  { id: 'settings', label: 'Settings & Sync', shortLabel: 'Settings', food: 'sushi', desc: 'Users, themes, colors, modules & cloud', group: 'System' },
];

export const FoodPicker: React.FC<{
  value: FoodId;
  onChange: (food: FoodId) => void;
  compact?: boolean;
}> = ({ value, onChange, compact = false }) => (
  <div className={`grid ${compact ? 'grid-cols-6' : 'grid-cols-6 sm:grid-cols-9'} gap-1.5`}>
    {FOOD_CATALOG.map((item) => {
      const selected = item.id === value;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          title={item.label}
          className={`flex items-center justify-center rounded-xl border-2 p-1 transition cursor-pointer ${
            selected
              ? 'border-[var(--ink)] scale-110 shadow-[2px_2px_0_var(--shadow-strong)]'
              : 'border-transparent hover:border-[var(--ink-faint)]'
          }`}
          style={{ backgroundColor: selected ? item.color : 'var(--surface-2)' }}
        >
          <FoodDoodle food={item.id} size={compact ? 24 : 28} />
        </button>
      );
    })}
  </div>
);
