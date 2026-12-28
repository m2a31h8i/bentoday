import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Heart, ImagePlus, Minus, Plane, Plus, Shuffle, Trash2 } from 'lucide-react';
import {
  CustomModule,
  FoodId,
  HomeChore,
  PhotoMemory,
  SelfCareRitual,
  TravelTrip,
  VisionCard,
} from '../types';
import { FOOD_MAP, FoodBadge, FoodDoodle } from './FoodDoodles';
import { FoodPicker } from './FoodPicker';
import { compressImage, daysUntil, todayKey } from '../lib/date';

/* ================= SELF CARE (TREAT TRAY) ================= */
export const SelfCareView: React.FC<{
  rituals: SelfCareRitual[];
  onToggleToday: (id: string) => void;
  onAdd: (r: Omit<SelfCareRitual, 'id' | 'completedDates'>) => void;
  onDelete: (id: string) => void;
}> = ({ rituals, onToggleToday, onAdd, onDelete }) => {
  const today = todayKey();
  const [picked, setPicked] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [food, setFood] = useState<FoodId>('shortcake');

  const pickRandom = () => {
    const remaining = rituals.filter((r) => !r.completedDates.includes(today));
    const pool = remaining.length > 0 ? remaining : rituals;
    if (pool.length === 0) return;
    setPicked(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), food, minutes: 10 });
    setTitle('');
  };

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3 bg-[var(--berry-soft)]">
        <div className="flex items-center gap-3">
          <FoodDoodle food="shortcake" size={44} className="animate-wiggle" />
          <div>
            <h2 className="font-display text-2xl font-bold">Treat Tray (Self-Care)</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              Gentle rituals with zero guilt or score — pick one cozy treat for yourself!
            </p>
          </div>
        </div>
        <button type="button" onClick={pickRandom} className="doodle-btn doodle-btn-berry px-4 py-2 text-xs">
          <Shuffle size={14} /> Pick one for me!
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rituals.map((r) => {
          const done = r.completedDates.includes(today);
          const highlighted = picked === r.id;
          return (
            <motion.div
              key={r.id}
              animate={highlighted ? { scale: [1, 1.05, 1] } : undefined}
              className={`doodle-card p-4 flex flex-col justify-between gap-3 ${
                highlighted ? 'ring-4 ring-[var(--accent-3)]' : ''
              } ${done ? 'bg-[var(--accent-soft)]/70' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <FoodBadge food={r.food} size={32} />
                  <div>
                    <h3 className="font-display font-bold text-base">{r.title}</h3>
                    <span className="text-xs font-bold text-[var(--ink-soft)]">~{r.minutes} cozy min</span>
                  </div>
                </div>
                <button type="button" onClick={() => onDelete(r.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                  <Trash2 size={14} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onToggleToday(r.id)}
                className={`doodle-btn w-full py-1.5 text-xs ${done ? 'doodle-btn-secondary' : 'doodle-btn-primary'}`}
              >
                {done ? 'Enjoyed today!' : 'Make time for this'}
              </button>
            </motion.div>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="doodle-card p-4 space-y-2.5">
        <h3 className="font-display text-base font-bold">Add a cozy ritual</h3>
        <div className="flex gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Read on the balcony" className="doodle-input flex-1 text-xs" required />
          <button type="submit" className="doodle-btn doodle-btn-primary px-4 text-xs"><Plus size={14} /> Add</button>
        </div>
        <FoodPicker value={food} onChange={setFood} compact />
      </form>
    </div>
  );
};

/* ================= PHOTOS & VISION BOARD ================= */
export const PhotosVisionView: React.FC<{
  photos: PhotoMemory[];
  vision: VisionCard[];
  onAddPhoto: (p: Omit<PhotoMemory, 'id'>) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePhoto: (id: string) => void;
  onAddVision: (v: Omit<VisionCard, 'id'>) => void;
  onDeleteVision: (id: string) => void;
}> = ({ photos, vision, onAddPhoto, onToggleFavorite, onDeletePhoto, onAddVision, onDeleteVision }) => {
  const [caption, setCaption] = useState('');
  const [filterFav, setFilterFav] = useState(false);
  const [vTitle, setVTitle] = useState('');
  const [vSub, setVSub] = useState('');
  const [vFood, setVFood] = useState<FoodId>('croissant');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImage(file, 680, 0.72);
    onAddPhoto({
      date: todayKey(),
      caption: caption.trim() || 'Sweet everyday memory',
      dataUrl,
      favorite: false,
      food: 'shortcake',
    });
    setCaption('');
    e.target.value = '';
  };

  const handleAddVision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    onAddVision({
      title: vTitle.trim(),
      subtitle: vSub.trim() || undefined,
      category: 'Vision',
      food: vFood,
      color: FOOD_MAP[vFood]?.color || '#fff0c4',
    });
    setVTitle('');
    setVSub('');
  };

  const displayed = filterFav ? photos.filter((p) => p.favorite) : photos;

  return (
    <div className="space-y-6">
      {/* Vision Board */}
      <div className="doodle-card p-5 space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Vision Board</h2>
          <p className="font-hand text-lg text-[var(--ink-soft)]">Pin your dream moments & energy for the year!</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {vision.map((card, i) => (
            <div
              key={card.id}
              className="relative rounded-2xl border-2 border-[var(--ink)] p-4 shadow-[4px_4px_0_var(--shadow)] flex flex-col items-center text-center gap-2"
              style={{
                backgroundColor: card.color,
                transform: `rotate(${i % 2 === 0 ? -1.4 : 1.4}deg)`,
                color: '#463529',
              }}
            >
              <div className={`washi-tape ${i % 2 === 0 ? '' : 'washi-tape-pink'}`} />
              <button type="button" onClick={() => onDeleteVision(card.id)} className="absolute top-2 right-2 opacity-40 hover:opacity-100 cursor-pointer">
                <Trash2 size={13} />
              </button>
              <FoodDoodle food={card.food} size={50} className="mt-1" />
              <h3 className="font-display font-bold text-base leading-snug">{card.title}</h3>
              {card.subtitle && <p className="font-hand text-base text-[#6e5242]">{card.subtitle}</p>}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddVision} className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] p-3.5 space-y-2.5 bg-[var(--surface-2)]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input value={vTitle} onChange={(e) => setVTitle(e.target.value)} placeholder="Vision card title" className="doodle-input text-xs" required />
            <input value={vSub} onChange={(e) => setVSub(e.target.value)} placeholder="Short vibe note (optional)" className="doodle-input text-xs" />
            <button type="submit" className="doodle-btn doodle-btn-primary text-xs"><Plus size={14} /> Pin Vision</button>
          </div>
          <FoodPicker value={vFood} onChange={setVFood} compact />
        </form>
      </div>

      {/* Polaroid Photo Memory Wall */}
      <div className="doodle-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">Polaroid Memory Wall</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">Photos auto-compress so they fit safely on your device & yearbook!</p>
          </div>
          <button
            type="button"
            onClick={() => setFilterFav((v) => !v)}
            className={`doodle-btn px-3 py-1.5 text-xs ${filterFav ? 'doodle-btn-berry' : 'doodle-btn-secondary'}`}
          >
            <Heart size={13} /> {filterFav ? 'Favorites' : 'All'} ({displayed.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption before picking photo..."
            className="doodle-input flex-1 min-w-[200px] text-xs"
          />
          <label className="doodle-btn doodle-btn-warm px-4 py-2 text-xs cursor-pointer">
            <ImagePlus size={15} /> Add Photo
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 pt-2">
          {displayed.map((p, idx) => (
            <div key={p.id} className="polaroid relative" style={{ transform: `rotate(${idx % 2 === 0 ? -1.5 : 1.5}deg)` }}>
              <img src={p.dataUrl} alt={p.caption} className="w-full h-36 object-cover rounded-sm border border-[#463529]/30" />
              <div className="mt-2 flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <div className="font-hand text-base font-bold truncate leading-tight">{p.caption}</div>
                  <div className="text-[10px] font-bold opacity-60">{p.date}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button type="button" onClick={() => onToggleFavorite(p.id)} className="cursor-pointer">
                    <Heart size={14} className={p.favorite ? 'fill-[#ff6b93] text-[#463529]' : 'opacity-40'} />
                  </button>
                  <button type="button" onClick={() => onDeletePhoto(p.id)} className="opacity-40 hover:opacity-100 cursor-pointer">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {displayed.length === 0 && (
            <div className="col-span-full doodle-card-dashed p-8 text-center font-hand text-lg text-[var(--ink-soft)]">
              No polaroids pinned yet — add your first happy snapshot!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ================= HOME & CHORES ================= */
export const HomeView: React.FC<{
  chores: HomeChore[];
  onToggle: (id: string) => void;
  onAdd: (c: Omit<HomeChore, 'id' | 'done'>) => void;
  onDelete: (id: string) => void;
}> = ({ chores, onToggle, onAdd, onDelete }) => {
  const rooms: HomeChore['room'][] = ['Kitchen', 'Bedroom', 'Desk', 'Living Room', 'Bathroom'];
  const [title, setTitle] = useState('');
  const [room, setRoom] = useState<HomeChore['room']>('Kitchen');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), room, food: 'dumpling' });
    setTitle('');
  };

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Cozy Home Resets</h2>
          <p className="font-hand text-lg text-[var(--ink-soft)]">A tidy room makes tomorrow feel like a fresh croissant!</p>
        </div>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <select value={room} onChange={(e) => setRoom(e.target.value as HomeChore['room'])} className="doodle-input text-xs">
            {rooms.map((r) => <option key={r}>{r}</option>)}
          </select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New chore..." className="doodle-input text-xs" required />
          <button type="submit" className="doodle-btn doodle-btn-primary px-3.5 text-xs"><Plus size={14} /> Add</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rooms.map((r) => {
          const items = chores.filter((c) => c.room === r);
          const done = items.filter((c) => c.done).length;
          return (
            <div key={r} className="doodle-card p-4 space-y-2.5">
              <div className="flex items-center justify-between border-b-2 border-dashed border-[var(--ink-faint)] pb-2">
                <h3 className="font-display text-lg font-bold">{r}</h3>
                <span className="doodle-pill bg-[var(--accent-soft)]">{done}/{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.map((c) => (
                  <div key={c.id} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onToggle(c.id)}
                      className={`w-6 h-6 rounded-full border-2 border-[var(--ink)] flex items-center justify-center shrink-0 cursor-pointer ${
                        c.done ? 'bg-[var(--accent)] text-[#1f2a1b]' : 'bg-[var(--surface-2)]'
                      }`}
                    >
                      {c.done && <Check size={13} strokeWidth={3} />}
                    </button>
                    <span className={`flex-1 text-sm font-bold ${c.done ? 'line-through opacity-55' : ''}`}>
                      {c.title}
                    </span>
                    <button type="button" onClick={() => onDelete(c.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
                {items.length === 0 && <p className="font-hand text-base text-[var(--ink-faint)]">All sparkly here!</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ================= TRAVEL & PACKING ================= */
export const TravelView: React.FC<{
  trips: TravelTrip[];
  onAddTrip: (t: Omit<TravelTrip, 'id' | 'packing'>) => void;
  onTogglePack: (tripId: string, itemId: string) => void;
  onAddPackItem: (tripId: string, label: string) => void;
  onDeleteTrip: (id: string) => void;
}> = ({ trips, onAddTrip, onTogglePack, onAddPackItem, onDeleteTrip }) => {
  const [dest, setDest] = useState('');
  const [start, setStart] = useState(todayKey());
  const [end, setEnd] = useState(todayKey());
  const [notes, setNotes] = useState('');
  const [packDrafts, setPackDrafts] = useState<Record<string, string>>({});

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dest.trim()) return;
    onAddTrip({ destination: dest.trim(), startDate: start, endDate: end, food: 'icecream', notes: notes.trim() });
    setDest('');
    setNotes('');
  };

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 space-y-3">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <Plane size={20} /> Trips & Adventures
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <input value={dest} onChange={(e) => setDest(e.target.value)} placeholder="Where to?" className="doodle-input text-xs" required />
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className="doodle-input text-xs" />
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} className="doodle-input text-xs" />
          <button type="submit" className="doodle-btn doodle-btn-primary text-xs"><Plus size={14} /> Add Trip</button>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Fun notes / must-eat snacks!" className="doodle-input sm:col-span-4 text-xs" />
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trips.map((trip) => {
          const left = daysUntil(trip.startDate);
          const packed = trip.packing.filter((p) => p.packed).length;
          return (
            <div key={trip.id} className="doodle-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <FoodBadge food={trip.food} size={32} />
                  <div>
                    <span className="doodle-pill bg-[var(--accent-3-soft)] text-[10px]">
                      {left > 0 ? `${left} days to go!` : left === 0 ? 'Today!' : 'Memory trip'}
                    </span>
                    <h3 className="font-display text-xl font-bold mt-1">{trip.destination}</h3>
                    <div className="text-xs font-bold text-[var(--ink-soft)]">{trip.startDate} → {trip.endDate}</div>
                  </div>
                </div>
                <button type="button" onClick={() => onDeleteTrip(trip.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                  <Trash2 size={14} />
                </button>
              </div>
              {trip.notes && <p className="font-hand text-lg text-[var(--ink-soft)]">{trip.notes}</p>}
              <div className="pt-2 border-t-2 border-dashed border-[var(--ink-faint)] space-y-2">
                <div className="text-xs font-bold">Packing list ({packed}/{trip.packing.length})</div>
                {trip.packing.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onTogglePack(trip.id, p.id)}
                    className="flex items-center gap-2 w-full text-left text-sm font-bold cursor-pointer"
                  >
                    <span className={`w-5 h-5 rounded-md border-2 border-[var(--ink)] flex items-center justify-center ${p.packed ? 'bg-[var(--accent)] text-[#1f2a1b]' : 'bg-[var(--surface-2)]'}`}>
                      {p.packed && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className={p.packed ? 'line-through opacity-55' : ''}>{p.label}</span>
                  </button>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = (packDrafts[trip.id] || '').trim();
                    if (!v) return;
                    onAddPackItem(trip.id, v);
                    setPackDrafts((prev) => ({ ...prev, [trip.id]: '' }));
                  }}
                  className="flex gap-2 pt-1"
                >
                  <input
                    value={packDrafts[trip.id] || ''}
                    onChange={(e) => setPackDrafts((prev) => ({ ...prev, [trip.id]: e.target.value }))}
                    placeholder="Add packing item..."
                    className="doodle-input flex-1 text-xs py-1"
                  />
                  <button type="submit" className="doodle-btn doodle-btn-warm px-3 py-1 text-xs">+</button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ================= CUSTOM GOAL MODULE ================= */
export const CustomModuleView: React.FC<{
  mod: CustomModule;
  onToggleItem: (itemId: string) => void;
  onAddItem: (text: string) => void;
  onDeleteItem: (itemId: string) => void;
  onBumpCount: (delta: number) => void;
  onDeleteModule: () => void;
}> = ({ mod, onToggleItem, onAddItem, onDeleteItem, onBumpCount, onDeleteModule }) => {
  const [text, setText] = useState('');
  const pct =
    mod.mode === 'counter'
      ? Math.min(100, Math.round((mod.count / Math.max(1, mod.target)) * 100))
      : mod.items.length > 0
      ? Math.round((mod.items.filter((i) => i.done).length / mod.items.length) * 100)
      : 0;

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FoodBadge food={mod.food} size={40} />
          <div>
            <span className="doodle-pill bg-[var(--accent-3-soft)] text-[10px]">Custom Module</span>
            <h2 className="font-display text-2xl font-bold mt-0.5">{mod.title}</h2>
            {mod.description && <p className="font-hand text-lg text-[var(--ink-soft)]">{mod.description}</p>}
          </div>
        </div>
        <button type="button" onClick={onDeleteModule} className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs text-[#c93c3c]">
          <Trash2 size={14} /> Remove Module
        </button>
      </div>

      <div className="doodle-card p-5 space-y-4">
        <div className="flex items-center justify-between font-display text-sm font-bold">
          <span>Progress</span>
          <span>{pct}%</span>
        </div>
        <div className="h-4 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] overflow-hidden">
          <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--accent-3), var(--accent))' }} />
        </div>

        {mod.mode === 'counter' ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="font-display text-4xl font-bold">
              {mod.count} <span className="text-xl text-[var(--ink-soft)]">/ {mod.target} {mod.unit}</span>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => onBumpCount(-1)} className="doodle-btn doodle-btn-secondary px-5 py-2 text-sm">
                <Minus size={16} /> 1
              </button>
              <button type="button" onClick={() => onBumpCount(1)} className="doodle-btn doodle-btn-primary px-6 py-2 text-sm">
                <Plus size={16} /> 1
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!text.trim()) return;
                onAddItem(text.trim());
                setText('');
              }}
              className="flex gap-2"
            >
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add item to your custom tracker..." className="doodle-input flex-1 text-sm" required />
              <button type="submit" className="doodle-btn doodle-btn-primary px-4 text-xs"><Plus size={15} /> Add</button>
            </form>
            <div className="space-y-2">
              {mod.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-2xl border-2 border-[var(--ink)] bg-[var(--surface-2)]">
                  <button
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className={`w-6 h-6 rounded-full border-2 border-[var(--ink)] flex items-center justify-center shrink-0 cursor-pointer ${
                      item.done ? 'bg-[var(--accent)] text-[#1f2a1b]' : 'bg-[var(--surface)]'
                    }`}
                  >
                    {item.done && <Check size={13} strokeWidth={3} />}
                  </button>
                  <span className={`flex-1 font-display font-semibold text-sm ${item.done ? 'line-through opacity-55' : ''}`}>
                    {item.text}
                  </span>
                  <button type="button" onClick={() => onDeleteItem(item.id)} className="text-[var(--ink-faint)] hover:text-[#d94b4b] cursor-pointer">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
