import {
  format,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
} from 'date-fns';
import type { ActiveScene, SceneMode } from './config';

export function todayIso(date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function monthKey(date = new Date()): string {
  return format(date, 'yyyy-MM');
}

export function getGreeting(name: string, date = new Date()): string {
  const hour = date.getHours();
  const cleanName = name.trim() || 'Friend';
  if (hour >= 5 && hour < 12) return `Good morning, ${cleanName}`;
  if (hour >= 12 && hour < 17) return `Good afternoon, ${cleanName}`;
  if (hour >= 17 && hour < 22) return `Good evening, ${cleanName}`;
  return `Still up, ${cleanName}`;
}

export function resolveSceneMode(mode: SceneMode, date = new Date()): ActiveScene {
  if (mode !== 'auto') return mode;
  const hour = date.getHours();
  if (hour >= 5 && hour < 9) return 'sunrise';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

export function formatHeroDate(date = new Date()): string {
  return format(date, 'EEEE d MMMM');
}

export function getWeekDays(anchor: Date, weekStartsOn: 0 | 1 = 1): Date[] {
  const start = startOfWeek(anchor, { weekStartsOn });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatWeekRange(anchor: Date, weekStartsOn: 0 | 1 = 1): string {
  const start = startOfWeek(anchor, { weekStartsOn });
  const end = endOfWeek(anchor, { weekStartsOn });
  return `${format(start, 'd MMM')} – ${format(end, 'd MMM')}`;
}

export function getMonthGridDays(anchor: Date, weekStartsOn: 0 | 1 = 1): Date[] {
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, { weekStartsOn });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn });
  return eachDayOfInterval({ start: gridStart, end: gridEnd });
}

export function formatHoursMinutes(hours: number): string {
  const whole = Math.floor(hours);
  const mins = Math.round((hours - whole) * 60);
  if (mins === 0) return `${whole}h`;
  return `${whole}h ${mins}m`;
}

export { isSameDay, parseISO, format, addDays, startOfWeek, endOfWeek };
