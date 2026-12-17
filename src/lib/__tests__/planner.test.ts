import { describe, expect, it } from 'vitest';
import { parseQuickAddInput } from '@/lib/quickAddParser';
import { calculateStreak, getLevelInfo, xpRequiredForLevel } from '@/lib/gamification';
import { formatHoursMinutes, getGreeting, resolveSceneMode } from '@/lib/date';

describe('parseQuickAddInput', () => {
  const fixedNow = new Date('2026-12-16T10:00:00');

  it('parses comma-separated events, expenses, tasks, and habit logs', () => {
    const items = parseQuickAddInput(
      'gym 7am tomorrow, coffee $6, call mom sunday, drank 2 glasses',
      fixedNow
    );
    expect(items).toHaveLength(4);
    expect(items[0].kind).toBe('event');
    expect(items[0].title).toBe('Gym');
    expect(items[1].kind).toBe('expense');
    expect(items[1].amount).toBe(6);
    expect(items[1].category).toBe('Food & Drink');
    expect(items[2].kind).toBe('task');
    expect(items[2].dueDate).toBeTruthy();
    expect(items[3].kind).toBe('habit');
    expect(items[3].habitHint).toBe('water');
    expect(items[3].habitDelta).toBe(2);
  });

  it('parses weekday + time into an evening event', () => {
    const [ev] = parseQuickAddInput('Dinner with Sofia Friday 7pm', fixedNow);
    expect(ev.kind).toBe('event');
    expect(ev.title).toBe('Dinner with Sofia');
    expect(ev.startAt).toBeTruthy();
  });
});

describe('gamification helpers', () => {
  it('computes levels and progress monotonically', () => {
    expect(getLevelInfo(0).level).toBe(1);
    const l10Xp = xpRequiredForLevel(10);
    const info = getLevelInfo(l10Xp);
    expect(info.level).toBe(10);
    expect(info.name).toBe('Forest');
  });

  it('calculates consecutive streaks including yesterday grace', () => {
    expect(calculateStreak(['2026-12-16', '2026-12-15', '2026-12-14'], '2026-12-16')).toBe(3);
    expect(calculateStreak(['2026-12-15', '2026-12-14'], '2026-12-16')).toBe(2);
    expect(calculateStreak(['2026-12-10'], '2026-12-16')).toBe(0);
  });
});

describe('date & scene helpers', () => {
  it('returns time-appropriate greetings and scenes', () => {
    expect(getGreeting('Maya', new Date('2026-12-16T08:00:00'))).toBe('Good morning, Maya');
    expect(getGreeting('Maya', new Date('2026-12-16T14:00:00'))).toBe('Good afternoon, Maya');
    expect(getGreeting('Maya', new Date('2026-12-16T19:00:00'))).toBe('Good evening, Maya');
    expect(getGreeting('Maya', new Date('2026-12-16T23:30:00'))).toBe('Still up, Maya');

    expect(resolveSceneMode('auto', new Date('2026-12-16T06:30:00'))).toBe('sunrise');
    expect(resolveSceneMode('auto', new Date('2026-12-16T12:00:00'))).toBe('day');
    expect(resolveSceneMode('auto', new Date('2026-12-16T18:30:00'))).toBe('sunset');
    expect(resolveSceneMode('auto', new Date('2026-12-16T22:00:00'))).toBe('night');
  });

  it('formats sleep hours cleanly', () => {
    expect(formatHoursMinutes(8)).toBe('8h');
    expect(formatHoursMinutes(7.5)).toBe('7h 30m');
  });
});
