import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Link2, Plus, Trash2 } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { AVAILABLE_ICONS, HabitIcon } from '@/components/ui/HabitIcon';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { Goal } from '@/types/database';

function computeGoalProgress(goal: Goal, habitLogsCount: number): { pct: number; label: string } {
  if (goal.measure_type === 'milestones') {
    const ms = goal.milestones ?? [];
    const done = ms.filter((m) => m.completed).length;
    const total = Math.max(1, ms.length);
    return {
      pct: Math.min(100, Math.round((done / total) * 100)),
      label: `${done} of ${ms.length} milestones`,
    };
  }
  const current = goal.measure_type === 'habit' ? Math.max(goal.current_value, habitLogsCount) : goal.current_value;
  const pct = Math.min(100, Math.round((current / Math.max(1, goal.target_value)) * 100));
  const prefix = goal.unit === '$' ? '$' : '';
  const suffix = goal.unit && goal.unit !== '$' ? ` ${goal.unit}` : '';
  return {
    pct,
    label: `${prefix}${current.toLocaleString()}${suffix} of ${prefix}${goal.target_value.toLocaleString()}${suffix}`,
  };
}

export function GoalsPage() {
  const { dataset, addGoal, toggleMilestone, addMilestone, updateGoalProgress, deleteGoal } =
    usePlannerData();

  const [tab, setTab] = useState<'goals' | 'board'>('goals');
  const [year, setYear] = useState(2027);
  const [createOpen, setCreateOpen] = useState(false);
  const [newMilestoneText, setNewMilestoneText] = useState<Record<string, string>>({});

  // Create Goal form state
  const [title, setTitle] = useState('');
  const [why, setWhy] = useState('');
  const [icon, setIcon] = useState('target');
  const [lifeAreaId, setLifeAreaId] = useState<string>(dataset.lifeAreas[0]?.id ?? '');
  const [goalYear, setGoalYear] = useState(2027);
  const [deadline, setDeadline] = useState('');
  const [measureType, setMeasureType] = useState<Goal['measure_type']>('milestones');
  const [targetValue, setTargetValue] = useState(100);
  const [unit, setUnit] = useState('hours');
  const [linkedHabitId, setLinkedHabitId] = useState<string>(dataset.habits[0]?.id ?? '');
  const [draftMilestones, setDraftMilestones] = useState(['First small step', '']);

  const goalsForYear = dataset.goals.filter((g) => g.year === year);
  const activeCount = dataset.goals.filter((g) => !g.achieved).length;
  const achievedCount = dataset.goals.filter((g) => g.achieved).length;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addGoal(
      {
        life_area_id: lifeAreaId || null,
        title: title.trim(),
        why: why.trim(),
        icon,
        year: goalYear,
        deadline: deadline || null,
        measure_type: measureType,
        target_value: measureType === 'milestones' ? draftMilestones.filter(Boolean).length || 1 : targetValue,
        current_value: 0,
        unit: measureType === 'milestones' ? 'milestones' : unit,
        linked_habit_id: measureType === 'habit' ? linkedHabitId || null : null,
      },
      measureType === 'milestones' ? draftMilestones : []
    );
    setTitle('');
    setWhy('');
    setDraftMilestones(['', '']);
    setCreateOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Goals
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
            Where you&apos;re headed
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {activeCount} active, {achievedCount} achieved
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setTab('goals')}
              className="rounded-full px-3.5 py-1 text-xs font-medium transition"
              style={{
                backgroundColor: tab === 'goals' ? 'var(--bg-surface-elevated)' : 'transparent',
                color: tab === 'goals' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              Goals
            </button>
            <button
              type="button"
              onClick={() => setTab('board')}
              className="rounded-full px-3.5 py-1 text-xs font-medium transition"
              style={{
                backgroundColor: tab === 'board' ? 'var(--bg-surface-elevated)' : 'transparent',
                color: tab === 'board' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {year} board
            </button>
          </div>

          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            New goal
          </Button>
        </div>
      </div>

      {/* GOALS LIST VIEW */}
      {tab === 'goals' && (
        <div className="grid gap-5 md:grid-cols-2">
          {dataset.goals.map((goal) => {
            const area = dataset.lifeAreas.find((a) => a.id === goal.life_area_id);
            const linkedHabit = dataset.habits.find((h) => h.id === goal.linked_habit_id);
            const habitCount = goal.linked_habit_id
              ? dataset.habitLogs.filter((l) => l.habit_id === goal.linked_habit_id && l.completed).length
              : 0;
            const { pct, label } = computeGoalProgress(goal, habitCount);
            const r = 20;
            const c = 2 * Math.PI * r;
            const off = c * (1 - pct / 100);
            const accentCol = area?.color || 'var(--accent-primary)';

            return (
              <article key={goal.id} className="calm-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                        style={{ backgroundColor: `${accentCol}22`, color: accentCol }}
                      >
                        <HabitIcon name={goal.icon} className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[11px] text-[var(--text-tertiary)]">
                          {area?.name || 'Personal'} {goal.deadline ? `· by ${goal.deadline}` : ''}
                        </p>
                        <h2 className="font-serif-display mt-0.5 text-2xl leading-snug text-[var(--text-primary)]">
                          {goal.title}
                        </h2>
                        {goal.why && (
                          <p className="mt-0.5 text-xs italic text-[var(--text-secondary)]">
                            &ldquo;{goal.why}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Progress Ring */}
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r={r}
                          fill="none"
                          stroke="var(--border-subtle)"
                          strokeWidth="3.5"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r={r}
                          fill="none"
                          stroke={accentCol}
                          strokeWidth="3.5"
                          strokeDasharray={c}
                          strokeDashoffset={off}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-[10px] font-semibold">{pct}%</span>
                    </div>
                  </div>

                  {/* Numeric / Habit Progress Bar */}
                  {goal.measure_type !== 'milestones' && (
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--text-primary)]">{label}</span>
                        {goal.measure_type === 'number' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateGoalProgress(
                                goal.id,
                                goal.current_value + (goal.unit === '$' ? 100 : 1)
                              )
                            }
                            className="rounded-full bg-[var(--bg-surface-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)]"
                          >
                            +{goal.unit === '$' ? '$100' : '1'}
                          </button>
                        )}
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: accentCol }}
                        />
                      </div>
                      {linkedHabit && (
                        <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
                          <Link2 className="h-3 w-3" />
                          Counting {linkedHabit.title} automatically
                        </p>
                      )}
                    </div>
                  )}

                  {/* Milestones Checklist */}
                  {goal.measure_type === 'milestones' && (
                    <div className="mt-4 space-y-2">
                      {(goal.milestones ?? []).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMilestone(goal.id, m.id)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1 text-left text-xs transition hover:bg-[var(--bg-surface-subtle)]"
                        >
                          <span
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border"
                            style={{
                              borderColor: m.completed ? accentCol : 'var(--border-strong)',
                              backgroundColor: m.completed ? accentCol : 'transparent',
                              color: '#FFFFFF',
                            }}
                          >
                            {m.completed && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                          </span>
                          <span
                            className={
                              m.completed
                                ? 'text-[var(--text-tertiary)] line-through'
                                : 'text-[var(--text-primary)]'
                            }
                          >
                            {m.title}
                          </span>
                        </button>
                      ))}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = newMilestoneText[goal.id] || '';
                          if (!val.trim()) return;
                          addMilestone(goal.id, val);
                          setNewMilestoneText((p) => ({ ...p, [goal.id]: '' }));
                        }}
                        className="flex items-center gap-1.5 pt-1"
                      >
                        <input
                          type="text"
                          value={newMilestoneText[goal.id] || ''}
                          onChange={(e) =>
                            setNewMilestoneText((p) => ({ ...p, [goal.id]: e.target.value }))
                          }
                          placeholder="+ Add a milestone"
                          className="h-8 flex-1 rounded-xl bg-transparent px-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:bg-[var(--bg-surface-subtle)]"
                        />
                      </form>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex justify-end border-t border-[var(--border-subtle)] pt-2.5">
                  <button
                    type="button"
                    onClick={() => deleteGoal(goal.id)}
                    aria-label={`Delete ${goal.title}`}
                    className="text-[var(--text-tertiary)] transition hover:text-[#C84B4B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* YEAR BOARD VIEW (matches Video 1 "2027" board grouped by life area) */}
      {tab === 'board' && (
        <div className="calm-card p-6 sm:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-tertiary)]">
                The year ahead
              </p>
              <div className="mt-1 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setYear((y) => y - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
                  aria-label="Previous year"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-serif-display text-5xl">{year}</span>
                <button
                  type="button"
                  onClick={() => setYear((y) => y + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
                  aria-label="Next year"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {goalsForYear.length} goals across your life areas. One small step at a time.
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dataset.lifeAreas.map((area) => {
              const areaGoals = goalsForYear.filter((g) => g.life_area_id === area.id);
              if (areaGoals.length === 0) return null;
              return (
                <div key={area.id} className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: area.color }}
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                      {area.name}
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {areaGoals.map((g) => {
                      const { pct, label } = computeGoalProgress(g, 0);
                      return (
                        <div
                          key={g.id}
                          className="flex items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5"
                        >
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                            style={{ backgroundColor: `${area.color}22`, color: area.color }}
                          >
                            {pct}%
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{g.title}</p>
                            <p className="truncate text-[11px] text-[var(--text-secondary)]">
                              {label}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* New Goal Modal (matches Video 1 "A new goal") */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="A new goal"
        subtitle="Big or small. Give it a why — it helps on the hard days."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Goal
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Learn to surf"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Why it matters
            </label>
            <textarea
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="To prove to myself I can."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Icon
            </label>
            <div className="grid grid-cols-9 gap-1.5">
              {AVAILABLE_ICONS.slice(0, 18).map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border transition"
                  style={{
                    borderColor: icon === ic ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor:
                      icon === ic ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <HabitIcon name={ic} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Life area
              </label>
              <select
                value={lifeAreaId}
                onChange={(e) => setLifeAreaId(e.target.value)}
                className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs outline-none"
              >
                {dataset.lifeAreas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Year
              </label>
              <input
                type="number"
                value={goalYear}
                onChange={(e) => setGoalYear(Number(e.target.value))}
                className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              How will you measure it?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'milestones', label: 'Milestones' },
                  { id: 'number', label: 'A number' },
                  { id: 'habit', label: 'Link habit' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMeasureType(m.id)}
                  className="rounded-xl border py-2 text-xs font-medium transition"
                  style={{
                    borderColor:
                      measureType === m.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                    backgroundColor:
                      measureType === m.id ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {measureType === 'milestones' && (
            <div className="space-y-2">
              {draftMilestones.map((val, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={val}
                  onChange={(e) =>
                    setDraftMilestones((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={`Milestone ${idx + 1}`}
                  className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
                />
              ))}
              <button
                type="button"
                onClick={() => setDraftMilestones((p) => [...p, ''])}
                className="text-xs text-[var(--accent-primary)] hover:underline"
              >
                + Add another step
              </button>
            </div>
          )}

          {measureType === 'number' && (
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                placeholder="Target (e.g., 24)"
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
              />
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Unit (books, hours, $)"
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
              />
            </div>
          )}

          {measureType === 'habit' && (
            <div className="grid grid-cols-2 gap-3">
              <select
                value={linkedHabitId}
                onChange={(e) => setLinkedHabitId(e.target.value)}
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none"
              >
                {dataset.habits.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(Number(e.target.value))}
                placeholder="Target sessions"
                className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
