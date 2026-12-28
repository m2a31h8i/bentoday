import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Mail, Sparkles } from 'lucide-react';
import { AppState, JournalEntry, MoodId } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { addDays, getPrettyDate, getWeekKeys, MOOD_META, todayKey } from '../lib/date';

const PROMPTS = [
  'What tiny moment made today taste sweet?',
  'One thing you are proud of that nobody else noticed?',
  'What would make tomorrow feel 10% lighter?',
  'A cozy sound, smell, or meal you loved today?',
  'What lesson are you carrying gently into tomorrow?',
];

interface JournalViewProps {
  state: AppState;
  onSaveJournal: (dateKey: string, entry: JournalEntry) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({ state, onSaveJournal }) => {
  const today = todayKey();
  const [dateKey, setDateKey] = useState(today);
  const [showLetter, setShowLetter] = useState(true);

  const existing: JournalEntry = state.journals[dateKey] || {
    date: dateKey,
    gratitudes: ['', '', ''],
    note: '',
    waterGlasses: 0,
    sleepHours: 7,
    energy: 7,
    prompt: PROMPTS[new Date(dateKey).getDate() % PROMPTS.length],
  };

  const updateField = <K extends keyof JournalEntry>(field: K, val: JournalEntry[K]) => {
    onSaveJournal(dateKey, { ...existing, [field]: val });
  };

  const updateGratitude = (idx: 0 | 1 | 2, val: string) => {
    const next: [string, string, string] = [...existing.gratitudes] as [string, string, string];
    next[idx] = val;
    onSaveJournal(dateKey, { ...existing, gratitudes: next });
  };

  // Auto-generated Weekly Love Letter summarizing the user's actual wins!
  const weeklyLetter = useMemo(() => {
    const week = getWeekKeys(today);
    const weekSet = new Set(week);
    const tasksDone = state.tasks.filter((t) => t.done && weekSet.has(t.date));
    const habitChecks = state.habits.reduce(
      (sum, h) => sum + h.completedDates.filter((d) => weekSet.has(d)).length,
      0
    );
    const wins = state.littleWinLogs.filter((l) => weekSet.has(l.date));
    const waterTotal = week.reduce((s, d) => s + (state.journals[d]?.waterGlasses || 0), 0);
    return {
      range: `${getPrettyDate(week[0])} – ${getPrettyDate(week[6])}`,
      tasksDone: tasksDone.length,
      habitChecks,
      winsCount: wins.length,
      waterTotal,
      topWin: wins[wins.length - 1]?.label || tasksDone[0]?.title || 'showing up here',
    };
  }, [state, today]);

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDateKey(addDays(dateKey, -1))}
            className="doodle-btn doodle-btn-secondary w-9 h-9 p-0"
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">{getPrettyDate(dateKey)}</h2>
            <p className="text-xs font-bold text-[var(--ink-soft)]">Daily Doodle Journal</p>
          </div>
          <button
            type="button"
            onClick={() => setDateKey(addDays(dateKey, 1))}
            className="doodle-btn doodle-btn-secondary w-9 h-9 p-0"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setDateKey(today)}
          className="doodle-btn doodle-btn-warm px-3.5 py-1.5 text-xs"
        >
          Jump to Today
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Daily Entry */}
        <div className="doodle-card p-5 lg:col-span-2 space-y-5 relative">
          <div className="washi-tape" />

          {/* Mood Selector (feeds Year in Pixels!) */}
          <div>
            <h3 className="font-display text-base font-bold mb-2">How did today feel?</h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(MOOD_META) as MoodId[]).map((m) => {
                const meta = MOOD_META[m];
                const active = existing.mood === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => updateField('mood', m)}
                    className={`doodle-btn px-3.5 py-1.5 text-xs ${
                      active ? 'scale-105' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: active ? meta.color : 'var(--surface-2)',
                      color: '#463529',
                    }}
                  >
                    <span className="font-bold">{meta.face}</span>
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Gratitudes */}
          <div>
            <h3 className="font-display text-base font-bold flex items-center gap-1.5 mb-2">
              <Heart size={16} className="text-[var(--berry)] fill-[var(--berry)]" /> 3 Sweet Things Today
            </h3>
            <div className="space-y-2">
              {([0, 1, 2] as const).map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full border-2 border-[var(--ink)] bg-[var(--accent-3-soft)] font-display text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <input
                    value={existing.gratitudes[i]}
                    onChange={(e) => updateGratitude(i, e.target.value)}
                    placeholder={
                      i === 0 ? 'e.g. Warm morning coffee' : i === 1 ? 'e.g. A funny meme' : 'e.g. Finished a tiny task'
                    }
                    className="doodle-input w-full text-sm font-hand text-base"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Daily Prompt & Note */}
          <div>
            <h3 className="font-display text-base font-bold mb-1">
              {existing.prompt || PROMPTS[0]}
            </h3>
            <textarea
              rows={5}
              value={existing.note}
              onChange={(e) => updateField('note', e.target.value)}
              placeholder="Write freely — messy doodles of thought welcome..."
              className="doodle-input w-full font-hand text-lg leading-relaxed resize-y"
            />
            <p className="text-[11px] font-bold text-[var(--ink-faint)] mt-1">
              Auto-saved as you type!
            </p>
          </div>
        </div>

        {/* Weekly Love Letter (inspired by Video 5!) */}
        <div className="space-y-4">
          <div className="doodle-card p-5 bg-[var(--accent-3-soft)] relative">
            <div className="washi-tape washi-tape-pink" />
            <button
              type="button"
              onClick={() => setShowLetter((v) => !v)}
              className="w-full flex items-center justify-between cursor-pointer"
            >
              <span className="font-display text-lg font-bold flex items-center gap-2 text-[#463529]">
                <Mail size={18} /> Weekly Letter
              </span>
              <span className="text-xs font-bold text-[#6e5242]">{showLetter ? 'Hide' : 'Open'}</span>
            </button>
            <p className="text-[11px] font-bold text-[#6e5242] mb-3">{weeklyLetter.range}</p>

            {showLetter && (
              <div className="rounded-2xl border-2 border-[#463529] bg-[#fffdf7] text-[#463529] p-4 shadow-[3px_3px_0_rgba(70,53,41,0.18)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-hand text-2xl font-bold">
                    Dear {state.profile.name || 'Friend'},
                  </span>
                  <FoodDoodle food="shortcake" size={34} />
                </div>

                <p className="font-hand text-lg leading-snug">
                  Even on busy or sleepy days, look at everything you cooked up this week:
                </p>

                <ul className="space-y-1.5 text-sm font-bold">
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[#f29d38] shrink-0" />
                    {weeklyLetter.tasksDone} tasks plated & checked off
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[#7ab86b] shrink-0" />
                    {weeklyLetter.habitChecks} habit bites served
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[#ff7ba5] shrink-0" />
                    {weeklyLetter.winsCount} little wins celebrated
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[#45a5e5] shrink-0" />
                    {weeklyLetter.waterTotal} glasses of water sipped
                  </li>
                </ul>

                <p className="font-hand text-lg leading-snug bg-[#fff0c4] px-2.5 py-1.5 rounded-xl border border-[#463529]/30">
                  Especially proud of: “{weeklyLetter.topWin}”. Those quiet things still count!
                </p>

                <div className="font-hand text-right text-base text-[#6e5242]">
                  With love, your {state.profile.plannerTitle}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
