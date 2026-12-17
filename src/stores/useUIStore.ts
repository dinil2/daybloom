import { create } from 'zustand';
import type { AccentColor, SceneMode, ThemeMode } from '@/lib/config';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'trophy' | 'xp' | 'error';
}

export interface LevelUpPayload {
  level: number;
  name: string;
}

export interface HomeWidgetsConfig {
  habits: boolean;
  water: boolean;
  mood: boolean;
  scheduleAndTasks: boolean;
  library: boolean;
  sleep: boolean;
  forestBreatheBalance: boolean;
}

export const DEFAULT_HOME_WIDGETS: HomeWidgetsConfig = {
  habits: true,
  water: true,
  mood: true,
  scheduleAndTasks: true,
  library: true,
  sleep: true,
  forestBreatheBalance: true,
};

const WIDGETS_KEY = 'daybloom_home_widgets_v1';

function loadHomeWidgets(): HomeWidgetsConfig {
  try {
    const raw = localStorage.getItem(WIDGETS_KEY);
    if (raw) return { ...DEFAULT_HOME_WIDGETS, ...(JSON.parse(raw) as Partial<HomeWidgetsConfig>) };
  } catch {
    // ignore
  }
  return { ...DEFAULT_HOME_WIDGETS };
}

interface UIState {
  sidebarExpanded: boolean;
  mobileMoreOpen: boolean;
  quickAddOpen: boolean;
  theme: ThemeMode;
  accent: AccentColor;
  sceneMode: SceneMode;
  homeWidgets: HomeWidgetsConfig;
  toasts: ToastItem[];
  levelUp: LevelUpPayload | null;
  todayXpEarned: number;
  activeHabitTimerId: string | null;

  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
  setMobileMoreOpen: (open: boolean) => void;
  setQuickAddOpen: (open: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentColor) => void;
  setSceneMode: (mode: SceneMode) => void;
  toggleHomeWidget: (key: keyof HomeWidgetsConfig) => void;
  resetHomeWidgets: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  triggerLevelUp: (payload: LevelUpPayload) => void;
  dismissLevelUp: () => void;
  addTodayXp: (amount: number) => void;
  setActiveHabitTimerId: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarExpanded: false,
  mobileMoreOpen: false,
  quickAddOpen: false,
  theme: 'light',
  accent: 'green',
  sceneMode: 'auto',
  homeWidgets: loadHomeWidgets(),
  toasts: [],
  levelUp: null,
  todayXpEarned: 65,
  activeHabitTimerId: null,

  setSidebarExpanded: (expanded) => set({ sidebarExpanded: expanded }),
  toggleSidebar: () => set((s) => ({ sidebarExpanded: !s.sidebarExpanded })),
  setMobileMoreOpen: (open) => set({ mobileMoreOpen: open }),
  setQuickAddOpen: (open) => set({ quickAddOpen: open }),
  setTheme: (theme) => set({ theme }),
  setAccent: (accent) => set({ accent }),
  setSceneMode: (sceneMode) => set({ sceneMode }),

  toggleHomeWidget: (key) =>
    set((s) => {
      const next = { ...s.homeWidgets, [key]: !s.homeWidgets[key] };
      try {
        localStorage.setItem(WIDGETS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return { homeWidgets: next };
    }),
  resetHomeWidgets: () => {
    try {
      localStorage.setItem(WIDGETS_KEY, JSON.stringify(DEFAULT_HOME_WIDGETS));
    } catch {
      // ignore
    }
    set({ homeWidgets: { ...DEFAULT_HOME_WIDGETS } });
  },

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
    window.setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4200);
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  triggerLevelUp: (levelUp) => set({ levelUp }),
  dismissLevelUp: () => set({ levelUp: null }),
  addTodayXp: (amount) => set((s) => ({ todayXpEarned: Math.max(0, s.todayXpEarned + amount) })),
  setActiveHabitTimerId: (activeHabitTimerId) => set({ activeHabitTimerId }),
}));
