import { addDays, format, setHours, setMinutes, subDays } from 'date-fns';
import type {
  Book,
  Budget,
  CalendarEvent,
  Expense,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  LifeArea,
  MoodLog,
  Note,
  Profile,
  SleepLog,
  SundayReset,
  TaskItem,
  Trophy,
  VisionItem,
  WaterLog,
} from '@/types/database';

export interface PlannerDataset {
  profile: Profile;
  lifeAreas: LifeArea[];
  habits: Habit[];
  habitLogs: HabitLog[];
  events: CalendarEvent[];
  tasks: TaskItem[];
  goals: Goal[];
  journalEntries: JournalEntry[];
  moodLogs: MoodLog[];
  expenses: Expense[];
  budgets: Budget[];
  notes: Note[];
  books: Book[];
  visionItems: VisionItem[];
  waterLogs: WaterLog[];
  sleepLogs: SleepLog[];
  trophies: Trophy[];
  sundayResets: SundayReset[];
}

export function createDemoDataset(): PlannerDataset {
  const now = new Date();
  const today = format(now, 'yyyy-MM-dd');
  const mKey = format(now, 'yyyy-MM');
  const uid = 'demo-maya-user';

  const lifeAreas: LifeArea[] = [
    { id: 'la-health', user_id: uid, name: 'Health & Body', slug: 'health-body', color: '#D88062', icon: 'heart', sort_order: 1 },
    { id: 'la-mind', user_id: uid, name: 'Mind', slug: 'mind', color: '#8B7EC8', icon: 'brain', sort_order: 2 },
    { id: 'la-growth', user_id: uid, name: 'Growth', slug: 'growth', color: '#5C9E72', icon: 'sprout', sort_order: 3 },
    { id: 'la-money', user_id: uid, name: 'Money', slug: 'money', color: '#C6A256', icon: 'wallet', sort_order: 4 },
    { id: 'la-work', user_id: uid, name: 'Work & Study', slug: 'work-study', color: '#5A8FB8', icon: 'briefcase', sort_order: 5 },
    { id: 'la-social', user_id: uid, name: 'Social & Relationships', slug: 'social-relationships', color: '#C85A77', icon: 'users', sort_order: 6 },
  ];

  const habits: Habit[] = [
    { id: 'h-1', user_id: uid, life_area_id: 'la-health', title: 'Drink water', icon: 'droplets', color_key: 'blue', target_value: 8, unit: 'glasses', habit_type: 'count', streak: 28, sort_order: 1, archived: false, created_at: now.toISOString() },
    { id: 'h-2', user_id: uid, life_area_id: 'la-health', title: 'Gym / workout', icon: 'dumbbell', color_key: 'peach', target_value: 45, unit: 'min', habit_type: 'timer', streak: 12, sort_order: 2, archived: false, created_at: now.toISOString() },
    { id: 'h-3', user_id: uid, life_area_id: 'la-health', title: 'Sleep', icon: 'moon', color_key: 'lavender', target_value: 8, unit: 'hours', habit_type: 'count', streak: 3, sort_order: 3, archived: false, created_at: now.toISOString() },
    { id: 'h-4', user_id: uid, life_area_id: 'la-mind', title: 'Meditation', icon: 'wind', color_key: 'sage', target_value: 10, unit: 'min', habit_type: 'timer', streak: 17, sort_order: 4, archived: false, created_at: now.toISOString() },
    { id: 'h-5', user_id: uid, life_area_id: 'la-growth', title: 'Read', icon: 'book-open', color_key: 'tan', target_value: 20, unit: 'pages', habit_type: 'count', streak: 10, sort_order: 5, archived: false, created_at: now.toISOString() },
    { id: 'h-6', user_id: uid, life_area_id: 'la-work', title: 'Deep work', icon: 'laptop', color_key: 'steel', target_value: 120, unit: 'min', habit_type: 'timer', streak: 16, sort_order: 6, archived: false, created_at: now.toISOString() },
    { id: 'h-7', user_id: uid, life_area_id: 'la-health', title: 'Skincare AM', icon: 'sun', color_key: 'salmon', target_value: 1, unit: '', habit_type: 'check', streak: 47, sort_order: 7, archived: false, created_at: now.toISOString() },
    { id: 'h-8', user_id: uid, life_area_id: 'la-health', title: 'Skincare PM', icon: 'sparkles', color_key: 'blush', target_value: 1, unit: '', habit_type: 'check', streak: 9, sort_order: 8, archived: false, created_at: now.toISOString() },
    { id: 'h-9', user_id: uid, life_area_id: 'la-money', title: 'No-spend day', icon: 'piggy-bank', color_key: 'mint', target_value: 1, unit: '', habit_type: 'check', streak: 2, sort_order: 9, archived: false, created_at: now.toISOString() },
    { id: 'h-10', user_id: uid, life_area_id: 'la-social', title: 'Call family', icon: 'phone', color_key: 'rose', target_value: 1, unit: '', habit_type: 'check', streak: 5, sort_order: 10, archived: false, created_at: now.toISOString() },
    { id: 'h-11', user_id: uid, life_area_id: 'la-health', title: 'Steps', icon: 'footprints', color_key: 'leaf', target_value: 8000, unit: 'steps', habit_type: 'count', streak: 8, sort_order: 11, archived: false, created_at: now.toISOString() },
    { id: 'h-12', user_id: uid, life_area_id: 'la-mind', title: 'Journaling', icon: 'pen-line', color_key: 'amber', target_value: 10, unit: 'min', habit_type: 'timer', streak: 6, sort_order: 12, archived: false, created_at: now.toISOString() },
    { id: 'h-13', user_id: uid, life_area_id: 'la-growth', title: 'Learn a language', icon: 'languages', color_key: 'periwinkle', target_value: 15, unit: 'min', habit_type: 'timer', streak: 4, sort_order: 13, archived: false, created_at: now.toISOString() },
    { id: 'h-14', user_id: uid, life_area_id: 'la-work', title: 'Clean 10 minutes', icon: 'home', color_key: 'stone', target_value: 10, unit: 'min', habit_type: 'timer', streak: 3, sort_order: 14, archived: false, created_at: now.toISOString() },
  ];

  const habitLogs: HabitLog[] = [
    { id: 'hl-1', user_id: uid, habit_id: 'h-1', log_date: today, value: 5, completed: false, completed_at: null },
    { id: 'hl-3', user_id: uid, habit_id: 'h-3', log_date: today, value: 8, completed: true, completed_at: now.toISOString() },
    { id: 'hl-4', user_id: uid, habit_id: 'h-4', log_date: today, value: 10, completed: true, completed_at: now.toISOString() },
    { id: 'hl-5', user_id: uid, habit_id: 'h-5', log_date: today, value: 8, completed: false, completed_at: null },
    { id: 'hl-6', user_id: uid, habit_id: 'h-6', log_date: today, value: 45, completed: false, completed_at: null },
    { id: 'hl-7', user_id: uid, habit_id: 'h-7', log_date: today, value: 1, completed: true, completed_at: now.toISOString() },
  ];

  // Seed historical habit logs for the consistency heatmap
  for (let d = 1; d <= 60; d++) {
    const dayStr = format(subDays(now, d), 'yyyy-MM-dd');
    const count = (d * 7) % 5 === 0 ? 1 : 3 + (d % 5);
    for (let i = 0; i < count; i++) {
      habitLogs.push({
        id: `hl-hist-${d}-${i}`,
        user_id: uid,
        habit_id: habits[i % habits.length].id,
        log_date: dayStr,
        value: habits[i % habits.length].target_value,
        completed: true,
        completed_at: subDays(now, d).toISOString(),
      });
    }
  }

  const mkTime = (dayOffset: number, hour: number, minute = 0) =>
    setMinutes(setHours(addDays(now, dayOffset), hour), minute).toISOString();

  const events: CalendarEvent[] = [
    { id: 'ev-1', user_id: uid, title: 'Morning yoga', start_at: mkTime(0, 7, 0), end_at: mkTime(0, 7, 45), all_day: false, color: 'terracotta', recurrence: 'weekly', notes: 'Gentle flow on the mat', life_area_id: 'la-health' },
    { id: 'ev-2', user_id: uid, title: 'Team stand-up', start_at: mkTime(0, 9, 30), end_at: mkTime(0, 10, 0), all_day: false, color: 'slate', recurrence: 'daily', notes: 'Quick sync with product', life_area_id: 'la-work' },
    { id: 'ev-3', user_id: uid, title: 'Deep work block', start_at: mkTime(0, 10, 0), end_at: mkTime(0, 12, 0), all_day: false, color: 'steel', recurrence: 'none', notes: 'Design system polish', life_area_id: 'la-work' },
    { id: 'ev-4', user_id: uid, title: 'Lunch with Sofia', start_at: mkTime(1, 13, 0), end_at: mkTime(1, 14, 0), all_day: false, color: 'rose', recurrence: 'none', notes: 'Corner bakery', life_area_id: 'la-social' },
    { id: 'ev-5', user_id: uid, title: 'Design review', start_at: mkTime(1, 15, 0), end_at: mkTime(1, 16, 0), all_day: false, color: 'steel', recurrence: 'none', notes: '', life_area_id: 'la-work' },
    { id: 'ev-6', user_id: uid, title: 'Gym — legs', start_at: mkTime(0, 18, 0), end_at: mkTime(0, 19, 0), all_day: false, color: 'terracotta', recurrence: 'none', notes: '', life_area_id: 'la-health' },
    { id: 'ev-7', user_id: uid, title: 'Dentist', start_at: mkTime(2, 16, 30), end_at: mkTime(2, 17, 15), all_day: false, color: 'terracotta', recurrence: 'none', notes: 'Annual check-up', life_area_id: 'la-health' },
    { id: 'ev-8', user_id: uid, title: "Sofia's birthday", start_at: mkTime(3, 0, 0), end_at: mkTime(3, 23, 59), all_day: true, color: 'rose', recurrence: 'none', notes: 'Bring flowers', life_area_id: 'la-social' },
    { id: 'ev-9', user_id: uid, title: 'Farmers market', start_at: mkTime(3, 10, 0), end_at: mkTime(3, 11, 30), all_day: false, color: 'amber', recurrence: 'weekly', notes: 'Sourdough and berries', life_area_id: 'la-health' },
  ];

  const tasks: TaskItem[] = [
    { id: 't-1', user_id: uid, title: 'Finish the portfolio case study', due_date: today, completed: false, is_top_three: true, life_area_id: 'la-work', sort_order: 1, created_at: now.toISOString() },
    { id: 't-2', user_id: uid, title: 'Book flights to Lisbon', due_date: today, completed: true, is_top_three: true, life_area_id: 'la-growth', sort_order: 2, created_at: now.toISOString() },
    { id: 't-3', user_id: uid, title: 'Prep slides for Thursday', due_date: today, completed: false, is_top_three: true, life_area_id: 'la-work', sort_order: 3, created_at: now.toISOString() },
    { id: 't-4', user_id: uid, title: 'Send invoice to Studio North', due_date: today, completed: false, is_top_three: false, life_area_id: 'la-money', sort_order: 4, created_at: now.toISOString() },
  ];

  const goals: Goal[] = [
    {
      id: 'g-1',
      user_id: uid,
      life_area_id: 'la-mind',
      title: 'Meditate 100 times',
      why: 'A quieter mind, one breath at a time.',
      icon: 'wind',
      year: 2027,
      deadline: '2027-12-31',
      measure_type: 'habit',
      target_value: 100,
      current_value: 60,
      unit: 'sessions',
      linked_habit_id: 'h-4',
      achieved: false,
      created_at: now.toISOString(),
      milestones: [],
    },
    {
      id: 'g-2',
      user_id: uid,
      life_area_id: 'la-growth',
      title: 'Read 24 books',
      why: 'Less scrolling, more stories.',
      icon: 'book-open',
      year: 2027,
      deadline: '2027-12-31',
      measure_type: 'number',
      target_value: 24,
      current_value: 12,
      unit: 'books',
      linked_habit_id: null,
      achieved: false,
      created_at: now.toISOString(),
      milestones: [],
    },
    {
      id: 'g-3',
      user_id: uid,
      life_area_id: 'la-work',
      title: 'Launch my design newsletter',
      why: 'Share what I learn, build in public.',
      icon: 'pen-line',
      year: 2027,
      deadline: '2027-06-30',
      measure_type: 'milestones',
      target_value: 5,
      current_value: 2,
      unit: 'milestones',
      linked_habit_id: null,
      achieved: false,
      created_at: now.toISOString(),
      milestones: [
        { id: 'm-1', user_id: uid, goal_id: 'g-3', title: 'Pick a name', completed: true, sort_order: 1 },
        { id: 'm-2', user_id: uid, goal_id: 'g-3', title: 'Write 3 draft issues', completed: true, sort_order: 2 },
        { id: 'm-3', user_id: uid, goal_id: 'g-3', title: 'Design the template', completed: false, sort_order: 3 },
        { id: 'm-4', user_id: uid, goal_id: 'g-3', title: 'Tell 20 friends', completed: false, sort_order: 4 },
        { id: 'm-5', user_id: uid, goal_id: 'g-3', title: 'Hit send on Issue #1', completed: false, sort_order: 5 },
      ],
    },
    {
      id: 'g-4',
      user_id: uid,
      life_area_id: 'la-growth',
      title: 'Hold a 20-minute conversation in Spanish',
      why: 'To talk properly with abuela.',
      icon: 'languages',
      year: 2027,
      deadline: '2027-10-01',
      measure_type: 'number',
      target_value: 100,
      current_value: 41.7,
      unit: 'hours',
      linked_habit_id: 'h-13',
      achieved: false,
      created_at: now.toISOString(),
      milestones: [],
    },
    {
      id: 'g-5',
      user_id: uid,
      life_area_id: 'la-money',
      title: 'Save a $6,000 safety net',
      why: 'Calm money, calm sleep.',
      icon: 'wallet',
      year: 2027,
      deadline: '2027-12-31',
      measure_type: 'number',
      target_value: 6000,
      current_value: 3900,
      unit: '$',
      linked_habit_id: null,
      achieved: false,
      created_at: now.toISOString(),
      milestones: [],
    },
    {
      id: 'g-6',
      user_id: uid,
      life_area_id: 'la-health',
      title: 'Run a half marathon',
      why: 'To prove to myself I can.',
      icon: 'footprints',
      year: 2027,
      deadline: '2027-09-15',
      measure_type: 'milestones',
      target_value: 4,
      current_value: 2,
      unit: 'milestones',
      linked_habit_id: null,
      achieved: false,
      created_at: now.toISOString(),
      milestones: [
        { id: 'm-6', user_id: uid, goal_id: 'g-6', title: 'Run 5k without stopping', completed: true, sort_order: 1 },
        { id: 'm-7', user_id: uid, goal_id: 'g-6', title: 'Run a 10k race', completed: true, sort_order: 2 },
        { id: 'm-8', user_id: uid, goal_id: 'g-6', title: 'Complete 16k long run', completed: false, sort_order: 3 },
        { id: 'm-9', user_id: uid, goal_id: 'g-6', title: 'Cross the finish line', completed: false, sort_order: 4 },
      ],
    },
  ];

  const journalEntries: JournalEntry[] = [
    {
      id: 'j-1',
      user_id: uid,
      entry_date: format(subDays(now, 1), 'yyyy-MM-dd'),
      mood: 4,
      energy: 75,
      good_things: ['Morning light on the kitchen table', 'Finished two chapters before lunch', 'Quiet evening walk'],
      content: 'Felt surprisingly grounded today. Keeping mornings phone-free for the first 30 minutes makes the whole day feel less rushed.',
      created_at: subDays(now, 1).toISOString(),
    },
    {
      id: 'j-2',
      user_id: uid,
      entry_date: format(subDays(now, 3), 'yyyy-MM-dd'),
      mood: 5,
      energy: 86,
      good_things: ['Coffee with Sofia', 'Hit a 10k personal best', 'Cooked pasta from scratch'],
      content: 'One of those days I want to bottle up. Slow, warm, and full of good conversation.',
      created_at: subDays(now, 3).toISOString(),
    },
  ];

  const moodLogs: MoodLog[] = Array.from({ length: 14 }, (_, i) => ({
    id: `ml-${i}`,
    user_id: uid,
    log_date: format(subDays(now, i + 1), 'yyyy-MM-dd'),
    mood: [4, 5, 4, 3, 4, 5, 2, 4, 4, 5, 3, 4, 4, 5][i],
    energy: [74, 86, 68, 55, 72, 88, 42, 70, 76, 84, 60, 75, 78, 82][i],
  }));

  const budgets: Budget[] = [
    { id: 'b-1', user_id: uid, category: 'Bills', monthly_limit: 850, month_key: mKey },
    { id: 'b-2', user_id: uid, category: 'Food & Drink', monthly_limit: 350, month_key: mKey },
    { id: 'b-3', user_id: uid, category: 'Shopping', monthly_limit: 200, month_key: mKey },
    { id: 'b-4', user_id: uid, category: 'Fun', monthly_limit: 150, month_key: mKey },
    { id: 'b-5', user_id: uid, category: 'Transport', monthly_limit: 120, month_key: mKey },
    { id: 'b-6', user_id: uid, category: 'Health', monthly_limit: 100, month_key: mKey },
  ];

  const expenses: Expense[] = [
    { id: 'ex-1', user_id: uid, title: 'Apartment rent & utilities', amount: 850.1, category: 'Bills', expense_date: format(subDays(now, 10), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-2', user_id: uid, title: 'Weekly groceries', amount: 112.4, category: 'Food & Drink', expense_date: format(subDays(now, 6), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-3', user_id: uid, title: 'Oat latte & croissant', amount: 11.5, category: 'Food & Drink', expense_date: format(subDays(now, 3), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-4', user_id: uid, title: 'Dinner with Sofia', amount: 54.0, category: 'Food & Drink', expense_date: format(subDays(now, 2), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-5', user_id: uid, title: 'Linen notebook & pens', amount: 34.89, category: 'Shopping', expense_date: format(subDays(now, 5), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-6', user_id: uid, title: 'Winter scarf', amount: 55.0, category: 'Shopping', expense_date: format(subDays(now, 8), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-7', user_id: uid, title: 'Indie cinema tickets', amount: 32.5, category: 'Fun', expense_date: format(subDays(now, 4), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-8', user_id: uid, title: 'Train pass top-up', amount: 44.28, category: 'Transport', expense_date: format(subDays(now, 7), 'yyyy-MM-dd'), notes: '' },
    { id: 'ex-9', user_id: uid, title: 'Vitamins & tea', amount: 30.4, category: 'Health', expense_date: format(subDays(now, 1), 'yyyy-MM-dd'), notes: '' },
  ];

  const notes: Note[] = [
    {
      id: 'n-1',
      user_id: uid,
      title: 'Lisbon trip ideas',
      content: '- Pastéis de Belém early, before the queue\n- Tram 28 at sunset\n- LX Factory on Sunday\n- Day trip to Sintra',
      life_area_id: 'la-social',
      pinned: true,
      created_at: subDays(now, 8).toISOString(),
      updated_at: subDays(now, 2).toISOString(),
    },
    {
      id: 'n-2',
      user_id: uid,
      title: 'Morning routine v3',
      content: 'Water -> stretch 5m -> coffee outside -> 10m meditation before opening laptop.',
      life_area_id: 'la-health',
      pinned: true,
      created_at: subDays(now, 12).toISOString(),
      updated_at: subDays(now, 1).toISOString(),
    },
    {
      id: 'n-3',
      user_id: uid,
      title: 'Books to read next',
      content: '- The Creative Act\n- Four Thousand Weeks\n- Braiding Sweetgrass\n- Piranesi',
      life_area_id: 'la-growth',
      pinned: false,
      created_at: subDays(now, 5).toISOString(),
      updated_at: subDays(now, 5).toISOString(),
    },
    {
      id: 'n-4',
      user_id: uid,
      title: 'Newsletter topics',
      content: '1. How I plan a calm week\n2. Designing interfaces that feel like paper\n3. Why tiny habits beat big resolutions',
      life_area_id: 'la-work',
      pinned: false,
      created_at: subDays(now, 3).toISOString(),
      updated_at: subDays(now, 3).toISOString(),
    },
  ];

  const books: Book[] = [
    { id: 'bk-1', user_id: uid, title: 'Tomorrow, and Tomorrow, and Tomorrow', author: 'Gabrielle Zevin', status: 'reading', total_pages: 416, current_page: 268, cover_color: '#43698A', spine_color: '#43698A', finished_at: null, created_at: now.toISOString() },
    { id: 'bk-2', user_id: uid, title: 'Four Thousand Weeks', author: 'Oliver Burkeman', status: 'reading', total_pages: 288, current_page: 74, cover_color: '#C79B46', spine_color: '#C79B46', finished_at: null, created_at: now.toISOString() },
    { id: 'bk-3', user_id: uid, title: 'Piranesi', author: 'Susanna Clarke', status: 'finished', total_pages: 272, current_page: 272, cover_color: '#5B5082', spine_color: '#5B5082', finished_at: '2026-11-12', created_at: now.toISOString() },
    { id: 'bk-4', user_id: uid, title: 'Wintering', author: 'Katherine May', status: 'finished', total_pages: 256, current_page: 256, cover_color: '#6C94B8', spine_color: '#6C94B8', finished_at: '2026-10-04', created_at: now.toISOString() },
    { id: 'bk-5', user_id: uid, title: 'The Song of Achilles', author: 'Madeline Miller', status: 'finished', total_pages: 378, current_page: 378, cover_color: '#3D7E6E', spine_color: '#3D7E6E', finished_at: '2026-09-19', created_at: now.toISOString() },
    { id: 'bk-6', user_id: uid, title: 'Circe', author: 'Madeline Miller', status: 'finished', total_pages: 400, current_page: 400, cover_color: '#B5624E', spine_color: '#B5624E', finished_at: '2026-08-22', created_at: now.toISOString() },
    { id: 'bk-7', user_id: uid, title: 'Deep Work', author: 'Cal Newport', status: 'finished', total_pages: 304, current_page: 304, cover_color: '#495C78', spine_color: '#495C78', finished_at: '2026-07-11', created_at: now.toISOString() },
    { id: 'bk-8', user_id: uid, title: 'Braiding Sweetgrass', author: 'Robin Wall Kimmerer', status: 'finished', total_pages: 408, current_page: 408, cover_color: '#4F7A5A', spine_color: '#4F7A5A', finished_at: '2026-06-05', created_at: now.toISOString() },
    { id: 'bk-9', user_id: uid, title: 'The Creative Act', author: 'Rick Rubin', status: 'want', total_pages: 432, current_page: 0, cover_color: '#C7A97C', spine_color: '#C7A97C', finished_at: null, created_at: now.toISOString() },
    { id: 'bk-10', user_id: uid, title: 'Station Eleven', author: 'Emily St. John Mandel', status: 'want', total_pages: 352, current_page: 0, cover_color: '#7A6394', spine_color: '#7A6394', finished_at: null, created_at: now.toISOString() },
  ];

  const visionItems: VisionItem[] = [
    { id: 'v-1', user_id: uid, kind: 'image', title: 'Sea', caption: 'Slow summers by the sea', image_url: null, preset_key: 'sunset-sea', rotation: -2.2, sort_order: 1 },
    { id: 'v-2', user_id: uid, kind: 'image', title: 'Dolomites', caption: 'Hike the Dolomites', image_url: null, preset_key: 'mountains', rotation: 1.8, sort_order: 2 },
    { id: 'v-3', user_id: uid, kind: 'image', title: 'Lisbon', caption: 'Lisbon in spring', image_url: null, preset_key: 'lisbon', rotation: -1.4, sort_order: 3 },
    { id: 'v-4', user_id: uid, kind: 'quote', title: '2027: calm, strong, free.', caption: '', image_url: null, preset_key: null, rotation: 0.8, sort_order: 4 },
    { id: 'v-5', user_id: uid, kind: 'image', title: 'Home', caption: 'A calm sunlit room', image_url: null, preset_key: 'sunlit-plant', rotation: 2.0, sort_order: 5 },
    { id: 'v-6', user_id: uid, kind: 'image', title: 'Cabin', caption: 'Ten days off the grid', image_url: null, preset_key: 'night-cabin', rotation: -1.6, sort_order: 6 },
    { id: 'v-7', user_id: uid, kind: 'image', title: 'Marathon', caption: 'Cross the finish line', image_url: null, preset_key: 'finish-line', rotation: 1.5, sort_order: 7 },
  ];

  const waterLogs: WaterLog[] = [
    { id: 'w-1', user_id: uid, log_date: today, glasses: 5, goal: 8 },
  ];

  const sleepLogs: SleepLog[] = Array.from({ length: 7 }, (_, i) => ({
    id: `sl-${i}`,
    user_id: uid,
    log_date: format(subDays(now, i), 'yyyy-MM-dd'),
    hours: [8, 7.5, 8.5, 6.5, 8, 7.5, 8][i],
  }));

  const trophies: Trophy[] = [
    { id: 'tr-1', user_id: uid, trophy_key: 'first_bloom', title: 'First bloom', description: 'Complete your very first habit', unlocked_at: subDays(now, 45).toISOString() },
    { id: 'tr-2', user_id: uid, trophy_key: 'week_streak', title: 'One whole week', description: 'Keep a 7-day streak going', unlocked_at: subDays(now, 38).toISOString() },
    { id: 'tr-3', user_id: uid, trophy_key: 'level_5', title: 'Taking root', description: 'Reach level 5', unlocked_at: subDays(now, 20).toISOString() },
  ];

  const profile: Profile = {
    id: uid,
    display_name: 'Maya',
    avatar_url: null,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    accent_color: 'green',
    theme: 'light',
    scene_mode: 'auto',
    water_goal: 8,
    sleep_goal: 8,
    week_start_day: 1,
    xp: 1840,
    level: 9,
    streak: 47,
    last_active_date: today,
    onboarding_completed: true,
    created_at: subDays(now, 60).toISOString(),
  };

  return {
    profile,
    lifeAreas,
    habits,
    habitLogs,
    events,
    tasks,
    goals,
    journalEntries,
    moodLogs,
    expenses,
    budgets,
    notes,
    books,
    visionItems,
    waterLogs,
    sleepLogs,
    trophies,
    sundayResets: [],
  };
}
