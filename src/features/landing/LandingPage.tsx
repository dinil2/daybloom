import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckSquare,
  Heart,
  Instagram,
  Linkedin,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sprout,
  Sun,
  Target,
  Wallet,
} from 'lucide-react';
import { APP_NAME } from '@/lib/config';
import { parseQuickAddInput } from '@/lib/quickAddParser';
import { useAuth } from '@/features/auth/AuthProvider';
import { YearGrowthSection } from './YearGrowthSection';
import { LiveSkyPreview } from '@/components/scene/LiveSkyPreview';

const DEMO_CHIPS = ['dentist friday 3pm', 'groceries $42', 'call mom sunday', 'drank 2 glasses'];

export function LandingPage() {
  const navigate = useNavigate();
  const { user, isDemo, enterDemoMode } = useAuth();
  const isAuthed = Boolean(user || isDemo);

  // Dark theme by default with clean Light/Dark switch
  const [isDark, setIsDark] = useState(true);

  // 3D Scroll-Craft Hero Stage (sticky headline + rising 3D showcase passing OVER the headline)
  const heroStageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end end'],
  });

  const headlineOpacity = useTransform(heroProgress, [0, 0.36], [1, 0]);
  const headlineScale = useTransform(heroProgress, [0, 0.4], [1, 0.92]);
  const headlineY = useTransform(heroProgress, [0, 0.4], [0, -24]);

  const showcaseRotateX = useTransform(heroProgress, [0, 0.55], [14, 0]);
  const showcaseScale = useTransform(heroProgress, [0, 0.6], [0.92, 1]);
  const showcaseY = useTransform(heroProgress, [0, 0.65], [28, -72]);

  const slides = useMemo(
    () => [
      {
        id: 'today',
        label: 'Living meadow',
        caption: 'Your daily habits bloom into wildflowers as the sky follows your local time.',
        image: isDark ? '/screenshots/dark-today.png' : '/screenshots/today.png',
      },
      {
        id: 'widgets',
        label: 'Library & Sleep',
        caption: 'Warm walnut bookshelf and an interactive moon dial to log your rest.',
        image: isDark ? '/screenshots/dark-widgets.png' : '/screenshots/widgets.png',
      },
      {
        id: 'calendar',
        label: 'Calm calendar',
        caption: 'Week, Month, Day, and Plan views with color-coded blocks and drag-to-move.',
        image: isDark ? '/screenshots/dark-calendar.png' : '/screenshots/calendar.png',
      },
      {
        id: 'goals',
        label: '2027 Year Board',
        caption: 'Goals grouped by life area with milestones and automatic habit tracking.',
        image: isDark ? '/screenshots/dark-goals.png' : '/screenshots/goals.png',
      },
      {
        id: 'money',
        label: 'Quiet money',
        caption: 'Monthly budgets, daily spend bars, and a no-spend streak calendar.',
        image: isDark ? '/screenshots/dark-money.png' : '/screenshots/money.png',
      },
      {
        id: 'garden',
        label: 'Year garden',
        caption: 'A growing cherry-blossom tree, 365-day green grid, and built-in focus timer.',
        image: isDark ? '/screenshots/dark-garden.png' : '/screenshots/night.png',
      },
    ],
    [isDark]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);

  useEffect(() => {
    if (!reelPlaying) return;
    const id = window.setInterval(() => {
      setSlideIdx((i) => (i + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [reelPlaying, slides.length]);

  // Live Quick Capture demo
  const [captureInput, setCaptureInput] = useState(
    'gym 7am tomorrow, coffee $6, call mom sunday, drank 2 glasses'
  );
  const parsedDemo = useMemo(() => parseQuickAddInput(captureInput), [captureInput]);

  // Mini self-care interactive demos
  const [demoGlasses, setDemoGlasses] = useState(4);
  const [demoBreathe, setDemoBreathe] = useState(false);

  const activeSlide = slides[slideIdx];

  function handleTryDemo() {
    enterDemoMode();
    navigate('/planner');
  }

  const pageBg = isDark ? '#0C101D' : '#F6F4EC';
  const surfaceBg = isDark ? '#151A2C' : '#FDFBF6';
  const subtleBg = isDark ? '#1B2238' : '#F1EFE7';
  const textPrimary = isDark ? '#EEF1FA' : '#17214A';
  const textSecondary = isDark ? '#9EA8C4' : '#536078';
  const borderCol = isDark ? 'rgba(238,241,250,0.09)' : 'rgba(29,42,68,0.10)';

  const waterFillPct = Math.min(1, demoGlasses / 8);
  const demoWaterTopY = 128 - waterFillPct * 96;

  return (
    <div
      className="min-h-dvh transition-colors duration-500 selection:bg-[#7A8CE8]/30"
      style={{ backgroundColor: pageBg, color: textPrimary }}
    >
      {/* Floating Pill Navbar with Dark/Light Switch + Top-Right Sign In / Sign Up */}
      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav
          aria-label="Main navigation"
          className="flex w-full max-w-5xl items-center justify-between rounded-full border border-white/15 bg-[#12172A]/88 px-4 py-2 text-white shadow-[0_18px_42px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:px-5"
        >
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2E6F52] text-white">
              <Sprout className="h-3.5 w-3.5" />
            </span>
            <span className="font-serif-display text-xl tracking-tight">{APP_NAME}</span>
          </a>

          <div className="hidden items-center gap-6 text-xs text-white/75 md:flex">
            <a href="#preview" className="transition hover:text-white">
              Tour
            </a>
            <a href="#capture" className="transition hover:text-white">
              Quick capture
            </a>
            <a href="#year" className="transition hover:text-white">
              A full year
            </a>
            <a href="#gallery" className="transition hover:text-white">
              Screens
            </a>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark / Light Theme Switch */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white/85 transition hover:bg-white/16 hover:text-white"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {isAuthed ? (
              <Link
                to="/planner"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F5C663] px-4 py-1.5 text-xs font-semibold text-[#231B0B] shadow-sm transition hover:bg-[#FFD377]"
              >
                Open planner
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1 rounded-full bg-[#F5C663] px-4 py-1.5 text-xs font-semibold text-[#231B0B] shadow-sm transition hover:bg-[#FFD377]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      {/* =====================================================================
          ACT 1: 3D SCROLL-CRAFT HERO (Sticky Headline + Rising 3D Showcase)
         ===================================================================== */}
      <section
        id="top"
        ref={heroStageRef}
        className="relative min-h-[140vh] px-4 pt-28 pb-10 sm:px-6 sm:pt-32"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 80% 50% at 50% 0%, #242C56 0%, #12162A 52%, #0C101D 100%)'
            : 'linear-gradient(180deg, #B9D9F2 0%, #D9EAF5 36%, #F6EFE2 78%, #F6F4EC 100%)',
        }}
      >
        {/* Background Atmospheric Plane: Twinkling Night Stars (Dark) or Clouds (Light) */}
        {isDark ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {[
              { l: '12%', t: '10%', s: 2 },
              { l: '28%', t: '18%', s: 2.5 },
              { l: '44%', t: '8%', s: 2 },
              { l: '66%', t: '14%', s: 3 },
              { l: '82%', t: '9%', s: 2 },
              { l: '90%', t: '24%', s: 2.5 },
              { l: '18%', t: '32%', s: 2 },
              { l: '75%', t: '28%', s: 2 },
            ].map((st, idx) => (
              <span
                key={idx}
                className="absolute rounded-full bg-white"
                style={{
                  left: st.l,
                  top: st.t,
                  width: st.s,
                  height: st.s,
                  animation: `twinkle ${2.8 + idx * 0.4}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        ) : (
          <svg
            viewBox="0 0 1200 220"
            className="pointer-events-none absolute inset-x-0 top-12 mx-auto w-full max-w-6xl opacity-75"
            aria-hidden="true"
          >
            <g style={{ animation: 'cloud-drift 42s ease-in-out infinite' }}>
              <path
                d="M120 110c-16 0-28-9-28-22s12-20 26-20c6-14 20-24 36-24 20 0 36 14 38 32 13 2 24 10 24 22 0 8-7 12-16 12H120z"
                fill="#FFFFFF"
              />
              <path
                d="M910 88c-14 0-24-8-24-18s10-17 22-17c5-12 17-20 31-20 17 0 31 12 33 27 11 1 20 9 20 19 0 6-6 9-14 9H910z"
                fill="#FFFFFF"
              />
            </g>
          </svg>
        )}

        {/* Sticky Mid-Plane Typography (Pinned while 3D Showcase glides over it) */}
        <motion.div
          style={{ opacity: headlineOpacity, scale: headlineScale, y: headlineY }}
          className="sticky top-24 z-10 mx-auto max-w-4xl text-center"
        >
          <div
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium backdrop-blur-md"
            style={{
              backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.78)',
              borderColor: borderCol,
              color: textPrimary,
            }}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F5C663]" />
            Habits, calendar, goals, journal, library &amp; money — all in {APP_NAME}
          </div>

          <h1 className="font-serif-display mx-auto mt-5 max-w-3xl text-5xl leading-[1.03] sm:text-7xl lg:text-[78px]">
            Finally, a planner{' '}
            <span className="italic" style={{ color: isDark ? '#F2B880' : '#B55436' }}>
              you&apos;ll love opening.
            </span>
          </h1>

          <p
            className="mx-auto mt-5 max-w-xl text-sm leading-relaxed sm:text-base"
            style={{ color: textSecondary }}
          >
            {APP_NAME} turns daily habits into wildflowers in a living landscape that shifts with
            your sky from sunrise to midnight. Scroll down to step inside.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isAuthed ? '/planner' : '/signup'}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5C663] px-7 text-sm font-semibold text-[#1E1708] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFD377]"
            >
              {isAuthed ? 'Open my planner' : 'Create free account'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleTryDemo}
              className="inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-medium backdrop-blur-md transition"
              style={{
                borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(29,42,68,0.16)',
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.82)',
                color: textPrimary,
              }}
            >
              <Play className="h-3.5 w-3.5 text-[#58C48E]" />
              Try interactive demo
            </button>
          </div>
        </motion.div>

        {/* Foreground 3D Rising Showcase Plane (Straightens cleanly below navbar) */}
        <div
          id="preview"
          className="relative z-20 mx-auto mt-20 max-w-5xl"
          style={{ perspective: '1400px' }}
        >
          <motion.div
            style={{
              rotateX: showcaseRotateX,
              scale: showcaseScale,
              y: showcaseY,
              transformStyle: 'preserve-3d',
            }}
            className="rounded-[32px] border-[8px] border-[#1D243C] bg-[#161B2E] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.65)]"
          >
            <div className="relative overflow-hidden rounded-[24px] bg-[#101424] text-left">
              {/* Top Interactive Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#171C30] px-4 py-2.5 text-[11px] text-white/75">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E68A7E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EBC672]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#7EC492]" />
                  <span className="ml-2 font-medium text-white">{APP_NAME}</span>
                </div>

                <div className="flex flex-wrap items-center gap-1">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className="rounded-full px-2.5 py-1 text-[10px] font-medium transition-all"
                      style={{
                        backgroundColor: slideIdx === idx ? '#F5C663' : 'transparent',
                        color: slideIdx === idx ? '#1B2238' : 'rgba(255,255,255,0.72)',
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setReelPlaying((v) => !v)}
                    aria-label={reelPlaying ? 'Pause showcase' : 'Play showcase'}
                    className="ml-1 flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                  >
                    {reelPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              {/* Ultra-Calm Auto-Switching Screenshot Stage */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101424]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${activeSlide.id}-${isDark ? 'd' : 'l'}`}
                    src={activeSlide.image}
                    alt={`${APP_NAME} — ${activeSlide.label}`}
                    initial={{ opacity: 0, scale: 1.035, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.985, filter: 'blur(3px)' }}
                    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover object-top"
                  />
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
                  <div className="rounded-full border border-white/15 bg-[#0F1322]/85 px-4 py-1.5 text-center text-xs text-white backdrop-blur-md">
                    <span className="font-semibold text-[#F5C663]">{activeSlide.label}:</span>{' '}
                    {activeSlide.caption}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          ACT 2: INTERACTIVE QUICK CAPTURE DEMO
         ===================================================================== */}
      <section id="capture" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.16em]" style={{ color: textSecondary }}>
            Natural-language Quick Add
          </p>
          <h2 className="font-serif-display mt-2 text-4xl sm:text-5xl">Get it out of your head.</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm" style={{ color: textSecondary }}>
            Type comma-separated thoughts like you&apos;d say them. {APP_NAME} sorts times into your
            calendar, amounts into money, and habits into your meadow.
          </p>
        </div>

        <div
          className="mt-8 rounded-[28px] border p-5 shadow-xl sm:p-7"
          style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
        >
          <input
            type="text"
            value={captureInput}
            onChange={(e) => setCaptureInput(e.target.value)}
            aria-label="Try natural language quick capture"
            className="h-12 w-full rounded-2xl border px-4 text-sm outline-none focus:border-[#7A8CE8]"
            style={{
              backgroundColor: subtleBg,
              borderColor: borderCol,
              color: textPrimary,
            }}
          />

          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() =>
                  setCaptureInput((prev) => (prev.trim() ? `${prev.trim()}, ${chip}` : chip))
                }
                className="rounded-full border px-3 py-1 text-xs transition hover:border-[#F5C663]"
                style={{
                  backgroundColor: subtleBg,
                  borderColor: borderCol,
                  color: textSecondary,
                }}
              >
                + {chip}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                { kind: 'event', label: 'Calendar', icon: Calendar, color: '#5A8FB8' },
                { kind: 'task', label: 'To do', icon: CheckSquare, color: '#8B7EC8' },
                { kind: 'expense', label: 'Money', icon: Wallet, color: '#C6A256' },
                { kind: 'habit', label: 'Habits', icon: Sprout, color: '#5C9E72' },
              ] as const
            ).map((bucket) => {
              const Icon = bucket.icon;
              const matches = parsedDemo.filter((p) => p.kind === bucket.kind);
              return (
                <div
                  key={bucket.kind}
                  className="rounded-2xl border p-4"
                  style={{ backgroundColor: subtleBg, borderColor: borderCol }}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: bucket.color }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {bucket.label}
                  </div>
                  <div className="mt-3 space-y-2">
                    {matches.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-xl p-2.5"
                        style={{ backgroundColor: surfaceBg }}
                      >
                        <p className="text-xs font-medium">{m.title}</p>
                        <p className="text-[10px]" style={{ color: textSecondary }}>
                          {m.subtitle}
                        </p>
                      </div>
                    ))}
                    {matches.length === 0 && (
                      <p className="text-[11px] opacity-60">Nothing parsed here yet.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 3: INTERACTIVE "GIVE IT A YEAR" GROWING NANO BANANA TREE + 365 GRID
         ===================================================================== */}
      <YearGrowthSection isDark={isDark} />

      {/* =====================================================================
          ACT 4: REAL SCREENSHOTS GALLERY (Dark/Light Adaptive)
         ===================================================================== */}
      <section id="gallery" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.16em]" style={{ color: textSecondary }}>
            Inside {APP_NAME}
          </p>
          <h2 className="font-serif-display mt-2 text-4xl sm:text-5xl">
            Every space designed for calm focus.
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {slides.map((s) => (
            <figure
              key={s.id}
              className="group overflow-hidden rounded-[24px] border shadow-lg transition duration-300 hover:-translate-y-1.5"
              style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#101424]">
                <img
                  src={s.image}
                  alt={s.label}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <figcaption className="p-4">
                <h3 className="font-serif-display text-2xl">{s.label}</h3>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: textSecondary }}>
                  {s.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* =====================================================================
          ACT 5: INTERACTIVE SELF-CARE INSTRUMENTS (Real Water Glass + Breathe)
         ===================================================================== */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {/* Interactive Illustrated Glass of Water */}
          <div
            className="flex flex-col justify-between rounded-[26px] border p-6 shadow-lg"
            style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
          >
            <div>
              <h3 className="font-serif-display text-2xl">Hydration</h3>
              <p className="mt-0.5 text-xs" style={{ color: textSecondary }}>
                {demoGlasses} of 8 glasses poured today.
              </p>
            </div>

            <div className="my-3 flex justify-center">
              <svg viewBox="0 0 140 146" className="h-[132px] w-[124px]" aria-hidden="true">
                <defs>
                  <clipPath id="lp-glass-clip">
                    <path d="M30 22 L110 22 L100 128 Q99 134 92 134 L48 134 Q41 134 40 128 Z" />
                  </clipPath>
                  <linearGradient id="lp-water-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9BC7E8" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#4F84B0" stopOpacity="0.95" />
                  </linearGradient>
                </defs>
                <g clipPath="url(#lp-glass-clip)">
                  <g
                    style={{
                      transform: `translateY(${demoWaterTopY}px)`,
                      transition: 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  >
                    <g style={{ animation: 'water-wave 4s linear infinite' }}>
                      <path
                        d="M0 4 Q20 -2 40 4 T80 4 T120 4 T160 4 T200 4 T240 4 L240 130 L0 130 Z"
                        fill="url(#lp-water-grad)"
                      />
                    </g>
                    <rect x="44" y="4" width="16" height="14" rx="4" fill="#EBF6FF" fillOpacity="0.72" transform="rotate(-8 52 11)" />
                    <rect x="64" y="2" width="18" height="15" rx="4" fill="#F2F9FF" fillOpacity="0.75" transform="rotate(7 73 10)" />
                    <rect x="84" y="5" width="14" height="13" rx="3" fill="#E4F2FC" fillOpacity="0.7" transform="rotate(-5 91 11)" />
                  </g>
                </g>
                <path
                  d="M28 20 L112 20 L101 128 Q100 135 92 135 L48 135 Q40 135 39 128 Z"
                  fill="rgba(255,255,255,0.06)"
                  stroke={isDark ? 'rgba(255,255,255,0.25)' : 'rgba(29,42,68,0.25)'}
                  strokeWidth="1.5"
                />
                {[42, 62, 82, 102, 120].map((y) => (
                  <line
                    key={y}
                    x1="92"
                    y1={y}
                    x2="100"
                    y2={y}
                    stroke={isDark ? 'rgba(255,255,255,0.35)' : 'rgba(29,42,68,0.35)'}
                    strokeWidth="1.2"
                  />
                ))}
              </svg>
            </div>

            <button
              type="button"
              onClick={() => setDemoGlasses((g) => (g >= 8 ? 1 : g + 1))}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#5A8FB8] py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#4A7EA8] active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5" />
              Pour a glass
            </button>
          </div>

          {/* Interactive Slow Breathing Halo */}
          <div
            className="flex flex-col items-center justify-between rounded-[26px] border p-6 text-center shadow-lg"
            style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
          >
            <div>
              <h3 className="font-serif-display text-2xl">Slow breathing</h3>
              <p className="mt-1 text-xs" style={{ color: textSecondary }}>
                Four seconds in, six seconds out.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDemoBreathe((v) => !v)}
              className="relative my-4 flex h-28 w-28 items-center justify-center rounded-full"
            >
              <span
                className="absolute inset-0 rounded-full bg-[#8CC5B8]/25 transition-transform duration-[4000ms] ease-in-out"
                style={{ transform: demoBreathe ? 'scale(1.22)' : 'scale(0.88)' }}
              />
              <span
                className="absolute inset-3 rounded-full bg-[#A89BE8]/25 transition-transform duration-[4000ms] ease-in-out"
                style={{ transform: demoBreathe ? 'scale(1.15)' : 'scale(0.92)' }}
              />
              <span className="relative z-10 font-serif-display text-xl">
                {demoBreathe ? 'Breathe in' : 'Begin'}
              </span>
            </button>
            <span className="text-[11px]" style={{ color: textSecondary }}>
              Logs directly to Meditation
            </span>
          </div>

          {/* 10 Thoughtful Spaces */}
          <div
            className="flex flex-col justify-between rounded-[26px] border p-6 shadow-lg"
            style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
          >
            <div>
              <h3 className="font-serif-display text-2xl">10 thoughtful spaces</h3>
              <p className="mt-1 text-xs" style={{ color: textSecondary }}>
                Customize which widgets show on your Home screen anytime.
              </p>
            </div>
            <ul className="my-4 space-y-2.5 text-xs" style={{ color: textSecondary }}>
              <li className="flex items-center gap-2.5">
                <Target className="h-4 w-4 text-[#D88062]" />
                Goals &amp; 2027 Year Board with milestones
              </li>
              <li className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[#5A8FB8]" />
                Walnut Library bookshelf &amp; reading tracker
              </li>
              <li className="flex items-center gap-2.5">
                <Wallet className="h-4 w-4 text-[#C6A256]" />
                Monthly budgets &amp; no-spend streak grid
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-[#5C9E72]" />
                5-step Sunday Reset weekly reflection
              </li>
            </ul>
            <Link
              to={isAuthed ? '/planner' : '/signup'}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#F5C663] hover:underline"
            >
              Explore all spaces <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          ACT 6: LIVE TIME-AWARE HERO LANDSCAPE (Auto Local Time + Smooth Clock)
         ===================================================================== */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="mb-6 text-center">
          <p
            className="text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: textSecondary }}
          >
            Always in sync with your sky
          </p>
          <h2 className="font-serif-display mt-2 text-4xl sm:text-5xl">
            Live sky, real time, gentle bloom.
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm" style={{ color: textSecondary }}>
            Automatically matches your real local time of day — or tap the sunrise, day, sunset,
            and night icons below to preview any moment.
          </p>
        </div>

        <LiveSkyPreview />
      </section>

      {/* =====================================================================
          ACT 7: CREATIVE CLOSING CTA & DINIL BHASHANA DEVELOPER FOOTER
         ===================================================================== */}
      <footer
        className="border-t px-4 py-16 text-center sm:px-6"
        style={{ backgroundColor: surfaceBg, borderColor: borderCol }}
      >
        <h2 className="font-serif-display text-4xl sm:text-5xl">Start your meadow today.</h2>
        <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: textSecondary }}>
          Private per-user accounts secured with Row Level Security. Export your data anytime.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={isAuthed ? '/planner' : '/signup'}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5C663] px-6 text-sm font-semibold text-[#231B0B] shadow-sm transition hover:bg-[#FFD377]"
          >
            {isAuthed ? 'Open my planner' : 'Create free account'}
            <ArrowRight className="h-4 w-4" />
          </Link>
          {!isAuthed && (
            <Link
              to="/login"
              className="inline-flex h-11 items-center rounded-full border px-6 text-sm font-medium transition"
              style={{ borderColor: borderCol, color: textPrimary }}
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Creative Developer Credit + Social Links */}
        <div
          className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4 border-t pt-8"
          style={{ borderColor: borderCol }}
        >
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm">
            <span style={{ color: textSecondary }}>Crafted &amp; developed with</span>
            <Heart
              className="h-4 w-4 text-[#F26CA7] animate-pulse"
              fill="#F26CA7"
              aria-label="pink heart"
            />
            <span style={{ color: textSecondary }}>by</span>
            <span className="font-serif-display text-xl tracking-wide bg-gradient-to-r from-[#F5C663] via-[#F28BB8] to-[#8EA8F8] bg-clip-text text-transparent">
              Dinil Bhashana
            </span>
          </p>

          <div className="flex items-center gap-3">
            <a
              href="https://www.instagram.com/_dinil.b/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 hover:border-[#F26CA7]"
              style={{
                backgroundColor: subtleBg,
                borderColor: borderCol,
                color: textPrimary,
              }}
            >
              <Instagram className="h-3.5 w-3.5 text-[#F26CA7]" />
              @_dinil.b
            </a>
            <a
              href="https://www.linkedin.com/in/dinil-bhashana/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition hover:-translate-y-0.5 hover:border-[#7A9CF5]"
              style={{
                backgroundColor: subtleBg,
                borderColor: borderCol,
                color: textPrimary,
              }}
            >
              <Linkedin className="h-3.5 w-3.5 text-[#7A9CF5]" />
              Dinil Bhashana
            </a>
          </div>

          <p className="text-[11px]" style={{ color: textSecondary }}>
            © {new Date().getFullYear()} {APP_NAME}. Calm digital instrument for daily life.
          </p>
        </div>
      </footer>
    </div>
  );
}
