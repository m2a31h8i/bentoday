import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { FoodDoodle } from './FoodDoodles';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as Window & { MSStream?: unknown }).MSStream;

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const triggerInstall = async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    if (!deferredPrompt) return 'manual';
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalled(true);
      setDeferredPrompt(null);
    }
    return outcome;
  };

  return {
    canPrompt: Boolean(deferredPrompt),
    installed,
    isIos,
    triggerInstall,
  };
}

export const InstallAppButton: React.FC<{
  compact?: boolean;
  className?: string;
  label?: string;
}> = ({ compact = false, className = '', label = 'Install App' }) => {
  const { canPrompt, installed, isIos, triggerInstall } = useInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);

  if (installed) return null;

  const handleClick = async () => {
    if (canPrompt) {
      await triggerInstall();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`doodle-btn doodle-btn-warm ${compact ? 'px-2.5 py-1 text-[11px]' : 'px-4 py-2 text-xs'} ${className}`}
        title="Download BentoDay to your phone or desktop"
      >
        <Download size={compact ? 13 : 15} />
        <span>{compact ? 'Install' : label}</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGuide(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="doodle-card w-full max-w-sm p-5 space-y-4 text-center"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold flex items-center gap-2">
                  <Smartphone size={18} /> Install BentoDay
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="w-8 h-8 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="flex justify-center">
                <FoodDoodle food="onigiri" size={54} className="animate-wiggle" />
              </div>

              {isIos ? (
                <div className="rounded-2xl border-2 border-[var(--ink)]/30 bg-[var(--surface-2)] p-3.5 text-left text-sm font-bold space-y-2">
                  <p className="font-display text-base">On iPhone / iPad (Safari):</p>
                  <p className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[var(--accent-3)] border border-[var(--ink)] inline-flex items-center justify-center text-xs shrink-0">1</span>
                    Tap the <Share size={15} className="inline mx-0.5" /> Share button below.
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[var(--accent-3)] border border-[var(--ink)] inline-flex items-center justify-center text-xs shrink-0">2</span>
                    Scroll and tap <strong>Add to Home Screen</strong>.
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[var(--accent-3)] border border-[var(--ink)] inline-flex items-center justify-center text-xs shrink-0">3</span>
                    Tap <strong>Add</strong> — done!
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-[var(--ink)]/30 bg-[var(--surface-2)] p-3.5 text-left text-sm font-bold space-y-2">
                  <p className="font-display text-base">On Android / Desktop Chrome:</p>
                  <p>1. Open this page using the live <strong>HTTPS</strong> link in Chrome or Edge.</p>
                  <p>2. Tap menu (<strong>⋮</strong>) → <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</p>
                  <p className="text-xs text-[var(--ink-soft)] pt-1">
                    Note: If you opened it over plain <code>http://</code> Wi-Fi, Chrome hides the 1-click prompt — use the HTTPS GitHub Pages link for instant 1-click install!
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="doodle-btn doodle-btn-primary w-full py-2 text-sm"
              >
                Got it!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
