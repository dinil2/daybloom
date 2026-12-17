import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { format, isSameDay } from 'date-fns';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { EVENT_COLORS } from '@/lib/config';
import { todayIso } from '@/lib/date';

export function TodayScheduleAndTasks() {
  const { dataset, toggleTask, addTask } = usePlannerData();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const now = new Date();
  const today = todayIso(now);

  const topTasks = dataset.tasks.filter((t) => t.is_top_three || t.due_date === today).slice(0, 5);
  const todayEvents = dataset.events
    .filter((e) => {
      const start = new Date(e.start_at);
      const end = new Date(e.end_at);
      if (Number.isNaN(start.getTime())) return false;
      if (isSameDay(start, now) || format(start, 'yyyy-MM-dd') === today) return true;
      if (!Number.isNaN(end.getTime()) && start <= now && end >= now) return true;
      if (e.recurrence === 'daily' && start <= now) return true;
      if (e.recurrence === 'weekly' && start <= now && start.getDay() === now.getDay()) return true;
      if (e.recurrence === 'monthly' && start <= now && start.getDate() === now.getDate()) return true;
      return false;
    })
    .sort((a, b) => {
      if (a.all_day && !b.all_day) return -1;
      if (!a.all_day && b.all_day) return 1;
      return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
    });

  // Position along 7am -> 10pm (15 hours)
  const hourNow = now.getHours() + now.getMinutes() / 60;
  const nowPct = Math.min(96, Math.max(4, ((hourNow - 7) / 15) * 100));

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await addTask({ title: newTaskTitle.trim(), due_date: today, is_top_three: true });
    setNewTaskTitle('');
  }

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Top 3 Today Checklist */}
      <section className="calm-card flex flex-col justify-between p-5 lg:col-span-4">
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl text-[var(--text-primary)]">Top 3 today</h2>
            <span className="text-xs text-[var(--text-tertiary)]">
              {topTasks.filter((t) => t.completed).length}/{topTasks.length}
            </span>
          </div>

          <ul className="mt-4 space-y-2.5">
            {topTasks.map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="group flex w-full items-center gap-3 rounded-2xl px-2 py-1.5 text-left transition hover:bg-[var(--bg-surface-subtle)]"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all duration-200"
                    style={{
                      borderColor: task.completed ? 'var(--accent-primary)' : 'var(--border-strong)',
                      backgroundColor: task.completed ? 'var(--accent-primary)' : 'transparent',
                      color: '#FFFFFF',
                    }}
                  >
                    {task.completed && <Check className="h-3 w-3" strokeWidth={2.6} />}
                  </span>
                  <span className="relative flex-1 text-sm leading-snug">
                    <span
                      className="transition-colors duration-300"
                      style={{
                        color: task.completed ? 'var(--text-tertiary)' : 'var(--text-primary)',
                      }}
                    >
                      {task.title}
                    </span>
                    <span
                      className="pointer-events-none absolute left-0 top-1/2 h-[1.5px] bg-[var(--text-tertiary)] transition-all duration-300 ease-out"
                      style={{ width: task.completed ? '100%' : '0%' }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleAddTask} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a gentle priority…"
            className="h-9 flex-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-xs outline-none focus:border-[var(--accent-primary)]"
          />
          <button
            type="submit"
            aria-label="Add task"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--accent-primary)] hover:text-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* Today's Schedule Drawn Over a Time-of-Day Sky Gradient */}
      <section className="relative overflow-hidden rounded-[28px] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] lg:col-span-8">
        {/* Continuous Horizontal Day-to-Night Sky Gradient */}
        <div
          className="relative flex min-h-[218px] flex-col justify-between p-5"
          style={{
            background:
              'linear-gradient(90deg, #98CBEB 0%, #C8E4F5 30%, #F4DFBD 60%, #9E6887 82%, #2B2D5C 100%)',
          }}
        >
          {/* Subtle rolling hills silhouette along bottom */}
          <svg
            viewBox="0 0 800 54"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full"
            aria-hidden="true"
          >
            <path
              d="M0 24 Q200 6 420 26 T800 18 L800 54 L0 54 Z"
              fill="#2B4B3A"
              fillOpacity="0.34"
            />
          </svg>

          {/* Header */}
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <h2 className="font-serif-display text-2xl leading-none text-[#1D2A44]">
                Today&apos;s schedule
              </h2>
              <p className="mt-1 text-xs text-[#1D2A44]/70">
                {todayEvents.length} {todayEvents.length === 1 ? 'event' : 'events'} on your timeline
              </p>
            </div>
            <Link
              to="/calendar"
              className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1.5 text-xs font-medium text-[#1D2A44] backdrop-blur-md transition hover:bg-white"
            >
              Open day
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Event Bubbles Positioned Along the Day Sky */}
          <div className="relative z-10 my-4 min-h-[78px]">
            {/* Current Time Vertical Line */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-white/80"
              style={{ left: `${nowPct}%` }}
            >
              <span className="absolute -left-[3.5px] -top-1 h-2 w-2 rounded-full bg-white shadow" />
            </div>

            {todayEvents.length === 0 ? (
              <div className="flex h-16 items-center justify-center">
                <span className="rounded-full bg-white/70 px-4 py-1.5 text-xs text-[#1D2A44] backdrop-blur-md">
                  An open sky today — press ⌘K to add an event
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {todayEvents.map((ev) => {
                  const col = EVENT_COLORS[ev.color] ?? EVENT_COLORS.steel;
                  const start = new Date(ev.start_at);
                  return (
                    <Link
                      key={ev.id}
                      to="/calendar"
                      className="flex items-center gap-2 rounded-2xl bg-white/88 px-3.5 py-2 text-xs text-[#1D2A44] shadow-sm backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: col.bg }}
                      />
                      <span className="font-medium">{ev.title}</span>
                      <span className="text-[11px] text-[#536078]">
                        {ev.all_day ? 'All day' : format(start, 'h:mm a')}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Time Axis Labels */}
          <div className="relative z-10 flex items-center justify-between text-[11px] font-medium text-white/90">
            <span>9 am</span>
            <span>Noon</span>
            <span>3 pm</span>
            <span>6 pm</span>
            <span>9 pm</span>
          </div>
        </div>
      </section>
    </div>
  );
}
