# [APP NAME] — Design, Motion & Engineering Specification

> Neutral app name constant lives in `src/lib/config.ts` (`APP_NAME = '[APP NAME]'`) so it can be renamed in one place.

---

## 1. Visual Identity & Design Tokens

### Brand Personality
Calm, botanical, tactile "digital instrument" — soft paper-like warmth in light mode, twilight/ink sanctuary in dark mode. Editorial serif headings paired with crisp neo-grotesque UI typography, generous radii, layered soft shadows, and purposeful gentle motion.

### Typography
- **Display / Headings (`--font-serif`)**: `'Instrument Serif', 'Fraunces', Georgia, serif`
  - Hero greeting: `clamp(2rem, 3.6vw, 3rem)`, line-height `1.05`, tracking `-0.02em`, weight `400`
  - Page title ("Where you're headed", "How are you, really?", "Things worth keeping", "Close the week gently", "14 Dec – 20 Dec"): `clamp(1.85rem, 3vw, 2.5rem)`, line-height `1.1`, weight `400`
  - Card title ("Habits", "Drink water", "How do you feel?", "Library", "Sleep", "Forest", "Breathe", "Life balance"): `1.35rem` (`21.6px`), line-height `1.15`
  - Stat display ("8h", "$1,361.17", "2027", "79%"): `clamp(1.8rem, 2.8vw, 2.6rem)`, tabular numerals
- **UI / Body (`--font-ui`)**: `'Inter', 'Figtree', system-ui, -apple-system, sans-serif`
  - Body: `0.875rem` (`14px`), line-height `1.5`
  - Small / Meta: `0.75rem` (`12px`), line-height `1.4`
  - Micro / Pill: `0.6875rem` (`11px`), weight `500`
- **Mono (`--font-mono`)**: `'JetBrains Mono', ui-monospace, monospace` (keyboard shortcuts `⌘K`, timers)

### Color Tokens

#### Light Theme (Default — Sage Cream / Warm Paper)
| Token | Value | Usage |
|---|---|---|
| `--bg-page` | `#EFF2EE` | Outer canvas (pale green-grey) |
| `--bg-surface` | `#F8F6EF` | Primary cream cards & floating sidebar |
| `--bg-surface-elevated` | `#FDFBF6` | Modals, popovers, nested pills |
| `--bg-surface-subtle` | `#F1EFE7` | Inputs, muted containers |
| `--text-primary` | `#1D2A44` | Deep navy primary ink |
| `--text-secondary` | `#536078` | Muted slate labels |
| `--text-tertiary` | `#8590A3` | Captions, placeholders |
| `--border-subtle` | `rgba(29, 42, 68, 0.08)` | Hairline borders |
| `--border-strong` | `rgba(29, 42, 68, 0.16)` | Focus / active borders |
| `--nav-active-bg` | `#D88062` (soft terracotta) | Active sidebar icon tile |
| `--nav-active-pill` | `rgba(216, 128, 98, 0.14)` | Active expanded nav row |
| `--accent-green` | `#2E6F52` | Default accent (Quick add, primary CTAs) |
| `--accent-rose` | `#C85A77` | Optional rose/crimson accent |
| `--accent-terracotta` | `#C26B4B` | Warm terracotta highlight |
| `--water-blue` | `#5A8FB8` | Water glass & pour CTA |
| `--shadow-card` | `0 1px 2px rgba(29,42,68,0.04), 0 10px 28px -12px rgba(29,42,68,0.10)` | Big cards |
| `--shadow-tile-hover` | `0 12px 24px -10px rgba(29,42,68,0.16)` | Habit tile hover lift |
| `--shadow-modal` | `0 24px 64px -16px rgba(13,18,40,0.28)` | Modals & command palette |

#### Dark Theme (Night / Ink Sanctuary)
| Token | Value | Usage |
|---|---|---|
| `--bg-page` | `#111420` | Deep ink night background |
| `--bg-surface` | `#181C2B` | Primary cards & sidebar |
| `--bg-surface-elevated` | `#21263B` | Modals, inputs, popovers |
| `--bg-surface-subtle` | `#1C2133` | Nested wells |
| `--text-primary` | `#EEF1FA` | Soft moonlight text |
| `--text-secondary` | `#9CA6C2` | Secondary labels |
| `--text-tertiary` | `#697391` | Muted metadata |
| `--border-subtle` | `rgba(238, 241, 250, 0.08)` | Hairline borders |
| `--border-strong` | `rgba(238, 241, 250, 0.16)` | Focus borders |
| `--nav-active-bg` | `#B5654D` | Terracotta active icon |
| `--nav-active-pill` | `rgba(181, 101, 77, 0.22)` | Expanded active row |
| `--shadow-card` | `0 2px 6px rgba(0,0,0,0.28), 0 14px 32px -12px rgba(0,0,0,0.45)` | Cards |

### Radii & Spacing
- **Hero & Large Cards**: `28px` (`--radius-card`)
- **Floating Sidebar**: `28px`, collapsed width `68px`, expanded width `232px`
- **Habit Tiles**: `20px` (`--radius-tile`)
- **Modals / Sheets**: `24px`
- **Pills / Chips / Buttons**: `9999px`
- **Grid Gaps**: `20px` between bento cards, `12px` between habit tiles, `16px` page outer padding (`24px` desktop)

---

## 2. Screen & Module Inventory

1. **Auth & Onboarding (`/login`, `/signup`, `/reset-password`, `/onboarding`)**
   - Animated miniature hero landscape header, email/password auth, forgot password flow, first-run onboarding wizard (name, timezone, accent color, starter habits).
2. **Today Dashboard (`/`)**
   - **Hero Scene**: Full-width illustrated landscape with 4 time-of-day modes (`sunrise`, `day`, `sunset`, `night`) + `auto`, greeting (`Good morning / Good afternoon / Good evening / Still up, {name}`), date + `N of M in bloom`, streak pill (`47 days`), XP pill (`65 XP today`), and 4-way time switcher.
   - **Row 1 (2-col ~72% / 28%)**:
     - **Habits Panel**: Header, done counter, 14-node flower vine chain, `+` button, 4–5 col grid of pastel wave habit tiles + "Plant another" tile.
     - **Right Stack**: **Drink Water** (glass with ice, ticks, animated wave, pitcher pour animation, `-` button, `+ Pour a glass` CTA, goal stepper) + **How do you feel?** (5 faces with glow + energy slider).
   - **Row 2 (2-col ~36% / 64%)**:
     - **Top 3 Today**: Priority task checklist with animated SVG strikethrough + quick add.
     - **Today's Schedule**: Time-of-day sky gradient strip (`9 am`, `Noon`, `3 pm`, `6 pm`, `9 pm`), sun/moon indicator, current-time vertical line, event bubbles, "Open day" button.
   - **Row 3 (2-col ~64% / 36%)**:
     - **Library Card**: Warm wooden bookshelf with Reading Now covers, Finished spines (hover tilt), potted plant, flickering candle, sleeping black cat, framed `"N of 24 in YYYY"` plaque.
     - **Sleep Card**: Dark starry indigo card, interactive `"Drag the moon"` arc (`4h–12h` in 30m steps), status badge (`Well rested` / `Xh short of 8h`), 7-day pill bar chart.
   - **Row 4 (3-col bento)**:
     - **Forest Card**: Level name (`Seedling` -> `Sprout` -> `Sapling` -> `Grove` -> `Orchard` -> `Forest` -> `Wildwood`), animated blooming tree + focus timer (tree grows during focus, withers if aborted early), XP progress bar.
     - **Breathe Card**: Expanding/contracting organic halo (`4s in / 6s out`), duration presets (`1 min`, `3 min`, `5 min`), logs meditation minutes on completion.
     - **Life Balance Card**: Concentric 3-ring radial donut (`Body`, `Mind`, `Life`) with center average `%` + **Consistency 38-week heatmap** + mini **Goals** & **Vision board** previews.
3. **Calendar (`/calendar`)**
   - Week (default), Month, Day, and Plan views; prev/next/Today controls; all-day row; hour grid with red "now" line; color-coded blocks; click/drag to create, drag to move, drag bottom edge to resize, click to edit/delete, recurrence (`none`, `daily`, `weekly`, `monthly`). Mobile defaults to Day/3-Day view with swipe.
4. **Goals (`/goals`)**
   - `"Where you're headed"` — toggle between **Goals** (2-column cards with progress ring, quote/why, deadline, milestones with checkboxes & `+40 XP` toast, numeric/auto-habit progress) and **Year Board** (`2027` with prev/next year, grouped by Life Area). `"A new goal"` modal with icon picker, life area, year, deadline, measurement type (`Milestones` / `A number` / `Habit link`).
5. **Journal (`/journal`)**
   - `"How are you, really?"` — Today's check-in (mood faces, energy slider, Three good things, On your mind free-write), right column **Mood calendar** monthly heatmap, stats (entry count, streak, top mood), and Recent entries list.
6. **Library (`/library`)**
   - Full wooden bookshelf page: Reading Now shelf (large book covers, page progress slider/increment, bookmark ribbon), Finished shelf (illustrated spines + framed annual goal counter), Want to Read list + `"Pick my next read"` randomizer + Add Book modal.
7. **Money (`/money`)**
   - Month switcher (`December 2026`), Spent vs Budget summary + progress bar + daily spending bar chart, **No-spend days** streak & monthly grid, **Budgets** by category with horizontal progress bars (Bills, Food & Drink, Shopping, Fun, Transport, Health), **Last 6 months** comparison bar chart, Add Expense / Edit Budget modals.
8. **Vision Board (`/vision`)**
   - `"The life you're building"` — Polaroid-style cards with slight tilt, drag-to-reorder, double-click caption editing, image upload (Supabase Storage) or illustrated preset scenes, plus serif quote cards.
9. **Notes (`/notes`)**
   - `"Things worth keeping"` — Search input, life-area filter chips, pinned notes section, Markdown rendering & editor modal, masonry grid.
10. **Sunday Reset (`/sunday-reset`)**
    - `"Close the week gently"` — 5-step guided weekly review (`1. Look back` with completion ring & habit bars, `2. Clear your head` brain dump, `3. Goals` check-in, `4. Plan the week` top priorities, `5. Intention` closing word).
11. **Life Areas (`/areas/:slug`)**
    - Expandable sidebar group: Health & Body, Mind, Growth, Money, Work & Study, Social & Relationships — aggregated view of habits, goals, and notes per area.
12. **Profile & Settings (`/settings`)**
    - Edit display name, avatar upload, timezone, theme (`light`, `dark`, `auto`), accent color (`green`, `rose`), hero time-of-day override (`auto`, `sunrise`, `day`, `sunset`, `night`), daily water goal, sleep target, week start day (`Monday`/`Sunday`), change password, export all user data as JSON, delete account.
13. **Global Overlays**
    - **Quick Add Command Palette (`⌘K` / `Ctrl+K`)**: Natural-language comma-separated input (`"Dinner with Sofia Friday 7pm, coffee $6, call mom, drank 2 glasses"`) with live parsed preview chips (`Event`, `Task`, `Expense`, `Habit`), `Enter` to add all, `Esc` to close.
    - **Trophy Toast** (`Trophy unlocked: A whole forest`) & **Level-Up Celebration Modal** (particle confetti burst + `"Lovely"` button).

---

## 3. Habit Tile Color System (14 Default Habits)

| # | Habit | Life Area | Target | Light Gradient / Wave Fill | Dark Tint |
|---|---|---|---|---|---|
| 1 | Drink water | Health & Body | 8 glasses | `#EAF3FA` -> `#C5DFF2` | `rgba(90, 143, 184, 0.24)` |
| 2 | Gym / workout | Health & Body | 45 min | `#FBF0EA` -> `#F0CFC0` | `rgba(216, 128, 98, 0.22)` |
| 3 | Sleep | Health & Body | 8 hours | `#F0EEFA` -> `#CFC9EE` | `rgba(139, 126, 200, 0.24)` |
| 4 | Meditation | Mind | 10 min | `#ECF5EE` -> `#C4DFCA` | `rgba(92, 158, 114, 0.22)` |
| 5 | Read | Growth | 20 pages | `#F7F1E7` -> `#E5D2B8` | `rgba(186, 152, 108, 0.22)` |
| 6 | Deep work | Work & Study | 2 hours | `#EDF2F7` -> `#C6D5E6` | `rgba(98, 128, 168, 0.24)` |
| 7 | Skincare AM | Health & Body | Done | `#FBF0EE` -> `#F1CBC3` | `rgba(214, 124, 112, 0.22)` |
| 8 | Skincare PM | Health & Body | Done | `#F9EEF3` -> `#ECC8D8` | `rgba(196, 112, 148, 0.22)` |
| 9 | No-spend day | Money | Done | `#EEF5F1` -> `#C8E0D4` | `rgba(88, 156, 128, 0.22)` |
| 10 | Call family | Social & Relationships | Done | `#FBF0F4` -> `#F0C6D6` | `rgba(204, 110, 148, 0.22)` |
| 11 | Steps | Health & Body | 8,000 steps | `#EFF6EC` -> `#CBE3C2` | `rgba(114, 168, 98, 0.22)` |
| 12 | Journaling | Mind | 10 min | `#FBF5E8` -> `#EEDBB3` | `rgba(198, 162, 86, 0.22)` |
| 13 | Learn a language | Growth | 15 min | `#EEF3FA` -> `#C8D8F0` | `rgba(104, 136, 198, 0.22)` |
| 14 | Clean 10 minutes | Work & Study | 10 min | `#F3F2EE` -> `#DDD9CC` | `rgba(150, 146, 134, 0.22)` |

---

## 4. Motion Specification

All animations respect `prefers-reduced-motion: reduce` and pause continuous scene loops when `document.hidden === true`.

| Element | Trigger | Duration & Easing | Behavior |
|---|---|---|---|
| Sidebar collapse/expand | Toggle button `»`/`«` | `280ms cubic-bezier(0.22, 1, 0.36, 1)` | Smooth width transition `68px <-> 232px` + label opacity fade |
| Hero time-of-day switch | 4-way pill / auto clock | `700ms ease-in-out` | Cross-fade sky gradient, sun/moon arc position, hill tint, stars & fireflies opacity |
| Hero sun rays | Continuous | `48s linear infinite` | Slow continuous rotation of translucent light rays |
| Hero clouds & balloon | Continuous | `36s–60s linear/ease-in-out` | Parallax horizontal cloud drift; gentle `±6px` balloon bob |
| Hero sailboat & chimney smoke | Continuous | `5s–7s ease-in-out` | Subtle bobbing on lake; rising fading smoke puffs |
| Hero flowers blooming | Habit completed | `550ms cubic-bezier(0.34, 1.56, 0.64, 1)` | Sprout scales up into full flower, then enters `4.5s` gentle wind sway |
| Habit tile hover / press | Pointer hover / active | `200ms ease-out` | `translateY(-2px)` + soft shadow; press `scale(0.98)` |
| Habit completion | Click / target met | `650ms ease-out` | Wave fills to 100%, check circle pops, sparkle burst, `+20 XP` floats upward `-28px` and fades |
| Water pour animation | Click `+ Pour a glass` | `1.1s timeline` | Glass pitcher enters top-right, tilts `-38deg`, water stream falls, bubbles rise, water level smoothly rises with wave oscillation |
| Sleep moon drag | Pointer drag along arc | `60fps spring follow` | Moon tracks pointer angle, snaps to `0.5h` increments, updates halo glow & status text |
| Breathe halo | Active session | `4s ease-in-out` in / `6s ease-in-out` out | Concentric organic petals expand (`scale 0.72 -> 1.18`) and contract |
| Task strikethrough | Checkbox click | `320ms cubic-bezier(0.22, 1, 0.36, 1)` | Animated horizontal stroke draw + opacity soften |
| Modals / Command Palette | Open / Close | `220ms cubic-bezier(0.22, 1, 0.36, 1)` | Backdrop fade + `scale(0.96) translateY(8px)` -> `scale(1) translateY(0)` |
| Level-up celebration | Level threshold crossed | `1.4s` particle burst | Canvas/SVG botanical confetti burst + centered level badge |

---

## 5. Data Model (Supabase Postgres + RLS)

Every user-owned table has `user_id uuid not null references auth.users(id) on delete cascade` and strict RLS policies:
`using (auth.uid() = user_id) with check (auth.uid() = user_id)`.

Tables:
1. `profiles` (`id` PK references `auth.users`, `display_name`, `avatar_url`, `timezone`, `accent_color`, `theme`, `scene_mode`, `water_goal`, `sleep_goal`, `week_start_day`, `xp`, `level`, `streak`, `last_active_date`, `onboarding_completed`, `created_at`)
2. `life_areas` (`id`, `user_id`, `name`, `slug`, `color`, `icon`, `sort_order`)
3. `habits` (`id`, `user_id`, `life_area_id`, `title`, `icon`, `color_key`, `target_value`, `unit`, `habit_type` ['check'|'count'|'timer'], `streak`, `sort_order`, `archived`, `created_at`)
4. `habit_logs` (`id`, `user_id`, `habit_id`, `log_date`, `value`, `completed`, `completed_at`, unique `(habit_id, log_date)`)
5. `events` (`id`, `user_id`, `title`, `start_at`, `end_at`, `all_day`, `color`, `recurrence`, `notes`, `life_area_id`, `created_at`)
6. `tasks` (`id`, `user_id`, `title`, `due_date`, `completed`, `is_top_three`, `life_area_id`, `sort_order`, `created_at`)
7. `goals` (`id`, `user_id`, `life_area_id`, `title`, `why`, `icon`, `year`, `deadline`, `measure_type` ['milestones'|'number'|'habit'], `target_value`, `current_value`, `unit`, `linked_habit_id`, `achieved`, `created_at`)
8. `milestones` (`id`, `user_id`, `goal_id`, `title`, `completed`, `sort_order`, `created_at`)
9. `journal_entries` (`id`, `user_id`, `entry_date`, `mood`, `energy`, `good_things` jsonb, `content`, `created_at`, unique `(user_id, entry_date)`)
10. `expenses` (`id`, `user_id`, `title`, `amount`, `category`, `expense_date`, `notes`, `created_at`)
11. `budgets` (`id`, `user_id`, `category`, `monthly_limit`, `month_key`, unique `(user_id, category, month_key)`)
12. `notes` (`id`, `user_id`, `title`, `content`, `life_area_id`, `pinned`, `updated_at`, `created_at`)
13. `books` (`id`, `user_id`, `title`, `author`, `status` ['reading'|'finished'|'want'], `total_pages`, `current_page`, `cover_color`, `spine_color`, `finished_at`, `created_at`)
14. `vision_items` (`id`, `user_id`, `kind` ['image'|'quote'], `title`, `caption`, `image_url`, `preset_key`, `rotation`, `sort_order`, `created_at`)
15. `trophies` (`id`, `user_id`, `trophy_key`, `title`, `description`, `unlocked_at`, unique `(user_id, trophy_key)`)
16. `water_logs` (`id`, `user_id`, `log_date`, `glasses`, `goal`, unique `(user_id, log_date)`)
17. `sleep_logs` (`id`, `user_id`, `log_date`, `hours`, unique `(user_id, log_date)`)
18. `mood_logs` (`id`, `user_id`, `log_date`, `mood`, `energy`, unique `(user_id, log_date)`)
19. `focus_sessions` (`id`, `user_id`, `duration_minutes`, `completed`, `session_type` ['forest'|'breathe'|'habit'], `habit_id`, `started_at`, `ended_at`)
20. `sunday_resets` (`id`, `user_id`, `week_start`, `went_well`, `brain_dump`, `next_week_priorities` jsonb, `intention`, `completed_at`, unique `(user_id, week_start)`)

Storage buckets:
- `avatars` (public read for user avatars, authenticated user write/delete restricted to `${auth.uid()}/*`)
- `vision-board` (private/user-scoped read & write restricted to `${auth.uid()}/*`)
