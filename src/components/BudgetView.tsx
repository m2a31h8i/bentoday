import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { ExpenseItem, FoodId, SavingsJar } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';
import { formatMoney, todayKey } from '../lib/date';

const CAT_COLORS: Record<string, string> = {
  Food: '#ff9e7d',
  Home: '#ffd166',
  Fun: '#ff8fb8',
  'Study/Work': '#a8d8ff',
  Transport: '#b8e4a8',
  Health: '#d4b8f7',
  Other: '#d9cfc5',
};

interface BudgetViewProps {
  currency: string;
  expenses: ExpenseItem[];
  jars: SavingsJar[];
  onAddExpense: (e: Omit<ExpenseItem, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
  onAddJar: (jar: Omit<SavingsJar, 'id'>) => void;
  onAdjustJar: (id: string, delta: number) => void;
  onDeleteJar: (id: string) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  currency,
  expenses,
  jars,
  onAddExpense,
  onDeleteExpense,
  onAddJar,
  onAdjustJar,
  onDeleteJar,
}) => {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseItem['category']>('Food');
  const [type, setType] = useState<ExpenseItem['type']>('expense');

  const [showNewJar, setShowNewJar] = useState(false);
  const [jarName, setJarName] = useState('');
  const [jarTarget, setJarTarget] = useState(10000);
  const [jarFood, setJarFood] = useState<FoodId>('cookie');
  const [jarDepositAmt, setJarDepositAmt] = useState<Record<string, string>>({});

  const totalExpense = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  const totalIncome = expenses.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);

  const chartData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.filter((e) => e.type === 'expense').forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const handleAddExp = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num || num <= 0) return;
    onAddExpense({ date: todayKey(), title: title.trim(), amount: num, category, type });
    setTitle('');
    setAmount('');
  };

  const handleAddJar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jarName.trim()) return;
    onAddJar({ name: jarName.trim(), saved: 0, target: Math.max(100, jarTarget), food: jarFood, color: '#fff0c4' });
    setJarName('');
    setShowNewJar(false);
  };

  return (
    <div className="space-y-5">
      {/* Savings Cookie Jars */}
      <div className="doodle-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold">Savings Cookie Jars</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              Every deposit drops cute coins & cookies into your savings goals!
            </p>
          </div>
          <button type="button" onClick={() => setShowNewJar((v) => !v)} className="doodle-btn doodle-btn-warm px-4 py-1.5 text-xs">
            <Plus size={14} /> New Jar
          </button>
        </div>

        {showNewJar && (
          <form onSubmit={handleAddJar} className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] bg-[var(--surface-2)] p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input value={jarName} onChange={(e) => setJarName(e.target.value)} placeholder="Jar name (e.g. Laptop fund)" className="doodle-input sm:col-span-2" required />
              <input type="number" min={100} value={jarTarget} onChange={(e) => setJarTarget(Number(e.target.value) || 1000)} className="doodle-input" placeholder="Target" />
            </div>
            <FoodPicker value={jarFood} onChange={setJarFood} compact />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowNewJar(false)} className="doodle-btn doodle-btn-secondary px-3 py-1 text-xs">Cancel</button>
              <button type="submit" className="doodle-btn doodle-btn-primary px-4 py-1 text-xs">Create Jar</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jars.map((jar) => {
            const pct = Math.min(100, Math.round((jar.saved / Math.max(1, jar.target)) * 100));
            const coinCount = Math.min(12, Math.max(0, Math.round((pct / 100) * 12)));
            const customVal = Number(jarDepositAmt[jar.id] || 500);
            return (
              <div key={jar.id} className="rounded-[24px] border-2 border-[var(--ink)] bg-[var(--surface-2)] p-4 flex flex-col sm:flex-row items-center gap-4">
                {/* Doodle Cookie Jar visual */}
                <div className="relative w-24 h-28 shrink-0 flex flex-col items-center">
                  <div className="w-14 h-3.5 rounded-t-md bg-[#c99663] border-2 border-[var(--ink)] z-10" />
                  <div className="relative w-22 h-24 -mt-0.5 rounded-[22px] border-[2.5px] border-[var(--ink)] bg-[#fffdf7]/80 overflow-hidden shadow-[3px_3px_0_var(--shadow)] flex flex-col-reverse p-1.5">
                    <motion.div
                      initial={false}
                      animate={{ height: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 20 }}
                      className="absolute bottom-0 left-0 right-0 opacity-65"
                      style={{ backgroundColor: '#ffd166' }}
                    />
                    <div className="relative z-10 flex flex-wrap-reverse justify-center gap-0.5">
                      {Array.from({ length: coinCount }).map((_, idx) => (
                        <motion.span
                          key={idx}
                          initial={{ y: -20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          className="w-4 h-4 rounded-full bg-[#ffbe3b] border-[1.5px] border-[#463529] inline-block"
                        />
                      ))}
                    </div>
                    <div className="absolute top-1.5 left-1/2 -translate-x-1/2">
                      <FoodDoodle food={jar.food} size={28} />
                    </div>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg leading-tight">{jar.name}</h3>
                      <div className="text-xs font-bold text-[var(--ink-soft)]">
                        {formatMoney(jar.saved, currency)} of {formatMoney(jar.target, currency)} ({pct}%)
                      </div>
                    </div>
                    <button type="button" onClick={() => onDeleteJar(jar.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      value={jarDepositAmt[jar.id] ?? '500'}
                      onChange={(e) => setJarDepositAmt((p) => ({ ...p, [jar.id]: e.target.value }))}
                      className="doodle-input w-24 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => onAdjustJar(jar.id, customVal || 500)}
                      className="doodle-btn doodle-btn-primary px-3 py-1 text-xs"
                    >
                      <Plus size={13} /> Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustJar(jar.id, -(customVal || 500))}
                      className="doodle-btn doodle-btn-secondary px-2.5 py-1 text-xs"
                    >
                      <Minus size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Spending Summary + Add Entry */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="doodle-card p-5 space-y-3">
          <h3 className="font-display text-lg font-bold">Where it went</h3>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--accent-soft)] p-2.5">
              <span className="text-[var(--ink-soft)] block">Income</span>
              <span className="font-display text-base">{formatMoney(totalIncome, currency)}</span>
            </div>
            <div className="rounded-xl border-2 border-[var(--ink)]/30 bg-[var(--accent-2-soft)] p-2.5">
              <span className="text-[var(--ink-soft)] block">Spent</span>
              <span className="font-display text-base">{formatMoney(totalExpense, currency)}</span>
            </div>
          </div>
          <div className="h-48">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} stroke="#463529" strokeWidth={2}>
                    {chartData.map((entry) => (
                      <Cell key={entry.name} fill={CAT_COLORS[entry.name] || '#d9cfc5'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatMoney(val, currency)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full doodle-card-dashed flex items-center justify-center p-4 text-center font-hand text-lg text-[var(--ink-soft)]">
                Add your first expense to see where it went!
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {chartData.map((c) => (
              <span key={c.name} className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border border-[var(--ink)]/30 bg-[var(--surface-2)]">
                <span className="w-2.5 h-2.5 rounded-full border border-[#463529]" style={{ backgroundColor: CAT_COLORS[c.name] }} />
                {c.name}
              </span>
            ))}
          </div>
        </div>

        <div className="doodle-card p-5 lg:col-span-2 space-y-4">
          <h3 className="font-display text-lg font-bold">Money Diary</h3>
          <form onSubmit={handleAddExp} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Description" className="doodle-input sm:col-span-2 text-xs" required />
            <input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={`Amount (${currency})`} className="doodle-input text-xs" required />
            <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseItem['category'])} className="doodle-input text-xs">
              <option>Food</option>
              <option>Home</option>
              <option>Fun</option>
              <option>Study/Work</option>
              <option>Transport</option>
              <option>Health</option>
              <option>Other</option>
            </select>
            <div className="flex gap-1.5">
              <select value={type} onChange={(e) => setType(e.target.value as ExpenseItem['type'])} className="doodle-input text-xs px-2">
                <option value="expense">Out</option>
                <option value="income">In</option>
              </select>
              <button type="submit" className="doodle-btn doodle-btn-primary px-3 text-xs">+</button>
            </div>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {expenses.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border-2 border-[var(--ink)]/35 bg-[var(--surface-2)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-[#463529] shrink-0" style={{ backgroundColor: CAT_COLORS[item.category] }} />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold truncate">{item.title}</div>
                    <div className="text-[10px] font-bold text-[var(--ink-soft)]">{item.date} · {item.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`font-display text-sm font-bold ${item.type === 'income' ? 'text-[var(--accent-deep)]' : 'text-[#c94c4c]'}`}>
                    {item.type === 'income' ? '+' : '-'}{formatMoney(item.amount, currency)}
                  </span>
                  <button type="button" onClick={() => onDeleteExpense(item.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
