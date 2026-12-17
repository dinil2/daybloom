import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { createDemoDataset, type PlannerDataset } from '@/lib/demoSeed';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUIStore } from '@/stores/useUIStore';
import { getLevelInfo, TROPHY_DEFINITIONS, XP_REWARDS } from '@/lib/gamification';
import { todayIso } from '@/lib/date';
import type {
  Book,
  CalendarEvent,
  Expense,
  Goal,
  Habit,
  JournalEntry,
  Note,
  Profile,
  SundayReset,
  TaskItem,
  VisionItem,
} from '@/types/database';

interface PlannerContextValue {
  dataset: PlannerDataset;
  loading: boolean;
  refetch: () => Promise<void>;
  awardXp: (amount: number, label?: string) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;

  // Habits
  logHabitProgress: (habitId: string, nextValue: number) => Promise<void>;
  toggleHabit: (habitId: string) => Promise<void>;
  addHabit: (input: {
    title: string;
    icon: string;
    color_key: string;
    target_value: number;
    unit: string;
    habit_type: 'check' | 'count' | 'timer';
    life_area_id: string | null;
  }) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;

  // Water, Sleep, Mood
  setWaterGlasses: (glasses: number, goal?: number) => Promise<void>;
  setSleepHours: (hours: number, date?: string) => Promise<void>;
  setMoodEnergy: (mood: number, energy: number, date?: string) => Promise<void>;

  // Tasks & Events
  addTask: (input: { title: string; due_date?: string | null; is_top_three?: boolean; life_area_id?: string | null }) => Promise<void>;
  toggleTask: (taskId: string) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addEvent: (input: Omit<CalendarEvent, 'id' | 'user_id'>) => Promise<void>;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  // Goals & Milestones
  addGoal: (
    input: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'milestones' | 'achieved'>,
    milestoneTitles: string[]
  ) => Promise<void>;
  toggleMilestone: (goalId: string, milestoneId: string) => Promise<void>;
  addMilestone: (goalId: string, title: string) => Promise<void>;
  updateGoalProgress: (goalId: string, currentValue: number) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;

  // Journal
  saveJournalEntry: (entry: {
    entry_date: string;
    mood: number | null;
    energy: number | null;
    good_things: string[];
    content: string;
  }) => Promise<void>;

  // Money
  addExpense: (input: Omit<Expense, 'id' | 'user_id'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  upsertBudget: (category: string, monthlyLimit: number, monthKey: string) => Promise<void>;

  // Notes
  addNote: (input: { title: string; content: string; life_area_id: string | null; pinned?: boolean }) => Promise<void>;
  updateNote: (id: string, patch: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;

  // Books
  addBook: (input: Omit<Book, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  updateBook: (id: string, patch: Partial<Book>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;

  // Vision Board
  addVisionItem: (input: Omit<VisionItem, 'id' | 'user_id'>) => Promise<void>;
  updateVisionItem: (id: string, patch: Partial<VisionItem>) => Promise<void>;
  deleteVisionItem: (id: string) => Promise<void>;

  // Sunday Reset
  saveSundayReset: (input: Omit<SundayReset, 'id' | 'user_id'>) => Promise<void>;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);
const DEMO_STORAGE_KEY = 'calm_planner_demo_dataset_v1';

function loadDemoFromStorage(): PlannerDataset {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as PlannerDataset;
  } catch {
    // ignore corrupted cache
  }
  return createDemoDataset();
}

export function PlannerDataProvider({ children }: { children: React.ReactNode }) {
  const { user, profile: authProfile, isDemo, updateLocalProfile } = useAuth();
  const { pushToast, triggerLevelUp, addTodayXp } = useUIStore();

  const [dataset, setDataset] = useState<PlannerDataset>(() =>
    isDemo ? loadDemoFromStorage() : createDemoDataset()
  );
  const [loading, setLoading] = useState(!isDemo);

  const persistDemo = useCallback(
    (next: PlannerDataset) => {
      if (isDemo) {
        try {
          localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota
        }
      }
    },
    [isDemo]
  );

  const mutateDataset = useCallback(
    (updater: (prev: PlannerDataset) => PlannerDataset) => {
      setDataset((prev) => {
        const next = updater(prev);
        persistDemo(next);
        return next;
      });
    },
    [persistDemo]
  );

  const refetch = useCallback(async () => {
    if (isDemo) {
      setDataset(loadDemoFromStorage());
      setLoading(false);
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      const [
        profileRes,
        areasRes,
        habitsRes,
        habitLogsRes,
        eventsRes,
        tasksRes,
        goalsRes,
        milestonesRes,
        journalRes,
        moodRes,
        expensesRes,
        budgetsRes,
        notesRes,
        booksRes,
        visionRes,
        waterRes,
        sleepRes,
        trophiesRes,
        resetsRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('life_areas').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('habits').select('*').eq('user_id', user.id).eq('archived', false).order('sort_order'),
        supabase.from('habit_logs').select('*').eq('user_id', user.id),
        supabase.from('events').select('*').eq('user_id', user.id).order('start_at'),
        supabase.from('tasks').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('goals').select('*').eq('user_id', user.id).order('created_at'),
        supabase.from('milestones').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('journal_entries').select('*').eq('user_id', user.id).order('entry_date', { ascending: false }),
        supabase.from('mood_logs').select('*').eq('user_id', user.id).order('log_date', { ascending: false }),
        supabase.from('expenses').select('*').eq('user_id', user.id).order('expense_date', { ascending: false }),
        supabase.from('budgets').select('*').eq('user_id', user.id),
        supabase.from('notes').select('*').eq('user_id', user.id).order('pinned', { ascending: false }).order('updated_at', { ascending: false }),
        supabase.from('books').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        supabase.from('vision_items').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('water_logs').select('*').eq('user_id', user.id).order('log_date', { ascending: false }),
        supabase.from('sleep_logs').select('*').eq('user_id', user.id).order('log_date', { ascending: false }),
        supabase.from('trophies').select('*').eq('user_id', user.id),
        supabase.from('sunday_resets').select('*').eq('user_id', user.id).order('week_start', { ascending: false }),
      ]);

      const milestones = (milestonesRes.data ?? []) as NonNullable<Goal['milestones']>;
      const goals = ((goalsRes.data ?? []) as Goal[]).map((g) => ({
        ...g,
        milestones: milestones.filter((m) => m.goal_id === g.id),
      }));

      const fallbackProfile: Profile = authProfile ?? {
        id: user.id,
        display_name: (user.user_metadata?.display_name as string) || 'Friend',
        avatar_url: null,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        accent_color: 'green',
        theme: 'light',
        scene_mode: 'auto',
        water_goal: 8,
        sleep_goal: 8,
        week_start_day: 1,
        xp: 0,
        level: 1,
        streak: 0,
        last_active_date: null,
        onboarding_completed: false,
        created_at: new Date().toISOString(),
      };

      setDataset({
        profile: (profileRes.data as Profile | null) ?? fallbackProfile,
        lifeAreas: areasRes.data ?? [],
        habits: habitsRes.data ?? [],
        habitLogs: habitLogsRes.data ?? [],
        events: eventsRes.data ?? [],
        tasks: tasksRes.data ?? [],
        goals,
        journalEntries: journalRes.data ?? [],
        moodLogs: moodRes.data ?? [],
        expenses: expensesRes.data ?? [],
        budgets: budgetsRes.data ?? [],
        notes: notesRes.data ?? [],
        books: booksRes.data ?? [],
        visionItems: visionRes.data ?? [],
        waterLogs: waterRes.data ?? [],
        sleepLogs: sleepRes.data ?? [],
        trophies: trophiesRes.data ?? [],
        sundayResets: resetsRes.data ?? [],
      });
    } finally {
      setLoading(false);
    }
  }, [isDemo, user, authProfile]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const unlockTrophyIfNew = useCallback(
    async (key: string) => {
      const def = TROPHY_DEFINITIONS.find((t) => t.key === key);
      if (!def) return;
      const exists = dataset.trophies.some((t) => t.trophy_key === key);
      if (exists) return;

      const newTrophy = {
        id: `tr-${Date.now()}`,
        user_id: user?.id || 'demo-maya-user',
        trophy_key: def.key,
        title: def.title,
        description: def.description,
        unlocked_at: new Date().toISOString(),
      };
      mutateDataset((prev) => ({ ...prev, trophies: [...prev.trophies, newTrophy] }));
      pushToast({ title: `Trophy unlocked: ${def.title}`, description: def.description, variant: 'trophy' });

      if (!isDemo && user) {
        await supabase.from('trophies').upsert(
          {
            user_id: user.id,
            trophy_key: def.key,
            title: def.title,
            description: def.description,
          },
          { onConflict: 'user_id,trophy_key' }
        );
      }
    },
    [dataset.trophies, isDemo, mutateDataset, pushToast, user]
  );

  const awardXp = useCallback(
    async (amount: number, label?: string) => {
      if (amount <= 0) return;
      const oldLevel = getLevelInfo(dataset.profile.xp).level;
      const nextXp = dataset.profile.xp + amount;
      const nextInfo = getLevelInfo(nextXp);

      addTodayXp(amount);
      if (label) {
        pushToast({ title: `+${amount} XP`, description: label, variant: 'xp' });
      }

      mutateDataset((prev) => ({
        ...prev,
        profile: { ...prev.profile, xp: nextXp, level: nextInfo.level },
      }));

      if (nextInfo.level > oldLevel) {
        triggerLevelUp({ level: nextInfo.level, name: nextInfo.name });
        if (nextInfo.level >= 10) await unlockTrophyIfNew('level_10');
        else if (nextInfo.level >= 5) await unlockTrophyIfNew('level_5');
      }

      if (!isDemo && user) {
        await supabase
          .from('profiles')
          .update({ xp: nextXp, level: nextInfo.level, last_active_date: todayIso() })
          .eq('id', user.id);
      }
    },
    [addTodayXp, dataset.profile.xp, isDemo, mutateDataset, pushToast, triggerLevelUp, unlockTrophyIfNew, user]
  );

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      mutateDataset((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
      updateLocalProfile(patch);
      if (!isDemo && user) {
        await supabase.from('profiles').update(patch).eq('id', user.id);
      }
    },
    [isDemo, mutateDataset, updateLocalProfile, user]
  );

  const logHabitProgress = useCallback(
    async (habitId: string, nextValue: number) => {
      const habit = dataset.habits.find((h) => h.id === habitId);
      if (!habit) return;
      const today = todayIso();
      const existing = dataset.habitLogs.find((l) => l.habit_id === habitId && l.log_date === today);
      const wasCompleted = existing?.completed ?? false;
      const safeVal = Math.max(0, nextValue);
      const completed = safeVal >= habit.target_value;

      mutateDataset((prev) => {
        const filtered = prev.habitLogs.filter((l) => !(l.habit_id === habitId && l.log_date === today));
        const updatedLog = {
          id: existing?.id || `hl-${habitId}-${today}`,
          user_id: user?.id || 'demo-maya-user',
          habit_id: habitId,
          log_date: today,
          value: safeVal,
          completed,
          completed_at: completed ? new Date().toISOString() : null,
        };
        const habits = prev.habits.map((h) =>
          h.id === habitId
            ? {
                ...h,
                streak:
                  completed && !wasCompleted
                    ? h.streak + 1
                    : !completed && wasCompleted
                      ? Math.max(0, h.streak - 1)
                      : h.streak,
              }
            : h
        );
        return { ...prev, habits, habitLogs: [...filtered, updatedLog] };
      });

      if (completed && !wasCompleted) {
        await awardXp(XP_REWARDS.habitComplete);
        await unlockTrophyIfNew('first_bloom');
      }

      if (!isDemo && user) {
        await supabase.from('habit_logs').upsert(
          {
            user_id: user.id,
            habit_id: habitId,
            log_date: today,
            value: safeVal,
            completed,
            completed_at: completed ? new Date().toISOString() : null,
          },
          { onConflict: 'habit_id,log_date' }
        );
      }
    },
    [awardXp, dataset.habitLogs, dataset.habits, isDemo, mutateDataset, unlockTrophyIfNew, user]
  );

  const toggleHabit = useCallback(
    async (habitId: string) => {
      const habit = dataset.habits.find((h) => h.id === habitId);
      if (!habit) return;
      const today = todayIso();
      const existing = dataset.habitLogs.find((l) => l.habit_id === habitId && l.log_date === today);
      if (existing?.completed) {
        await logHabitProgress(habitId, 0);
      } else {
        await logHabitProgress(habitId, habit.target_value);
      }
    },
    [dataset.habitLogs, dataset.habits, logHabitProgress]
  );

  const addHabit: PlannerContextValue['addHabit'] = useCallback(
    async (input) => {
      const tempId = `h-${Date.now()}`;
      const nextOrder = dataset.habits.length + 1;
      const newHabit: Habit = {
        id: tempId,
        user_id: user?.id || 'demo-maya-user',
        ...input,
        streak: 0,
        sort_order: nextOrder,
        archived: false,
        created_at: new Date().toISOString(),
      };
      mutateDataset((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));

      if (!isDemo && user) {
        const { data } = await supabase
          .from('habits')
          .insert({ user_id: user.id, ...input, sort_order: nextOrder })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            habits: prev.habits.map((h) => (h.id === tempId ? (data as Habit) : h)),
          }));
        }
      }
    },
    [dataset.habits.length, isDemo, mutateDataset, user]
  );

  const deleteHabit = useCallback(
    async (habitId: string) => {
      mutateDataset((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== habitId) }));
      if (!isDemo && user) {
        await supabase.from('habits').update({ archived: true }).eq('id', habitId);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const setWaterGlasses = useCallback(
    async (glasses: number, goalOverride?: number) => {
      const today = todayIso();
      const safeGlasses = Math.max(0, glasses);
      const currentLog = dataset.waterLogs.find((w) => w.log_date === today);
      const goal = goalOverride ?? currentLog?.goal ?? dataset.profile.water_goal ?? 8;
      const prevGlasses = currentLog?.glasses ?? 0;

      mutateDataset((prev) => {
        const rest = prev.waterLogs.filter((w) => w.log_date !== today);
        return {
          ...prev,
          waterLogs: [
            { id: currentLog?.id || `w-${today}`, user_id: user?.id || 'demo-maya-user', log_date: today, glasses: safeGlasses, goal },
            ...rest,
          ],
        };
      });

      // Also sync with the "Drink water" habit if present
      const waterHabit = dataset.habits.find((h) => h.title.toLowerCase().includes('water'));
      if (waterHabit) {
        await logHabitProgress(waterHabit.id, safeGlasses);
      }

      if (safeGlasses > prevGlasses) {
        await awardXp(XP_REWARDS.waterGlass);
        if (safeGlasses >= goal) {
          await unlockTrophyIfNew('hydrated');
        }
      }

      if (!isDemo && user) {
        await supabase.from('water_logs').upsert(
          { user_id: user.id, log_date: today, glasses: safeGlasses, goal },
          { onConflict: 'user_id,log_date' }
        );
      }
    },
    [awardXp, dataset.habits, dataset.profile.water_goal, dataset.waterLogs, isDemo, logHabitProgress, mutateDataset, unlockTrophyIfNew, user]
  );

  const setSleepHours = useCallback(
    async (hours: number, date = todayIso()) => {
      const rounded = Math.round(hours * 2) / 2;
      mutateDataset((prev) => {
        const rest = prev.sleepLogs.filter((s) => s.log_date !== date);
        return {
          ...prev,
          sleepLogs: [
            { id: `sl-${date}`, user_id: user?.id || 'demo-maya-user', log_date: date, hours: rounded },
            ...rest,
          ],
        };
      });
      const sleepHabit = dataset.habits.find((h) => h.title.toLowerCase() === 'sleep');
      if (sleepHabit && date === todayIso()) {
        await logHabitProgress(sleepHabit.id, rounded);
      }
      if (!isDemo && user) {
        await supabase.from('sleep_logs').upsert(
          { user_id: user.id, log_date: date, hours: rounded },
          { onConflict: 'user_id,log_date' }
        );
      }
    },
    [dataset.habits, isDemo, logHabitProgress, mutateDataset, user]
  );

  const setMoodEnergy = useCallback(
    async (mood: number, energy: number, date = todayIso()) => {
      mutateDataset((prev) => {
        const rest = prev.moodLogs.filter((m) => m.log_date !== date);
        return {
          ...prev,
          moodLogs: [
            { id: `ml-${date}`, user_id: user?.id || 'demo-maya-user', log_date: date, mood, energy },
            ...rest,
          ],
        };
      });
      if (!isDemo && user) {
        await supabase.from('mood_logs').upsert(
          { user_id: user.id, log_date: date, mood, energy },
          { onConflict: 'user_id,log_date' }
        );
      }
    },
    [isDemo, mutateDataset, user]
  );

  const addTask: PlannerContextValue['addTask'] = useCallback(
    async (input) => {
      const tempId = `t-${Date.now()}`;
      const newTask: TaskItem = {
        id: tempId,
        user_id: user?.id || 'demo-maya-user',
        title: input.title,
        due_date: input.due_date ?? todayIso(),
        completed: false,
        is_top_three: input.is_top_three ?? false,
        life_area_id: input.life_area_id ?? null,
        sort_order: dataset.tasks.length + 1,
        created_at: new Date().toISOString(),
      };
      mutateDataset((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('tasks')
          .insert({
            user_id: user.id,
            title: newTask.title,
            due_date: newTask.due_date,
            is_top_three: newTask.is_top_three,
            life_area_id: newTask.life_area_id,
          })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === tempId ? (data as TaskItem) : t)),
          }));
        }
      }
    },
    [dataset.tasks.length, isDemo, mutateDataset, user]
  );

  const toggleTask = useCallback(
    async (taskId: string) => {
      const target = dataset.tasks.find((t) => t.id === taskId);
      if (!target) return;
      const nextCompleted = !target.completed;
      mutateDataset((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: nextCompleted } : t)),
      }));
      if (nextCompleted) await awardXp(XP_REWARDS.taskComplete);
      if (!isDemo && user) {
        await supabase.from('tasks').update({ completed: nextCompleted }).eq('id', taskId);
      }
    },
    [awardXp, dataset.tasks, isDemo, mutateDataset, user]
  );

  const deleteTask = useCallback(
    async (taskId: string) => {
      mutateDataset((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
      if (!isDemo && user) {
        await supabase.from('tasks').delete().eq('id', taskId);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const addEvent: PlannerContextValue['addEvent'] = useCallback(
    async (input) => {
      const tempId = `ev-${Date.now()}`;
      const next: CalendarEvent = { id: tempId, user_id: user?.id || 'demo-maya-user', ...input };
      mutateDataset((prev) => ({ ...prev, events: [...prev.events, next] }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('events')
          .insert({ user_id: user.id, ...input })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            events: prev.events.map((e) => (e.id === tempId ? (data as CalendarEvent) : e)),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const updateEvent: PlannerContextValue['updateEvent'] = useCallback(
    async (id, patch) => {
      mutateDataset((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
      if (!isDemo && user) {
        await supabase.from('events').update(patch).eq('id', id);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      mutateDataset((prev) => ({ ...prev, events: prev.events.filter((e) => e.id !== id) }));
      if (!isDemo && user) {
        await supabase.from('events').delete().eq('id', id);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const addGoal: PlannerContextValue['addGoal'] = useCallback(
    async (input, milestoneTitles) => {
      const tempId = `g-${Date.now()}`;
      const milestones = milestoneTitles
        .filter((t) => t.trim())
        .map((title, idx) => ({
          id: `m-${Date.now()}-${idx}`,
          user_id: user?.id || 'demo-maya-user',
          goal_id: tempId,
          title: title.trim(),
          completed: false,
          sort_order: idx + 1,
        }));
      const newGoal: Goal = {
        id: tempId,
        user_id: user?.id || 'demo-maya-user',
        ...input,
        achieved: false,
        created_at: new Date().toISOString(),
        milestones,
      };
      mutateDataset((prev) => ({ ...prev, goals: [newGoal, ...prev.goals] }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('goals')
          .insert({ user_id: user.id, ...input })
          .select()
          .single();
        if (data) {
          const insertedMilestones =
            milestones.length > 0
              ? (
                  await supabase
                    .from('milestones')
                    .insert(
                      milestones.map((m) => ({
                        user_id: user.id,
                        goal_id: data.id,
                        title: m.title,
                        sort_order: m.sort_order,
                      }))
                    )
                    .select()
                ).data ?? []
              : [];
          mutateDataset((prev) => ({
            ...prev,
            goals: prev.goals.map((g) =>
              g.id === tempId ? { ...(data as Goal), milestones: insertedMilestones } : g
            ),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const toggleMilestone = useCallback(
    async (goalId: string, milestoneId: string) => {
      let nowDone = false;
      mutateDataset((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const nextM = (g.milestones ?? []).map((m) => {
            if (m.id !== milestoneId) return m;
            nowDone = !m.completed;
            return { ...m, completed: nowDone };
          });
          const doneCount = nextM.filter((m) => m.completed).length;
          return {
            ...g,
            milestones: nextM,
            current_value: doneCount,
            achieved: nextM.length > 0 && doneCount === nextM.length,
          };
        }),
      }));
      if (nowDone) {
        await awardXp(XP_REWARDS.milestoneComplete, 'for a milestone');
        await unlockTrophyIfNew('milestone_mover');
      }
      if (!isDemo && user) {
        await supabase.from('milestones').update({ completed: nowDone }).eq('id', milestoneId);
      }
    },
    [awardXp, isDemo, mutateDataset, unlockTrophyIfNew, user]
  );

  const addMilestone = useCallback(
    async (goalId: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const tempId = `m-${Date.now()}`;
      mutateDataset((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                milestones: [
                  ...(g.milestones ?? []),
                  {
                    id: tempId,
                    user_id: user?.id || 'demo-maya-user',
                    goal_id: goalId,
                    title: clean,
                    completed: false,
                    sort_order: (g.milestones?.length ?? 0) + 1,
                  },
                ],
              }
            : g
        ),
      }));
      if (!isDemo && user) {
        await supabase.from('milestones').insert({ user_id: user.id, goal_id: goalId, title: clean });
      }
    },
    [isDemo, mutateDataset, user]
  );

  const updateGoalProgress = useCallback(
    async (goalId: string, currentValue: number) => {
      const safeVal = Math.max(0, currentValue);
      mutateDataset((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? { ...g, current_value: safeVal, achieved: safeVal >= g.target_value }
            : g
        ),
      }));
      if (!isDemo && user) {
        await supabase.from('goals').update({ current_value: safeVal }).eq('id', goalId);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const deleteGoal = useCallback(
    async (goalId: string) => {
      mutateDataset((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== goalId) }));
      if (!isDemo && user) {
        await supabase.from('goals').delete().eq('id', goalId);
      }
    },
    [isDemo, mutateDataset, user]
  );

  const saveJournalEntry: PlannerContextValue['saveJournalEntry'] = useCallback(
    async (entry) => {
      const exists = dataset.journalEntries.some((j) => j.entry_date === entry.entry_date);
      mutateDataset((prev) => {
        const rest = prev.journalEntries.filter((j) => j.entry_date !== entry.entry_date);
        const nextEntry: JournalEntry = {
          id: `j-${entry.entry_date}`,
          user_id: user?.id || 'demo-maya-user',
          ...entry,
          created_at: new Date().toISOString(),
        };
        return { ...prev, journalEntries: [nextEntry, ...rest] };
      });
      if (entry.mood) {
        await setMoodEnergy(entry.mood, entry.energy ?? 60, entry.entry_date);
      }
      if (!exists) await awardXp(XP_REWARDS.journalEntry, 'for journaling');
      if (!isDemo && user) {
        await supabase.from('journal_entries').upsert(
          { user_id: user.id, ...entry },
          { onConflict: 'user_id,entry_date' }
        );
      }
    },
    [awardXp, dataset.journalEntries, isDemo, mutateDataset, setMoodEnergy, user]
  );

  const addExpense: PlannerContextValue['addExpense'] = useCallback(
    async (input) => {
      const tempId = `ex-${Date.now()}`;
      mutateDataset((prev) => ({
        ...prev,
        expenses: [{ id: tempId, user_id: user?.id || 'demo-maya-user', ...input }, ...prev.expenses],
      }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('expenses')
          .insert({ user_id: user.id, ...input })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            expenses: prev.expenses.map((e) => (e.id === tempId ? (data as Expense) : e)),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      mutateDataset((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e.id !== id) }));
      if (!isDemo && user) await supabase.from('expenses').delete().eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const upsertBudget = useCallback(
    async (category: string, monthlyLimit: number, monthKey: string) => {
      mutateDataset((prev) => {
        const rest = prev.budgets.filter((b) => !(b.category === category && b.month_key === monthKey));
        return {
          ...prev,
          budgets: [
            ...rest,
            {
              id: `b-${category}-${monthKey}`,
              user_id: user?.id || 'demo-maya-user',
              category,
              monthly_limit: monthlyLimit,
              month_key: monthKey,
            },
          ],
        };
      });
      if (!isDemo && user) {
        await supabase.from('budgets').upsert(
          { user_id: user.id, category, monthly_limit: monthlyLimit, month_key: monthKey },
          { onConflict: 'user_id,category,month_key' }
        );
      }
    },
    [isDemo, mutateDataset, user]
  );

  const addNote: PlannerContextValue['addNote'] = useCallback(
    async (input) => {
      const now = new Date().toISOString();
      const tempId = `n-${Date.now()}`;
      const note: Note = {
        id: tempId,
        user_id: user?.id || 'demo-maya-user',
        title: input.title,
        content: input.content,
        life_area_id: input.life_area_id,
        pinned: input.pinned ?? false,
        created_at: now,
        updated_at: now,
      };
      mutateDataset((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('notes')
          .insert({
            user_id: user.id,
            title: note.title,
            content: note.content,
            life_area_id: note.life_area_id,
            pinned: note.pinned,
          })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            notes: prev.notes.map((n) => (n.id === tempId ? (data as Note) : n)),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const updateNote: PlannerContextValue['updateNote'] = useCallback(
    async (id, patch) => {
      const updated = { ...patch, updated_at: new Date().toISOString() };
      mutateDataset((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, ...updated } : n)),
      }));
      if (!isDemo && user) await supabase.from('notes').update(updated).eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      mutateDataset((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
      if (!isDemo && user) await supabase.from('notes').delete().eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const addBook: PlannerContextValue['addBook'] = useCallback(
    async (input) => {
      const tempId = `bk-${Date.now()}`;
      const next: Book = {
        id: tempId,
        user_id: user?.id || 'demo-maya-user',
        ...input,
        created_at: new Date().toISOString(),
      };
      mutateDataset((prev) => ({ ...prev, books: [next, ...prev.books] }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('books')
          .insert({ user_id: user.id, ...input })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            books: prev.books.map((b) => (b.id === tempId ? (data as Book) : b)),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const updateBook: PlannerContextValue['updateBook'] = useCallback(
    async (id, patch) => {
      mutateDataset((prev) => ({
        ...prev,
        books: prev.books.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
      if (!isDemo && user) await supabase.from('books').update(patch).eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const deleteBook = useCallback(
    async (id: string) => {
      mutateDataset((prev) => ({ ...prev, books: prev.books.filter((b) => b.id !== id) }));
      if (!isDemo && user) await supabase.from('books').delete().eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const addVisionItem: PlannerContextValue['addVisionItem'] = useCallback(
    async (input) => {
      const tempId = `v-${Date.now()}`;
      mutateDataset((prev) => ({
        ...prev,
        visionItems: [...prev.visionItems, { id: tempId, user_id: user?.id || 'demo-maya-user', ...input }],
      }));
      if (!isDemo && user) {
        const { data } = await supabase
          .from('vision_items')
          .insert({ user_id: user.id, ...input })
          .select()
          .single();
        if (data) {
          mutateDataset((prev) => ({
            ...prev,
            visionItems: prev.visionItems.map((v) => (v.id === tempId ? (data as VisionItem) : v)),
          }));
        }
      }
    },
    [isDemo, mutateDataset, user]
  );

  const updateVisionItem: PlannerContextValue['updateVisionItem'] = useCallback(
    async (id, patch) => {
      mutateDataset((prev) => ({
        ...prev,
        visionItems: prev.visionItems.map((v) => (v.id === id ? { ...v, ...patch } : v)),
      }));
      if (!isDemo && user) await supabase.from('vision_items').update(patch).eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const deleteVisionItem = useCallback(
    async (id: string) => {
      mutateDataset((prev) => ({ ...prev, visionItems: prev.visionItems.filter((v) => v.id !== id) }));
      if (!isDemo && user) await supabase.from('vision_items').delete().eq('id', id);
    },
    [isDemo, mutateDataset, user]
  );

  const saveSundayReset: PlannerContextValue['saveSundayReset'] = useCallback(
    async (input) => {
      mutateDataset((prev) => {
        const rest = prev.sundayResets.filter((r) => r.week_start !== input.week_start);
        return {
          ...prev,
          sundayResets: [{ id: `sr-${input.week_start}`, user_id: user?.id || 'demo-maya-user', ...input }, ...rest],
        };
      });
      await awardXp(XP_REWARDS.sundayReset, 'for Sunday reset');
      await unlockTrophyIfNew('sunday_calm');
      if (!isDemo && user) {
        await supabase.from('sunday_resets').upsert(
          { user_id: user.id, ...input },
          { onConflict: 'user_id,week_start' }
        );
      }
    },
    [awardXp, isDemo, mutateDataset, unlockTrophyIfNew, user]
  );

  return (
    <PlannerContext.Provider
      value={{
        dataset,
        loading,
        refetch,
        awardXp,
        updateProfile,
        logHabitProgress,
        toggleHabit,
        addHabit,
        deleteHabit,
        setWaterGlasses,
        setSleepHours,
        setMoodEnergy,
        addTask,
        toggleTask,
        deleteTask,
        addEvent,
        updateEvent,
        deleteEvent,
        addGoal,
        toggleMilestone,
        addMilestone,
        updateGoalProgress,
        deleteGoal,
        saveJournalEntry,
        addExpense,
        deleteExpense,
        upsertBudget,
        addNote,
        updateNote,
        deleteNote,
        addBook,
        updateBook,
        deleteBook,
        addVisionItem,
        updateVisionItem,
        deleteVisionItem,
        saveSundayReset,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlannerData() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlannerData must be used inside PlannerDataProvider');
  return ctx;
}
