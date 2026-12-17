import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import type { AccentColor } from '@/lib/config';
import { useAuth } from './AuthProvider';
import { useUIStore } from '@/stores/useUIStore';

const TIMEZONES = [
  Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Colombo',
  'Asia/Tokyo',
  'Australia/Sydney',
].filter((v, i, a) => a.indexOf(v) === i);

export function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth();
  const { setAccent } = useUIStore();
  const [name, setName] = useState(profile?.display_name || '');
  const [timezone, setTimezone] = useState(
    profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [accent, setAccentChoice] = useState<AccentColor>(profile?.accent_color || 'green');
  const [waterGoal, setWaterGoal] = useState(profile?.water_goal || 8);
  const [saving, setSaving] = useState(false);

  async function handleFinish() {
    if (!user) return;
    setSaving(true);
    setAccent(accent);
    await supabase
      .from('profiles')
      .update({
        display_name: name.trim() || 'Friend',
        timezone,
        accent_color: accent,
        water_goal: waterGoal,
        onboarding_completed: true,
      })
      .eq('id', user.id);
    await refreshProfile();
    setSaving(false);
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-page)] p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-[30px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-7 shadow-[var(--shadow-modal)]"
      >
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
          Welcome
        </p>
        <h1 className="font-serif-display mt-1 text-3xl text-[var(--text-primary)]">
          Make it feel like your room.
        </h1>
        <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
          We already planted your starter meadow. Personalize a few details and you are ready.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              What should we call you?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your first name"
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[var(--text-secondary)]">
              Accent color
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'green', label: 'Forest Green', swatch: '#2E6F52' },
                  { id: 'rose', label: 'Petal Rose', swatch: '#C85A77' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAccentChoice(item.id);
                    setAccent(item.id);
                  }}
                  className="flex items-center justify-between rounded-2xl border px-3.5 py-3 text-xs font-medium transition"
                  style={{
                    borderColor: accent === item.id ? item.swatch : 'var(--border-subtle)',
                    backgroundColor:
                      accent === item.id ? 'var(--bg-surface-elevated)' : 'var(--bg-surface-subtle)',
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: item.swatch }}
                    />
                    {item.label}
                  </span>
                  {accent === item.id && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Daily water goal ({waterGoal} glasses)
            </label>
            <input
              type="range"
              min={4}
              max={14}
              value={waterGoal}
              onChange={(e) => setWaterGoal(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
        </div>

        <Button onClick={handleFinish} disabled={saving} className="mt-7 h-11 w-full">
          {saving ? 'Setting up…' : 'Open my planner'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </motion.div>
    </div>
  );
}
