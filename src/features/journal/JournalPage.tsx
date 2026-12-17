import React, { useEffect, useState } from 'react';
import { eachDayOfInterval, endOfMonth, format, parseISO, startOfMonth } from 'date-fns';
import { Check, Sparkles } from 'lucide-react';
import { MOOD_OPTIONS } from '@/lib/config';
import { formatHeroDate, todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/stores/useUIStore';

export function JournalPage() {
  const { dataset, saveJournalEntry } = usePlannerData();
  const { pushToast } = useUIStore();
  const today = todayIso();

  const existing = dataset.journalEntries.find((j) => j.entry_date === today);
  const todayMoodLog = dataset.moodLogs.find((m) => m.log_date === today);

  const [mood, setMood] = useState<number>(existing?.mood ?? todayMoodLog?.mood ?? 4);
  const [energy, setEnergy] = useState<number>(existing?.energy ?? todayMoodLog?.energy ?? 70);
  const [goodThings, setGoodThings] = useState<string[]>(
    existing?.good_things?.length === 3 ? existing.good_things : ['', '', '']
  );
  const [content, setContent] = useState<string>(existing?.content ?? '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (existing) {
      setMood(existing.mood ?? 4);
      setEnergy(existing.energy ?? 70);
      setGoodThings(existing.good_things?.length === 3 ? existing.good_things : ['', '', '']);
      setContent(existing.content);
    }
  }, [existing]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await saveJournalEntry({
      entry_date: today,
      mood,
      energy,
      good_things: goodThings,
      content,
    });
    setSaved(true);
    pushToast({ title: 'Journal entry saved' });
    window.setTimeout(() => setSaved(false), 2000);
  }

  // Monthly Mood Calendar Heatmap
  const now = new Date();
  const monthDays = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
  const moodByDate = new Map(dataset.moodLogs.map((m) => [m.log_date, m.mood]));
  const activeMoodOpt = MOOD_OPTIONS.find((m) => m.value === mood);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
          Journal
        </p>
        <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
          How are you, really?
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          {dataset.journalEntries.length} entries so far. Two minutes a day is plenty.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Today's Entry Form */}
        <form onSubmit={handleSave} className="calm-card space-y-6 p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                Today
              </p>
              <h2 className="font-serif-display text-2xl">{formatHeroDate()}</h2>
            </div>
            <Button type="submit" size="sm">
              {saved ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Saved
                </>
              ) : (
                'Save entry'
              )}
            </Button>
          </div>

          {/* Mood Picker */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              How are you feeling?
            </p>
            <div className="grid grid-cols-5 gap-2">
              {MOOD_OPTIONS.map((opt) => {
                const selected = mood === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setMood(opt.value);
                      setEnergy([18, 35, 55, 75, 92][opt.value - 1] ?? 60);
                    }}
                    className="flex flex-col items-center gap-1 rounded-2xl border py-2.5 text-xs transition"
                    style={{
                      borderColor: selected ? opt.color : 'var(--border-subtle)',
                      backgroundColor: selected ? `${opt.color}20` : 'var(--bg-surface-elevated)',
                    }}
                  >
                    <span className="text-xl" aria-hidden="true">
                      {['😞', '😕', '😐', '🙂', '😄'][opt.value - 1]}
                    </span>
                    <span className="text-[11px] font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
            {activeMoodOpt && (
              <p className="mt-2 text-xs italic text-[var(--text-secondary)]">
                {activeMoodOpt.prompt}
              </p>
            )}
          </div>

          {/* Energy Slider */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-secondary)]">Energy</span>
              <span className="font-medium text-[var(--text-primary)]">{energy}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={energy}
              onChange={(e) => {
                const next = Number(e.target.value);
                setEnergy(next);
                setMood(next <= 20 ? 1 : next <= 40 ? 2 : next <= 60 ? 3 : next <= 80 ? 4 : 5);
              }}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>

          {/* Three Good Things */}
          <div className="space-y-2.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[#C6A256]" />
              Three good things
            </p>
            {[
              'Something small that made you smile…',
              'Someone you appreciate…',
              'Something you did well…',
            ].map((placeholder, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <span className="font-serif-display text-lg text-[var(--text-tertiary)]">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={goodThings[idx] || ''}
                  onChange={(e) =>
                    setGoodThings((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={placeholder}
                  className="h-9 flex-1 border-b border-[var(--border-subtle)] bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            ))}
          </div>

          {/* On Your Mind Free-write */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              On your mind
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely. Nobody else will read this."
              className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </form>

        {/* Right: Mood Calendar Heatmap + Recent Entries */}
        <div className="space-y-5 lg:col-span-5">
          <section className="calm-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[var(--text-tertiary)]">
                  Mood calendar
                </p>
                <h2 className="font-serif-display text-2xl">{format(now, 'MMMM yyyy')}</h2>
              </div>
              <span className="rounded-full bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-medium">
                {dataset.moodLogs.length} check-ins
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {monthDays.map((day) => {
                const iso = format(day, 'yyyy-MM-dd');
                const m = moodByDate.get(iso);
                const opt = MOOD_OPTIONS.find((o) => o.value === m);
                return (
                  <div
                    key={iso}
                    title={`${iso}${opt ? ` — ${opt.label}` : ''}`}
                    className="flex aspect-square flex-col items-center justify-center rounded-xl text-[11px] font-medium transition"
                    style={{
                      backgroundColor: opt ? `${opt.color}30` : 'var(--bg-surface-subtle)',
                      color: opt ? 'var(--text-primary)' : 'var(--text-tertiary)',
                      border: iso === today ? '1.5px solid var(--accent-primary)' : '1px solid transparent',
                    }}
                  >
                    <span>{format(day, 'd')}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="calm-card p-5">
            <h2 className="font-serif-display text-2xl">Recent entries</h2>
            <div className="mt-3 space-y-3">
              {dataset.journalEntries.slice(0, 5).map((entry) => {
                const opt = MOOD_OPTIONS.find((o) => o.value === entry.mood);
                return (
                  <article
                    key={entry.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--text-primary)]">
                        {format(parseISO(entry.entry_date), 'EEE d MMM')}
                      </span>
                      {opt && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                          style={{ backgroundColor: `${opt.color}25`, color: opt.color }}
                        >
                          {opt.label}
                        </span>
                      )}
                    </div>
                    {entry.content && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {entry.content}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
