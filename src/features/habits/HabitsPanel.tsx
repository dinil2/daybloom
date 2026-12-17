import React, { useEffect, useState } from 'react';
import { Check, Flame, Pause, Play, Plus, Sprout, Trash2 } from 'lucide-react';
import { HABIT_PALETTES } from '@/lib/config';
import { todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';
import { useUIStore } from '@/stores/useUIStore';
import { HabitIcon, AVAILABLE_ICONS } from '@/components/ui/HabitIcon';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { Habit } from '@/types/database';

function formatHabitSubtitle(habit: Habit, value: number, completed: boolean): string {
  if (habit.habit_type === 'check') return completed ? 'Done' : 'Not yet';
  if (habit.unit === 'min' && habit.target_value >= 60) {
    const targetH = habit.target_value / 60;
    return `${value}m / ${targetH}h`;
  }
  if (habit.unit === 'min') return `${value}m / ${habit.target_value}m`;
  if (habit.unit) return `${value} / ${habit.target_value} ${habit.unit}`;
  return `${value} / ${habit.target_value}`;
}

export function HabitsPanel() {
  const { dataset, toggleHabit, logHabitProgress, addHabit, deleteHabit } = usePlannerData();
  const { theme, activeHabitTimerId, setActiveHabitTimerId, pushToast } = useUIStore();
  const isDark =
    theme === 'dark' ||
    (theme === 'auto' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const today = todayIso();
  const logsByHabit = new Map(
    dataset.habitLogs.filter((l) => l.log_date === today).map((l) => [l.habit_id, l])
  );

  const [xpPopId, setXpPopId] = useState<string | null>(null);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Add habit form state
  const [newTitle, setNewTitle] = useState('');
  const [newColor, setNewColor] = useState('sage');
  const [newIcon, setNewIcon] = useState('sparkles');
  const [newType, setNewType] = useState<'check' | 'count' | 'timer'>('check');
  const [newTarget, setNewTarget] = useState(1);
  const [newUnit, setNewUnit] = useState('');
  const [newAreaId, setNewAreaId] = useState<string>(dataset.lifeAreas[0]?.id ?? '');

  // Live timer for timed habits
  useEffect(() => {
    if (!activeHabitTimerId) return;
    const id = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeHabitTimerId]);

  const completedCount = dataset.habits.filter((h) => logsByHabit.get(h.id)?.completed).length;

  async function handleTileClick(habit: Habit) {
    const log = logsByHabit.get(habit.id);
    const wasDone = log?.completed ?? false;
    if (habit.habit_type === 'check') {
      await toggleHabit(habit.id);
      if (!wasDone) triggerXpPop(habit.id);
    } else if (habit.habit_type === 'count') {
      const step = habit.unit === 'steps' ? 1000 : habit.unit === 'pages' ? 5 : 1;
      const current = log?.value ?? 0;
      const next = current >= habit.target_value ? 0 : Math.min(habit.target_value, current + step);
      await logHabitProgress(habit.id, next);
      if (next >= habit.target_value && !wasDone) triggerXpPop(habit.id);
    } else {
      setSelectedHabit(habit);
    }
  }

  function triggerXpPop(id: string) {
    setXpPopId(id);
    window.setTimeout(() => setXpPopId((curr) => (curr === id ? null : curr)), 950);
  }

  async function handleToggleTimer(e: React.MouseEvent, habit: Habit) {
    e.stopPropagation();
    if (activeHabitTimerId === habit.id) {
      const mins = Math.max(1, Math.round(timerSeconds / 60));
      const prevVal = logsByHabit.get(habit.id)?.value ?? 0;
      await logHabitProgress(habit.id, prevVal + mins);
      setActiveHabitTimerId(null);
      setTimerSeconds(0);
      pushToast({ title: `Logged +${mins}m to ${habit.title}` });
    } else {
      setTimerSeconds(0);
      setActiveHabitTimerId(habit.id);
    }
  }

  async function handleCreateHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addHabit({
      title: newTitle.trim(),
      icon: newIcon,
      color_key: newColor,
      target_value: newType === 'check' ? 1 : Math.max(1, newTarget),
      unit: newType === 'check' ? '' : newUnit.trim() || (newType === 'timer' ? 'min' : 'times'),
      habit_type: newType,
      life_area_id: newAreaId || null,
    });
    setNewTitle('');
    setAddOpen(false);
    pushToast({ title: 'New habit planted in your meadow' });
  }

  return (
    <section className="calm-card p-5 sm:p-6">
      {/* Header + Flower Vine Progress Chain */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
            Habits
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {completedCount} of {dataset.habits.length} done
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Horizontal Flower Node Chain */}
          <div className="hidden items-center gap-1 sm:flex" aria-label="Daily habit progress chain">
            {dataset.habits.slice(0, 14).map((h, idx) => {
              const done = logsByHabit.get(h.id)?.completed;
              const pal = HABIT_PALETTES[h.color_key] ?? HABIT_PALETTES.sage;
              return (
                <React.Fragment key={h.id}>
                  {idx > 0 && <span className="h-[1.5px] w-2 bg-[var(--border-strong)]" />}
                  <span
                    title={h.title}
                    className="flex h-3 w-3 items-center justify-center rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: done ? pal.flowerPetal : 'var(--border-strong)',
                      transform: done ? 'scale(1.15)' : 'scale(0.65)',
                    }}
                  >
                    {done && (
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{ backgroundColor: pal.flowerCenter }}
                      />
                    )}
                  </span>
                </React.Fragment>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label="Add habit"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Responsive Habit Tiles Grid (scales cleanly from phone up to 24"+ monitors) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {dataset.habits.map((habit) => {
          const log = logsByHabit.get(habit.id);
          const value = log?.value ?? 0;
          const completed = log?.completed ?? false;
          const progress = Math.min(1, habit.target_value > 0 ? value / habit.target_value : 0);
          const pal = HABIT_PALETTES[habit.color_key] ?? HABIT_PALETTES.sage;
          const isTiming = activeHabitTimerId === habit.id;

          const r = 13;
          const circ = 2 * Math.PI * r;
          const dashOffset = circ * (1 - progress);

          return (
            <div
              key={habit.id}
              role="button"
              tabIndex={0}
              onClick={() => handleTileClick(habit)}
              onContextMenu={(e) => {
                e.preventDefault();
                setSelectedHabit(habit);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTileClick(habit);
                }
              }}
              className="group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-[20px] border border-[var(--border-subtle)] p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-tile-hover)] active:scale-[0.98]"
              style={{
                backgroundColor: isDark ? pal.bgDark : pal.bgLight,
              }}
            >
              {/* Animated Liquid / Wave Progress Fill */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  height: `${Math.max(progress * 100, completed ? 100 : 0)}%`,
                  backgroundColor: isDark ? pal.waveDark : pal.waveLight,
                }}
              >
                {progress > 0 && progress < 1 && (
                  <svg
                    viewBox="0 0 200 14"
                    preserveAspectRatio="none"
                    className="absolute -top-2.5 left-0 h-3 w-full"
                  >
                    <path
                      d="M0 8 Q50 0 100 7 T200 6 L200 14 L0 14 Z"
                      fill={isDark ? pal.waveDark : pal.waveLight}
                    />
                  </svg>
                )}
              </div>

              {/* +20 XP Float-Up */}
              {xpPopId === habit.id && (
                <span
                  className="pointer-events-none absolute right-3 top-1/2 z-20 rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)] shadow-sm"
                  style={{ animation: 'xp-float 900ms ease-out forwards' }}
                >
                  +20 XP
                </span>
              )}

              {/* Top Row: Progress Ring Icon + Streak + Timer/Control Button */}
              <div className="relative z-10 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5">
                  <div className="relative flex h-8 w-8 items-center justify-center">
                    <svg className="h-8 w-8 -rotate-90" viewBox="0 0 32 32">
                      <circle
                        cx="16"
                        cy="16"
                        r={r}
                        fill={completed ? pal.ring : 'transparent'}
                        stroke={pal.ring}
                        strokeOpacity={completed ? 1 : 0.25}
                        strokeWidth="2"
                      />
                      {!completed && (
                        <circle
                          cx="16"
                          cy="16"
                          r={r}
                          fill="none"
                          stroke={pal.ring}
                          strokeWidth="2"
                          strokeDasharray={circ}
                          strokeDashoffset={dashOffset}
                          strokeLinecap="round"
                        />
                      )}
                    </svg>
                    <span
                      className="absolute flex items-center justify-center"
                      style={{ color: completed ? '#FFFFFF' : 'var(--text-primary)' }}
                    >
                      {completed ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                      ) : (
                        <HabitIcon name={habit.icon} className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </div>

                  {habit.streak > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                      <Flame className="h-3 w-3 text-[#D88062]" />
                      {habit.streak}
                    </span>
                  )}
                </div>

                {habit.habit_type === 'timer' && (
                  <button
                    type="button"
                    onClick={(e) => handleToggleTimer(e, habit)}
                    aria-label={isTiming ? `Stop timer for ${habit.title}` : `Start timer for ${habit.title}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/60 text-[var(--text-primary)] backdrop-blur-sm transition hover:bg-white/90 dark:bg-black/25 dark:hover:bg-black/40"
                  >
                    {isTiming ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Play className="h-3 w-3 translate-x-[0.5px]" />
                    )}
                  </button>
                )}
              </div>

              {/* Bottom Row: Title + Progress Text + Growing Plant Sprite */}
              <div className="relative z-10 mt-4 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium leading-snug text-[var(--text-primary)]">
                    {habit.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {isTiming
                      ? `${Math.floor(timerSeconds / 60)}:${String(timerSeconds % 60).padStart(2, '0')} running`
                      : formatHabitSubtitle(habit, value, completed)}
                  </p>
                </div>

                {/* Tiny Growing Plant Sprite */}
                <svg viewBox="0 0 24 32" className="h-7 w-5 shrink-0" aria-hidden="true">
                  <line
                    x1="12"
                    y1={completed ? 10 : progress > 0.3 ? 16 : 22}
                    x2="12"
                    y2="30"
                    stroke="#4E8A58"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <ellipse cx="8" cy="24" rx="4" ry="2" fill="#63A36D" transform="rotate(-24 8 24)" />
                  <ellipse cx="16" cy="23" rx="4" ry="2" fill="#63A36D" transform="rotate(24 16 23)" />
                  {completed ? (
                    <g transform="translate(12, 9)">
                      {[0, 72, 144, 216, 288].map((d) => (
                        <circle
                          key={d}
                          cx={Math.cos((d * Math.PI) / 180) * 4}
                          cy={Math.sin((d * Math.PI) / 180) * 4}
                          r="2.8"
                          fill={pal.flowerPetal}
                        />
                      ))}
                      <circle cx="0" cy="0" r="2.2" fill={pal.flowerCenter} />
                    </g>
                  ) : progress > 0.3 ? (
                    <circle cx="12" cy="14" r="3" fill={pal.flowerPetal} fillOpacity="0.8" />
                  ) : null}
                </svg>
              </div>
            </div>
          );
        })}

        {/* "Plant another" Tile */}
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-[20px] border border-dashed border-[var(--border-strong)] bg-transparent p-3.5 text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
        >
          <Sprout className="h-5 w-5 text-[var(--accent-primary)]" />
          <span className="text-xs font-medium">Plant another</span>
        </button>
      </div>

      {/* Quick Progress Control Modal (on right-click or timed habit click) */}
      <Modal
        open={Boolean(selectedHabit)}
        onClose={() => setSelectedHabit(null)}
        title={selectedHabit?.title}
        subtitle="Adjust today's progress or remove this habit"
        maxWidthClass="max-w-sm"
      >
        {selectedHabit && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-[var(--bg-surface-subtle)] p-4">
              <span className="text-xs text-[var(--text-secondary)]">Today</span>
              <span className="font-serif-display text-2xl">
                {formatHabitSubtitle(
                  selectedHabit,
                  logsByHabit.get(selectedHabit.id)?.value ?? 0,
                  logsByHabit.get(selectedHabit.id)?.completed ?? false
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  const curr = logsByHabit.get(selectedHabit.id)?.value ?? 0;
                  const step = selectedHabit.unit === 'steps' ? 1000 : selectedHabit.unit === 'min' ? 5 : 1;
                  logHabitProgress(selectedHabit.id, Math.max(0, curr - step));
                }}
              >
                - Step
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => {
                  const curr = logsByHabit.get(selectedHabit.id)?.value ?? 0;
                  const step = selectedHabit.unit === 'steps' ? 1000 : selectedHabit.unit === 'min' ? 5 : 1;
                  logHabitProgress(selectedHabit.id, curr + step);
                }}
              >
                + Step
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  logHabitProgress(selectedHabit.id, selectedHabit.target_value);
                  triggerXpPop(selectedHabit.id);
                  setSelectedHabit(null);
                }}
              >
                Complete
              </Button>
            </div>
            <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
              <Button
                variant="ghost"
                size="sm"
                className="text-[#C84B4B]"
                onClick={() => {
                  deleteHabit(selectedHabit.id);
                  setSelectedHabit(null);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Archive habit
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Habit Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Plant a new habit"
        subtitle="It gets its own flower in your meadow."
      >
        <form onSubmit={handleCreateHabit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Habit name
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Stretch 10 minutes"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['check', 'count', 'timer'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setNewType(t)}
                className="rounded-xl border py-2 text-xs font-medium capitalize transition"
                style={{
                  borderColor: newType === t ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor:
                    newType === t ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {newType !== 'check' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Daily target
                </label>
                <input
                  type="number"
                  min={1}
                  value={newTarget}
                  onChange={(e) => setNewTarget(Number(e.target.value))}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Unit
                </label>
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder={newType === 'timer' ? 'min' : 'pages'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Life area
            </label>
            <select
              value={newAreaId}
              onChange={(e) => setNewAreaId(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
            >
              {dataset.lifeAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Color palette
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.values(HABIT_PALETTES).map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => setNewColor(p.key)}
                  title={p.label}
                  className="h-7 w-7 rounded-full border-2 transition"
                  style={{
                    backgroundColor: p.waveLight,
                    borderColor: newColor === p.key ? p.ring : 'transparent',
                    transform: newColor === p.key ? 'scale(1.12)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Icon
            </label>
            <div className="grid grid-cols-9 gap-1.5">
              {AVAILABLE_ICONS.slice(0, 18).map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setNewIcon(icon)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border transition"
                  style={{
                    borderColor: newIcon === icon ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor:
                      newIcon === icon ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <HabitIcon name={icon} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Plant habit</Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
