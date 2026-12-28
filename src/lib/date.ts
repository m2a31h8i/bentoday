import { AppState, MoodId } from '../types';

export function todayKey(): string {
  const d = new Date();
  return toDateKey(d);
}

export function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(key: string, offset: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + offset);
  return toDateKey(d);
}

export function getWeekKeys(anchorKey: string): string[] {
  const d = parseDateKey(anchorKey);
  const dow = d.getDay(); // 0 = Sun
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(d);
  monday.setDate(d.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    return toDateKey(cur);
  });
}

export function getShortDayName(key: string): string {
  return parseDateKey(key).toLocaleDateString('en-US', { weekday: 'short' });
}

export function getDayNum(key: string): number {
  return parseDateKey(key).getDate();
}

export function getPrettyDate(key: string): string {
  return parseDateKey(key).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function daysUntil(dateKey: string): number {
  const target = parseDateKey(dateKey).getTime();
  const now = parseDateKey(todayKey()).getTime();
  return Math.round((target - now) / (1000 * 60 * 60 * 24));
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function calcHabitStreak(completedDates: string[]): number {
  const set = new Set(completedDates);
  const today = todayKey();
  let cursor = set.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (set.has(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function calcOverallStreak(state: AppState): number {
  const activeDates = new Set<string>();
  state.tasks.filter((t) => t.done).forEach((t) => activeDates.add(t.date));
  state.habits.forEach((h) => h.completedDates.forEach((d) => activeDates.add(d)));
  state.littleWinLogs.forEach((l) => activeDates.add(l.date));
  const today = todayKey();
  let cursor = activeDates.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (activeDates.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function calcXP(state: AppState): {
  xp: number;
  level: number;
  nextLevelXp: number;
  levelProgress: number;
  chefTitle: string;
  breakdown: { tasks: number; habits: number; wins: number; books: number };
} {
  const tasksXp = state.tasks.filter((t) => t.done).reduce((sum, t) => sum + (t.xp || 20), 0);
  const habitsXp = state.habits.reduce((sum, h) => sum + h.completedDates.length * 15, 0);
  const winsXp = state.littleWinLogs.reduce((sum, l) => sum + (l.xp || 8), 0);
  const booksXp = state.books.reduce((sum, b) => sum + Math.floor(b.pagesRead / 5) * 4 + (b.status === 'finished' ? 80 : 0), 0);
  const total = tasksXp + habitsXp + winsXp + booksXp;

  const xpPerLevel = 150;
  const level = Math.floor(total / xpPerLevel) + 1;
  const currentInLevel = total % xpPerLevel;
  const levelProgress = Math.round((currentInLevel / xpPerLevel) * 100);

  const titles = [
    'Snack Novice',
    'Toast Flipper',
    'Onigiri Roller',
    'Boba Brewer',
    'Dumpling Pro',
    'Ramen Artist',
    'Pastry Dreamer',
    'Bento Master',
    'Cozy Head Chef',
    'Kitchen Legend',
  ];
  const chefTitle = titles[Math.min(titles.length - 1, level - 1)];

  return {
    xp: total,
    level,
    nextLevelXp: xpPerLevel - currentInLevel,
    levelProgress,
    chefTitle,
    breakdown: { tasks: tasksXp, habits: habitsXp, wins: winsXp, books: booksXp },
  };
}

export const MOOD_META: Record<MoodId, { label: string; color: string; face: string }> = {
  joy: { label: 'Joyful', color: '#ffd166', face: '^‿^' },
  happy: { label: 'Happy', color: '#9ee084', face: '•‿•' },
  calm: { label: 'Calm', color: '#a8dcff', face: '˘‿˘' },
  meh: { label: 'Okay', color: '#e6d8cc', face: '•_•' },
  tired: { label: 'Tired', color: '#cbb9e8', face: 'u_u' },
  spicy: { label: 'Stressed', color: '#ff9b85', face: '>_<' },
};

export function formatMoney(amount: number, currency: string): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${currency}${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export async function compressImage(file: File, maxDim = 720, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
