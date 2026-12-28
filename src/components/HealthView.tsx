import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Droplets, Moon, Pause, Play, Plus, RotateCcw, Trash2, Wind, Zap } from 'lucide-react';
import { AppState, FoodId, MealLog, WorkoutLog } from '../types';
import { FoodBadge, FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';
import { addDays, getShortDayName, getWeekKeys, todayKey } from '../lib/date';

interface HealthViewProps {
  state: AppState;
  onChangeWater: (delta: number) => void;
  onUpdateSleep: (hours: number) => void;
  onUpdateEnergy: (energy: number) => void;
  onAddWorkout: (w: Omit<WorkoutLog, 'id'>) => void;
  onDeleteWorkout: (id: string) => void;
  onAddMeal: (m: Omit<MealLog, 'id'>) => void;
  onDeleteMeal: (id: string) => void;
}

export const HealthView: React.FC<HealthViewProps> = ({
  state,
  onChangeWater,
  onUpdateSleep,
  onUpdateEnergy,
  onAddWorkout,
  onDeleteWorkout,
  onAddMeal,
  onDeleteMeal,
}) => {
  const today = todayKey();
  const journal = state.journals[today];
  const water = journal?.waterGlasses ?? 0;
  const sleep = journal?.sleepHours ?? 7;
  const energy = journal?.energy ?? 7;

  // Add Workout state
  const [woAct, setWoAct] = useState('');
  const [woMin, setWoMin] = useState(30);
  const [woFood, setWoFood] = useState<FoodId>('ramen');

  // Add Meal state
  const [mealSlot, setMealSlot] = useState<MealLog['slot']>('Breakfast');
  const [mealTitle, setMealTitle] = useState('');
  const [mealFood, setMealFood] = useState<FoodId>('toast');

  // Breathe timer state
  const [breatheDur, setBreatheDur] = useState(60);
  const [breatheLeft, setBreatheLeft] = useState(60);
  const [breathing, setBreathing] = useState(false);

  useEffect(() => {
    if (!breathing) return;
    const t = setInterval(() => {
      setBreatheLeft((prev) => {
        if (prev <= 1) {
          setBreathing(false);
          return breatheDur;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [breathing, breatheDur]);

  const weekKeys = getWeekKeys(today);
  const sleepData = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const dk = addDays(today, i - 6);
        return {
          day: getShortDayName(dk),
          hours: state.journals[dk]?.sleepHours ?? 0,
        };
      }),
    [state.journals, today]
  );

  const workoutData = useMemo(
    () =>
      weekKeys.map((dk) => ({
        day: getShortDayName(dk),
        minutes: state.workouts.filter((w) => w.date === dk).reduce((s, w) => s + w.minutes, 0),
      })),
    [state.workouts, weekKeys]
  );

  const totalWeekMin = workoutData.reduce((s, d) => s + d.minutes, 0);
  const todayMeals = state.meals.filter((m) => m.date === today);

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!woAct.trim()) return;
    onAddWorkout({ date: today, activity: woAct.trim(), minutes: Math.max(5, woMin), food: woFood });
    setWoAct('');
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealTitle.trim()) return;
    onAddMeal({ date: today, slot: mealSlot, title: mealTitle.trim(), food: mealFood });
    setMealTitle('');
  };

  const breathPhase = breatheLeft % 8;
  const breathLabel = !breathing
    ? 'Ready to breathe?'
    : breathPhase >= 4
    ? 'Breathe in gently...'
    : 'Breathe out slowly...';

  return (
    <div className="space-y-5">
      {/* Top Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Water */}
        <div className="doodle-card p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--ink-soft)] flex items-center gap-1">
              <Droplets size={14} className="text-[#45a5e5]" /> Water
            </div>
            <div className="font-display text-2xl font-bold">
              {water} / {state.profile.waterGoal}
            </div>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => onChangeWater(-1)} className="doodle-btn doodle-btn-secondary w-8 h-8 p-0 text-sm">-</button>
            <button type="button" onClick={() => onChangeWater(1)} className="doodle-btn doodle-btn-primary w-8 h-8 p-0 text-sm">+</button>
          </div>
        </div>

        {/* Sleep */}
        <div className="doodle-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-soft)] flex items-center gap-1">
              <Moon size={14} className="text-[#7c6cc4]" /> Sleep last night
            </span>
            <span className="font-display text-xl font-bold">{sleep}h</span>
          </div>
          <input
            type="range"
            min={3}
            max={12}
            step={0.5}
            value={sleep}
            onChange={(e) => onUpdateSleep(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
          />
        </div>

        {/* Energy */}
        <div className="doodle-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-soft)] flex items-center gap-1">
              <Zap size={14} className="text-[#f29d38]" /> Energy level
            </span>
            <span className="font-display text-xl font-bold">{energy}/10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={energy}
            onChange={(e) => onUpdateEnergy(Number(e.target.value))}
            className="w-full accent-[var(--accent-2)] cursor-pointer"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="doodle-card p-5">
          <h3 className="font-display text-lg font-bold mb-1">Sleep (Last 7 days)</h3>
          <p className="text-xs font-bold text-[var(--ink-soft)] mb-3">Aim for cozy rest!</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sleepData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 700, fill: 'var(--ink-soft)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '2px solid var(--ink)', background: 'var(--surface)' }} />
                <Bar dataKey="hours" fill="#a8c7f7" stroke="#463529" strokeWidth={2} radius={[8, 8, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="doodle-card p-5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-display text-lg font-bold">Movement Studio</h3>
            <span className="doodle-pill bg-[var(--accent-soft)]">
              {totalWeekMin} / {state.profile.workoutTargetMin} min
            </span>
          </div>
          <p className="text-xs font-bold text-[var(--ink-soft)] mb-3">This week’s workout minutes</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workoutData}>
                <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 700, fill: 'var(--ink-soft)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '2px solid var(--ink)', background: 'var(--surface)' }} />
                <Bar dataKey="minutes" fill="#ff9e85" stroke="#463529" strokeWidth={2} radius={[8, 8, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Breathe Timer + Meal Journal + Workouts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Breathe Widget */}
        <div className="doodle-card p-5 flex flex-col items-center text-center gap-3 bg-[var(--surface-3)]">
          <h3 className="font-display text-lg font-bold flex items-center gap-1.5">
            <Wind size={18} /> Cozy Breathe Break
          </h3>
          <div className="flex gap-1.5">
            {[60, 180, 300].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  setBreathing(false);
                  setBreatheDur(sec);
                  setBreatheLeft(sec);
                }}
                className={`doodle-btn px-3 py-1 text-xs ${
                  breatheDur === sec ? 'doodle-btn-warm' : 'doodle-btn-secondary'
                }`}
              >
                {sec / 60}m
              </button>
            ))}
          </div>
          <motion.div
            animate={breathing ? { scale: breathPhase >= 4 ? 1.18 : 0.88 } : { scale: 1 }}
            transition={{ duration: 3.5, ease: 'easeInOut' }}
            className="w-32 h-32 rounded-full border-[3px] border-[var(--ink)] bg-[var(--sky-pill)] flex flex-col items-center justify-center shadow-[3px_4px_0_var(--shadow)] my-2"
          >
            <FoodDoodle food="dumpling" size={50} />
            <span className="font-display text-sm font-bold text-[#2f4558]">
              {Math.floor(breatheLeft / 60)}:{String(breatheLeft % 60).padStart(2, '0')}
            </span>
          </motion.div>
          <p className="font-hand text-lg text-[var(--ink-soft)]">{breathLabel}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBreathing((v) => !v)}
              className="doodle-btn doodle-btn-primary px-5 py-1.5 text-xs"
            >
              {breathing ? <Pause size={14} /> : <Play size={14} />}
              {breathing ? 'Pause' : 'Begin'}
            </button>
            <button
              type="button"
              onClick={() => {
                setBreathing(false);
                setBreatheLeft(breatheDur);
              }}
              className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Food Journal */}
        <div className="doodle-card p-5 space-y-3">
          <h3 className="font-display text-lg font-bold">Today’s Food Journal</h3>
          <form onSubmit={handleAddMeal} className="space-y-2">
            <div className="flex gap-2">
              <select value={mealSlot} onChange={(e) => setMealSlot(e.target.value as MealLog['slot'])} className="doodle-input text-xs">
                <option>Breakfast</option>
                <option>Lunch</option>
                <option>Snack</option>
                <option>Dinner</option>
              </select>
              <input
                value={mealTitle}
                onChange={(e) => setMealTitle(e.target.value)}
                placeholder="What did you eat?"
                className="doodle-input flex-1 min-w-0 text-xs"
              />
            </div>
            <FoodPicker value={mealFood} onChange={setMealFood} compact />
            <button type="submit" className="doodle-btn doodle-btn-primary w-full py-1.5 text-xs">
              <Plus size={14} /> Log Meal
            </button>
          </form>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {todayMeals.map((m) => (
              <div key={m.id} className="flex items-center gap-2.5 p-2 rounded-xl border-2 border-[var(--ink)]/40 bg-[var(--surface-2)]">
                <FoodBadge food={m.food} size={22} />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-bold text-[var(--ink-soft)] uppercase">{m.slot}</div>
                  <div className="font-display text-xs font-bold truncate">{m.title}</div>
                </div>
                <button type="button" onClick={() => onDeleteMeal(m.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Movement Log */}
        <div className="doodle-card p-5 space-y-3">
          <h3 className="font-display text-lg font-bold">Log Movement</h3>
          <form onSubmit={handleAddWorkout} className="space-y-2">
            <div className="flex gap-2">
              <input
                value={woAct}
                onChange={(e) => setWoAct(e.target.value)}
                placeholder="e.g. Yoga, Walk, Run"
                className="doodle-input flex-1 min-w-0 text-xs"
              />
              <input
                type="number"
                min={5}
                value={woMin}
                onChange={(e) => setWoMin(Number(e.target.value) || 20)}
                className="doodle-input w-16 text-xs text-center"
              />
            </div>
            <FoodPicker value={woFood} onChange={setWoFood} compact />
            <button type="submit" className="doodle-btn doodle-btn-warm w-full py-1.5 text-xs">
              <Plus size={14} /> Add Session (min)
            </button>
          </form>
          <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
            {state.workouts.slice(0, 6).map((w) => (
              <div key={w.id} className="flex items-center gap-2.5 p-2 rounded-xl border-2 border-[var(--ink)]/40 bg-[var(--surface-2)]">
                <FoodBadge food={w.food} size={22} />
                <div className="flex-1 min-w-0">
                  <div className="font-display text-xs font-bold truncate">{w.activity}</div>
                  <div className="text-[10px] font-bold text-[var(--ink-soft)]">{w.date} · {w.minutes} min</div>
                </div>
                <button type="button" onClick={() => onDeleteWorkout(w.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
