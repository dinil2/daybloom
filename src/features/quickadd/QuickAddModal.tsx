import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckSquare, CornerDownLeft, Sparkles, Sprout, Wallet, X } from 'lucide-react';
import { parseQuickAddInput, type ParsedItemKind } from '@/lib/quickAddParser';
import { useUIStore } from '@/stores/useUIStore';
import { usePlannerData } from '@/hooks/usePlannerData';
import { todayIso } from '@/lib/date';

const KIND_META: Record<ParsedItemKind, { label: string; color: string; icon: typeof Calendar }> = {
  event: { label: 'Event', color: '#5A8FB8', icon: Calendar },
  task: { label: 'Task', color: '#8B7EC8', icon: CheckSquare },
  expense: { label: 'Expense', color: '#C6A256', icon: Wallet },
  habit: { label: 'Habit', color: '#5C9E72', icon: Sprout },
};

const EXAMPLES = [
  'Dinner with Sofia Friday 7pm',
  'gym 7am tomorrow, coffee $6, call mom, drank 2 glasses',
];

export function QuickAddModal() {
  const { quickAddOpen, setQuickAddOpen, pushToast } = useUIStore();
  const { dataset, addEvent, addTask, addExpense, setWaterGlasses, logHabitProgress } =
    usePlannerData();

  const [input, setInput] = useState('');
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (quickAddOpen) {
      setDismissedIds(new Set());
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [quickAddOpen]);

  useEffect(() => {
    if (!quickAddOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickAddOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickAddOpen, setQuickAddOpen]);

  const parsedItems = useMemo(
    () => parseQuickAddInput(input).filter((i) => !dismissedIds.has(i.id)),
    [input, dismissedIds]
  );

  async function handleCommit(e?: React.FormEvent) {
    e?.preventDefault();
    if (parsedItems.length === 0) return;

    const today = todayIso();
    for (const item of parsedItems) {
      if (item.kind === 'event' && item.startAt && item.endAt) {
        await addEvent({
          title: item.title,
          start_at: item.startAt,
          end_at: item.endAt,
          all_day: false,
          color: item.color ?? 'steel',
          recurrence: 'none',
          notes: '',
          life_area_id: null,
        });
      } else if (item.kind === 'task') {
        await addTask({ title: item.title, due_date: item.dueDate ?? today });
      } else if (item.kind === 'expense' && item.amount !== undefined) {
        await addExpense({
          title: item.title,
          amount: item.amount,
          category: item.category ?? 'Other',
          expense_date: item.expenseDate ?? today,
          notes: '',
        });
      } else if (item.kind === 'habit' && item.habitDelta) {
        if (item.habitHint === 'water') {
          const cur = dataset.waterLogs.find((w) => w.log_date === today)?.glasses ?? 0;
          await setWaterGlasses(cur + item.habitDelta);
        } else {
          const match = dataset.habits.find((h) =>
            h.title.toLowerCase().includes(item.habitHint || '')
          );
          if (match) {
            const prev =
              dataset.habitLogs.find((l) => l.habit_id === match.id && l.log_date === today)
                ?.value ?? 0;
            await logHabitProgress(match.id, prev + item.habitDelta);
          }
        }
      }
    }

    pushToast({
      title: `Added ${parsedItems.length} ${parsedItems.length === 1 ? 'thing' : 'things'}`,
    });
    setInput('');
    setQuickAddOpen(false);
  }

  return (
    <AnimatePresence>
      {quickAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Quick add"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-[3px]"
            onClick={() => setQuickAddOpen(false)}
          />
          <motion.form
            onSubmit={handleCommit}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-modal)]"
          >
            {/* Input Row */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
              <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="gym 7am tomorrow, coffee $6, call mom, drank 2 glasses"
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] outline-none"
              />
              {input && (
                <button
                  type="button"
                  onClick={() => setInput('')}
                  className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                  aria-label="Clear input"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Live Parsed Preview List */}
            <div className="max-h-[46vh] overflow-y-auto px-4 py-3">
              {parsedItems.length === 0 ? (
                <div className="space-y-2.5 px-1 py-2">
                  <p className="text-xs text-[var(--text-secondary)]">
                    Type a few things separated by commas. Times become{' '}
                    <strong className="font-medium text-[var(--text-primary)]">events</strong>, dates
                    become <strong className="font-medium text-[var(--text-primary)]">tasks</strong>,
                    amounts become{' '}
                    <strong className="font-medium text-[var(--text-primary)]">expenses</strong>, and
                    habit words get logged.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EXAMPLES.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => setInput(ex)}
                        className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1 text-[11px] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      >
                        Try: &ldquo;{ex}&rdquo;
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {parsedItems.map((item) => {
                    const meta = KIND_META[item.kind];
                    const Icon = meta.icon;
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{ backgroundColor: meta.color }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-[var(--text-secondary)]">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: `${meta.color}22`,
                              color: meta.color,
                            }}
                          >
                            {meta.label}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setDismissedIds((prev) => new Set(prev).add(item.id))
                            }
                            aria-label={`Remove ${item.title}`}
                            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Shortcuts + Add N Button */}
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 px-5 py-3">
              <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
                <span>
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[10px]">
                    Enter
                  </kbd>{' '}
                  to add all
                </span>
                <span>
                  <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[10px]">
                    Esc
                  </kbd>{' '}
                  to close
                </span>
              </div>

              <button
                type="submit"
                disabled={parsedItems.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-40"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
                Add {parsedItems.length > 0 ? parsedItems.length : ''}
              </button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  );
}
