# Daybloom — Calm Illustrated Life Planner

**Live App:** [https://dayblooom.netlify.app/](https://dayblooom.netlify.app/)

A calm, tactile all-in-one life planner where daily habits bloom into wildflowers in a living landscape that shifts with your real local sky from sunrise to midnight.

---

## The Problem We Solved

Modern productivity tools have become noisy, fragmented, and exhausting:
- **App fatigue**: People juggle 6 to 10 separate apps for habits, calendar, goals, journaling, reading, budgeting, vision boards, and notes — constantly losing context and paying multiple subscriptions.
- **Harsh, guilt-driven trackers**: Most habit trackers punish a single missed day with a broken streak and a sterile red spreadsheet, making people quit by February.
- **Cold, cluttered dashboards**: Traditional planners feel like enterprise software rather than a peaceful personal space you actually want to open each morning.

**Daybloom solves this** by bringing your entire daily rhythm onto **one calm, living screen**:
- Instead of sterile checkboxes, every completed habit **blooms a swaying wildflower** in a living meadow and grows a **4-stage cherry-blossom tree** across your 365-day year.
- Instead of rigid forms, a **natural-language Quick Add (`⌘K`)** lets you type how you think (`"gym 7am tomorrow, coffee $6, call mom sunday, drank 2 glasses"`) and automatically routes each item into your Calendar, Tasks, Money, or Habits.
- Instead of locking you into one layout, **Customize Home Page** lets you toggle any widget on or off, switch between Light & Night themes, and choose your accent color.
- Every user's data is **strictly private**, secured in Supabase Postgres with Row Level Security (`auth.uid() = user_id`), with one-click JSON data export.

---

## What Daybloom Includes

### 1. Living Meadow Hero & Smooth Clock
- Full-width illustrated landscape with **4 time-of-day atmospheres** (`sunrise`, `day`, `sunset`, `night`) plus automatic local-time detection.
- Smooth rolling live clock (`HH:MM:SS`) under the date, rotating sun rays, drifting clouds, hot-air balloon, bobbing sailboat, cottage with chimney smoke, night aurora & fireflies, and 14 living flower slots that bloom in real time.

### 2. Habits & Self-Care Instruments
- **Pastel Wave-Fill Habit Tiles**: 14 customizable starter habits with circular progress rings, streaks, live timers, growing plant sprites, `+20 XP` float-ups, and a horizontal flower-vine progress chain.
- **Drink Water**: Illustrated tapered glass with ice cubes, measurement ticks, animated wave water, daily goal stepper, and a GSAP glass-pitcher pour animation.
- **How Do You Feel?**: 5 expressive mood faces with reflective prompts and bidirectional Energy slider sync.
- **Sleep Moon Dial**: Starry indigo card with an interactive draggable moon arc (`4h–12h` in 30-minute increments) and 7-day sleep chart.
- **Breathe & Forest Focus**: 4s-in / 6s-out breathing halo that logs to Meditation, plus a Focus timer paired with a 4-stage growing cherry-blossom tree.

### 3. Natural-Language Quick Add (`⌘K` / `Ctrl+K`)
- Comma-separated command palette parsing times into **Calendar Events**, dates into **Tasks**, dollar amounts into **Expenses**, and habit keywords into **Habit & Water logs** with live preview chips.

### 4. Full All-in-One Modules
- **Calendar**: Week (default), Month, Day, and Plan views with color-coded blocks, drag-to-move, bottom-edge resize, recurrence (`daily`, `weekly`, `monthly`), and live sync to **Today's Schedule**.
- **Goals & Year Board**: Track goals via milestones (`+40 XP` per milestone), numeric targets, or automatic habit counting, plus a **2027 Year Board** grouped by Life Area.
- **Journal**: Mood & energy check-in, *"Three good things"*, free-write reflection, and a monthly Mood Calendar heatmap.
- **Year Garden**: 4-stage illustrated cherry-blossom tree (`Sprout → Young sapling → Blossoming tree → Full bloom`), 365-day GitHub-style green consistency heatmap, milestone badges, and a built-in Focus Timer.
- **Library**: Warm walnut wooden bookshelf with face-out Reading Now covers, embossed Finished book spines, *"Pick my next read"* randomizer, and page progress tracking.
- **Money**: Monthly spending vs. budget progress, daily spend bar chart, no-spend days calendar grid, category budgets, and 6-month history.
- **Vision Board**: Free hold-and-drag overlapping Polaroid & quote pinboard with photo upload (Supabase Storage) and double-click caption editing.
- **Notes**: Markdown-supported masonry cards with search, pinning, and Life Area filters.
- **Sunday Reset**: Guided 5-step weekly closing ritual (*Look back → Clear your head → Goals → Plan the week → Intention*).
- **Life Areas & Gamification**: 6 Life Areas, XP, Levels, Streaks, Trophy toasts, and Level-Up celebrations.

---

## Tech Stack

- **Frontend**: Vite, React 19, TypeScript (strict), Tailwind CSS v4, Framer Motion, GSAP
- **State & Data**: Zustand, TanStack Query, `date-fns`, `react-markdown`, Lucide Icons
- **Backend & Auth**: Supabase (Auth, Postgres, Storage, Row Level Security)
- **Testing & Hosting**: Vitest, Netlify (SPA `_redirects` + `netlify.toml`, PWA manifest)

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local

# 3. Start local dev server
npm run dev

# 4. Run tests & production build
npm run test
npm run build
```

### Supabase Setup
1. Run `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL Editor (creates all 20 tables, RLS policies, signup seeding trigger, storage buckets, and role grants).
2. Add your deployment URL to **Supabase → Authentication → URL Configuration** (`Site URL` and `Redirect URLs`).

---

## Author

Crafted & developed with 🩷 by **Dinil Bhashana**
- Instagram: [@_dinil.b](https://www.instagram.com/_dinil.b/)
- LinkedIn: [Dinil Bhashana](https://www.linkedin.com/in/dinil-bhashana/)
