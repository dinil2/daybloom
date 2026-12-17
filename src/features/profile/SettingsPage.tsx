import React, { useEffect, useState } from 'react';
import { Download, LogOut, Trash2, Upload, Check, Sun, Moon, Monitor, RotateCcw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthProvider';
import { usePlannerData } from '@/hooks/usePlannerData';
import { useUIStore, type HomeWidgetsConfig } from '@/stores/useUIStore';
import type { AccentColor, SceneMode, ThemeMode } from '@/lib/config';

const HOME_WIDGET_ITEMS: { key: keyof HomeWidgetsConfig; label: string; desc: string }[] = [
  { key: 'habits', label: 'Habits meadow grid', desc: 'Daily habit tiles and flower vine progress' },
  { key: 'water', label: 'Drink water glass', desc: 'Animated water glass and pour controls' },
  { key: 'mood', label: 'How do you feel?', desc: 'Mood faces and daily energy slider' },
  { key: 'scheduleAndTasks', label: 'Top 3 & Today’s schedule', desc: 'Priority checklist and sky timeline' },
  { key: 'library', label: 'Library bookshelf', desc: 'Reading now covers and finished spines' },
  { key: 'sleep', label: 'Sleep moon dial', desc: 'Draggable moon arc and 7-day sleep chart' },
  { key: 'forestBreatheBalance', label: 'Forest, Breathe & Life balance', desc: 'Focus tree, breathing halo, and consistency' },
];

export function SettingsPage() {
  const { user, isDemo, signOut } = useAuth();
  const { dataset, updateProfile } = usePlannerData();
  const {
    pushToast,
    theme,
    accent,
    sceneMode,
    setTheme,
    setAccent,
    setSceneMode,
    homeWidgets,
    toggleHomeWidget,
    resetHomeWidgets,
  } = useUIStore();

  const [displayName, setDisplayName] = useState(dataset.profile.display_name);
  const [timezone, setTimezone] = useState(dataset.profile.timezone);
  const [waterGoal, setWaterGoal] = useState(dataset.profile.water_goal);
  const [sleepGoal, setSleepGoal] = useState(dataset.profile.sleep_goal);
  const [weekStart, setWeekStart] = useState<0 | 1>(dataset.profile.week_start_day);
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Keep form inputs synced whenever profile loads or updates
  useEffect(() => {
    setDisplayName(dataset.profile.display_name);
    setTimezone(dataset.profile.timezone);
    setWaterGoal(dataset.profile.water_goal);
    setSleepGoal(dataset.profile.sleep_goal);
    setWeekStart(dataset.profile.week_start_day);
  }, [dataset.profile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      display_name: displayName.trim() || 'Friend',
      timezone,
      water_goal: waterGoal,
      sleep_goal: sleepGoal,
      week_start_day: weekStart,
      theme,
      accent_color: accent,
      scene_mode: sceneMode,
    });
    setSaving(false);
    pushToast({ title: 'Settings saved' });
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isDemo || !user) {
      const reader = new FileReader();
      reader.onload = () => {
        updateProfile({ avatar_url: reader.result as string });
        pushToast({ title: 'Avatar updated (demo)' });
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      await updateProfile({ avatar_url: data.publicUrl });
      pushToast({ title: 'Avatar uploaded' });
    } catch (err) {
      pushToast({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Check storage bucket permissions',
        variant: 'error',
      });
    } finally {
      setUploading(false);
    }
  }

  async function handlePasswordChange() {
    if (newPassword.length < 6) {
      pushToast({ title: 'Password must be at least 6 characters', variant: 'error' });
      return;
    }
    if (isDemo) {
      pushToast({ title: 'Password change disabled in demo mode' });
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      pushToast({ title: error.message, variant: 'error' });
    } else {
      setNewPassword('');
      pushToast({ title: 'Password updated' });
    }
  }

  function handleExportData() {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daybloom-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Data exported as JSON' });
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      'Delete your planner data and sign out? This cannot be undone.'
    );
    if (!confirmed) return;
    if (!isDemo && user) {
      await supabase.from('profiles').delete().eq('id', user.id);
    }
    await signOut();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-16">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
          Preferences
        </p>
        <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Tune the look, home screen widgets, and quiet rhythm of Daybloom.
        </p>
      </div>

      {/* Profile & Appearance */}
      <form onSubmit={handleSaveProfile} className="calm-card space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[var(--accent-primary-soft)] font-serif-display text-xl text-[var(--accent-primary)]">
            {dataset.profile.avatar_url ? (
              <img
                src={dataset.profile.avatar_url}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1">
            <h2 className="font-serif-display text-2xl">{displayName || 'Friend'}</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {isDemo ? 'Interactive demo account' : user?.email}
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2 text-xs font-medium transition hover:border-[var(--border-strong)]">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? 'Uploading…' : 'Upload avatar'}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Display name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Timezone
            </label>
            <input
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>

        {/* Theme & Accent (apply & persist immediately) */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
              Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Night', icon: Moon },
                  { id: 'auto', label: 'Auto', icon: Monitor },
                ] as { id: ThemeMode; label: string; icon: typeof Sun }[]
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTheme(t.id);
                      updateProfile({ theme: t.id });
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition"
                    style={{
                      borderColor:
                        theme === t.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      backgroundColor:
                        theme === t.id ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
              Accent color
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'green', label: 'Forest Green', swatch: '#2E6F52' },
                  { id: 'rose', label: 'Petal Rose', swatch: '#C85A77' },
                ] as { id: AccentColor; label: string; swatch: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setAccent(c.id);
                    updateProfile({ accent_color: c.id });
                  }}
                  className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-medium transition"
                  style={{
                    borderColor: accent === c.id ? c.swatch : 'var(--border-subtle)',
                    backgroundColor:
                      accent === c.id ? 'var(--bg-surface-elevated)' : 'var(--bg-surface-subtle)',
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 rounded-full" style={{ background: c.swatch }} />
                    {c.label}
                  </span>
                  {accent === c.id && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scene mode */}
        <div>
          <label className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
            Hero landscape time-of-day
          </label>
          <div className="flex flex-wrap gap-2">
            {(['auto', 'sunrise', 'day', 'sunset', 'night'] as SceneMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setSceneMode(m);
                  updateProfile({ scene_mode: m });
                }}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition"
                style={{
                  borderColor: sceneMode === m ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  backgroundColor:
                    sceneMode === m ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Goals & Week start */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Daily water goal (glasses)
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={waterGoal}
              onChange={(e) => setWaterGoal(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Sleep target (hours)
            </label>
            <input
              type="number"
              step={0.5}
              min={4}
              max={12}
              value={sleepGoal}
              onChange={(e) => setSleepGoal(Number(e.target.value))}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Week starts on
            </label>
            <select
              value={weekStart}
              onChange={(e) => setWeekStart(Number(e.target.value) as 0 | 1)}
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3 text-sm outline-none"
            >
              <option value={1}>Monday</option>
              <option value={0}>Sunday</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </form>

      {/* Customize Home Page Widgets */}
      <section className="calm-card space-y-4 p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-2xl">Customize Home Page</h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Hide any sections you don&apos;t need on your Today dashboard.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={resetHomeWidgets}>
            <RotateCcw className="h-3.5 w-3.5" />
            Show all
          </Button>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {HOME_WIDGET_ITEMS.map((item) => {
            const enabled = homeWidgets[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={`Toggle ${item.label}`}
                  onClick={() => toggleHomeWidget(item.key)}
                  className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: enabled ? 'var(--accent-primary)' : 'var(--border-strong)',
                  }}
                >
                  <span
                    className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200"
                    style={{
                      transform: enabled ? 'translateX(22px)' : 'translateX(4px)',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security & Data */}
      <div className="calm-card space-y-5 p-6">
        <h2 className="font-serif-display text-2xl">Account &amp; Data</h2>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none"
          />
          <Button variant="secondary" onClick={handlePasswordChange}>
            Change password
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportData}>
              <Download className="h-3.5 w-3.5" />
              Export my data (JSON)
            </Button>
            <Button variant="secondary" size="sm" onClick={signOut}>
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </div>
          <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete account
          </Button>
        </div>
      </div>
    </div>
  );
}
