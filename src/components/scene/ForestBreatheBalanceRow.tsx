import { useEffect, useState } from 'react';
import { Flame, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { usePlannerData } from '@/hooks/usePlannerData';
import { getLevelInfo, XP_REWARDS } from '@/lib/gamification';
import { todayIso } from '@/lib/date';
import { GrowingTree } from '@/components/scene/GrowingTree';

export function ForestBreatheBalanceRow() {
  const { dataset, awardXp, logHabitProgress } = usePlannerData();
  const levelInfo = getLevelInfo(dataset.profile.xp);

  // --- Forest Focus Timer ---
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusLeft, setFocusLeft] = useState(25 * 60);
  const [withered, setWithered] = useState(false);

  useEffect(() => {
    if (!focusRunning) return;
    const id = window.setInterval(() => {
      setFocusLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          awardXp(XP_REWARDS.focusSession, 'for a focus session');
          return focusMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusMinutes, awardXp]);

  const focusProgress = focusRunning
    ? 1 - focusLeft / (focusMinutes * 60)
    : 1;

  function handleStopFocus() {
    if (focusRunning && focusLeft > 30) {
      setWithered(true);
    }
    setFocusRunning(false);
    setFocusLeft(focusMinutes * 60);
  }

  // --- Breathe Widget (4s in / 6s out) ---
  const [breatheMins, setBreatheMins] = useState(1);
  const [breatheActive, setBreatheActive] = useState(false);
  const [breatheElapsed, setBreatheElapsed] = useState(0);

  useEffect(() => {
    if (!breatheActive) return;
    const id = window.setInterval(() => {
      setBreatheElapsed((prev) => {
        const next = prev + 1;
        if (next >= breatheMins * 60) {
          setBreatheActive(false);
          const medHabit = dataset.habits.find((h) => h.title.toLowerCase().includes('meditat'));
          if (medHabit) {
            const existing =
              dataset.habitLogs.find((l) => l.habit_id === medHabit.id && l.log_date === todayIso())
                ?.value ?? 0;
            logHabitProgress(medHabit.id, existing + breatheMins);
          }
          awardXp(15, 'for slow breathing');
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breatheActive, breatheMins, dataset.habits, dataset.habitLogs, logHabitProgress, awardXp]);

  const cycleSecond = breatheElapsed % 10;
  const isInhaling = cycleSecond < 4;

  // --- Life Balance Concentric Donut (Body, Mind, Life) ---
  const today = todayIso();
  const completedIds = new Set(
    dataset.habitLogs.filter((l) => l.log_date === today && l.completed).map((l) => l.habit_id)
  );
  const areaBySlug = (slug: string) => dataset.lifeAreas.find((a) => a.slug === slug)?.id;

  function areaScore(slugs: string[], fallback: number): number {
    const ids = new Set(slugs.map(areaBySlug).filter(Boolean));
    const relevant = dataset.habits.filter((h) => h.life_area_id && ids.has(h.life_area_id));
    if (relevant.length === 0) return fallback;
    const done = relevant.filter((h) => completedIds.has(h.id)).length;
    return Math.max(20, Math.round((done / relevant.length) * 100));
  }

  const bodyPct = areaScore(['health-body'], 81);
  const mindPct = areaScore(['mind', 'growth'], 47);
  const lifePct = areaScore(['work-study', 'money', 'social-relationships'], 60);
  const avgPct = Math.round((bodyPct + mindPct + lifePct) / 3);

  // --- Consistency 14-week compact grid ---
  const now = new Date();
  const logsByDate = new Map<string, number>();
  dataset.habitLogs.forEach((l) => {
    if (l.completed) logsByDate.set(l.log_date, (logsByDate.get(l.log_date) ?? 0) + 1);
  });
  const heatmapDays = Array.from({ length: 84 }, (_, i) => {
    const d = format(subDays(now, 83 - i), 'yyyy-MM-dd');
    return { date: d, count: logsByDate.get(d) ?? 0 };
  });

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Forest & Focus Timer Card */}
      <section className="calm-card flex flex-col justify-between p-5 lg:col-span-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
              {levelInfo.name}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Level {levelInfo.level} · {levelInfo.xpToNext} XP until {levelInfo.nextName}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#D88062]" />
              {dataset.profile.streak}
            </span>
          </div>
        </div>

        {/* 4-Stage Nano Banana Growing Tree */}
        <div className="relative my-3 flex flex-col items-center">
          <GrowingTree
            progress={focusRunning ? focusProgress : Math.min(1, levelInfo.level / 10)}
            withered={withered}
            className="h-[186px] w-full max-w-[260px]"
          />

          {/* Focus Timer Controls */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
            {!focusRunning ? (
              <>
                {[15, 25, 45].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setFocusMinutes(m);
                      setFocusLeft(m * 60);
                      setWithered(false);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium transition"
                    style={{
                      backgroundColor:
                        focusMinutes === m ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                      color:
                        focusMinutes === m ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {m}m
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setWithered(false);
                    setFocusRunning(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-primary)] px-3.5 py-1 text-xs font-medium text-white shadow-sm"
                >
                  <Play className="h-3 w-3" />
                  Focus
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-medium text-[var(--text-primary)]">
                  {Math.floor(focusLeft / 60)}:{String(focusLeft % 60).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={handleStopFocus}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border-strong)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:text-[#C84B4B]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Quit early
                </button>
              </div>
            )}
          </div>
          {withered && (
            <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">
              Session ended early — start a fresh focus to bloom again.
            </p>
          )}
        </div>

        {/* XP Bar */}
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
              style={{ width: `${Math.round(levelInfo.progress * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--text-tertiary)]">
            <span>
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-2.5 w-2.5" />
              {dataset.profile.xp} total XP
            </span>
          </div>
        </div>
      </section>

      {/* Breathe Widget */}
      <section className="calm-card flex flex-col justify-between p-5 lg:col-span-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
            Breathe
          </h2>
          <span className="text-[11px] text-[var(--text-tertiary)]">A minute is enough</span>
        </div>

        <div className="my-4 flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={() => {
              setBreatheElapsed(0);
              setBreatheActive((v) => !v);
            }}
            className="relative flex h-36 w-36 items-center justify-center rounded-full focus-visible:outline-2"
            aria-label={breatheActive ? 'Pause breathing exercise' : 'Begin breathing exercise'}
          >
            <span
              className="absolute inset-0 rounded-full bg-[#8CC5B8]/25 transition-transform"
              style={{
                transform: breatheActive ? (isInhaling ? 'scale(1.16)' : 'scale(0.76)') : 'scale(0.95)',
                transitionDuration: breatheActive ? (isInhaling ? '4000ms' : '6000ms') : '600ms',
                transitionTimingFunction: 'ease-in-out',
              }}
            />
            <span
              className="absolute inset-4 rounded-full bg-[#8CC5B8]/35 transition-transform"
              style={{
                transform: breatheActive ? (isInhaling ? 'scale(1.12)' : 'scale(0.8)') : 'scale(0.96)',
                transitionDuration: breatheActive ? (isInhaling ? '4000ms' : '6000ms') : '600ms',
                transitionTimingFunction: 'ease-in-out',
              }}
            />
            <span className="relative z-10 flex flex-col items-center text-center">
              <span className="font-serif-display text-xl text-[var(--text-primary)]">
                {breatheActive ? (isInhaling ? 'Breathe in' : 'Breathe out') : 'Begin'}
              </span>
              {breatheActive && (
                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                  <Pause className="h-2.5 w-2.5" />
                  {breatheMins * 60 - breatheElapsed}s
                </span>
              )}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5">
          {[1, 3, 5].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setBreatheMins(m);
                setBreatheElapsed(0);
              }}
              className="rounded-full px-3 py-1 text-[11px] font-medium transition"
              style={{
                backgroundColor:
                  breatheMins === m ? 'var(--accent-primary)' : 'var(--bg-surface-subtle)',
                color: breatheMins === m ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {m} min
            </button>
          ))}
        </div>
      </section>

      {/* Life Balance Concentric Donut + Consistency Grid */}
      <section className="calm-card flex flex-col justify-between gap-4 p-5 lg:col-span-4">
        <div>
          <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
            Life balance
          </h2>

          <div className="mt-4 flex items-center justify-between gap-4">
            {/* 3 Concentric Rounded Rings */}
            <svg viewBox="0 0 124 124" className="h-28 w-28 shrink-0 -rotate-90">
              {[
                { r: 50, pct: bodyPct, color: '#D87A9E' },
                { r: 39, pct: mindPct, color: '#9A86D6' },
                { r: 28, pct: lifePct, color: '#E0AE66' },
              ].map((ring) => {
                const c = 2 * Math.PI * ring.r;
                const off = c * (1 - ring.pct / 100);
                return (
                  <g key={ring.r}>
                    <circle
                      cx="62"
                      cy="62"
                      r={ring.r}
                      fill="none"
                      stroke="var(--border-subtle)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="62"
                      cy="62"
                      r={ring.r}
                      fill="none"
                      stroke={ring.color}
                      strokeWidth="7"
                      strokeDasharray={c}
                      strokeDashoffset={off}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 600ms ease' }}
                    />
                  </g>
                );
              })}
              <text
                x="62"
                y="67"
                textAnchor="middle"
                fill="var(--text-primary)"
                transform="rotate(90 62 62)"
                style={{ fontFamily: 'var(--font-serif)', fontSize: '20px' }}
              >
                {avgPct}%
              </text>
            </svg>

            <div className="flex-1 space-y-2 text-xs">
              {[
                { label: 'Body', pct: bodyPct, color: '#D87A9E' },
                { label: 'Mind', pct: mindPct, color: '#9A86D6' },
                { label: 'Life', pct: lifePct, color: '#E0AE66' },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.color }} />
                    {row.label}
                  </span>
                  <span className="font-medium text-[var(--text-primary)]">{row.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mini Consistency Heatmap */}
        <div className="border-t border-[var(--border-subtle)] pt-3">
          <p className="mb-2 text-[11px] font-medium text-[var(--text-secondary)]">
            Consistency, last 12 weeks
          </p>
          <div className="grid grid-flow-col grid-rows-7 gap-1">
            {heatmapDays.map((d) => (
              <span
                key={d.date}
                title={`${d.date}: ${d.count} habits`}
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{
                  backgroundColor:
                    d.count === 0
                      ? 'var(--bg-surface-subtle)'
                      : d.count <= 2
                        ? 'rgba(92, 158, 114, 0.35)'
                        : d.count <= 4
                          ? 'rgba(92, 158, 114, 0.65)'
                          : 'var(--accent-primary)',
                }}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
