import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Minus, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { BingoTile, FoodId, GoalItem } from '../types';
import { FOOD_MAP, FoodBadge, FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';

interface GoalsViewProps {
  goals: GoalItem[];
  bingo: BingoTile[];
  year: number;
  onUpdateGoalProgress: (id: string, delta: number) => void;
  onAddGoal: (goal: Omit<GoalItem, 'id'>) => void;
  onDeleteGoal: (id: string) => void;
  onToggleBingo: (id: string) => void;
  onUpdateBingoText: (id: string, text: string) => void;
  onAddBingoTile: (text: string, food: FoodId) => void;
  onDeleteBingoTile: (id: string) => void;
}

const BINGO_LINES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12],
];

export const GoalsView: React.FC<GoalsViewProps> = ({
  goals,
  bingo,
  year,
  onUpdateGoalProgress,
  onAddGoal,
  onDeleteGoal,
  onToggleBingo,
  onUpdateBingoText,
  onAddBingoTile,
  onDeleteBingoTile,
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalItem['category']>('Personal');
  const [target, setTarget] = useState(10);
  const [unit, setUnit] = useState('steps');
  const [food, setFood] = useState<FoodId>('cupcake');
  const [editingTile, setEditingTile] = useState<string | null>(null);
  const [tileDraft, setTileDraft] = useState('');
  const [showAddBingo, setShowAddBingo] = useState(false);
  const [bingoText, setBingoText] = useState('');
  const [bingoFood, setBingoFood] = useState<FoodId>('donut');

  const completedGoals = goals.filter((g) => g.current >= g.target).length;
  const avgPct =
    goals.length > 0
      ? Math.round(goals.reduce((s, g) => s + Math.min(1, g.current / Math.max(1, g.target)), 0) / goals.length * 100)
      : 0;

  const bingoDoneCount = bingo.filter((b) => b.done).length;
  const hasBingo = BINGO_LINES.some((line) => line.every((idx) => bingo[idx]?.done));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddGoal({ title: title.trim(), category, current: 0, target: Math.max(1, target), unit: unit.trim() || 'pts', food });
    setTitle('');
    setShowAdd(false);
  };

  const handleBingoClick = (idx: number, tile: BingoTile) => {
    if (editingTile === tile.id) return;
    onToggleBingo(tile.id);
    if (!tile.done) {
      // Check if toggling completes a line
      const nextDone = bingo.map((b, i) => (i === idx ? true : b.done));
      const newLine = BINGO_LINES.some(
        (line) => line.includes(idx) && line.every((i) => nextDone[i])
      );
      if (newLine) {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Goals Header */}
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
              <circle cx="18" cy="18" r="15" fill="none" stroke="var(--surface-2)" strokeWidth="4" />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${(avgPct / 100) * 94.2} 94.2`}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold">
              {avgPct}%
            </span>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">My Goals</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              {completedGoals} of {goals.length} goals finished — celebrate every crumb of progress!
            </p>
          </div>
        </div>
        <button type="button" onClick={() => setShowAdd((v) => !v)} className="doodle-btn doodle-btn-primary px-4 py-2 text-sm">
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="doodle-card p-5 space-y-3 bg-[var(--surface-3)]">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Learn 10 songs on guitar"
              className="doodle-input sm:col-span-2"
              required
            />
            <select value={category} onChange={(e) => setCategory(e.target.value as GoalItem['category'])} className="doodle-input">
              <option>Personal</option>
              <option>Health</option>
              <option>Career</option>
              <option>Money</option>
              <option>Relationships</option>
              <option>Creative</option>
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value) || 1)}
                className="doodle-input w-20"
              />
              <input
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="unit"
                className="doodle-input flex-1 min-w-0"
              />
            </div>
          </div>
          <FoodPicker value={food} onChange={setFood} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="doodle-btn doodle-btn-secondary px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="doodle-btn doodle-btn-primary px-5 py-1.5 text-xs">Save Goal</button>
          </div>
        </form>
      )}

      {/* Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {goals.map((g) => {
          const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
          const step = g.target >= 1000 ? 500 : g.target >= 100 ? 5 : 1;
          const done = g.current >= g.target;
          return (
            <div key={g.id} className={`doodle-card p-4 flex flex-col gap-3 ${done ? 'bg-[var(--accent-soft)]/60' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <FoodBadge food={g.food} size={32} />
                  <div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--ink)]/30">
                      {g.category}
                    </span>
                    <h3 className="font-display font-bold text-base leading-snug mt-1">{g.title}</h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteGoal(g.id)}
                  className="p-1.5 rounded-xl text-[var(--ink-faint)] hover:text-[#d94b4b] hover:bg-[#ffe1e1] cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span>
                    {g.unit === '₹' || g.unit === '$' ? `${g.unit}${g.current.toLocaleString()} / ${g.unit}${g.target.toLocaleString()}` : `${g.current} / ${g.target} ${g.unit}`}
                  </span>
                  <span className="font-display text-sm text-[var(--accent-deep)]">{pct}%</span>
                </div>
                <div className="h-3.5 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 24 }}
                    className="h-full rounded-full"
                    style={{ background: done ? 'var(--accent)' : 'linear-gradient(90deg, var(--accent-3), var(--accent-2))' }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateGoalProgress(g.id, -step)}
                  className="doodle-btn doodle-btn-secondary px-3 py-1 text-xs"
                >
                  <Minus size={13} /> {step}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateGoalProgress(g.id, step)}
                  className="doodle-btn doodle-btn-primary px-3 py-1 text-xs"
                >
                  <Plus size={13} /> {step}
                </button>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && (
          <div className="col-span-full doodle-card-dashed p-6 text-center font-hand text-lg text-[var(--ink-soft)]">
            No goals yet — click “Add Goal” above to start fresh!
          </div>
        )}
      </div>

      {/* FUN BINGO BOARD */}
      <div className="doodle-card p-5 relative">
        <div className="washi-tape" />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              Fun Bingo
              {hasBingo && (
                <span className="doodle-pill bg-[var(--accent-3)] text-[#3d2b12]">
                  <Sparkles size={13} /> BINGO!
                </span>
              )}
            </h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              Tap a tile to stamp a yummy food sticker ({bingoDoneCount}/{bingo.length} stamped). Click the pencil to edit!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddBingo((v) => !v)}
            className="doodle-btn doodle-btn-warm px-3.5 py-1.5 text-xs"
          >
            <Plus size={14} /> Add Square
          </button>
        </div>

        {showAddBingo && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!bingoText.trim()) return;
              onAddBingoTile(bingoText.trim(), bingoFood);
              setBingoText('');
              setShowAddBingo(false);
            }}
            className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] bg-[var(--surface-2)] p-4 mb-4 space-y-2.5"
          >
            <div className="flex gap-2">
              <input
                value={bingoText}
                onChange={(e) => setBingoText(e.target.value)}
                placeholder="e.g. Watch a sunrise, Cook ramen..."
                className="doodle-input flex-1 text-xs"
                required
              />
              <button type="submit" className="doodle-btn doodle-btn-primary px-4 text-xs">
                Save
              </button>
            </div>
            <FoodPicker value={bingoFood} onChange={setBingoFood} compact />
          </form>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {bingo.map((tile, idx) => (
            <motion.div
              key={tile.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleBingoClick(idx, tile)}
              className={`relative rounded-2xl border-2 border-[var(--ink)] p-3 min-h-[112px] flex flex-col items-center justify-center text-center gap-1.5 cursor-pointer transition ${
                tile.done
                  ? 'shadow-[1px_2px_0_var(--shadow)]'
                  : 'bg-[var(--surface)] shadow-[3px_3px_0_var(--shadow)] hover:-translate-y-0.5'
              }`}
              style={tile.done ? { backgroundColor: FOOD_MAP[tile.food]?.color || 'var(--accent-soft)' } : undefined}
            >
              <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingTile(tile.id);
                    setTileDraft(tile.text);
                  }}
                  className="p-1 rounded-full opacity-50 hover:opacity-100 hover:bg-black/10 cursor-pointer"
                  title="Edit bingo square"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteBingoTile(tile.id);
                  }}
                  className="p-1 rounded-full opacity-40 hover:opacity-100 hover:text-[#d94b4b] cursor-pointer"
                  title="Delete bingo square"
                >
                  <Trash2 size={12} />
                </button>
              </div>

              <FoodDoodle
                food={tile.food}
                size={38}
                className={tile.done ? 'animate-wiggle' : 'opacity-50 grayscale-[35%]'}
              />

              {editingTile === tile.id ? (
                <input
                  autoFocus
                  value={tileDraft}
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => setTileDraft(e.target.value)}
                  onBlur={() => {
                    if (tileDraft.trim()) onUpdateBingoText(tile.id, tileDraft.trim());
                    setEditingTile(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (tileDraft.trim()) onUpdateBingoText(tile.id, tileDraft.trim());
                      setEditingTile(null);
                    }
                  }}
                  className="doodle-input w-full text-xs text-center py-1"
                />
              ) : (
                <span className={`font-display text-xs font-bold leading-snug ${tile.done ? 'text-[#463529]' : ''}`}>
                  {tile.text}
                </span>
              )}
            </motion.div>
          ))}
          {bingo.length === 0 && (
            <div className="col-span-full doodle-card-dashed p-6 text-center font-hand text-lg text-[var(--ink-soft)]">
              No bingo squares yet — click “Add Square” to build your own Fun Bingo!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
