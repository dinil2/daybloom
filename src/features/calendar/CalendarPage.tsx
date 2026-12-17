import React, { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  addMonths,
  addWeeks,
  differenceInMinutes,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  setHours,
  setMinutes,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Repeat, Trash2 } from 'lucide-react';
import { EVENT_COLORS } from '@/lib/config';
import { formatWeekRange, getMonthGridDays, getWeekDays } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { CalendarEvent } from '@/types/database';

type CalendarView = 'month' | 'week' | 'day' | 'plan';

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 am -> 10 pm
const HOUR_HEIGHT = 56; // px per hour

interface ExpandedEvent extends CalendarEvent {
  instanceStart: Date;
  instanceEnd: Date;
}

function expandRecurringEvents(events: CalendarEvent[], days: Date[]): ExpandedEvent[] {
  const out: ExpandedEvent[] = [];
  for (const ev of events) {
    const start = new Date(ev.start_at);
    const end = new Date(ev.end_at);
    if (Number.isNaN(start.getTime())) continue;
    const durationMs = Math.max(15 * 60 * 1000, end.getTime() - start.getTime());

    for (const day of days) {
      let matches = false;
      if (isSameDay(start, day)) {
        matches = true;
      } else if (ev.recurrence === 'daily' && day >= start) {
        matches = true;
      } else if (ev.recurrence === 'weekly' && day >= start && day.getDay() === start.getDay()) {
        matches = true;
      } else if (ev.recurrence === 'monthly' && day >= start && day.getDate() === start.getDate()) {
        matches = true;
      }

      if (matches) {
        const instStart = setMinutes(setHours(day, start.getHours()), start.getMinutes());
        const instEnd = new Date(instStart.getTime() + durationMs);
        out.push({ ...ev, instanceStart: instStart, instanceEnd: instEnd });
      }
    }
  }
  return out;
}

export function CalendarPage() {
  const { dataset, addEvent, updateEvent, deleteEvent } = usePlannerData();
  const weekStartsOn = dataset.profile.week_start_day ?? 1;

  const [view, setView] = useState<CalendarView>(() =>
    typeof window !== 'undefined' && window.innerWidth < 640 ? 'day' : 'week'
  );
  const [anchor, setAnchor] = useState<Date>(() => new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);

  // Event form state
  const [title, setTitle] = useState('');
  const [dateStr, setDateStr] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [allDay, setAllDay] = useState(false);
  const [color, setColor] = useState('terracotta');
  const [recurrence, setRecurrence] = useState<CalendarEvent['recurrence']>('none');
  const [notes, setNotes] = useState('');

  // Resize drag state
  const [resizing, setResizing] = useState<{ id: string; startY: number; origEnd: Date } | null>(
    null
  );

  const visibleDays = useMemo(() => {
    if (view === 'day') return [anchor];
    if (view === 'month') return getMonthGridDays(anchor, weekStartsOn);
    return getWeekDays(anchor, weekStartsOn);
  }, [anchor, view, weekStartsOn]);

  const expanded = useMemo(
    () => expandRecurringEvents(dataset.events, visibleDays),
    [dataset.events, visibleDays]
  );

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e: PointerEvent) => {
      const deltaPx = e.clientY - resizing.startY;
      const deltaMins = Math.round((deltaPx / HOUR_HEIGHT) * 60 / 15) * 15;
      const ev = dataset.events.find((x) => x.id === resizing.id);
      if (!ev) return;
      const start = parseISO(ev.start_at);
      const nextEnd = new Date(
        Math.max(start.getTime() + 30 * 60 * 1000, resizing.origEnd.getTime() + deltaMins * 60000)
      );
      updateEvent(resizing.id, { end_at: nextEnd.toISOString() });
    };
    const onUp = () => setResizing(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [resizing, dataset.events, updateEvent]);

  function openCreateModal(day: Date, hour = 9) {
    setEditing(null);
    setTitle('');
    setDateStr(format(day, 'yyyy-MM-dd'));
    setStartTime(`${String(hour).padStart(2, '0')}:00`);
    setEndTime(`${String(Math.min(23, hour + 1)).padStart(2, '0')}:00`);
    setAllDay(false);
    setColor('terracotta');
    setRecurrence('none');
    setNotes('');
    setModalOpen(true);
  }

  function openEditModal(ev: CalendarEvent) {
    const start = parseISO(ev.start_at);
    const end = parseISO(ev.end_at);
    setEditing(ev);
    setTitle(ev.title);
    setDateStr(format(start, 'yyyy-MM-dd'));
    setStartTime(format(start, 'HH:mm'));
    setEndTime(format(end, 'HH:mm'));
    setAllDay(ev.all_day);
    setColor(ev.color);
    setRecurrence(ev.recurrence);
    setNotes(ev.notes || '');
    setModalOpen(true);
  }

  async function handleSaveEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const [sh, sm] = startTime.split(':').map(Number);
    const [eh, em] = endTime.split(':').map(Number);
    const base = parseISO(dateStr);
    const startAt = setMinutes(setHours(base, allDay ? 0 : sh), allDay ? 0 : sm);
    const endAt = setMinutes(setHours(base, allDay ? 23 : eh), allDay ? 59 : em);

    const payload = {
      title: title.trim(),
      start_at: startAt.toISOString(),
      end_at:
        endAt > startAt ? endAt.toISOString() : new Date(startAt.getTime() + 3600000).toISOString(),
      all_day: allDay,
      color,
      recurrence,
      notes,
      life_area_id: null,
    };

    if (editing) {
      await updateEvent(editing.id, payload);
    } else {
      await addEvent(payload);
    }
    setModalOpen(false);
  }

  function handleDropOnSlot(e: React.DragEvent, day: Date, hour: number) {
    e.preventDefault();
    const evId = e.dataTransfer.getData('text/event-id');
    const ev = dataset.events.find((x) => x.id === evId);
    if (!ev) return;
    const oldStart = parseISO(ev.start_at);
    const oldEnd = parseISO(ev.end_at);
    const dur = Math.max(30 * 60000, oldEnd.getTime() - oldStart.getTime());
    const nextStart = setMinutes(setHours(day, hour), 0);
    const nextEnd = new Date(nextStart.getTime() + dur);
    updateEvent(ev.id, { start_at: nextStart.toISOString(), end_at: nextEnd.toISOString() });
  }

  function navigate(dir: -1 | 1) {
    if (view === 'month') setAnchor((d) => (dir === 1 ? addMonths(d, 1) : subMonths(d, 1)));
    else if (view === 'day') setAnchor((d) => (dir === 1 ? addDays(d, 1) : subDays(d, 1)));
    else setAnchor((d) => (dir === 1 ? addWeeks(d, 1) : subWeeks(d, 1)));
  }

  const now = new Date();
  const nowMinutesFrom6 = (now.getHours() - 6) * 60 + now.getMinutes();
  const nowTopPx = (nowMinutesFrom6 / 60) * HOUR_HEIGHT;

  const headerTitle =
    view === 'month'
      ? format(anchor, 'MMMM yyyy')
      : view === 'day'
        ? format(anchor, 'EEEE d MMM')
        : formatWeekRange(anchor, weekStartsOn);

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-primary)]">
          {headerTitle}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Previous"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setAnchor(new Date())}
              className="px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Next"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
            {(['month', 'week', 'day', 'plan'] as CalendarView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className="rounded-full px-3 py-1 text-xs font-medium capitalize transition"
                style={{
                  backgroundColor: view === v ? 'var(--bg-surface-elevated)' : 'transparent',
                  color: view === v ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: view === v ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                {v}
              </button>
            ))}
          </div>

          <Button size="sm" onClick={() => openCreateModal(anchor)}>
            <Plus className="h-3.5 w-3.5" />
            New event
          </Button>
        </div>
      </div>

      {/* WEEK OR DAY TIME GRID */}
      {(view === 'week' || view === 'day') && (
        <div className="calm-card overflow-hidden">
          {/* Day Headers */}
          <div
            className="grid border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            style={{
              gridTemplateColumns: `56px repeat(${visibleDays.length}, minmax(0, 1fr))`,
            }}
          >
            <div className="p-2" />
            {visibleDays.map((day) => {
              const isToday = isSameDay(day, now);
              const dayCount = expanded.filter((e) => isSameDay(e.instanceStart, day)).length;
              return (
                <div
                  key={day.toISOString()}
                  className="flex flex-col items-center border-l border-[var(--border-subtle)] py-3"
                >
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                    {format(day, 'EEE')}
                  </span>
                  <span
                    className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: isToday ? 'var(--accent-primary)' : 'transparent',
                      color: isToday ? '#FFFFFF' : 'var(--text-primary)',
                    }}
                  >
                    {format(day, 'd')}
                  </span>
                  <div className="mt-1 flex gap-0.5">
                    {Array.from({ length: Math.min(5, dayCount) }).map((_, i) => (
                      <span
                        key={i}
                        className="h-1 w-1 rounded-full bg-[var(--nav-active-bg)]"
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* All-day Row */}
          <div
            className="grid border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40"
            style={{
              gridTemplateColumns: `56px repeat(${visibleDays.length}, minmax(0, 1fr))`,
            }}
          >
            <div className="flex items-center justify-end pr-2 text-[10px] text-[var(--text-tertiary)]">
              all day
            </div>
            {visibleDays.map((day) => {
              const allDayEvs = expanded.filter(
                (e) => e.all_day && isSameDay(e.instanceStart, day)
              );
              return (
                <div
                  key={day.toISOString()}
                  className="min-h-[32px] space-y-1 border-l border-[var(--border-subtle)] p-1"
                >
                  {allDayEvs.map((ev) => {
                    const col = EVENT_COLORS[ev.color] ?? EVENT_COLORS.rose;
                    return (
                      <button
                        key={`${ev.id}-${day.toISOString()}`}
                        type="button"
                        onClick={() => openEditModal(ev)}
                        className="w-full truncate rounded-lg px-2 py-0.5 text-left text-[11px] font-medium"
                        style={{ backgroundColor: col.bg, color: col.text }}
                      >
                        {ev.title}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Scrollable Hour Grid */}
          <div className="max-h-[68vh] overflow-y-auto">
            <div
              className="relative grid"
              style={{
                gridTemplateColumns: `56px repeat(${visibleDays.length}, minmax(0, 1fr))`,
                height: HOURS.length * HOUR_HEIGHT,
              }}
            >
              {/* Time labels */}
              <div className="relative">
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="pr-2 text-right text-[10px] text-[var(--text-tertiary)]"
                    style={{ height: HOUR_HEIGHT }}
                  >
                    <span className="-mt-1.5 inline-block">
                      {h === 12 ? '12 pm' : h > 12 ? `${h - 12} pm` : `${h} am`}
                    </span>
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {visibleDays.map((day) => {
                const isToday = isSameDay(day, now);
                const dayTimed = expanded.filter(
                  (e) => !e.all_day && isSameDay(e.instanceStart, day)
                );

                return (
                  <div
                    key={day.toISOString()}
                    className="relative border-l border-[var(--border-subtle)]"
                  >
                    {/* Clickable & droppable hour slots */}
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        onClick={() => openCreateModal(day, h)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropOnSlot(e, day, h)}
                        className="border-b border-[var(--border-subtle)]/60 transition-colors hover:bg-[var(--accent-primary-soft)]/30"
                        style={{ height: HOUR_HEIGHT }}
                      />
                    ))}

                    {/* Red "Now" Line */}
                    {isToday && nowTopPx >= 0 && nowTopPx <= HOURS.length * HOUR_HEIGHT && (
                      <div
                        className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                        style={{ top: nowTopPx }}
                      >
                        <span className="-ml-1.5 h-2.5 w-2.5 rounded-full bg-[#D85A6A]" />
                        <span className="h-[1.5px] flex-1 bg-[#D85A6A]" />
                      </div>
                    )}

                    {/* Event Blocks */}
                    {dayTimed.map((ev) => {
                      const minsFrom6 =
                        (ev.instanceStart.getHours() - 6) * 60 + ev.instanceStart.getMinutes();
                      const durMins = Math.max(
                        30,
                        differenceInMinutes(ev.instanceEnd, ev.instanceStart)
                      );
                      const top = (minsFrom6 / 60) * HOUR_HEIGHT;
                      const height = Math.max(26, (durMins / 60) * HOUR_HEIGHT - 2);
                      const col = EVENT_COLORS[ev.color] ?? EVENT_COLORS.steel;

                      return (
                        <div
                          key={`${ev.id}-${day.toISOString()}`}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('text/event-id', ev.id)}
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(ev);
                          }}
                          className="group absolute inset-x-1 z-10 cursor-pointer overflow-hidden rounded-xl px-2.5 py-1.5 shadow-sm transition-shadow hover:shadow-md"
                          style={{
                            top,
                            height,
                            backgroundColor: col.bg,
                            color: col.text,
                          }}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <p className="truncate text-xs font-medium leading-tight">{ev.title}</p>
                            {ev.recurrence !== 'none' && <Repeat className="h-3 w-3 shrink-0 opacity-75" />}
                          </div>
                          {height > 36 && (
                            <p className="mt-0.5 text-[10px] opacity-85">
                              {format(ev.instanceStart, 'h:mm a')} – {format(ev.instanceEnd, 'h:mm a')}
                            </p>
                          )}
                          {/* Bottom Resize Handle */}
                          <div
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setResizing({
                                id: ev.id,
                                startY: e.clientY,
                                origEnd: parseISO(ev.end_at),
                              });
                            }}
                            className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize opacity-0 transition group-hover:opacity-100"
                          />
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MONTH VIEW */}
      {view === 'month' && (
        <div className="calm-card overflow-hidden">
          <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] py-2 text-center text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            {visibleDays.slice(0, 7).map((d) => (
              <div key={d.toISOString()}>{format(d, 'EEE')}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {visibleDays.map((day) => {
              const inMonth = isSameMonth(day, anchor);
              const isToday = isSameDay(day, now);
              const evs = expanded.filter((e) => isSameDay(e.instanceStart, day));
              return (
                <div
                  key={day.toISOString()}
                  onClick={() => openCreateModal(day)}
                  className="min-h-[96px] cursor-pointer border-b border-r border-[var(--border-subtle)] p-1.5 transition hover:bg-[var(--bg-surface-subtle)]/50"
                  style={{ opacity: inMonth ? 1 : 0.45 }}
                >
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: isToday ? 'var(--accent-primary)' : 'transparent',
                      color: isToday ? '#FFFFFF' : 'var(--text-primary)',
                    }}
                  >
                    {format(day, 'd')}
                  </span>
                  <div className="mt-1 space-y-1">
                    {evs.slice(0, 3).map((ev) => {
                      const col = EVENT_COLORS[ev.color] ?? EVENT_COLORS.steel;
                      return (
                        <button
                          key={`${ev.id}-${day.toISOString()}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(ev);
                          }}
                          className="block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[10px] font-medium"
                          style={{ backgroundColor: col.bg, color: col.text }}
                        >
                          {ev.title}
                        </button>
                      );
                    })}
                    {evs.length > 3 && (
                      <span className="block text-[10px] text-[var(--text-tertiary)]">
                        +{evs.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PLAN (AGENDA) VIEW */}
      {view === 'plan' && (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleDays.map((day) => {
            const evs = expanded
              .filter((e) => isSameDay(e.instanceStart, day))
              .sort((a, b) => a.instanceStart.getTime() - b.instanceStart.getTime());
            return (
              <div key={day.toISOString()} className="calm-card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-serif-display text-2xl">{format(day, 'EEEE d MMM')}</h2>
                  <button
                    type="button"
                    onClick={() => openCreateModal(day)}
                    className="text-xs text-[var(--accent-primary)] hover:underline"
                  >
                    + Add
                  </button>
                </div>
                {evs.length === 0 ? (
                  <p className="text-xs text-[var(--text-tertiary)]">Nothing scheduled.</p>
                ) : (
                  <ul className="space-y-2">
                    {evs.map((ev) => {
                      const col = EVENT_COLORS[ev.color] ?? EVENT_COLORS.steel;
                      return (
                        <li key={`${ev.id}-${day.toISOString()}`}>
                          <button
                            type="button"
                            onClick={() => openEditModal(ev)}
                            className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 py-2.5 text-left transition hover:border-[var(--border-strong)]"
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: col.bg }}
                              />
                              <span className="text-sm font-medium">{ev.title}</span>
                            </span>
                            <span className="text-xs text-[var(--text-secondary)]">
                              {ev.all_day ? 'All day' : format(ev.instanceStart, 'h:mm a')}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit event' : 'New event'}
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Lunch with Sofia"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Date
              </label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Start
              </label>
              <input
                type="time"
                disabled={allDay}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none disabled:opacity-40"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                End
              </label>
              <input
                type="time"
                disabled={allDay}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs outline-none disabled:opacity-40"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              All day
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--text-secondary)]">Repeat</span>
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as CalendarEvent['recurrence'])}
                className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs outline-none"
              >
                <option value="none">Never</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(EVENT_COLORS).map(([key, c]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setColor(key)}
                  title={c.label}
                  className="h-7 w-7 rounded-full border-2 transition"
                  style={{
                    backgroundColor: c.bg,
                    borderColor: color === key ? 'var(--text-primary)' : 'transparent',
                    transform: color === key ? 'scale(1.12)' : 'scale(1)',
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional details…"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-[#C84B4B]"
                onClick={() => {
                  deleteEvent(editing.id);
                  setModalOpen(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save' : 'Create event'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
