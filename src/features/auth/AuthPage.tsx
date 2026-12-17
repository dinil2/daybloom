import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Mail, Lock, User as UserIcon, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { APP_NAME } from '@/lib/config';
import { Button } from '@/components/ui/Button';
import { useAuth } from './AuthProvider';

type AuthMode = 'login' | 'signup' | 'forgot';

export function AuthPage({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const navigate = useNavigate();
  const { enterDemoMode } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate('/planner');
      } else if (mode === 'signup') {
        const { error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name.trim() || email.split('@')[0] },
            emailRedirectTo: `${window.location.origin}/planner`,
          },
        });
        if (err) throw err;
        setNotice('Account created! If email confirmation is enabled, check your inbox to sign in.');
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/settings`,
        });
        if (err) throw err;
        setNotice('We sent a password reset link to your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bg-page)] p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[440px] overflow-hidden rounded-[30px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-modal)]"
      >
        {/* Illustrated miniature meadow banner */}
        <div className="relative h-44 w-full overflow-hidden">
          <svg
            viewBox="0 0 440 176"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="auth-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8CC2E8" />
                <stop offset="65%" stopColor="#CBE4F5" />
                <stop offset="100%" stopColor="#F5E9D6" />
              </linearGradient>
              <radialGradient id="auth-sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7C8" />
                <stop offset="60%" stopColor="#FDE29B" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#FDE29B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="440" height="176" fill="url(#auth-sky)" />
            <circle cx="340" cy="54" r="46" fill="url(#auth-sun)" />
            <circle cx="340" cy="54" r="16" fill="#FFF7CC" />
            <g style={{ animation: 'cloud-drift 38s ease-in-out infinite' }}>
              <path
                d="M72 58c-9 0-16-6-16-14s7-13 15-13c3-9 12-15 22-15 12 0 22 9 23 20 8 1 14 7 14 14 0 5-4 8-10 8H72z"
                fill="#FFFFFF"
                fillOpacity="0.86"
              />
            </g>
            <g style={{ animation: 'balloon-bob 6s ease-in-out infinite' }}>
              <ellipse cx="286" cy="58" rx="9" ry="11" fill="#D87358" />
              <path d="M286 47c-3 4-3 18 0 22 3-4 3-18 0-22z" fill="#F8E7B4" />
              <rect x="283.5" y="72" width="5" height="4" rx="1" fill="#8B5E3C" />
            </g>
            <path d="M0 128 Q110 106 230 122 T440 118 L440 176 L0 176 Z" fill="#89BF88" />
            <path d="M0 142 Q140 126 280 144 T440 136 L440 176 L0 176 Z" fill="#639E68" />
            {/* Small blooming flowers */}
            {[62, 128, 210, 310, 378].map((x, idx) => (
              <g
                key={x}
                transform={`translate(${x}, ${144 + (idx % 2) * 8})`}
                style={{
                  transformOrigin: `${x}px 168px`,
                  animation: `flower-sway ${4 + idx * 0.4}s ease-in-out infinite`,
                }}
              >
                <line x1="0" y1="0" x2="0" y2="24" stroke="#3F7847" strokeWidth="2" />
                <circle
                  cx="0"
                  cy="-2"
                  r="6"
                  fill={['#A496DE', '#EC9D92', '#F4C572', '#E498B8', '#8CC4E8'][idx]}
                />
                <circle cx="0" cy="-2" r="2.4" fill="#FFF2B3" />
              </g>
            ))}
          </svg>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--bg-surface)] via-transparent to-transparent h-8" />
          <div className="absolute left-5 right-5 top-4 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1 text-[11px] font-medium text-[#1D2A44] backdrop-blur-md transition hover:bg-white"
            >
              <ArrowLeft className="h-3 w-3" />
              Back
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/75 px-3 py-1 text-[11px] font-medium text-[#1D2A44] backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#2E6F52]" />
              {APP_NAME}
            </span>
          </div>
        </div>

        <div className="px-7 pb-7 pt-3">
          <h1 className="font-serif-display text-3xl text-[var(--text-primary)]">
            {mode === 'login' && 'Welcome back.'}
            {mode === 'signup' && 'Plant your quiet space.'}
            {mode === 'forgot' && 'Reset your password.'}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {mode === 'login' && 'Sign in to tend your habits, calendar, and journal.'}
            {mode === 'signup' && 'Habits, calendar, goals, money, and books — on one calm screen.'}
            {mode === 'forgot' && 'Enter your email and we will send you a reset link.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  First name
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maya"
                    className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError(null);
                        setNotice(null);
                      }}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] pl-10 pr-4 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-[#D67C70]/40 bg-[#D67C70]/10 px-3.5 py-2.5 text-xs text-[#A53C30]">
                {error}
              </div>
            )}

            {notice && (
              <div className="rounded-2xl border border-[#5C9E72]/40 bg-[#5C9E72]/10 px-3.5 py-2.5 text-xs text-[#2B6B45]">
                {notice}
              </div>
            )}

            <Button type="submit" disabled={busy} className="h-11 w-full text-sm">
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Send reset link'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-xs text-[var(--text-secondary)]">
            {mode === 'login' ? (
              <span>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className="font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  Create an account
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className="font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  Sign in
                </button>
              </span>
            )}
          </div>

          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => {
                enterDemoMode();
                navigate('/planner');
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Explore interactive demo (Maya)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
