import type { AccentColor, SceneMode, ThemeMode } from '@/lib/config';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  timezone: string;
  accent_color: AccentColor;
  theme: ThemeMode;
  scene_mode: SceneMode;
  water_goal: number;
  sleep_goal: number;
  week_start_day: 0 | 1;
  xp: number;
  level: number;
  streak: number;
  last_active_date: string | null;
  onboarding_completed: boolean;
  created_at: string;
}

export interface LifeArea {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  color: string;
  icon: string;
  sort_order: number;
}

export interface Habit {
  id: string;
  user_id: string;
  life_area_id: string | null;
  title: string;
  icon: string;
  color_key: string;
  target_value: number;
  unit: string;
  habit_type: 'check' | 'count' | 'timer';
  streak: number;
  sort_order: number;
  archived: boolean;
  created_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  log_date: string;
  value: number;
  completed: boolean;
  completed_at: string | null;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  title: string;
  start_at: string;
  end_at: string;
  all_day: boolean;
  color: string;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  notes: string;
  life_area_id: string | null;
}

export interface TaskItem {
  id: string;
  user_id: string;
  title: string;
  due_date: string | null;
  completed: boolean;
  is_top_three: boolean;
  life_area_id: string | null;
  sort_order: number;
  created_at: string;
}

export interface Milestone {
  id: string;
  user_id: string;
  goal_id: string;
  title: string;
  completed: boolean;
  sort_order: number;
}

export interface Goal {
  id: string;
  user_id: string;
  life_area_id: string | null;
  title: string;
  why: string;
  icon: string;
  year: number;
  deadline: string | null;
  measure_type: 'milestones' | 'number' | 'habit';
  target_value: number;
  current_value: number;
  unit: string;
  linked_habit_id: string | null;
  achieved: boolean;
  created_at: string;
  milestones?: Milestone[];
}

export interface JournalEntry {
  id: string;
  user_id: string;
  entry_date: string;
  mood: number | null;
  energy: number | null;
  good_things: string[];
  content: string;
  created_at: string;
}

export interface MoodLog {
  id: string;
  user_id: string;
  log_date: string;
  mood: number;
  energy: number;
}

export interface Expense {
  id: string;
  user_id: string;
  title: string;
  amount: number;
  category: string;
  expense_date: string;
  notes: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: number;
  month_key: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  life_area_id: string | null;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  status: 'reading' | 'finished' | 'want';
  total_pages: number;
  current_page: number;
  cover_color: string;
  spine_color: string;
  finished_at: string | null;
  created_at: string;
}

export interface VisionItem {
  id: string;
  user_id: string;
  kind: 'image' | 'quote';
  title: string;
  caption: string;
  image_url: string | null;
  preset_key: string | null;
  rotation: number;
  sort_order: number;
}

export interface WaterLog {
  id: string;
  user_id: string;
  log_date: string;
  glasses: number;
  goal: number;
}

export interface SleepLog {
  id: string;
  user_id: string;
  log_date: string;
  hours: number;
}

export interface FocusSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  completed: boolean;
  session_type: 'forest' | 'breathe' | 'habit';
  habit_id: string | null;
  started_at: string;
  ended_at: string | null;
}

export interface Trophy {
  id: string;
  user_id: string;
  trophy_key: string;
  title: string;
  description: string;
  unlocked_at: string;
}

export interface SundayReset {
  id: string;
  user_id: string;
  week_start: string;
  went_well: string;
  brain_dump: string;
  next_week_priorities: string[];
  intention: string;
  completed_at: string | null;
}
