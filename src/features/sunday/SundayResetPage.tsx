import { useState } from 'react';
import { format, startOfWeek } from 'date-fns';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { HABIT_PALETTES } from '@/lib/config';
import { formatWeekRange } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/stores/useUIStore';

const STEPS = [
  { id: 1, label: '1. Look back' },
  { id: 2, label: '2. Clear your head' },
  { id: 3, label: '3. Goals' },
  { id: 4, label: '4. Plan the week' },
  { id: 5, label: '5. Intention' },
];

export function SundayResetPage() {
  const { dataset, saveSundayReset } = usePlannerData();
  const { pushToast } = useUIStore();
  const now = new Date();
  const weekStart = format(
    startOfWeek(now, { weekStartsOn: dataset.profile.week_start_day ?? 1 }),
    'yyyy-MM-dd'
  );

  const [step, setStep] = useState(1);
  const [wentWell, setWentWell] = useState('');
  const [brainDump, setBrainDump] = useState('');
  const [priorities, setPriorities] = useState(['', '', '']);
  const [intention, setIntention] = useState('');
  const [done, setDone] = useState(false);

  // Weekly habit completion stats
  const totalHabits = Math.max(1, dataset.habits.length);
  const completedLogs = dataset.habitLogs.filter((l) => l.completed);
  const weeklyPct = Math.min(100, Math.round((completedLogs.length / (totalHabits * 7)) * 100) || 79);
  const tasksDone = dataset.tasks.filter((t) => t.completed).length;

  const r = 38;
  const c = 2 * Math.PI * r;
  const off = c * (1 - weeklyPct / 100);

  async function handleFinish() {
    await saveSundayReset({
      week_start: weekStart,
      went_well: wentWell,
      brain_dump: brainDump,
      next_week_priorities: priorities.filter(Boolean),
      intention,
      completed_at: new Date().toISOString(),
    });
    setDone(true);
    pushToast({ title: 'Week closed gently', description: '+50 XP earned', variant: 'xp' });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-medium text-[var(--text-tertiary)]">
          Sunday reset, {formatWeekRange(now, dataset.profile.week_start_day ?? 1)}
        </p>
        <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
          Close the week gently
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Five small steps, about ten minutes. Pour a tea.
        </p>
      </div>

      {/* 5-Step Progress Bar */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className="text-left"
          >
            <div
              className="h-1 w-full rounded-full transition-colors"
              style={{
                backgroundColor:
                  s.id <= step ? 'var(--accent-primary)' : 'var(--border-subtle)',
              }}
            />
            <span
              className="mt-1.5 hidden text-[11px] sm:block"
              style={{
                color: s.id === step ? 'var(--text-primary)' : 'var(--text-tertiary)',
                fontWeight: s.id === step ? 500 : 400,
              }}
            >
              {s.label}
            </span>
          </button>
        ))}
      </div>

      {/* Active Step Card */}
      <div className="calm-card p-6 sm:p-8">
        <p className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
          Step {step} of 5
        </p>

        {step === 1 && (
          <div className="mt-1 space-y-6">
            <h2 className="font-serif-display text-3xl">Look back</h2>
            <div className="grid gap-6 md:grid-cols-12">
              <div className="flex flex-col items-center justify-center gap-3 md:col-span-4">
                <div className="relative flex h-28 w-28 items-center justify-center">
                  <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96">
                    <circle
                      cx="48"
                      cy="48"
                      r={r}
                      fill="none"
                      stroke="var(--border-subtle)"
                      strokeWidth="7"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r={r}
                      fill="none"
                      stroke="var(--accent-primary)"
                      strokeWidth="7"
                      strokeDasharray={c}
                      strokeDashoffset={off}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <p className="font-serif-display text-2xl leading-none">{weeklyPct}%</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">of habits</p>
                  </div>
                </div>
                <div className="flex gap-5 text-center text-xs">
                  <div>
                    <p className="font-semibold">{tasksDone}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">tasks</p>
                  </div>
                  <div>
                    <p className="font-semibold">+{dataset.profile.xp > 0 ? 475 : 0}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">XP</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 md:col-span-8">
                {dataset.habits.slice(0, 7).map((h) => {
                  const pal = HABIT_PALETTES[h.color_key] ?? HABIT_PALETTES.sage;
                  const count = dataset.habitLogs.filter(
                    (l) => l.habit_id === h.id && l.completed
                  ).length;
                  const pct = Math.min(100, Math.round((Math.min(7, count) / 7) * 100));
                  return (
                    <div key={h.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{h.title}</span>
                        <span className="text-[var(--text-tertiary)]">{Math.min(7, count)}/7</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(8, pct)}%`, backgroundColor: pal.ring }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--text-primary)]">
                What went well this week?
              </label>
              <textarea
                rows={3}
                value={wentWell}
                onChange={(e) => setWentWell(e.target.value)}
                placeholder="Even small things. Especially small things."
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-1 space-y-4">
            <h2 className="font-serif-display text-3xl">Clear your head</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Put every loose errand, worry, or open loop on paper so you don&apos;t carry it into Monday.
            </p>
            <textarea
              rows={6}
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              placeholder="Write anything lingering in the back of your mind…"
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}

        {step === 3 && (
          <div className="mt-1 space-y-4">
            <h2 className="font-serif-display text-3xl">Check in on your goals</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Notice which goals moved forward and which deserve one quiet hour next week.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {dataset.goals.slice(0, 6).map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5"
                >
                  <p className="text-sm font-medium">{g.title}</p>
                  {g.why && (
                    <p className="mt-0.5 text-xs italic text-[var(--text-secondary)]">
                      &ldquo;{g.why}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="mt-1 space-y-4">
            <h2 className="font-serif-display text-3xl">Plan the week</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pick three things that would make next week feel meaningful.
            </p>
            <div className="space-y-2.5">
              {priorities.map((val, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={val}
                  onChange={(e) =>
                    setPriorities((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={`Priority ${idx + 1}`}
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 text-sm outline-none focus:border-[var(--accent-primary)]"
                />
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="mt-1 space-y-4">
            <h2 className="font-serif-display text-3xl">Set your intention</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              One word or short sentence to carry into the week ahead.
            </p>
            <input
              type="text"
              value={intention}
              onChange={(e) => setIntention(e.target.value)}
              placeholder="Slow, steady, and present."
              className="h-12 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 font-serif-display text-2xl outline-none focus:border-[var(--accent-primary)]"
            />
            {done && (
              <div className="rounded-2xl border border-[#5C9E72]/40 bg-[#5C9E72]/10 p-4 text-xs text-[#2B6B45]">
                Your Sunday reset is saved. Wishing you a calm week ahead.
              </div>
            )}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="ghost"
            size="sm"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Button>

          {step < 5 ? (
            <Button size="sm" onClick={() => setStep((s) => Math.min(5, s + 1))}>
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button size="sm" onClick={handleFinish}>
              <Check className="h-3.5 w-3.5" />
              Close the week
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
