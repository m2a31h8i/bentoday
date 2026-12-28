import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { FoodId, HabitItem } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';
import { addDays, calcHabitStreak, getDayNum, getShortDayName, getWeekKeys, todayKey } from '../lib/date';

interface HabitsViewProps {
  habits: HabitItem[];
  onToggleHabitDate: (habitId: string, dateKey: string) => void;
  onAddHabit: (habit: Omit<HabitItem, 'id' | 'completedDates'>) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const HabitsView: React.FC<HabitsViewProps> = ({
  habits,
  onToggleHabitDate,
  onAddHabit,
  onDeleteHabit,
}) => {
  const today = todayKey();
  const weekKeys = getWeekKeys(today);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [food, setFood] = useState<FoodId>('matcha');
  const [timeOfDay, setTimeOfDay] = useState<HabitItem['timeOfDay']>('Morning');
  const [targetPerWeek, setTargetPerWeek] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddHabit({
      title: title.trim(),
      food,
      color: '#fff0c4',
      targetPerWeek,
      timeOfDay,
    });
    setTitle('');
    setShowAdd(false);
  };

  // Build 21-week waffle consistency heatmap (fits mobile & desktop cleanly!)
  const heatmapDays = useMemo(() => {
    const total = 21 * 7;
    return Array.from({ length: total }, (_, idx) => {
      const dk = addDays(today, idx - (total - 1));
      const count = habits.filter((h) => h.completedDates.includes(dk)).length;
      const ratio = habits.length > 0 ? count / habits.length : 0;
      return { dk, count, ratio };
    });
  }, [habits, today]);

  const weekDone = habits.reduce(
    (sum, h) => sum + weekKeys.filter((dk) => h.completedDates.includes(dk)).length,
    0
  );
  const weekTarget = habits.reduce((sum, h) => sum + h.targetPerWeek, 0);

  return (
    <div className="space-y-5">
      {/* Header summary */}
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Daily Menu (Habits)</h2>
          <p className="font-hand text-lg text-[var(--ink-soft)]">
            Serve each habit to keep your cozy streaks warm — {weekDone}/{weekTarget} servings this week!
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="doodle-btn doodle-btn-primary px-4 py-2 text-sm"
        >
          <Plus size={16} /> New Habit
        </button>
      </div>

      {/* Add Habit Drawer */}
      {showAdd && (
        <form onSubmit={handleSubmit} className="doodle-card p-5 space-y-3 bg-[var(--surface-3)]">
          <h3 className="font-display text-lg font-bold">Cook up a new habit</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Walk 10 minutes"
              className="doodle-input sm:col-span-2"
              required
            />
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value as HabitItem['timeOfDay'])}
              className="doodle-input"
            >
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Evening</option>
              <option>Anytime</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[var(--ink-soft)]">Pick its food doodle</label>
            <FoodPicker value={food} onChange={setFood} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="text-xs font-bold inline-flex items-center gap-2">
              Weekly target:
              <input
                type="number"
                min={1}
                max={7}
                value={targetPerWeek}
                onChange={(e) => setTargetPerWeek(Number(e.target.value) || 5)}
                className="doodle-input w-16 text-center py-1"
              />
              days/week
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="doodle-btn doodle-btn-secondary px-4 py-1.5 text-xs">
                Cancel
              </button>
              <button type="submit" className="doodle-btn doodle-btn-primary px-5 py-1.5 text-xs">
                Add to Menu
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Habit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {habits.map((h) => {
          const streak = calcHabitStreak(h.completedDates);
          const doneToday = h.completedDates.includes(today);
          const doneThisWeek = weekKeys.filter((dk) => h.completedDates.includes(dk)).length;
          return (
            <motion.div
              key={h.id}
              layout
              className={`doodle-card p-4 flex flex-col justify-between gap-3 ${
                doneToday ? 'bg-[var(--accent-soft)]/55' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-16 h-16 rounded-2xl border-2 border-[var(--ink)] flex items-center justify-center shadow-[2px_3px_0_var(--shadow)] shrink-0"
                    style={{ backgroundColor: doneToday ? '#fffdf7' : 'var(--surface-2)' }}
                  >
                    <FoodDoodle
                      food={h.food}
                      size={48}
                      className={doneToday ? 'animate-wiggle' : 'opacity-75 grayscale-[18%]'}
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--ink)]/30">
                      {h.timeOfDay}
                    </span>
                    <h3 className="font-display font-bold text-base leading-snug mt-1">
                      {h.title}
                    </h3>
                    <div className="text-xs font-bold text-[var(--ink-soft)] inline-flex items-center gap-1 mt-0.5">
                      <Flame size={12} className="text-[#ff6f59]" /> {streak}d streak · {doneThisWeek}/{h.targetPerWeek} wk
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteHabit(h.id)}
                  className="p-1.5 rounded-xl text-[var(--ink-faint)] hover:text-[#d94b4b] hover:bg-[#ffe1e1] cursor-pointer"
                  aria-label="Delete habit"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Weekly Dots */}
              <div className="grid grid-cols-7 gap-1">
                {weekKeys.map((dk) => {
                  const checked = h.completedDates.includes(dk);
                  const isToday = dk === today;
                  return (
                    <button
                      key={dk}
                      type="button"
                      onClick={() => onToggleHabitDate(h.id, dk)}
                      className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl border-2 text-[10px] font-bold cursor-pointer transition ${
                        checked
                          ? 'border-[var(--ink)] bg-[var(--accent)] text-[#1f2a1b]'
                          : isToday
                          ? 'border-[var(--ink)] bg-[var(--accent-3-soft)]'
                          : 'border-[var(--ink)]/25 bg-[var(--surface-2)] text-[var(--ink-soft)]'
                      }`}
                    >
                      <span>{getShortDayName(dk).slice(0, 1)}</span>
                      <span className="font-display text-[11px]">
                        {checked ? <Check size={12} strokeWidth={3.5} /> : getDayNum(dk)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onToggleHabitDate(h.id, today)}
                className={`doodle-btn w-full py-2 text-xs ${
                  doneToday ? 'doodle-btn-secondary' : 'doodle-btn-primary'
                }`}
              >
                {doneToday ? 'Served today! (Tap to undo)' : 'Serve Today’s Bite!'}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Consistency Waffle Heatmap */}
      <div className="doodle-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display text-lg font-bold">Consistency Waffle Map</h3>
            <p className="text-xs font-bold text-[var(--ink-soft)]">Last 21 weeks of daily habits served</p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-soft)]">
            <span>Light</span>
            {['var(--surface-2)', '#f7e5b5', '#b9e3a2', '#7ab86b', '#4d8c40'].map((bg, i) => (
              <span key={i} className="w-3.5 h-3.5 rounded-[4px] border border-[var(--ink)]/40" style={{ backgroundColor: bg }} />
            ))}
            <span>Feast!</span>
          </div>
        </div>
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-max">
            {heatmapDays.map((cell) => {
              const bg =
                cell.ratio === 0
                  ? 'var(--surface-2)'
                  : cell.ratio < 0.35
                  ? '#f7e5b5'
                  : cell.ratio < 0.65
                  ? '#b9e3a2'
                  : cell.ratio < 0.9
                  ? '#7ab86b'
                  : '#4d8c40';
              return (
                <div
                  key={cell.dk}
                  title={`${cell.dk}: ${cell.count}/${habits.length} habits`}
                  className="w-4 h-4 rounded-[5px] border border-[var(--ink)]/30 transition hover:scale-125"
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
