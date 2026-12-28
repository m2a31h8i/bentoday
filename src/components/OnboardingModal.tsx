import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { ThemeId, UserProfile } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { THEME_OPTIONS } from './FoodPicker';

interface OnboardingModalProps {
  profile: UserProfile;
  onComplete: (patch: Partial<UserProfile>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ profile, onComplete }) => {
  const [name, setName] = useState(profile.name === 'Friend' ? '' : profile.name);
  const [theme, setTheme] = useState<ThemeId>(profile.theme);
  const [currency, setCurrency] = useState(profile.currency);

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: name.trim() || 'Friend',
      theme,
      currency,
      onboardingDone: true,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[3px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.form
        onSubmit={handleFinish}
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="doodle-card w-full max-w-md p-6 space-y-5 text-center"
      >
        <div className="flex justify-center gap-2">
          <FoodDoodle food="onigiri" size={48} className="animate-wiggle" />
          <FoodDoodle food="boba" size={48} className="animate-float-slow" />
          <FoodDoodle food="shortcake" size={48} className="animate-wiggle" />
        </div>

        <div>
          <h2 className="font-display text-3xl font-bold">Welcome to BentoDay!</h2>
          <p className="font-hand text-xl text-[var(--ink-soft)] mt-1">
            Every habit & tiny win fills your plate with happy doodle food.
          </p>
        </div>

        <div className="space-y-3 text-left">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">What should we call you?</span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name (editable anytime!)"
              className="doodle-input w-full text-base"
            />
          </label>

          <div className="space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Pick your doodle vibe</span>
            <div className="grid grid-cols-2 gap-2">
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id)}
                  className={`rounded-xl border-2 p-2 text-left cursor-pointer transition ${
                    theme === t.id
                      ? 'border-[var(--ink)] bg-[var(--accent-soft)]'
                      : 'border-[var(--ink)]/30 bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex gap-1 mb-1">
                    {t.swatches.map((hex) => (
                      <span key={hex} className="w-4 h-4 rounded-full border border-[#463529]" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <div className="font-display text-xs font-bold">{t.name}</div>
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-[var(--ink-soft)]">Currency for savings cookie jars</span>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="doodle-input w-full text-sm">
              <option value="₹">₹ INR</option>
              <option value="$">$ USD</option>
              <option value="€">€ EUR</option>
              <option value="£">£ GBP</option>
              <option value="¥">¥ JPY</option>
            </select>
          </label>
        </div>

        <button type="submit" className="doodle-btn doodle-btn-primary w-full py-2.5 text-base">
          <Sparkles size={17} /> Start My BentoDay!
        </button>
      </motion.form>
    </motion.div>
  );
};
