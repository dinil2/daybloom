import { useEffect, useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { Check, Flame, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { getLevelInfo, XP_REWARDS } from '@/lib/gamification';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/Button';
import { GrowingTree } from '@/components/scene/GrowingTree';

const TOTAL_DAYS = 365;

export function YearGardenPage() {
  const { dataset, awardXp } = usePlannerData();
  const { theme } = useUIStore();
  const isDark =
    theme === 'dark' ||
    (theme === 'auto' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const levelInfo = getLevelInfo(dataset.profile.xp);

  const now = new Date();
  const realDays = useMemo(() => {
    const map = new Map<string, number>();
    dataset.habitLogs.forEach((l) => {
      if (l.completed) map.set(l.log_date, (map.get(l.log_date) ?? 0) + 1);
    });
    return Array.from({ length: TOTAL_DAYS }, (_, i) => {
      const dateStr = format(subDays(now, TOTAL_DAYS - 1 - i), 'yyyy-MM-dd');
      const count = map.get(dateStr) ?? 0;
      return { dateStr, count };
    });
  }, [dataset.habitLogs]);

  const activeDayCount = useMemo(
    () => Math.max(dataset.profile.streak || 1, realDays.filter((d) => d.count > 0).length),
    [dataset.profile.streak, realDays]
  );

  const [previewDay, setPreviewDay] = useState<number>(() =>
    Math.max(45, Math.min(365, activeDayCount))
  );

  // Built-in Focus Timer
  const [durationMins, setDurationMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setSessionsDone((s) => s + 1);
          awardXp(XP_REWARDS.focusSession, 'for tending your garden');
          return durationMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, durationMins, awardXp]);

  const progress = previewDay / TOTAL_DAYS;
  const finishedBooks = dataset.books.filter((b) => b.status === 'finished').length;
  const completedHabitTotal = dataset.habitLogs.filter((l) => l.completed).length;

  const milestones = [
    { label: 'One whole week', unlocked: previewDay >= 7 },
    { label: 'Habit formed', unlocked: previewDay >= 30 },
    { label: 'Centurion', unlocked: previewDay >= 100 },
    { label: 'Full year', unlocked: previewDay >= 365 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Year garden
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
            Watch your year grow
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Level {levelInfo.level} · {levelInfo.name} · {dataset.profile.streak} day streak
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs">
          <Flame className="h-3.5 w-3.5 text-[#D88062]" />
          <span className="font-medium">{dataset.profile.xp} XP</span>
        </div>
      </div>

      {/* Main Growing Cherry-Blossom Tree + Stats + Focus Timer */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section
          className="calm-card overflow-hidden p-6 lg:col-span-8"
          style={{
            backgroundColor: isDark ? '#111524' : '#E3EFE8',
          }}
        >
          <div className="grid items-center gap-6 sm:grid-cols-12">
            <div className="text-center sm:col-span-4 sm:text-left">
              <p className="font-serif-display text-5xl leading-none text-[var(--text-primary)]">
                Day {previewDay}
              </p>
              <p className="mt-2 font-serif-display text-base text-[var(--text-secondary)]">
                {previewDay < 30
                  ? 'Taking root.'
                  : previewDay < 120
                    ? 'A calm rhythm.'
                    : previewDay < 300
                      ? "You can't quite remember the old way."
                      : 'A whole blooming year.'}
              </p>
              <div className="mt-5 space-y-2 text-xs text-[var(--text-secondary)]">
                <p>
                  <strong className="font-serif-display text-2xl text-[var(--text-primary)]">
                    {finishedBooks}
                  </strong>{' '}
                  books finished
                </p>
                <p>
                  <strong className="font-serif-display text-2xl text-[var(--text-primary)]">
                    {completedHabitTotal}
                  </strong>{' '}
                  habits bloomed
                </p>
                <p>
                  <strong className="font-serif-display text-2xl text-[var(--text-primary)]">
                    {dataset.journalEntries.length}
                  </strong>{' '}
                  journal entries
                </p>
              </div>
            </div>

            <div className="relative flex items-center justify-center sm:col-span-8">
              <GrowingTree
                progress={progress}
                className="h-[280px] w-full max-w-[360px] sm:h-[330px]"
              />
            </div>
          </div>

          {/* Year Scrubber */}
          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span>Slide to watch your tree grow across the year</span>
              <span>Day {previewDay} of 365</span>
            </div>
            <input
              type="range"
              min={1}
              max={TOTAL_DAYS}
              value={previewDay}
              onChange={(e) => setPreviewDay(Number(e.target.value))}
              aria-label="Preview day of year"
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[var(--bg-surface-subtle)] accent-[#F5C663]"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {milestones.map((m) => (
                <span
                  key={m.label}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition"
                  style={{
                    backgroundColor: m.unlocked ? '#F5C663' : 'var(--bg-surface-subtle)',
                    color: m.unlocked ? '#241A05' : 'var(--text-tertiary)',
                  }}
                >
                  <Check className="h-3 w-3" />
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Built-in Focus Timer */}
        <section className="calm-card flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl">Focus timer</h2>
              <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Start a quiet focus session to grow your garden and earn +30 XP.
            </p>
          </div>

          <div className="my-6 flex flex-col items-center">
            <p className="font-mono text-5xl font-medium tracking-tight text-[var(--text-primary)]">
              {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
              {String(secondsLeft % 60).padStart(2, '0')}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {[15, 25, 45, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={running}
                  onClick={() => {
                    setDurationMins(m);
                    setSecondsLeft(m * 60);
                  }}
                  className="rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50"
                  style={{
                    backgroundColor:
                      durationMins === m ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                    color: durationMins === m ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <Button className="flex-1" onClick={() => setRunning((r) => !r)}>
                {running ? (
                  <>
                    <Pause className="h-4 w-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Start focus
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Reset timer"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(durationMins * 60);
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
            {sessionsDone > 0 && (
              <p className="text-center text-[11px] text-[var(--text-secondary)]">
                {sessionsDone} focus {sessionsDone === 1 ? 'session' : 'sessions'} completed today
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Real 365-Day GitHub-Style Green Consistency Heatmap */}
      <section className="calm-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-2xl">Your 365-day consistency</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Every green square is a day you showed up.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-tertiary)]">
            <span>Less</span>
            {['var(--bg-surface-subtle)', '#9ED1AF', '#66B083', '#2E7D54'].map((c) => (
              <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: c }} />
            ))}
            <span>More</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[680px] grid-flow-col grid-rows-7 gap-[5px]">
            {realDays.map((d) => {
              const bg =
                d.count === 0
                  ? 'var(--bg-surface-subtle)'
                  : d.count <= 2
                    ? '#9ED1AF'
                    : d.count <= 4
                      ? '#66B083'
                      : '#2E7D54';
              return (
                <span
                  key={d.dateStr}
                  title={`${d.dateStr}: ${d.count} habits completed`}
                  className="h-[11px] w-[11px] rounded-[3px] transition-colors"
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
