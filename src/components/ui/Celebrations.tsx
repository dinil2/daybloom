import { AnimatePresence, motion } from 'framer-motion';
import { Award, Sparkles, Sprout, X } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';

const CONFETTI_DOTS = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  x: (Math.sin(i * 1.7) * 0.5 + 0.5) * 100,
  delay: (i % 7) * 0.08,
  duration: 1.4 + (i % 5) * 0.25,
  size: 4 + (i % 4) * 2,
  color: ['#A9D9B8', '#F2C8B8', '#D4CBEF', '#F7C96E', '#8FC1E3', '#E89EB8'][i % 6],
}));

export function Celebrations() {
  const { toasts, dismissToast, levelUp, dismissLevelUp } = useUIStore();

  return (
    <>
      {/* Top-center floating toasts (Trophy / XP / General) */}
      <div
        className="pointer-events-none fixed top-4 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2 px-4"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs shadow-[var(--shadow-modal)] backdrop-blur-md"
            >
              {toast.variant === 'trophy' ? (
                <Award className="h-4 w-4 text-[#C6A256]" />
              ) : toast.variant === 'xp' ? (
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              ) : null}
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-[var(--text-primary)]">{toast.title}</span>
                {toast.description && (
                  <span className="text-[var(--text-secondary)]">· {toast.description}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="ml-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Level-Up Celebration Modal (matches Video 1 "Forest · You reached level 10 · Lovely") */}
      <AnimatePresence>
        {levelUp && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#0E111D]/70 backdrop-blur-sm"
              onClick={dismissLevelUp}
            />
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              {CONFETTI_DOTS.map((dot) => (
                <motion.span
                  key={dot.id}
                  initial={{ opacity: 0, y: '45vh', x: `${dot.x}vw`, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 1, 0],
                    y: ['45vh', `${10 + (dot.id % 30)}vh`, '85vh'],
                    scale: [0.4, 1.2, 0.8],
                    rotate: [0, 180, 360],
                  }}
                  transition={{ duration: dot.duration, delay: dot.delay, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    width: dot.size,
                    height: dot.size,
                    borderRadius: dot.id % 2 === 0 ? '9999px' : '2px',
                    backgroundColor: dot.color,
                  }}
                />
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col items-center text-center text-white"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#9BA9F4] text-[#171E38] shadow-xl">
                <Sprout className="h-8 w-8" strokeWidth={1.8} />
              </div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/60">Level up</p>
              <h2 className="font-serif-display mt-1 text-5xl">{levelUp.name}</h2>
              <p className="mt-2 text-sm text-white/75">You reached level {levelUp.level}.</p>
              <button
                type="button"
                onClick={dismissLevelUp}
                className="mt-6 rounded-full bg-[#B4C0FA] px-6 py-2 text-sm font-medium text-[#151B32] shadow-lg transition hover:bg-[#C6D0FF]"
              >
                Lovely
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
