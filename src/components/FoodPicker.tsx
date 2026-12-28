import React from 'react';
import { BuiltInTab, FoodId, ThemeId } from '../types';
import { FOOD_CATALOG, FoodDoodle } from './FoodDoodles';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  desc: string;
  swatches: [string, string, string];
}

export const THEME_OPTIONS: ThemeMeta[] = [
  { id: 'matcha', name: 'Matcha Picnic', desc: 'Cream paper & sage', swatches: ['#fff8ea', '#7ab86b', '#ff8e72'] },
  { id: 'strawberry', name: 'Strawberry Café', desc: 'Blush gingham & berry', swatches: ['#fff2f6', '#f06e95', '#ffd166'] },
  { id: 'honey', name: 'Honey Toast', desc: 'Warm oat & apricot', swatches: ['#fff5e1', '#f29d38', '#84b86b'] },
  { id: 'midnight', name: 'Midnight Ramen', desc: 'Cozy lantern dark mode', swatches: ['#1b2033', '#95d57e', '#ff9c7d'] },
];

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
  { id: 'habits', label: 'Daily Menu (Habits)', shortLabel: 'Habits', food: 'ramen', desc: 'Streaks & 30-week waffle map', group: 'Daily' },
  { id: 'goals', label: 'Goals & Fun Bingo', shortLabel: 'Goals', food: 'cupcake', desc: 'Progress rings & interactive bingo', group: 'Growth' },
  { id: 'journal', label: 'Journal & Letters', shortLabel: 'Journal', food: 'matcha', desc: 'Gratitude, mood & weekly love letter', group: 'Growth' },
  { id: 'health', label: 'Health & Body OS', shortLabel: 'Health', food: 'apple', desc: 'Sleep, water, meals, workouts & breathe', group: 'Growth' },
  { id: 'books', label: 'Reading Café', shortLabel: 'Books', food: 'pancake', desc: 'Wooden shelf & reading notes', group: 'Life' },
  { id: 'budget', label: 'Budget & Cookie Jars', shortLabel: 'Budget', food: 'cookie', desc: 'Spending chart & coin savings jars', group: 'Life' },
  { id: 'selfcare', label: 'Treat Tray (Self-Care)', shortLabel: 'Self-Care', food: 'shortcake', desc: 'Cozy rituals + random picker', group: 'Life' },
  { id: 'photos', label: 'Photos & Vision Board', shortLabel: 'Photos', food: 'donut', desc: 'Polaroid wall & vision board', group: 'Life' },
  { id: 'home', label: 'Home & Chores', shortLabel: 'Home', food: 'dumpling', desc: 'Room-by-room cozy resets', group: 'Life' },
  { id: 'travel', label: 'Trips & Packing', shortLabel: 'Travel', food: 'icecream', desc: 'Trip countdown & packing lists', group: 'Life' },
  { id: 'yearbook', label: 'Yearbook', shortLabel: 'Yearbook', food: 'pizza', desc: 'Year in Pixels & monthly highlights', group: 'Growth' },
  { id: 'settings', label: 'Settings & Sync', shortLabel: 'Settings', food: 'sushi', desc: 'Name, themes, modules, widget & cloud', group: 'System' },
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
