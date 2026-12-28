import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CustomThemeColors, ThemeId, UserProfile } from '../types';
import { FoodDoodle } from './FoodDoodles';
import { applyCustomColorsToRoot, DEFAULT_CUSTOM_COLORS, THEME_OPTIONS } from './FoodPicker';

interface OnboardingModalProps {
  profile: UserProfile;
  onComplete: (patch: Partial<UserProfile>) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ profile, onComplete }) => {
  const [name, setName] = useState(profile.name || '');
  const [theme, setTheme] = useState<ThemeId>(profile.theme);
  const [customColors, setCustomColors] = useState<CustomThemeColors>(
    profile.customColors || DEFAULT_CUSTOM_COLORS
  );
  const [currency, setCurrency] = useState(profile.currency);

  const previewTheme = (nextTheme: ThemeId, nextColors?: CustomThemeColors) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    applyCustomColorsToRoot(nextTheme, nextColors || customColors);
  };

  const handleColorChange = (key: keyof CustomThemeColors, value: string) => {
    const next = { ...customColors, [key]: value };
    setCustomColors(next);
    previewTheme('custom', next);
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: name.trim() || 'Friend',
      theme,
      customColors,
      currency,
      onboardingDone: true,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[3px] overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.form
        onSubmit={handleFinish}
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="doodle-card w-full max-w-lg p-6 space-y-5 text-center my-auto"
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
            <div className="grid grid-cols-3 gap-2">
              {THEME_OPTIONS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => previewTheme(t.id)}
                  className={`rounded-xl border-2 p-2 text-left cursor-pointer transition ${
                    theme === t.id
                      ? 'border-[var(--ink)] bg-[var(--accent-soft)]'
                      : 'border-[var(--ink)]/30 bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex gap-1 mb-1">
                    {t.swatches.map((hex) => (
                      <span key={hex} className="w-3.5 h-3.5 rounded-full border border-[#463529]" style={{ backgroundColor: hex }} />
                    ))}
                  </div>
                  <div className="font-display text-[11px] font-bold leading-tight">{t.name}</div>
                </button>
              ))}
            </div>
          </div>

          {theme === 'custom' && (
            <div className="rounded-2xl border-2 border-dashed border-[var(--ink-faint)] bg-[var(--surface-2)] p-3 grid grid-cols-3 gap-2 text-[11px] font-bold">
              {(
                [
                  ['bg', 'Paper'],
                  ['surface', 'Cards'],
                  ['accent', 'Accent 1'],
                  ['accent2', 'Accent 2'],
                  ['accent3', 'Highlight'],
                  ['ink', 'Doodle Ink'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="color"
                    value={customColors[key]}
                    onChange={(e) => handleColorChange(key, e.target.value)}
                    className="w-7 h-7 rounded-lg border-2 border-[var(--ink)] cursor-pointer bg-transparent p-0"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          )}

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
