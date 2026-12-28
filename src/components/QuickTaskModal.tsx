import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { FoodId, TaskItem } from '../types';
import { FoodPicker } from './FoodPicker';
import { todayKey } from '../lib/date';

interface QuickTaskModalProps {
  open: boolean;
  defaultDate?: string;
  onClose: () => void;
  onCreate: (task: Omit<TaskItem, 'id' | 'done'>) => void;
}

export const QuickTaskModal: React.FC<QuickTaskModalProps> = ({
  open,
  defaultDate,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate || todayKey());
  const [time, setTime] = useState('');
  const [category, setCategory] = useState('Focus');
  const [priority, setPriority] = useState<TaskItem['priority']>('medium');
  const [food, setFood] = useState<FoodId>('onigiri');

  React.useEffect(() => {
    if (open) setDate(defaultDate || todayKey());
  }, [open, defaultDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      date,
      time: time || undefined,
      category,
      priority,
      food,
      xp: priority === 'high' ? 35 : priority === 'medium' ? 25 : 15,
    });
    setTitle('');
    setTime('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 12, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="doodle-card w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Plate a New Task</h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What do you want to finish?"
                className="doodle-input w-full"
                required
              />

              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-xs font-bold space-y-1 block">
                  <span className="text-[var(--ink-soft)]">Date</span>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="doodle-input w-full text-xs" />
                </label>
                <label className="text-xs font-bold space-y-1 block">
                  <span className="text-[var(--ink-soft)]">Time (optional)</span>
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="doodle-input w-full text-xs" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="text-xs font-bold space-y-1 block">
                  <span className="text-[var(--ink-soft)]">Category</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="doodle-input w-full text-xs">
                    <option>Focus</option>
                    <option>Planning</option>
                    <option>Health</option>
                    <option>Growth</option>
                    <option>Money</option>
                    <option>Home</option>
                    <option>Social</option>
                    <option>Fun</option>
                  </select>
                </label>
                <label className="text-xs font-bold space-y-1 block">
                  <span className="text-[var(--ink-soft)]">Priority</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskItem['priority'])}
                    className="doodle-input w-full text-xs"
                  >
                    <option value="low">Low (+15 XP)</option>
                    <option value="medium">Medium (+25 XP)</option>
                    <option value="high">High (+35 XP)</option>
                  </select>
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[var(--ink-soft)] block">Reward food sticker</span>
                <FoodPicker value={food} onChange={setFood} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={onClose} className="doodle-btn doodle-btn-secondary px-4 py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="doodle-btn doodle-btn-primary px-5 py-2 text-xs">
                Add Task
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
