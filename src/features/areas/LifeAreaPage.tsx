import { useParams, Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { HabitIcon } from '@/components/ui/HabitIcon';

export function LifeAreaPage() {
  const { slug } = useParams<{ slug: string }>();
  const { dataset } = usePlannerData();
  const area = dataset.lifeAreas.find((a) => a.slug === slug) ?? dataset.lifeAreas[0];

  if (!area) {
    return (
      <div className="calm-card p-8 text-center text-sm text-[var(--text-secondary)]">
        No life areas found.
      </div>
    );
  }

  const habits = dataset.habits.filter((h) => h.life_area_id === area.id);
  const goals = dataset.goals.filter((g) => g.life_area_id === area.id);
  const notes = dataset.notes.filter((n) => n.life_area_id === area.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3.5">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundColor: area.color }}
        >
          <HabitIcon name={area.icon} className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Life area
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">{area.name}</h1>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <section className="calm-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif-display text-2xl">Habits ({habits.length})</h2>
            <Link to="/planner" className="text-xs text-[var(--accent-primary)] inline-flex items-center gap-1">
              Today <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-2 text-xs">
            {habits.map((h) => (
              <li
                key={h.id}
                className="flex items-center justify-between rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2"
              >
                <span className="font-medium">{h.title}</span>
                <span className="text-[var(--text-tertiary)]">{h.streak}d streak</span>
              </li>
            ))}
            {habits.length === 0 && <li className="text-[var(--text-tertiary)]">No habits here yet.</li>}
          </ul>
        </section>

        <section className="calm-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif-display text-2xl">Goals ({goals.length})</h2>
            <Link to="/goals" className="text-xs text-[var(--accent-primary)] inline-flex items-center gap-1">
              All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-2 text-xs">
            {goals.map((g) => (
              <li
                key={g.id}
                className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2"
              >
                <p className="font-medium">{g.title}</p>
                {g.why && <p className="mt-0.5 text-[11px] italic text-[var(--text-secondary)]">{g.why}</p>}
              </li>
            ))}
            {goals.length === 0 && <li className="text-[var(--text-tertiary)]">No goals here yet.</li>}
          </ul>
        </section>

        <section className="calm-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif-display text-2xl">Notes ({notes.length})</h2>
            <Link to="/notes" className="text-xs text-[var(--accent-primary)] inline-flex items-center gap-1">
              All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-2 text-xs">
            {notes.map((n) => (
              <li
                key={n.id}
                className="rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2"
              >
                <p className="font-medium">{n.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                  {n.content}
                </p>
              </li>
            ))}
            {notes.length === 0 && <li className="text-[var(--text-tertiary)]">No notes here yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
