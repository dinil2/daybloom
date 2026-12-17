export interface LevelInfo {
  level: number;
  name: string;
  nextName: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
  xpToNext: number;
}

export const LEVEL_NAMES = [
  'Seedling',
  'Sprout',
  'Clover',
  'Meadow',
  'Sapling',
  'Grove',
  'Glade',
  'Woodland',
  'Orchard',
  'Forest',
  'Wildwood',
  'Sanctuary',
];

export const XP_REWARDS = {
  habitComplete: 20,
  waterGlass: 5,
  milestoneComplete: 40,
  taskComplete: 10,
  journalEntry: 25,
  focusSession: 30,
  sundayReset: 50,
} as const;

export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  // Gentle quadratic curve: L2=100, L3=250, L4=450, ..., L10=2250
  return Math.round(50 * (level - 1) * level * 0.5 + 50 * (level - 1));
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (level < 50 && safeXp >= xpRequiredForLevel(level + 1)) {
    level += 1;
  }
  const currentThreshold = xpRequiredForLevel(level);
  const nextThreshold = xpRequiredForLevel(level + 1);
  const span = Math.max(1, nextThreshold - currentThreshold);
  const into = safeXp - currentThreshold;
  const name = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
  const nextName = LEVEL_NAMES[Math.min(level, LEVEL_NAMES.length - 1)];

  return {
    level,
    name,
    nextName,
    currentLevelXp: into,
    nextLevelXp: span,
    progress: Math.min(1, into / span),
    xpToNext: Math.max(0, nextThreshold - safeXp),
  };
}

export interface TrophyDefinition {
  key: string;
  title: string;
  description: string;
}

export const TROPHY_DEFINITIONS: TrophyDefinition[] = [
  { key: 'first_bloom', title: 'First bloom', description: 'Complete your very first habit' },
  { key: 'hydrated', title: 'Well watered', description: 'Reach your daily water goal' },
  { key: 'week_streak', title: 'One whole week', description: 'Keep a 7-day streak going' },
  { key: 'level_5', title: 'Taking root', description: 'Reach level 5' },
  { key: 'level_10', title: 'A whole forest', description: 'Reach level 10' },
  { key: 'milestone_mover', title: 'Step by step', description: 'Complete a goal milestone' },
  { key: 'sunday_calm', title: 'Gentle closer', description: 'Complete a Sunday reset' },
];

export function calculateStreak(datesDesc: string[], referenceDate: string): number {
  if (datesDesc.length === 0) return 0;
  const unique = Array.from(new Set(datesDesc)).sort((a, b) => (a < b ? 1 : -1));
  let streak = 0;
  let cursor = new Date(`${referenceDate}T12:00:00`);

  // If today isn't logged yet, check starting from yesterday
  if (unique[0] !== referenceDate) {
    cursor.setDate(cursor.getDate() - 1);
    const yesterday = cursor.toISOString().slice(0, 10);
    if (unique[0] !== yesterday) return 0;
  }

  const dateSet = new Set(unique);
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (dateSet.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}
