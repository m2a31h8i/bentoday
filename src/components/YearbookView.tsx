import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AppState, MoodId } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { calcXP, MOOD_META, toDateKey } from '../lib/date';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const YearbookView: React.FC<{ state: AppState }> = ({ state }) => {
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    // Default to the year of the user's most recent entry, or current clock year
    const keys = Object.keys(state.journals).sort();
    const latest = keys[keys.length - 1];
    if (latest) {
      const y = Number(latest.slice(0, 4));
      if (Number.isFinite(y) && y > 1900) return y;
    }
    return new Date().getFullYear();
  });

  const xpInfo = calcXP(state);
  const doneTasks = state.tasks.filter((t) => t.done && t.date.startsWith(`${selectedYear}-`)).length;
  const habitBites = state.habits.reduce(
    (s, h) => s + h.completedDates.filter((d) => d.startsWith(`${selectedYear}-`)).length,
    0
  );
  const booksDone = state.books.filter(
    (b) => b.status === 'finished' && (!b.finishedDate || b.finishedDate.startsWith(`${selectedYear}-`))
  ).length;
  const bingoDone = state.bingo.filter((b) => b.done).length;
  const yearPhotos = state.photos.filter((p) => p.date.startsWith(`${selectedYear}-`));

  return (
    <div className="space-y-5">
      {/* Yearbook Cover Banner */}
      <div className="doodle-card p-6 bg-[var(--accent-3-soft)] relative overflow-hidden">
        <div className="washi-tape" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div style={{ color: '#463529' }}>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="doodle-pill bg-white/80">Year in Review</span>
              <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#463529] bg-white/85 px-1.5 py-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedYear((y) => y - 1)}
                  className="p-0.5 rounded-full hover:bg-black/10 cursor-pointer"
                  aria-label="Previous year"
                >
                  <ChevronLeft size={14} />
                </button>
                <input
                  type="number"
                  value={selectedYear}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= 1970 && n <= 2200) setSelectedYear(n);
                  }}
                  className="w-14 text-center font-display text-sm font-bold bg-transparent outline-none"
                  aria-label="Select year"
                />
                <button
                  type="button"
                  onClick={() => setSelectedYear((y) => y + 1)}
                  className="p-0.5 rounded-full hover:bg-black/10 cursor-pointer"
                  aria-label="Next year"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              {state.profile.name ? `${state.profile.name}’s` : 'My'} {selectedYear} Scrapbook
            </h2>
            <p className="font-hand text-xl opacity-85 mt-1">
              Switch to any year you like — every bite, habit, smile & polaroid collects here!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FoodDoodle food="pizza" size={52} className="animate-wiggle" />
            <FoodDoodle food="cupcake" size={48} className="animate-float-slow" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          {[
            { label: 'Tasks plated', val: doneTasks, food: 'onigiri' as const },
            { label: 'Habit bites', val: habitBites, food: 'ramen' as const },
            { label: 'Books finished', val: booksDone, food: 'pancake' as const },
            { label: 'Bingo stamps', val: `${bingoDone}/${state.bingo.length}`, food: 'donut' as const },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border-2 border-[#463529] bg-[#fffdf7] text-[#463529] p-3 flex items-center gap-2.5 shadow-[2px_3px_0_rgba(70,53,41,0.18)]">
              <FoodDoodle food={stat.food} size={32} />
              <div>
                <div className="font-display text-xl font-bold leading-none">{stat.val}</div>
                <div className="text-[11px] font-bold opacity-75">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Year in Pixels (Mood Grid) */}
      <div className="doodle-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold">Mood Pixels ({selectedYear})</h3>
            <p className="text-xs font-bold text-[var(--ink-soft)]">
              Log your mood in the Journal tab to color each day of whichever year you pick!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MOOD_META) as MoodId[]).map((m) => (
              <span key={m} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#463529]/40" style={{ backgroundColor: MOOD_META[m].color, color: '#463529' }}>
                {MOOD_META[m].label}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="min-w-[640px] space-y-1">
            <div className="grid grid-cols-[42px_repeat(31,minmax(0,1fr))] gap-1 text-[9px] font-bold text-[var(--ink-faint)] text-center">
              <div />
              {Array.from({ length: 31 }, (_, i) => <div key={i}>{i + 1}</div>)}
            </div>
            {MONTHS.map((mName, mIdx) => {
              const daysInMonth = new Date(selectedYear, mIdx + 1, 0).getDate();
              return (
                <div key={mName} className="grid grid-cols-[42px_repeat(31,minmax(0,1fr))] gap-1 items-center">
                  <span className="font-display text-[11px] font-bold text-[var(--ink-soft)]">{mName}</span>
                  {Array.from({ length: 31 }, (_, dIdx) => {
                    if (dIdx >= daysInMonth) return <div key={dIdx} className="h-4" />;
                    const dk = toDateKey(new Date(selectedYear, mIdx, dIdx + 1));
                    const mood = state.journals[dk]?.mood;
                    return (
                      <div
                        key={dIdx}
                        title={`${dk}${mood ? ` · ${MOOD_META[mood].label}` : ''}`}
                        className="h-4 rounded-[4px] border border-[var(--ink)]/25"
                        style={{ backgroundColor: mood ? MOOD_META[mood].color : 'var(--surface-2)' }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chef Journey + Favourite Photos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="doodle-card p-5 space-y-3">
          <h3 className="font-display text-xl font-bold">Kitchen Rank Highlights</h3>
          <p className="font-hand text-lg text-[var(--ink-soft)]">
            Currently <strong>Level {xpInfo.level} — {xpInfo.chefTitle}</strong> with <strong>{xpInfo.xp} total XP</strong>!
          </p>
          <div className="flex flex-wrap gap-2">
            {state.bingo.filter((b) => b.done).map((b) => (
              <span key={b.id} className="doodle-pill bg-[var(--accent-soft)]">
                <FoodDoodle food={b.food} size={20} /> {b.text}
              </span>
            ))}
            {state.bingo.filter((b) => b.done).length === 0 && (
              <span className="font-hand text-base text-[var(--ink-faint)]">Stamp bingo squares in Goals to collect badges here!</span>
            )}
          </div>
        </div>

        <div className="doodle-card p-5 space-y-3">
          <h3 className="font-display text-xl font-bold">Memories from {selectedYear}</h3>
          {yearPhotos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {yearPhotos.slice(0, 6).map((p) => (
                <div key={p.id} className="polaroid pb-5">
                  <img src={p.dataUrl} alt={p.caption} className="w-full h-24 object-cover rounded-sm" />
                  <div className="font-hand text-sm truncate mt-1">{p.caption}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              Add polaroids in the Photos tab and memories from {selectedYear} will appear here!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
