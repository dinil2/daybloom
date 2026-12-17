import React, { useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Settings2, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '@/lib/config';
import { formatCurrency } from '@/lib/utils';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

export function MoneyPage() {
  const { dataset, addExpense, deleteExpense, upsertBudget } = usePlannerData();
  const [monthDate, setMonthDate] = useState(() => new Date());
  const [addOpen, setAddOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);

  // New expense state
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food & Drink');
  const [expenseDate, setExpenseDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  const mKey = format(monthDate, 'yyyy-MM');
  const monthDays = useMemo(
    () => eachDayOfInterval({ start: startOfMonth(monthDate), end: endOfMonth(monthDate) }),
    [monthDate]
  );

  const monthExpenses = useMemo(
    () => dataset.expenses.filter((e) => e.expense_date.startsWith(mKey)),
    [dataset.expenses, mKey]
  );

  const monthBudgets = useMemo(
    () => dataset.budgets.filter((b) => b.month_key === mKey),
    [dataset.budgets, mKey]
  );

  const totalSpent = monthExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const totalBudget =
    monthBudgets.reduce((sum, b) => sum + Number(b.monthly_limit), 0) || 1800;
  const remaining = totalBudget - totalSpent;
  const spentPct = Math.min(100, Math.round((totalSpent / Math.max(1, totalBudget)) * 100));

  // Daily spending map
  const dailySpend = useMemo(() => {
    const map = new Map<string, number>();
    monthExpenses.forEach((e) => {
      map.set(e.expense_date, (map.get(e.expense_date) ?? 0) + Number(e.amount));
    });
    return map;
  }, [monthExpenses]);

  const maxDaySpend = Math.max(50, ...Array.from(dailySpend.values()));
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const noSpendDays = monthDays.filter(
    (d) => format(d, 'yyyy-MM-dd') <= todayStr && !dailySpend.has(format(d, 'yyyy-MM-dd'))
  ).length;

  // Last 6 months totals
  const last6Months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(monthDate, 5 - i);
      const k = format(d, 'yyyy-MM');
      const sum = dataset.expenses
        .filter((e) => e.expense_date.startsWith(k))
        .reduce((acc, e) => acc + Number(e.amount), 0);
      return { label: format(d, 'MMM'), total: sum };
    });
  }, [dataset.expenses, monthDate]);
  const max6 = Math.max(500, ...last6Months.map((m) => m.total));

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!title.trim() || Number.isNaN(num) || num <= 0) return;
    await addExpense({
      title: title.trim(),
      amount: num,
      category,
      expense_date: expenseDate,
      notes: '',
    });
    setTitle('');
    setAmount('');
    setAddOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Money
          </p>
          <div className="mt-0.5 flex items-center gap-3">
            <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
              {format(monthDate, 'MMMM yyyy')}
            </h1>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMonthDate((d) => subMonths(d, 1))}
                aria-label="Previous month"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setMonthDate((d) => addMonths(d, 1))}
                aria-label="Next month"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setBudgetOpen(true)}>
            <Settings2 className="h-3.5 w-3.5" />
            Budgets
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Add expense
          </Button>
        </div>
      </div>

      {/* Top Row: Spent Summary + Daily Chart | No-Spend Days */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="calm-card p-6 lg:col-span-8">
          <p className="text-xs text-[var(--text-secondary)]">
            Spent in {format(monthDate, 'MMMM')}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-3">
            <span className="font-serif-display text-4xl text-[var(--text-primary)]">
              {formatCurrency(totalSpent)}
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              of {formatCurrency(totalBudget)} budget ·{' '}
              <strong className="font-medium text-[var(--text-primary)]">
                {remaining >= 0
                  ? `${formatCurrency(remaining)} left`
                  : `${formatCurrency(Math.abs(remaining))} over`}
              </strong>
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${spentPct}%`,
                backgroundColor: remaining < 0 ? '#C84B4B' : 'var(--accent-primary)',
              }}
            />
          </div>

          {/* Daily Spending Bar Chart */}
          <div className="mt-6 flex h-28 items-end gap-1">
            {monthDays.map((d) => {
              const iso = format(d, 'yyyy-MM-dd');
              const val = dailySpend.get(iso) ?? 0;
              const hPct = val > 0 ? Math.max(8, Math.round((val / maxDaySpend) * 100)) : 4;
              return (
                <div
                  key={iso}
                  title={`${format(d, 'd MMM')}: ${formatCurrency(val)}`}
                  className="group relative flex flex-1 flex-col items-center justify-end h-full"
                >
                  <div
                    className="w-full rounded-t-sm transition-all duration-300"
                    style={{
                      height: `${hPct}%`,
                      backgroundColor:
                        val > 0 ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      opacity: val > 0 ? 0.85 : 0.5,
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-[var(--text-tertiary)]">
            <span>1 {format(monthDate, 'MMM')}</span>
            <span>15 {format(monthDate, 'MMM')}</span>
            <span>{monthDays.length} {format(monthDate, 'MMM')}</span>
          </div>
        </section>

        {/* No-Spend Days Grid */}
        <section className="calm-card flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <p className="text-xs text-[var(--text-secondary)]">No-spend days</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-serif-display text-4xl text-[var(--text-primary)]">
                {noSpendDays}
              </span>
              <span className="text-xs text-[var(--text-tertiary)]">quiet wallet days</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {monthDays.map((d) => {
              const iso = format(d, 'yyyy-MM-dd');
              const isPast = iso <= todayStr;
              const spent = dailySpend.has(iso);
              return (
                <div
                  key={iso}
                  title={`${format(d, 'd MMM')} — ${spent ? formatCurrency(dailySpend.get(iso)!) : 'No spend'}`}
                  className="flex aspect-square items-center justify-center rounded-lg text-[10px] font-medium"
                  style={{
                    backgroundColor: !isPast
                      ? 'var(--bg-surface-subtle)'
                      : spent
                        ? 'rgba(216, 128, 98, 0.22)'
                        : 'rgba(92, 158, 114, 0.28)',
                    color: !isPast ? 'var(--text-tertiary)' : 'var(--text-primary)',
                  }}
                >
                  {format(d, 'd')}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Row: Category Budgets + Last 6 Months + Recent Transactions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="calm-card p-6 lg:col-span-7">
          <h2 className="font-serif-display text-2xl">Budgets</h2>
          <div className="mt-4 space-y-4">
            {EXPENSE_CATEGORIES.filter((c) => c !== 'Other').map((cat) => {
              const limit =
                monthBudgets.find((b) => b.category === cat)?.monthly_limit ?? 200;
              const spent = monthExpenses
                .filter((e) => e.category === cat)
                .reduce((s, e) => s + Number(e.amount), 0);
              const pct = Math.min(100, Math.round((spent / Math.max(1, limit)) * 100));
              const over = spent > limit;
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{cat}</span>
                    <span className={over ? 'font-medium text-[#C84B4B]' : 'text-[var(--text-secondary)]'}>
                      {formatCurrency(spent)} / {formatCurrency(limit)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: over ? '#C84B4B' : 'var(--nav-active-bg)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="space-y-5 lg:col-span-5">
          {/* Last 6 Months */}
          <section className="calm-card p-5">
            <h2 className="font-serif-display text-2xl">Last 6 months</h2>
            <div className="mt-4 flex h-28 items-end gap-3">
              {last6Months.map((m) => (
                <div key={m.label} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full rounded-t-lg bg-[var(--accent-primary)]/75 transition-all"
                    style={{ height: `${Math.max(8, Math.round((m.total / max6) * 100))}%` }}
                    title={`${m.label}: ${formatCurrency(m.total)}`}
                  />
                  <span className="text-[10px] text-[var(--text-tertiary)]">{m.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Expenses */}
          <section className="calm-card p-5">
            <h2 className="font-serif-display text-2xl">Recent spending</h2>
            <ul className="mt-3 space-y-2">
              {monthExpenses.slice(0, 6).map((ex) => (
                <li
                  key={ex.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-medium text-[var(--text-primary)]">{ex.title}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">
                      {ex.category} · {ex.expense_date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatCurrency(Number(ex.amount))}</span>
                    <button
                      type="button"
                      onClick={() => deleteExpense(ex.id)}
                      aria-label={`Delete ${ex.title}`}
                      className="text-[var(--text-tertiary)] hover:text-[#C84B4B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
              {monthExpenses.length === 0 && (
                <p className="text-xs text-[var(--text-tertiary)]">No expenses logged this month.</p>
              )}
            </ul>
          </section>
        </div>
      </div>

      {/* Add Expense Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Log an expense">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Oat latte, groceries, train ticket…"
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount ($)"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none"
            />
            <input
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add expense</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Budgets Modal */}
      <Modal
        open={budgetOpen}
        onClose={() => setBudgetOpen(false)}
        title={`Budgets for ${format(monthDate, 'MMMM')}`}
      >
        <div className="space-y-3">
          {EXPENSE_CATEGORIES.filter((c) => c !== 'Other').map((cat) => {
            const limit = monthBudgets.find((b) => b.category === cat)?.monthly_limit ?? 200;
            return (
              <div key={cat} className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium">{cat}</span>
                <input
                  type="number"
                  min={0}
                  defaultValue={limit}
                  onBlur={(e) => upsertBudget(cat, Number(e.target.value) || 0, mKey)}
                  className="h-9 w-28 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-right text-xs outline-none"
                />
              </div>
            );
          })}
          <div className="flex justify-end pt-2">
            <Button onClick={() => setBudgetOpen(false)}>Done</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
