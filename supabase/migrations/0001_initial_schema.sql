-- ============================================================================
-- [APP NAME] — Complete Initial Schema, RLS Policies, Triggers & Storage
-- Run this entire file in the Supabase SQL Editor (Project: jmyjdqldertlldczylbk)
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Friend',
  avatar_url text,
  timezone text not null default 'UTC',
  accent_color text not null default 'green' check (accent_color in ('green', 'rose')),
  theme text not null default 'light' check (theme in ('light', 'dark', 'auto')),
  scene_mode text not null default 'auto' check (scene_mode in ('auto', 'sunrise', 'day', 'sunset', 'night')),
  water_goal integer not null default 8 check (water_goal between 1 and 24),
  sleep_goal numeric(3,1) not null default 8.0 check (sleep_goal between 4.0 and 12.0),
  week_start_day integer not null default 1 check (week_start_day in (0, 1)),
  xp integer not null default 0,
  level integer not null default 1,
  streak integer not null default 0,
  last_active_date date,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. LIFE AREAS
-- ----------------------------------------------------------------------------
create table if not exists public.life_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null,
  color text not null default '#D88062',
  icon text not null default 'sparkles',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, slug)
);
create index if not exists idx_life_areas_user on public.life_areas(user_id);
alter table public.life_areas enable row level security;
create policy "life_areas_all_own" on public.life_areas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3. HABITS & HABIT LOGS
-- ----------------------------------------------------------------------------
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  life_area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  icon text not null default 'sparkles',
  color_key text not null default 'sage',
  target_value numeric(10,2) not null default 1,
  unit text not null default '',
  habit_type text not null default 'check' check (habit_type in ('check', 'count', 'timer')),
  streak integer not null default 0,
  sort_order integer not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_habits_user on public.habits(user_id, archived, sort_order);
alter table public.habits enable row level security;
create policy "habits_all_own" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  log_date date not null,
  value numeric(10,2) not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (habit_id, log_date)
);
create index if not exists idx_habit_logs_user_date on public.habit_logs(user_id, log_date);
alter table public.habit_logs enable row level security;
create policy "habit_logs_all_own" on public.habit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 4. CALENDAR EVENTS
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  all_day boolean not null default false,
  color text not null default 'terracotta',
  recurrence text not null default 'none' check (recurrence in ('none', 'daily', 'weekly', 'monthly')),
  notes text default '',
  life_area_id uuid references public.life_areas(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_events_user_start on public.events(user_id, start_at);
alter table public.events enable row level security;
create policy "events_all_own" on public.events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 5. TASKS
-- ----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date,
  completed boolean not null default false,
  is_top_three boolean not null default false,
  life_area_id uuid references public.life_areas(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_tasks_user_due on public.tasks(user_id, due_date, completed);
alter table public.tasks enable row level security;
create policy "tasks_all_own" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 6. GOALS & MILESTONES
-- ----------------------------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  life_area_id uuid references public.life_areas(id) on delete set null,
  title text not null,
  why text default '',
  icon text not null default 'target',
  year integer not null default extract(year from now())::int,
  deadline date,
  measure_type text not null default 'milestones' check (measure_type in ('milestones', 'number', 'habit')),
  target_value numeric(12,2) not null default 100,
  current_value numeric(12,2) not null default 0,
  unit text not null default '',
  linked_habit_id uuid references public.habits(id) on delete set null,
  achieved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_goals_user_year on public.goals(user_id, year);
alter table public.goals enable row level security;
create policy "goals_all_own" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_milestones_goal on public.milestones(goal_id, sort_order);
alter table public.milestones enable row level security;
create policy "milestones_all_own" on public.milestones
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 7. JOURNAL ENTRIES & MOOD LOGS
-- ----------------------------------------------------------------------------
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  mood integer check (mood between 1 and 5),
  energy integer check (energy between 1 and 100),
  good_things jsonb not null default '["", "", ""]'::jsonb,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);
create index if not exists idx_journal_user_date on public.journal_entries(user_id, entry_date desc);
alter table public.journal_entries enable row level security;
create policy "journal_entries_all_own" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.mood_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  mood integer not null check (mood between 1 and 5),
  energy integer not null default 60 check (energy between 0 and 100),
  created_at timestamptz not null default now(),
  unique (user_id, log_date)
);
create index if not exists idx_mood_logs_user_date on public.mood_logs(user_id, log_date desc);
alter table public.mood_logs enable row level security;
create policy "mood_logs_all_own" on public.mood_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 8. EXPENSES & BUDGETS
-- ----------------------------------------------------------------------------
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null check (amount >= 0),
  category text not null default 'Food & Drink',
  expense_date date not null default current_date,
  notes text default '',
  created_at timestamptz not null default now()
);
create index if not exists idx_expenses_user_date on public.expenses(user_id, expense_date desc);
alter table public.expenses enable row level security;
create policy "expenses_all_own" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric(12,2) not null check (monthly_limit >= 0),
  month_key text not null, -- YYYY-MM
  created_at timestamptz not null default now(),
  unique (user_id, category, month_key)
);
create index if not exists idx_budgets_user_month on public.budgets(user_id, month_key);
alter table public.budgets enable row level security;
create policy "budgets_all_own" on public.budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 9. NOTES
-- ----------------------------------------------------------------------------
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null default '',
  life_area_id uuid references public.life_areas(id) on delete set null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notes_user_pinned on public.notes(user_id, pinned desc, updated_at desc);
alter table public.notes enable row level security;
create policy "notes_all_own" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 10. BOOKS (LIBRARY)
-- ----------------------------------------------------------------------------
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  author text not null default '',
  status text not null default 'want' check (status in ('reading', 'finished', 'want')),
  total_pages integer not null default 300 check (total_pages > 0),
  current_page integer not null default 0 check (current_page >= 0),
  cover_color text not null default '#486882',
  spine_color text not null default '#486882',
  finished_at date,
  created_at timestamptz not null default now()
);
create index if not exists idx_books_user_status on public.books(user_id, status);
alter table public.books enable row level security;
create policy "books_all_own" on public.books
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 11. VISION BOARD
-- ----------------------------------------------------------------------------
create table if not exists public.vision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'image' check (kind in ('image', 'quote')),
  title text not null default '',
  caption text not null default '',
  image_url text,
  preset_key text,
  rotation numeric(4,1) not null default 0,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_vision_user on public.vision_items(user_id, sort_order);
alter table public.vision_items enable row level security;
create policy "vision_items_all_own" on public.vision_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 12. WATER, SLEEP, FOCUS, TROPHIES, SUNDAY RESET
-- ----------------------------------------------------------------------------
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  glasses integer not null default 0 check (glasses >= 0),
  goal integer not null default 8 check (goal > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);
create index if not exists idx_water_logs_user_date on public.water_logs(user_id, log_date desc);
alter table public.water_logs enable row level security;
create policy "water_logs_all_own" on public.water_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  hours numeric(3,1) not null default 7.5 check (hours between 0 and 16),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);
create index if not exists idx_sleep_logs_user_date on public.sleep_logs(user_id, log_date desc);
alter table public.sleep_logs enable row level security;
create policy "sleep_logs_all_own" on public.sleep_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  duration_minutes integer not null default 25,
  completed boolean not null default false,
  session_type text not null default 'forest' check (session_type in ('forest', 'breathe', 'habit')),
  habit_id uuid references public.habits(id) on delete set null,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
create index if not exists idx_focus_sessions_user on public.focus_sessions(user_id, started_at desc);
alter table public.focus_sessions enable row level security;
create policy "focus_sessions_all_own" on public.focus_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.trophies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trophy_key text not null,
  title text not null,
  description text not null default '',
  unlocked_at timestamptz not null default now(),
  unique (user_id, trophy_key)
);
create index if not exists idx_trophies_user on public.trophies(user_id);
alter table public.trophies enable row level security;
create policy "trophies_all_own" on public.trophies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.sunday_resets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  went_well text not null default '',
  brain_dump text not null default '',
  next_week_priorities jsonb not null default '[]'::jsonb,
  intention text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);
create index if not exists idx_sunday_resets_user on public.sunday_resets(user_id, week_start desc);
alter table public.sunday_resets enable row level security;
create policy "sunday_resets_all_own" on public.sunday_resets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 13. NEW USER TRIGGER (PROFILE + DEFAULT LIFE AREAS + STARTER HABITS)
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  v_name text;
  v_health uuid;
  v_mind uuid;
  v_growth uuid;
  v_money uuid;
  v_work uuid;
  v_social uuid;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(new.email, 'Friend'), '@', 1)
  );

  insert into public.profiles (id, display_name)
  values (new.id, initcap(v_name))
  on conflict (id) do nothing;

  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Health & Body', 'health-body', '#D88062', 'heart', 1) returning id into v_health;
  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Mind', 'mind', '#8B7EC8', 'brain', 2) returning id into v_mind;
  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Growth', 'growth', '#5C9E72', 'sprout', 3) returning id into v_growth;
  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Money', 'money', '#C6A256', 'wallet', 4) returning id into v_money;
  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Work & Study', 'work-study', '#5A8FB8', 'briefcase', 5) returning id into v_work;
  insert into public.life_areas (user_id, name, slug, color, icon, sort_order) values
    (new.id, 'Social & Relationships', 'social-relationships', '#C85A77', 'users', 6) returning id into v_social;

  insert into public.habits (user_id, life_area_id, title, icon, color_key, target_value, unit, habit_type, sort_order) values
    (new.id, v_health, 'Drink water', 'droplets', 'blue', 8, 'glasses', 'count', 1),
    (new.id, v_health, 'Gym / workout', 'dumbbell', 'peach', 45, 'min', 'timer', 2),
    (new.id, v_health, 'Sleep', 'moon', 'lavender', 8, 'hours', 'count', 3),
    (new.id, v_mind,   'Meditation', 'wind', 'sage', 10, 'min', 'timer', 4),
    (new.id, v_growth, 'Read', 'book-open', 'tan', 20, 'pages', 'count', 5),
    (new.id, v_work,   'Deep work', 'laptop', 'steel', 120, 'min', 'timer', 6),
    (new.id, v_health, 'Skincare AM', 'sun', 'salmon', 1, '', 'check', 7),
    (new.id, v_health, 'Skincare PM', 'sparkles', 'blush', 1, '', 'check', 8),
    (new.id, v_money,  'No-spend day', 'piggy-bank', 'mint', 1, '', 'check', 9),
    (new.id, v_social, 'Call family', 'phone', 'rose', 1, '', 'check', 10),
    (new.id, v_health, 'Steps', 'footprints', 'leaf', 8000, 'steps', 'count', 11),
    (new.id, v_mind,   'Journaling', 'pen-line', 'amber', 10, 'min', 'timer', 12),
    (new.id, v_growth, 'Learn a language', 'languages', 'periwinkle', 15, 'min', 'timer', 13),
    (new.id, v_work,   'Clean 10 minutes', 'home', 'stone', 10, 'min', 'timer', 14);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 14. STORAGE BUCKETS & POLICIES (AVATARS & VISION BOARD)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('vision-board', 'vision-board', true)
on conflict (id) do nothing;

create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatars_user_write" on storage.objects
  for insert with check (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_user_update" on storage.objects
  for update using (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_user_delete" on storage.objects
  for delete using (
    bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "vision_user_read" on storage.objects
  for select using (bucket_id = 'vision-board');

create policy "vision_user_write" on storage.objects
  for insert with check (
    bucket_id = 'vision-board' and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "vision_user_delete" on storage.objects
  for delete using (
    bucket_id = 'vision-board' and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ----------------------------------------------------------------------------
-- 15. ROLE GRANTS (REQUIRED FOR AUTHENTICATED ACCESS UNDER RLS)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
