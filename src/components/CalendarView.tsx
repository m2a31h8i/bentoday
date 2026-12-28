import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { TaskItem } from '../types';
import { FoodBadge, FoodDoodle } from './FoodDoodles';
import { addDays, getDayNum, getPrettyDate, getShortDayName, getWeekKeys, parseDateKey, todayKey, toDateKey } from '../lib/date';

interface CalendarViewProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenNewTask: (defaultDate?: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  onToggleTask,
  onDeleteTask,
  onOpenNewTask,
}) => {
  const today = todayKey();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMode, setViewMode] = useState<'week' | 'month' | 'day'>('week');

  const weekKeys = getWeekKeys(selectedDate);
  const anchor = parseDateKey(selectedDate);
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const monthLabel = anchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthCells: (string | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => toDateKey(new Date(year, month, i + 1))),
  ];

  const dayTasks = tasks
    .filter((t) => t.date === selectedDate)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));

  const shiftAnchor = (dir: number) => {
    if (viewMode === 'week') setSelectedDate(addDays(selectedDate, dir * 7));
    else if (viewMode === 'day') setSelectedDate(addDays(selectedDate, dir));
    else {
      const d = parseDateKey(selectedDate);
      d.setMonth(d.getMonth() + dir);
      setSelectedDate(toDateKey(d));
    }
  };

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftAnchor(-1)}
              className="doodle-btn doodle-btn-secondary w-9 h-9 p-0"
              aria-label="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <h2 className="font-display text-xl sm:text-2xl font-bold min-w-[160px] text-center">
              {viewMode === 'day' ? getPrettyDate(selectedDate) : monthLabel}
            </h2>
            <button
              type="button"
              onClick={() => shiftAnchor(1)}
              className="doodle-btn doodle-btn-secondary w-9 h-9 p-0"
              aria-label="Next"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(today)}
              className="doodle-btn doodle-btn-warm px-3 py-1 text-xs ml-1"
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] p-1">
              {(['day', 'week', 'month'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={`px-3 py-1 rounded-full font-display text-xs font-bold capitalize cursor-pointer transition ${
                    viewMode === m ? 'bg-[var(--ink)] text-[var(--surface)]' : 'text-[var(--ink-soft)]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenNewTask(selectedDate)}
              className="doodle-btn doodle-btn-primary px-3.5 py-1.5 text-xs"
            >
              <Plus size={14} /> Add Task
            </button>
          </div>
        </div>

        {/* WEEK VIEW */}
        {viewMode === 'week' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
            {weekKeys.map((dk) => {
              const items = tasks
                .filter((t) => t.date === dk)
                .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
              const isToday = dk === today;
              const isSelected = dk === selectedDate;
              return (
                <div
                  key={dk}
                  onClick={() => setSelectedDate(dk)}
                  className={`rounded-2xl border-2 p-2.5 min-h-[170px] cursor-pointer transition flex flex-col gap-1.5 ${
                    isSelected
                      ? 'border-[var(--ink)] bg-[var(--accent-3-soft)] shadow-[3px_3px_0_var(--shadow)]'
                      : isToday
                      ? 'border-[var(--accent-deep)] bg-[var(--accent-soft)]/50'
                      : 'border-[var(--ink)]/35 bg-[var(--surface-2)]/60 hover:border-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-dashed border-[var(--ink-faint)] pb-1">
                    <span className="font-display text-xs font-bold text-[var(--ink-soft)]">
                      {getShortDayName(dk)}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full text-xs font-display font-bold flex items-center justify-center ${
                        isToday ? 'bg-[var(--ink)] text-[var(--surface)]' : ''
                      }`}
                    >
                      {getDayNum(dk)}
                    </span>
                  </div>
                  <div className="space-y-1.5 flex-1">
                    {items.map((t) => (
                      <div
                        key={t.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTask(t.id);
                        }}
                        className={`p-1.5 rounded-xl border border-[var(--ink)]/50 text-[11px] font-bold flex items-start gap-1.5 ${
                          t.done ? 'bg-[var(--accent-soft)] opacity-75 line-through' : 'bg-[var(--surface)]'
                        }`}
                      >
                        <FoodDoodle food={t.food} size={18} className="shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          {t.time && <div className="text-[10px] text-[var(--ink-soft)]">{t.time}</div>}
                          <div className="leading-tight break-words">{t.title}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MONTH VIEW */}
        {viewMode === 'month' && (
          <div>
            <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center font-display text-xs font-bold text-[var(--ink-soft)]">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {monthCells.map((dk, idx) => {
                if (!dk) return <div key={`empty-${idx}`} className="min-h-[68px]" />;
                const items = tasks.filter((t) => t.date === dk);
                const isToday = dk === today;
                const isSelected = dk === selectedDate;
                return (
                  <button
                    key={dk}
                    type="button"
                    onClick={() => setSelectedDate(dk)}
                    className={`rounded-xl border-2 p-1.5 min-h-[68px] text-left flex flex-col justify-between cursor-pointer transition ${
                      isSelected
                        ? 'border-[var(--ink)] bg-[var(--accent-3-soft)] shadow-[2px_2px_0_var(--shadow)]'
                        : isToday
                        ? 'border-[var(--accent-deep)] bg-[var(--accent-soft)]/50'
                        : 'border-[var(--ink)]/25 bg-[var(--surface)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <span
                      className={`text-xs font-display font-bold inline-flex w-5 h-5 items-center justify-center rounded-full ${
                        isToday ? 'bg-[var(--ink)] text-[var(--surface)]' : ''
                      }`}
                    >
                      {getDayNum(dk)}
                    </span>
                    <div className="flex flex-wrap gap-0.5 mt-1">
                      {items.slice(0, 3).map((t) => (
                        <FoodDoodle key={t.id} food={t.food} size={15} className={t.done ? 'opacity-100' : 'opacity-60'} />
                      ))}
                      {items.length > 3 && (
                        <span className="text-[10px] font-bold text-[var(--ink-soft)]">+{items.length - 3}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* DAY VIEW SUMMARY / SELECTED DAY LIST */}
        <div className="mt-5 pt-4 border-t-2 border-dashed border-[var(--ink-faint)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg font-bold">
              Schedule for {getPrettyDate(selectedDate)}
            </h3>
            <span className="doodle-pill bg-[var(--surface-2)]">{dayTasks.length} items</span>
          </div>
          <div className="space-y-2">
            {dayTasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border-2 border-[var(--ink)] ${
                  task.done ? 'bg-[var(--accent-soft)]/70' : 'bg-[var(--surface)]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  className={`w-7 h-7 rounded-full border-2 border-[var(--ink)] flex items-center justify-center shrink-0 cursor-pointer ${
                    task.done ? 'bg-[var(--accent)] text-[#1f2a1b]' : 'bg-[var(--surface)]'
                  }`}
                >
                  {task.done && <Check size={14} strokeWidth={3} />}
                </button>
                <FoodBadge food={task.food} size={24} />
                <div className="flex-1 min-w-0">
                  <div className={`font-display font-semibold text-sm ${task.done ? 'line-through opacity-65' : ''}`}>
                    {task.title}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--ink-soft)]">
                    {task.time ? `${task.time} · ` : ''}{task.category} · {task.priority} priority
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  className="p-1.5 rounded-xl text-[var(--ink-faint)] hover:text-[#d94b4b] hover:bg-[#ffe1e1] cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            {dayTasks.length === 0 && (
              <div className="doodle-card-dashed p-5 text-center font-hand text-lg text-[var(--ink-soft)]">
                No tasks on {getPrettyDate(selectedDate)} yet — click “Add Task” to plate one!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
