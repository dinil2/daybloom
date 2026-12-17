import { AnimatePresence, motion } from 'framer-motion';
import { MOOD_OPTIONS } from '@/lib/config';
import { todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';

function MoodFace({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden="true">
      <defs>
        <radialGradient id={`mood-g-${value}`} cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFE89C" />
          <stop offset="100%" stopColor="#F0BC4E" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="18" r="16" fill={`url(#mood-g-${value})`} />
      {value === 5 ? (
        <>
          <path d="M11 15 q2 -3 4 0" stroke="#4D3715" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M21 15 q2 -3 4 0" stroke="#4D3715" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="13" cy="15" r="1.7" fill="#4D3715" />
          <circle cx="23" cy="15" r="1.7" fill="#4D3715" />
        </>
      )}
      {value === 1 && (
        <path d="M12 24 q6 -5 12 0" stroke="#4D3715" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      {value === 2 && (
        <path d="M13 23 q5 -3 10 0" stroke="#4D3715" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      {value === 3 && (
        <line x1="13" y1="22" x2="23" y2="22" stroke="#4D3715" strokeWidth="1.8" strokeLinecap="round" />
      )}
      {value === 4 && (
        <path d="M13 21 q5 4.5 10 0" stroke="#4D3715" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
      {value === 5 && <path d="M11.5 20.5 q6.5 7 13 0 Z" fill="#4D3715" />}
    </svg>
  );
}

function moodFromEnergy(energy: number): number {
  if (energy <= 20) return 1;
  if (energy <= 40) return 2;
  if (energy <= 60) return 3;
  if (energy <= 80) return 4;
  return 5;
}

function defaultEnergyForMood(mood: number): number {
  return [18, 35, 55, 75, 92][mood - 1] ?? 60;
}

export function MoodEnergyCard() {
  const { dataset, setMoodEnergy } = usePlannerData();
  const today = todayIso();
  const todayMood = dataset.moodLogs.find((m) => m.log_date === today);
  const selectedMood = todayMood?.mood ?? 0;
  const energy = todayMood?.energy ?? 65;

  const activeOpt = MOOD_OPTIONS.find((m) => m.value === selectedMood);

  return (
    <section className="calm-card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
          How do you feel?
        </h2>
        {activeOpt && (
          <motion.span
            key={activeOpt.value}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: `${activeOpt.color}22`,
              color: activeOpt.color,
            }}
          >
            {activeOpt.label}
          </motion.span>
        )}
      </div>

      {/* 5 Expressive Faces */}
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {MOOD_OPTIONS.map((opt) => {
          const isSelected = selectedMood === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setMoodEnergy(opt.value, defaultEnergyForMood(opt.value))}
              aria-pressed={isSelected}
              className="flex flex-col items-center gap-1 rounded-2xl py-2 transition-all duration-200 active:scale-95"
              style={{
                backgroundColor: isSelected ? `${opt.color}22` : 'transparent',
                boxShadow: isSelected
                  ? `0 0 0 1.5px ${opt.color}88, 0 6px 16px -4px ${opt.color}44`
                  : 'none',
              }}
            >
              <span
                className="transition-transform duration-200"
                style={{ transform: isSelected ? 'scale(1.14)' : 'scale(1)' }}
              >
                <MoodFace value={opt.value} />
              </span>
              <span
                className="text-[10px] font-medium"
                style={{
                  color: isSelected ? 'var(--text-primary)' : 'var(--text-tertiary)',
                }}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Reflective Prompt Feedback */}
      <AnimatePresence mode="wait">
        {activeOpt && (
          <motion.p
            key={activeOpt.value}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="mt-3 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2 text-[11px] italic leading-relaxed text-[var(--text-secondary)]"
          >
            {activeOpt.prompt}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Energy Slider (automatically syncs feeling smoothly) */}
      <div className="mt-3.5 border-t border-[var(--border-subtle)] pt-3.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="text-[var(--text-secondary)]">How&apos;s your energy?</span>
          <span className="font-medium text-[var(--text-primary)]">{energy}%</span>
        </div>
        <input
          type="range"
          min={5}
          max={100}
          value={energy}
          onChange={(e) => {
            const nextEnergy = Number(e.target.value);
            setMoodEnergy(moodFromEnergy(nextEnergy), nextEnergy);
          }}
          aria-label="Energy level"
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--bg-surface-subtle)] accent-[var(--accent-primary)]"
        />
      </div>
    </section>
  );
}
