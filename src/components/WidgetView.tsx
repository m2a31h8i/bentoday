import React from 'react';
import { motion } from 'framer-motion';
import { Check, Droplets, Flame, Maximize2, Plus } from 'lucide-react';
import { AppState } from '../types';
import { FOOD_MAP, FoodDoodle } from './FoodDoodles';
import { calcOverallStreak, calcXP, todayKey } from '../lib/date';

interface WidgetViewProps {
  state: AppState;
  onToggleTask: (id: string) => void;
  onLogLittleWin: (winId: string) => void;
  onChangeWater: (delta: number) => void;
  onExitWidget: () => void;
}

export const WidgetView: React.FC<WidgetViewProps> = ({
  state,
  onToggleTask,
  onLogLittleWin,
  onChangeWater,
  onExitWidget,
}) => {
  const today = todayKey();
  const todayTasks = state.tasks.filter((t) => t.date === today);
  const doneTasks = todayTasks.filter((t) => t.done).length;
  const water = state.journals[today]?.waterGlasses ?? 0;
  const xpInfo = calcXP(state);
  const streak = calcOverallStreak(state);

  const plate = [
    ...todayTasks.filter((t) => t.done).map((t) => t.food),
    ...state.habits.filter((h) => h.completedDates.includes(today)).map((h) => h.food),
    ...state.littleWinLogs.filter((w) => w.date === today).map((w) => w.food),
  ].slice(0, 8);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="doodle-card w-full max-w-[380px] p-5 space-y-4">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-lg font-bold leading-none">
              {state.profile.name}’s Bento
            </div>
            <div className="text-[11px] font-bold text-[var(--ink-soft)] inline-flex items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-0.5"><Flame size={12} className="text-[#ff6f59]" /> {streak}d</span>
              <span>Lv.{xpInfo.level} {xpInfo.chefTitle}</span>
            </div>
          </div>
          <button type="button" onClick={onExitWidget} className="doodle-btn doodle-btn-secondary px-2.5 py-1 text-[11px]">
            <Maximize2 size={12} /> Full App
          </button>
        </div>

        {/* Mini Bento Plate */}
        <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--surface-2)] p-3 flex flex-wrap gap-1.5 min-h-[58px] items-center justify-center">
          {plate.length > 0 ? (
            plate.map((f, i) => (
              <motion.span
                key={`${f}-${i}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="rounded-xl border border-[var(--ink)]/50 p-1"
                style={{ backgroundColor: FOOD_MAP[f]?.color || '#fff' }}
              >
                <FoodDoodle food={f} size={28} />
              </motion.span>
            ))
          ) : (
            <span className="font-hand text-base text-[var(--ink-soft)]">Tap a task or snack to fill your plate!</span>
          )}
        </div>

        {/* Quick Water Tapper */}
        <div className="flex items-center justify-between rounded-2xl border-2 border-[var(--ink)] bg-[var(--sky-pill)] px-3.5 py-2 text-[#2b3e52]">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <Droplets size={16} /> Water: {water}/{state.profile.waterGoal}
          </div>
          <button type="button" onClick={() => onChangeWater(1)} className="doodle-btn doodle-btn-primary px-3 py-1 text-xs">
            <Plus size={13} /> Sip
          </button>
        </div>

        {/* Top Today Tasks */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-[var(--ink-soft)] flex justify-between">
            <span>TODAY’S TASKS</span>
            <span>{doneTasks}/{todayTasks.length}</span>
          </div>
          {todayTasks.slice(0, 4).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onToggleTask(t.id)}
              className={`w-full flex items-center gap-2.5 p-2 rounded-xl border-2 border-[var(--ink)] text-left cursor-pointer ${
                t.done ? 'bg-[var(--accent-soft)]' : 'bg-[var(--surface)]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full border-2 border-[var(--ink)] flex items-center justify-center shrink-0 ${t.done ? 'bg-[var(--accent)] text-[#1f2a1b]' : ''}`}>
                {t.done && <Check size={12} strokeWidth={3} />}
              </span>
              <FoodDoodle food={t.food} size={22} />
              <span className={`text-xs font-bold truncate ${t.done ? 'line-through opacity-60' : ''}`}>{t.title}</span>
            </button>
          ))}
        </div>

        {/* Quick Little Win taps */}
        <div className="grid grid-cols-4 gap-1.5">
          {state.littleWinButtons.slice(0, 4).map((b) => (
            <motion.button
              key={b.id}
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onLogLittleWin(b.id)}
              className="flex flex-col items-center p-1.5 rounded-xl border-2 border-[var(--ink)] cursor-pointer"
              style={{ backgroundColor: FOOD_MAP[b.food]?.color || '#fff' }}
              title={b.label}
            >
              <FoodDoodle food={b.food} size={26} />
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};
