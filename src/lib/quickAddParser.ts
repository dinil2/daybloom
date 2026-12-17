import { addDays, format, nextDay, setHours, setMinutes } from 'date-fns';

export type ParsedItemKind = 'event' | 'task' | 'expense' | 'habit';

export interface ParsedQuickAddItem {
  id: string;
  raw: string;
  kind: ParsedItemKind;
  title: string;
  subtitle: string;
  // Event fields
  startAt?: string;
  endAt?: string;
  color?: string;
  // Task fields
  dueDate?: string | null;
  // Expense fields
  amount?: number;
  category?: string;
  expenseDate?: string;
  // Habit fields
  habitHint?: string;
  habitDelta?: number;
  habitUnit?: string;
}

const WEEKDAY_MAP: Record<string, 0 | 1 | 2 | 3 | 4 | 5 | 6> = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  thurs: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

function resolveDateMention(text: string, now: Date): { date: Date | null; cleaned: string; label: string } {
  let cleaned = text;
  let found: Date | null = null;
  let label = '';

  if (/\btoday\b/i.test(cleaned)) {
    found = now;
    label = 'Today';
    cleaned = cleaned.replace(/\btoday\b/gi, '');
  } else if (/\btomorrow\b/i.test(cleaned)) {
    found = addDays(now, 1);
    label = 'Tomorrow';
    cleaned = cleaned.replace(/\btomorrow\b/gi, '');
  } else {
    const dayRegex = /\b(sunday|sun|monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thu|friday|fri|saturday|sat)\b/i;
    const match = cleaned.match(dayRegex);
    if (match) {
      const targetDay = WEEKDAY_MAP[match[1].toLowerCase()];
      found = nextDay(now, targetDay);
      label = format(found, 'EEE d MMM');
      cleaned = cleaned.replace(dayRegex, '');
    }
  }

  return { date: found, cleaned: cleaned.replace(/\s+/g, ' ').trim(), label };
}

function resolveTimeMention(text: string): { hour: number; minute: number; cleaned: string; label: string } | null {
  const timeRegex = /\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i;
  const match = text.match(timeRegex);
  if (!match) return null;

  let hour = parseInt(match[1], 10);
  const minute = match[2] ? parseInt(match[2], 10) : 0;
  const meridiem = match[3].toLowerCase();

  if (meridiem === 'pm' && hour < 12) hour += 12;
  if (meridiem === 'am' && hour === 12) hour = 0;

  const cleaned = text.replace(timeRegex, '').replace(/\bat\b\s*$/i, '').replace(/\s+/g, ' ').trim();
  const label = `${match[1]}${match[2] ? `:${match[2]}` : ''} ${meridiem}`;
  return { hour, minute, cleaned, label };
}

function guessExpenseCategory(title: string): string {
  const lower = title.toLowerCase();
  if (/coffee|latte|lunch|dinner|grocer|food|breakfast|tea|pizza|snack|takeaway/.test(lower)) return 'Food & Drink';
  if (/uber|train|bus|gas|fuel|parking|flight|taxi|metro/.test(lower)) return 'Transport';
  if (/rent|electric|water bill|phone|internet|wifi|subscription|bill/.test(lower)) return 'Bills';
  if (/gym|pharmacy|doctor|dentist|medicine|vitamin/.test(lower)) return 'Health';
  if (/cinema|movie|concert|game|bar|ticket|museum/.test(lower)) return 'Fun';
  if (/shoes|shirt|amazon|book|gift|present|clothes/.test(lower)) return 'Shopping';
  return 'Other';
}

export function parseQuickAddInput(input: string, now = new Date()): ParsedQuickAddItem[] {
  const segments = input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return segments.map((raw, index) => {
    const id = `qa-${index}-${raw.slice(0, 12)}`;

    // 1. Expense detection: $amount or amount$
    const moneyMatch = raw.match(/(?:\$\s*(\d+(?:\.\d{1,2})?))|(?:(\d+(?:\.\d{1,2})?)\s*(?:usd|\$))/i);
    if (moneyMatch) {
      const amount = parseFloat(moneyMatch[1] || moneyMatch[2]);
      const title = raw
        .replace(moneyMatch[0], '')
        .replace(/\s+/g, ' ')
        .trim() || 'Expense';
      const category = guessExpenseCategory(title);
      return {
        id,
        raw,
        kind: 'expense',
        title: title.charAt(0).toUpperCase() + title.slice(1),
        subtitle: `$${amount.toFixed(amount % 1 === 0 ? 0 : 2)} · ${category}`,
        amount,
        category,
        expenseDate: format(now, 'yyyy-MM-dd'),
      };
    }

    // 2. Habit log detection: "drank 2 glasses", "read 12 pages", "meditated 10 min", "walked 5000 steps"
    const waterMatch = raw.match(/\b(?:drank|drink|water)\s+(\d+)\s*(?:glass(?:es)?|cups?)?\b/i);
    if (waterMatch) {
      const delta = parseInt(waterMatch[1], 10);
      return {
        id,
        raw,
        kind: 'habit',
        title: `Drink water (+${delta})`,
        subtitle: `Logs ${delta} ${delta === 1 ? 'glass' : 'glasses'} to Water & Habits`,
        habitHint: 'water',
        habitDelta: delta,
        habitUnit: 'glasses',
      };
    }

    const readMatch = raw.match(/\b(?:read)\s+(\d+)\s*(?:pages?|p)\b/i);
    if (readMatch) {
      const delta = parseInt(readMatch[1], 10);
      return {
        id,
        raw,
        kind: 'habit',
        title: `Read (+${delta} pages)`,
        subtitle: `Logs ${delta} pages to Read habit`,
        habitHint: 'read',
        habitDelta: delta,
        habitUnit: 'pages',
      };
    }

    const meditateMatch = raw.match(/\b(?:meditat(?:ed|e|ion))\s+(\d+)\s*(?:m|min|mins|minutes?)?\b/i);
    if (meditateMatch) {
      const delta = parseInt(meditateMatch[1], 10);
      return {
        id,
        raw,
        kind: 'habit',
        title: `Meditation (+${delta} min)`,
        subtitle: `Logs ${delta} min to Meditation habit`,
        habitHint: 'meditation',
        habitDelta: delta,
        habitUnit: 'min',
      };
    }

    const stepsMatch = raw.match(/\b(?:walked|steps?)\s+(\d+)\s*(?:steps?)?\b/i);
    if (stepsMatch) {
      const delta = parseInt(stepsMatch[1], 10);
      return {
        id,
        raw,
        kind: 'habit',
        title: `Steps (+${delta.toLocaleString()})`,
        subtitle: `Logs ${delta.toLocaleString()} steps to Steps habit`,
        habitHint: 'steps',
        habitDelta: delta,
        habitUnit: 'steps',
      };
    }

    // 3. Time mention -> Calendar Event
    const timeInfo = resolveTimeMention(raw);
    const dateInfo = resolveDateMention(timeInfo ? timeInfo.cleaned : raw, now);

    if (timeInfo) {
      const baseDate = dateInfo.date ?? now;
      const start = setMinutes(setHours(baseDate, timeInfo.hour), timeInfo.minute);
      const end = new Date(start.getTime() + 60 * 60 * 1000);
      const cleanTitle = dateInfo.cleaned || 'Event';
      const capitalized = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
      const color = /gym|yoga|run|workout/.test(cleanTitle.toLowerCase())
        ? 'terracotta'
        : /dinner|lunch|coffee|sofia|mom|friend/.test(cleanTitle.toLowerCase())
          ? 'rose'
          : 'steel';

      return {
        id,
        raw,
        kind: 'event',
        title: capitalized,
        subtitle: `${dateInfo.label || 'Today'} · ${timeInfo.label}`,
        startAt: start.toISOString(),
        endAt: end.toISOString(),
        color,
      };
    }

    // 4. Fallback -> Task (with optional due date)
    const cleanTitle = dateInfo.cleaned || raw;
    const capitalized = cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1);
    return {
      id,
      raw,
      kind: 'task',
      title: capitalized,
      subtitle: dateInfo.date ? `Due ${dateInfo.label}` : 'No date — goes to your task list',
      dueDate: dateInfo.date ? format(dateInfo.date, 'yyyy-MM-dd') : null,
    };
  });
}
