import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';
import { useUIStore } from '@/stores/useUIStore';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isDemo: boolean;
  loading: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  refreshProfile: () => Promise<void>;
  updateLocalProfile: (patch: Partial<Profile>) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_FLAG_KEY = 'calm_planner_demo_mode';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(() => localStorage.getItem(DEMO_FLAG_KEY) === '1');
  const [loading, setLoading] = useState(true);

  const { setTheme, setAccent, setSceneMode } = useUIStore();

  const syncUiFromProfile = useCallback(
    (p: Profile | null) => {
      if (!p) return;
      setTheme(p.theme);
      setAccent(p.accent_color);
      setSceneMode(p.scene_mode);
    },
    [setTheme, setAccent, setSceneMode]
  );

  const fetchProfile = useCallback(
    async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        setProfile(data as Profile);
        syncUiFromProfile(data as Profile);
      }
    },
    [syncUiFromProfile]
  );

  useEffect(() => {
    let active = true;

    async function init() {
      if (isDemo) {
        setLoading(false);
        return;
      }

      const {
        data: { session: initialSession },
      } = await supabase.auth.getSession();

      if (!active) return;
      setSession(initialSession);
      setUser(initialSession?.user ?? null);

      if (initialSession?.user) {
        await fetchProfile(initialSession.user.id);
      }
      if (active) setLoading(false);
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        localStorage.removeItem(DEMO_FLAG_KEY);
        setIsDemo(false);
        fetchProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, isDemo]);

  const enterDemoMode = useCallback(() => {
    localStorage.setItem(DEMO_FLAG_KEY, '1');
    setIsDemo(true);
    setLoading(false);
  }, []);

  const exitDemoMode = useCallback(() => {
    localStorage.removeItem(DEMO_FLAG_KEY);
    setIsDemo(false);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  const updateLocalProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const signOut = useCallback(async () => {
    if (isDemo) {
      exitDemoMode();
      return;
    }
    await supabase.auth.signOut();
    setProfile(null);
  }, [isDemo, exitDemoMode]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        isDemo,
        loading,
        enterDemoMode,
        exitDemoMode,
        refreshProfile,
        updateLocalProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
