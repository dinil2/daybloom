import { useMemo, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { Check } from 'lucide-react';
import { GrowingTree } from '@/components/scene/GrowingTree';

const TOTAL_DAYS = 365;

const DAY_INTENSITY = Array.from({ length: TOTAL_DAYS }, (_, i) => {
  const hash = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  const frac = hash - Math.floor(hash);
  if (frac < 0.08) return 0;
  if (frac < 0.34) return 1;
  if (frac < 0.68) return 2;
  return 3;
});

function getDayCaption(day: number): string {
  if (day < 14) return 'One quiet day at a time.';
  if (day < 45) return 'Small steps are starting to stick.';
  if (day < 120) return 'It feels like a natural rhythm now.';
  if (day < 260) return "You can't quite remember the old way.";
  if (day < 350) return 'Look how far a gentle year goes.';
  return 'Next December.';
}

export function YearGrowthSection({ isDark = true }: { isDark?: boolean }) {
  const trackRef = useRef<HTMLElement>(null);
  const [day, setDay] = useState(1);

  // Extended 220vh scroll runway — always stays synced smoothly both scrolling down and up
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextDay = Math.max(1, Math.min(TOTAL_DAYS, Math.round(1 + latest * (TOTAL_DAYS - 1))));
    setDay(nextDay);
  });

  const progress = day / TOTAL_DAYS;
  const booksFinished = Math.round(progress * 18);
  const hoursMoved = Math.round(progress * 182);
  const journalLines = day;

  const stageLabel =
    progress < 0.25
      ? 'Stage 1 · Sprout'
      : progress < 0.55
        ? 'Stage 2 · Young sapling'
        : progress < 0.85
          ? 'Stage 3 · Blossoming tree'
          : 'Stage 4 · Full bloom';

  const milestones = useMemo(
    () => [
      { label: 'One whole week', unlocked: day >= 7 },
      { label: 'Habit formed', unlocked: day >= 30 },
      { label: 'Centurion', unlocked: day >= 100 },
      { label: 'A full year', unlocked: day >= 365 },
    ],
    [day]
  );

  return (
    <section
      ref={trackRef}
      id="year"
      className="relative min-h-[220vh] transition-colors duration-500"
      style={{
        backgroundColor: isDark ? '#111524' : '#E3EFE8',
        color: isDark ? '#EEF1FA' : '#193326',
      }}
    >
      {/* Sticky viewport stage so scrolling feels unhurried, calm, and continuous */}
      <div className="sticky top-0 flex min-h-dvh items-center px-4 py-16 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <div className="text-center">
            <p
              className="text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: isDark ? '#8FD6AE' : '#3E6B52' }}
            >
              Give it a year
            </p>
            <h2 className="font-serif-display mt-2 text-4xl sm:text-5xl">
              Watch small days compound.
            </h2>
            <p
              className="mx-auto mt-2 max-w-xl text-sm"
              style={{ color: isDark ? '#9EA8C4' : '#355946' }}
            >
              Scroll gently through the year. Miss a day and you never start from zero — every seven
              days you show up earns you a quiet day off.
            </p>
          </div>

          {/* Center Stage: Day Counter | 4-Stage Growing Tree | Live Compounding Stats */}
          <div className="mt-8 grid items-center gap-6 md:grid-cols-12">
            {/* Left: Day Readout */}
            <div className="text-center md:col-span-3 md:text-left">
              <p className="font-serif-display text-5xl leading-none sm:text-6xl">Day {day}</p>
              <p
                className="mt-2 font-serif-display text-xl"
                style={{ color: isDark ? '#B3BCD6' : '#355946' }}
              >
                {getDayCaption(day)}
              </p>
            </div>

            {/* Center: 4-Stage Nano Banana Growing Cherry-Blossom Tree */}
            <div className="relative flex flex-col items-center justify-center md:col-span-6">
              <GrowingTree
                progress={progress}
                className="h-[280px] w-full max-w-[380px] sm:h-[340px]"
              />
              <span className="mt-2 rounded-full bg-white/8 px-3 py-0.5 text-[11px] font-medium text-[#8FD6AE]">
                {stageLabel}
              </span>
            </div>

            {/* Right: Compounding Stats */}
            <div className="flex justify-center gap-7 text-center md:col-span-3 md:flex-col md:items-start md:gap-4 md:pl-4 md:text-left">
              <div>
                <p className="font-serif-display text-4xl leading-none">{booksFinished}</p>
                <p className="mt-1 text-xs" style={{ color: isDark ? '#9EA8C4' : '#3F6652' }}>
                  books finished
                </p>
              </div>
              <div>
                <p className="font-serif-display text-4xl leading-none">{hoursMoved}</p>
                <p className="mt-1 text-xs" style={{ color: isDark ? '#9EA8C4' : '#3F6652' }}>
                  hours you moved
                </p>
              </div>
              <div>
                <p className="font-serif-display text-4xl leading-none">{journalLines}</p>
                <p className="mt-1 text-xs" style={{ color: isDark ? '#9EA8C4' : '#3F6652' }}>
                  lines in your journal
                </p>
              </div>
            </div>
          </div>

          {/* GitHub-Style 365-Day Green Contribution Grid + Scrubber */}
          <div
            className="mt-6 rounded-[26px] border p-5 shadow-xl backdrop-blur-md sm:p-6"
            style={{
              backgroundColor: isDark ? 'rgba(24, 29, 48, 0.88)' : 'rgba(255, 255, 255, 0.92)',
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(25,51,38,0.08)',
            }}
          >
            <div className="overflow-x-auto pb-2">
              <div className="grid min-w-[660px] grid-flow-col grid-rows-7 gap-[5px]">
                {DAY_INTENSITY.map((level, idx) => {
                  const active = idx < day;
                  const colors = isDark
                    ? ['#232A42', '#2E5E49', '#3D8C67', '#58C48E']
                    : ['#E6ECE8', '#9ED1AF', '#66B083', '#2E7D54'];
                  return (
                    <span
                      key={idx}
                      className="h-[11px] w-[11px] rounded-[3px] transition-colors duration-200"
                      style={{
                        backgroundColor: active ? colors[level] : colors[0],
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Slider stays synced with scroll & also allows manual scrubbing without locking scroll */}
            <div className="mt-3.5 flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={TOTAL_DAYS}
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
                aria-label="Scrub through the 365-day year"
                className="h-2 w-full cursor-pointer appearance-none rounded-full accent-[#F5C663]"
                style={{
                  backgroundColor: isDark ? '#2A3352' : '#DCE9E1',
                }}
              />
            </div>

            {/* Milestone Badges */}
            <div className="mt-3.5 flex flex-wrap gap-2">
              {milestones.map((m) => (
                <span
                  key={m.label}
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-medium transition-all duration-300"
                  style={{
                    backgroundColor: m.unlocked
                      ? '#F5C663'
                      : isDark
                        ? '#232A42'
                        : '#EEF3F0',
                    color: m.unlocked ? '#241A05' : isDark ? '#7F8AA8' : '#7D9285',
                  }}
                >
                  <Check className="h-3 w-3" />
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
