import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  Droplets,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  ArrowRight,
} from 'lucide-react';
import { AppState, BuiltInTab, FoodId } from '../types';
import { FOOD_MAP, FoodBadge, FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';
import { calcHabitStreak, calcXP, todayKey } from '../lib/date';

interface OverviewViewProps {
  state: AppState;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onToggleHabitToday: (id: string) => void;
  onLogLittleWin: (winId: string) => void;
  onUndoLittleWin: () => void;
  onAddLittleWinButton: (label: string, food: FoodId) => void;
  onChangeWater: (delta: number) => void;
  onOpenNewTask: () => void;
  onNavigate: (tab: BuiltInTab) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  onToggleTask,
  onDeleteTask,
  onToggleHabitToday,
  onLogLittleWin,
  onUndoLittleWin,
  onAddLittleWinButton,
  onChangeWater,
  onOpenNewTask,
  onNavigate,
}) => {
  const today = todayKey();
  const [selectedFoodNote, setSelectedFoodNote] = useState<string | null>(null);
  const [addingWin, setAddingWin] = useState(false);
  const [winLabel, setWinLabel] = useState('');
  const [winFood, setWinFood] = useState<FoodId>('cookie');

  const todayTasks = state.tasks.filter((t) => t.date === today);
  const todayWins = state.littleWinLogs.filter((l) => l.date === today);
  const water = state.journals[today]?.waterGlasses ?? 0;
  const waterGoal = state.profile.waterGoal || 8;
  const waterPct = Math.min(100, Math.round((water / waterGoal) * 100));

  const xpInfo = calcXP(state);

  // Build today's Bento Plate items from tasks, habits, and little wins!
  const platedFoods: { id: string; food: FoodId; label: string; source: string }[] = [
    ...todayTasks
      .filter((t) => t.done)
      .map((t) => ({ id: `t-${t.id}`, food: t.food, label: t.title, source: 'Task done' })),
    ...state.habits
      .filter((h) => h.completedDates.includes(today))
      .map((h) => ({ id: `h-${h.id}`, food: h.food, label: h.title, source: 'Habit served' })),
    ...todayWins.map((w) => ({ id: `w-${w.id}`, food: w.food, label: w.label, source: 'Little win' })),
  ];

  const handleSaveWin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winLabel.trim()) return;
    onAddLittleWinButton(winLabel.trim(), winFood);
    setWinLabel('');
    setAddingWin(false);
  };

  return (
    <div className="space-y-5">
      {/* Row 1: Today's Bento Plate + Water Glass */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bento Plate Hero Card */}
        <div className="doodle-card p-5 lg:col-span-2 relative overflow-hidden">
          <div className="washi-tape" />
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                Today’s Bento Plate
                <span className="doodle-pill bg-[var(--accent-3-soft)] text-[var(--ink)]">
                  {platedFoods.length} {platedFoods.length === 1 ? 'bite' : 'bites'}
                </span>
              </h2>
              <p className="font-hand text-base text-[var(--ink-soft)]">
                Every task, habit, or little win plates a cute food doodle right here!
              </p>
            </div>
            {selectedFoodNote && (
              <span className="doodle-pill bg-[var(--accent-soft)] text-xs animate-bounce">
                <Sparkles size={12} /> {selectedFoodNote}
              </span>
            )}
          </div>

          {/* Bento wooden tray */}
          <div className="rounded-[24px] border-[2.5px] border-[var(--ink)] bg-[var(--surface-2)] p-4 min-h-[146px] relative shadow-inner">
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
              <AnimatePresence mode="popLayout">
                {platedFoods.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    layout
                    initial={{ scale: 0, rotate: -20, y: 12 }}
                    animate={{ scale: 1, rotate: 0, y: 0 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setSelectedFoodNote(`${item.source}: ${item.label}`)}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-[var(--ink)] p-1.5 shadow-[2px_3px_0_var(--shadow)] cursor-pointer"
                    style={{ backgroundColor: FOOD_MAP[item.food]?.color || '#fff' }}
                    title={`${item.source}: ${item.label}`}
                  >
                    <FoodDoodle food={item.food} size={38} />
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
            {platedFoods.length === 0 && (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <FoodDoodle food="onigiri" size={50} className="opacity-50 mb-2" />
                <p className="font-hand text-lg text-[var(--ink-soft)]">
                  Your plate is hungry! Check off a task or tap a Little Win below.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Water Glass */}
        <div className="doodle-card p-5 flex flex-col justify-between relative">
          <div className="washi-tape washi-tape-pink" />
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
                <Droplets size={18} className="text-[#45a5e5]" /> Sip Meter
              </h2>
              <p className="text-xs font-bold text-[var(--ink-soft)]">
                {water} / {waterGoal} glasses ({waterPct}%)
              </p>
            </div>
            <span className="doodle-pill bg-[var(--sky-pill)] text-[#2a4a66]">
              {water >= waterGoal ? 'Hydrated!' : `${waterGoal - water} left`}
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 my-2">
            {/* Doodle water cup */}
            <div className="relative w-24 h-28 rounded-b-[24px] rounded-t-lg border-[3px] border-[var(--ink)] bg-[var(--surface-2)] overflow-hidden shadow-[3px_4px_0_var(--shadow)]">
              <motion.div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#6ec3f7] to-[#a8e0ff] border-t-2 border-[var(--ink)]"
                initial={false}
                animate={{ height: `${waterPct}%` }}
                transition={{ type: 'spring', stiffness: 180, damping: 20 }}
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-display text-2xl font-bold text-[var(--ink)] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                  {water}
                </span>
              </div>
              {/* Cute tiny straw */}
              <div className="absolute -top-1 right-4 w-2.5 h-8 bg-[#ff8ba7] border-x-2 border-[var(--ink)] rotate-12 opacity-90" />
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onChangeWater(1)}
                className="doodle-btn doodle-btn-primary px-4 py-2 text-sm"
              >
                <Plus size={16} /> Drink
              </button>
              <button
                type="button"
                onClick={() => onChangeWater(-1)}
                disabled={water <= 0}
                className="doodle-btn doodle-btn-secondary px-4 py-1.5 text-xs disabled:opacity-40"
              >
                <Minus size={14} /> Undo
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Today's Tasks + Little Wins */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Today's Tasks */}
        <div className="doodle-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display text-xl font-bold">Today’s Tasks</h2>
              <p className="text-xs font-bold text-[var(--ink-soft)]">
                Check one off to drop its food sticker onto your Bento Plate!
              </p>
            </div>
            <button type="button" onClick={onOpenNewTask} className="doodle-btn doodle-btn-primary px-3.5 py-1.5 text-xs">
              <Plus size={15} /> Add Task
            </button>
          </div>

          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {todayTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`flex items-center gap-3 p-3 rounded-2xl border-2 border-[var(--ink)] transition ${
                    task.done
                      ? 'bg-[var(--accent-soft)]/70'
                      : 'bg-[var(--surface)] shadow-[2px_3px_0_var(--shadow)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className={`w-7 h-7 rounded-full border-2 border-[var(--ink)] flex items-center justify-center shrink-0 transition cursor-pointer ${
                      task.done
                        ? 'bg-[var(--accent)] text-[#1f2a1b]'
                        : 'bg-[var(--surface)] hover:bg-[var(--accent-3-soft)]'
                    }`}
                    aria-label={task.done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {task.done && <Check size={15} strokeWidth={3} />}
                  </button>

                  <FoodBadge food={task.food} size={26} />

                  <div className="flex-1 min-w-0">
                    <div
                      className={`font-display font-semibold text-sm sm:text-base truncate ${
                        task.done ? 'line-through opacity-65' : ''
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-[var(--ink-soft)]">
                      {task.time && <span>{task.time}</span>}
                      <span className="px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--ink)]/30">
                        {task.category}
                      </span>
                      <span className="text-[var(--accent-deep)]">+{task.xp} XP</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 rounded-xl text-[var(--ink-faint)] hover:text-[#d94b4b] hover:bg-[#ffe1e1] transition cursor-pointer"
                    aria-label="Delete task"
                  >
                    <Trash2 size={15} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {todayTasks.length === 0 && (
              <div className="doodle-card-dashed p-6 text-center">
                <p className="font-hand text-lg text-[var(--ink-soft)]">
                  Nothing scheduled today — add a tiny task or enjoy a cozy slow day!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Little Wins Counter Tray */}
        <div className="doodle-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="font-display text-lg font-bold">Little Wins</h2>
              {todayWins.length > 0 && (
                <button
                  type="button"
                  onClick={onUndoLittleWin}
                  className="text-xs font-bold text-[var(--ink-soft)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} /> Undo
                </button>
              )}
            </div>
            <p className="font-hand text-base text-[var(--ink-soft)] mb-3">
              Tap for unlisted effort — it still counts!
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {state.littleWinButtons.map((btn) => {
                const count = todayWins.filter((l) => l.winId === btn.id).length;
                return (
                  <motion.button
                    key={btn.id}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    whileHover={{ y: -2 }}
                    onClick={() => onLogLittleWin(btn.id)}
                    className="relative flex flex-col items-center gap-1 p-3 rounded-2xl border-2 border-[var(--ink)] shadow-[2.5px_3px_0_var(--shadow)] cursor-pointer text-center"
                    style={{ backgroundColor: FOOD_MAP[btn.food]?.color || 'var(--surface-2)' }}
                  >
                    {count > 0 && (
                      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--ink)] text-[var(--surface)] font-display text-xs font-bold flex items-center justify-center">
                        {count}
                      </span>
                    )}
                    <FoodDoodle food={btn.food} size={36} />
                    <span className="font-display text-xs font-bold leading-tight text-[#463529]">
                      {btn.label}
                    </span>
                    <span className="text-[10px] font-bold text-[#6e5645]">+{btn.xp} XP</span>
                  </motion.button>
                );
              })}
              {state.littleWinButtons.length === 0 && (
                <div className="col-span-2 doodle-card-dashed p-4 text-center font-hand text-base text-[var(--ink-soft)]">
                  No little win buttons yet — create your first snack button below!
                </div>
              )}
            </div>
          </div>

          <div className="mt-3">
            {!addingWin ? (
              <button
                type="button"
                onClick={() => setAddingWin(true)}
                className="w-full doodle-btn doodle-btn-secondary py-1.5 text-xs"
              >
                <Plus size={14} /> Add custom win button
              </button>
            ) : (
              <form onSubmit={handleSaveWin} className="space-y-2 pt-2 border-t-2 border-dashed border-[var(--ink-faint)]">
                <input
                  value={winLabel}
                  onChange={(e) => setWinLabel(e.target.value)}
                  placeholder="e.g. Folded laundry"
                  className="doodle-input w-full text-xs"
                />
                <FoodPicker value={winFood} onChange={setWinFood} compact />
                <div className="flex gap-2">
                  <button type="submit" className="doodle-btn doodle-btn-primary flex-1 py-1 text-xs">
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingWin(false)}
                    className="doodle-btn doodle-btn-secondary px-3 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Today's Habit Specials + Kitchen Level XP */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="doodle-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-xl font-bold">Daily Menu (Habits)</h2>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="text-xs font-display font-bold text-[var(--accent-deep)] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              Full menu <ArrowRight size={13} />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {state.habits.slice(0, 6).map((h) => {
              const done = h.completedDates.includes(today);
              const streak = calcHabitStreak(h.completedDates);
              return (
                <motion.button
                  key={h.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onToggleHabitToday(h.id)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 border-[var(--ink)] text-center transition cursor-pointer ${
                    done
                      ? 'bg-[var(--accent-soft)] shadow-[1px_2px_0_var(--shadow)]'
                      : 'bg-[var(--surface)] shadow-[2.5px_3.5px_0_var(--shadow)] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="relative">
                    <FoodDoodle food={h.food} size={42} className={done ? 'animate-wiggle' : 'opacity-70 grayscale-[20%]'} />
                    {done && (
                      <span className="absolute -bottom-1 -right-2 w-5 h-5 rounded-full bg-[var(--accent)] border-2 border-[var(--ink)] flex items-center justify-center">
                        <Check size={11} strokeWidth={3.5} className="text-[#1f2a1b]" />
                      </span>
                    )}
                  </div>
                  <div className="font-display text-xs font-bold leading-snug line-clamp-2">
                    {h.title}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--ink-soft)] inline-flex items-center gap-1">
                    <Flame size={11} className="text-[#ff6f59]" /> {streak}d streak
                  </div>
                </motion.button>
              );
            })}
            {state.habits.length === 0 && (
              <div className="col-span-full doodle-card-dashed p-5 text-center space-y-2">
                <p className="font-hand text-lg text-[var(--ink-soft)]">
                  Your daily menu is empty! Add habits you want to build every day.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('habits')}
                  className="doodle-btn doodle-btn-primary px-4 py-1.5 text-xs"
                >
                  <Plus size={14} /> Add first habit
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Kitchen Chef Level Card */}
        <div className="doodle-card p-5 flex flex-col justify-between bg-[var(--surface-3)]">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Trophy size={18} className="text-[#e0911f]" />
              <h2 className="font-display text-lg font-bold">Kitchen Level</h2>
            </div>
            <div className="flex items-center gap-3 my-3">
              <div className="w-16 h-16 rounded-2xl border-[2.5px] border-[var(--ink)] bg-[var(--accent-3-soft)] flex items-center justify-center shadow-[3px_3px_0_var(--shadow)]">
                <FoodDoodle food={xpInfo.level >= 5 ? 'ramen' : xpInfo.level >= 3 ? 'pancake' : 'onigiri'} size={48} className="animate-float-slow" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold leading-none">Lv. {xpInfo.level}</div>
                <div className="font-hand text-lg text-[var(--ink-soft)]">{xpInfo.chefTitle}</div>
                <div className="text-xs font-bold text-[var(--accent-deep)]">
                  {xpInfo.nextLevelXp} XP to next rank
                </div>
              </div>
            </div>
            <div className="w-full h-3.5 rounded-full border-2 border-[var(--ink)] bg-[var(--surface)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${xpInfo.levelProgress}%`,
                  background: 'linear-gradient(90deg, var(--accent-3), var(--accent))',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-bold">
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--surface)] p-2">
              <span className="text-[var(--ink-soft)] block">Tasks</span>
              <span className="font-display text-sm">{xpInfo.breakdown.tasks} XP</span>
            </div>
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--surface)] p-2">
              <span className="text-[var(--ink-soft)] block">Habits</span>
              <span className="font-display text-sm">{xpInfo.breakdown.habits} XP</span>
            </div>
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--surface)] p-2">
              <span className="text-[var(--ink-soft)] block">Little Wins</span>
              <span className="font-display text-sm">{xpInfo.breakdown.wins} XP</span>
            </div>
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--surface)] p-2">
              <span className="text-[var(--ink-soft)] block">Books</span>
              <span className="font-display text-sm">{xpInfo.breakdown.books} XP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
