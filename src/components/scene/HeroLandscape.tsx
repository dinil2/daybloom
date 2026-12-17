import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Moon, Sun, Sunrise, Sunset, Zap } from 'lucide-react';
import { HABIT_PALETTES, type ActiveScene, type SceneMode } from '@/lib/config';
import { formatHeroDate, getGreeting, resolveSceneMode, todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';
import { useUIStore } from '@/stores/useUIStore';
import { SmoothClock } from './SmoothClock';

const SCENE_PALETTES: Record<
  ActiveScene,
  {
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    lake: string;
    farHill: string;
    midHill: string;
    nearHill: string;
    pine: string;
    text: string;
    subtext: string;
    chipBg: string;
    chipText: string;
    sunX: number;
    sunY: number;
    sunColor: string;
    sunGlow: string;
  }
> = {
  sunrise: {
    skyTop: '#7BA8D4',
    skyMid: '#DFB9B5',
    skyBottom: '#F9DFB8',
    lake: '#C8D8E6',
    farHill: '#92B88C',
    midHill: '#79A874',
    nearHill: '#5A8D5B',
    pine: '#5A855C',
    text: '#1D2A44',
    subtext: 'rgba(29, 42, 68, 0.75)',
    chipBg: 'rgba(255, 253, 248, 0.72)',
    chipText: '#1D2A44',
    sunX: 810,
    sunY: 160,
    sunColor: '#FFE8A3',
    sunGlow: '#FFD08A',
  },
  day: {
    skyTop: '#76B5E2',
    skyMid: '#B5DAF2',
    skyBottom: '#E3F1F8',
    lake: '#C4E0F0',
    farHill: '#95C78E',
    midHill: '#7BB878',
    nearHill: '#5B9C60',
    pine: '#5D9460',
    text: '#1D2A44',
    subtext: 'rgba(29, 42, 68, 0.72)',
    chipBg: 'rgba(255, 253, 248, 0.78)',
    chipText: '#1D2A44',
    sunX: 830,
    sunY: 84,
    sunColor: '#FFF6B8',
    sunGlow: '#FFE68A',
  },
  sunset: {
    skyTop: '#464178',
    skyMid: '#B8768C',
    skyBottom: '#F2B58A',
    lake: '#A78BA8',
    farHill: '#6E6E8A',
    midHill: '#5A6D6E',
    nearHill: '#3E5855',
    pine: '#3D4C52',
    text: '#FAF8FF',
    subtext: 'rgba(250, 248, 255, 0.8)',
    chipBg: 'rgba(26, 24, 48, 0.42)',
    chipText: '#FAF8FF',
    sunX: 825,
    sunY: 162,
    sunColor: '#FFD699',
    sunGlow: '#F59B6E',
  },
  night: {
    skyTop: '#161B38',
    skyMid: '#282E59',
    skyBottom: '#434375',
    lake: '#353C6B',
    farHill: '#333D5E',
    midHill: '#2C424E',
    nearHill: '#21363E',
    pine: '#1F303B',
    text: '#F2F4FC',
    subtext: 'rgba(242, 244, 252, 0.76)',
    chipBg: 'rgba(18, 22, 42, 0.54)',
    chipText: '#F2F4FC',
    sunX: 790,
    sunY: 86,
    sunColor: '#F6F7FF',
    sunGlow: '#A5B2F0',
  },
};

const FLOWER_POSITIONS = [
  { x: 64, y: 266, scale: 0.92, type: 'cosmos' },
  { x: 132, y: 274, scale: 0.86, type: 'tulip' },
  { x: 204, y: 258, scale: 1.04, type: 'cosmos' },
  { x: 278, y: 272, scale: 0.95, type: 'lupine' },
  { x: 356, y: 264, scale: 0.88, type: 'daisy' },
  { x: 432, y: 276, scale: 0.96, type: 'tulip' },
  { x: 512, y: 260, scale: 1.05, type: 'tulip' },
  { x: 592, y: 274, scale: 0.9, type: 'cosmos' },
  { x: 672, y: 266, scale: 0.94, type: 'lupine' },
  { x: 748, y: 272, scale: 0.86, type: 'daisy' },
  { x: 824, y: 262, scale: 0.98, type: 'cosmos' },
  { x: 900, y: 275, scale: 0.9, type: 'tulip' },
  { x: 974, y: 266, scale: 0.92, type: 'daisy' },
  { x: 1044, y: 274, scale: 0.88, type: 'lupine' },
] as const;

const STARS = [
  { x: 110, y: 34, r: 1.4, d: 2.6 },
  { x: 240, y: 52, r: 1.2, d: 3.4 },
  { x: 380, y: 28, r: 1.8, d: 2.8 },
  { x: 495, y: 46, r: 1.1, d: 4.0 },
  { x: 610, y: 30, r: 1.5, d: 3.1 },
  { x: 690, y: 62, r: 1.3, d: 2.5 },
  { x: 910, y: 36, r: 1.7, d: 3.6 },
  { x: 985, y: 58, r: 1.2, d: 2.9 },
  { x: 1060, y: 32, r: 1.4, d: 3.3 },
  { x: 310, y: 74, r: 1.1, d: 3.8 },
  { x: 550, y: 68, r: 1.2, d: 2.7 },
];

const FIREFLIES = [
  { x: 165, y: 235, d: 5.2 },
  { x: 345, y: 248, d: 6.1 },
  { x: 540, y: 230, d: 4.8 },
  { x: 715, y: 242, d: 5.7 },
  { x: 880, y: 232, d: 6.4 },
];

export function HeroLandscape() {
  const { dataset, updateProfile } = usePlannerData();
  const { sceneMode, setSceneMode, todayXpEarned } = useUIStore();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const activeScene: ActiveScene = resolveSceneMode(sceneMode);
  const palette = SCENE_PALETTES[activeScene];
  const isNight = activeScene === 'night';
  const isSunset = activeScene === 'sunset';

  const today = todayIso();
  const completedHabitIds = new Set(
    dataset.habitLogs.filter((l) => l.log_date === today && l.completed).map((l) => l.habit_id)
  );
  const totalHabits = dataset.habits.length;
  const completedCount = dataset.habits.filter((h) => completedHabitIds.has(h.id)).length;

  function handleScenePick(mode: ActiveScene) {
    const next: SceneMode = sceneMode === mode ? 'auto' : mode;
    setSceneMode(next);
    updateProfile({ scene_mode: next });
  }

  const greeting =
    sceneMode === 'auto'
      ? getGreeting(dataset.profile.display_name)
      : sceneMode === 'sunrise' || sceneMode === 'day'
        ? `Good morning, ${dataset.profile.display_name || 'Friend'}`
        : sceneMode === 'sunset'
          ? `Good evening, ${dataset.profile.display_name || 'Friend'}`
          : `Still up, ${dataset.profile.display_name || 'Friend'}`;

  return (
    <section
      aria-label="Living meadow hero"
      className={`relative w-full overflow-hidden rounded-[28px] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] ${
        hidden ? 'scene-paused' : ''
      }`}
      style={{ height: 'clamp(224px, 28vw, 296px)' }}
    >
      {/* Layered Illustrated SVG Scene */}
      <svg
        viewBox="0 0 1120 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-all duration-700"
      >
        <defs>
          <linearGradient id="hero-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.skyTop} style={{ transition: 'stop-color 700ms' }} />
            <stop offset="58%" stopColor={palette.skyMid} style={{ transition: 'stop-color 700ms' }} />
            <stop offset="100%" stopColor={palette.skyBottom} style={{ transition: 'stop-color 700ms' }} />
          </linearGradient>
          <radialGradient id="hero-celestial-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.sunColor} stopOpacity="0.95" />
            <stop offset="38%" stopColor={palette.sunGlow} stopOpacity="0.45" />
            <stop offset="100%" stopColor={palette.sunGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-aurora" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#58D5B0" stopOpacity="0" />
            <stop offset="35%" stopColor="#68C6B4" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#9A88E8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#9A88E8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="1120" height="300" fill="url(#hero-sky-grad)" />

        {/* Night Aurora + Stars */}
        <g style={{ opacity: isNight ? 1 : 0, transition: 'opacity 700ms ease' }}>
          <path
            d="M120 75 Q360 18 620 68 T1060 46 L1060 118 Q620 142 360 92 T120 124 Z"
            fill="url(#hero-aurora)"
          />
          {STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill="#FFFFFF"
              style={{ animation: `twinkle ${s.d}s ease-in-out infinite`, animationDelay: `${idx * 0.25}s` }}
            />
          ))}
        </g>

        {/* Sun / Moon + Rotating Rays */}
        <g
          style={{
            transform: `translate(${palette.sunX}px, ${palette.sunY}px)`,
            transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle cx="0" cy="0" r="118" fill="url(#hero-celestial-glow)" />
          {!isNight && (
            <g style={{ animation: 'sun-rays-spin 54s linear infinite' }}>
              {Array.from({ length: 12 }, (_, i) => (
                <polygon
                  key={i}
                  points="-5,-26 5,-26 14,-128 -14,-128"
                  fill={palette.sunColor}
                  fillOpacity="0.16"
                  transform={`rotate(${i * 30})`}
                />
              ))}
            </g>
          )}
          <circle cx="0" cy="0" r={isNight ? 20 : 24} fill={palette.sunColor} />
          {isNight && (
            <>
              <circle cx="-6" cy="-4" r="4" fill="#DCE0F2" fillOpacity="0.5" />
              <circle cx="7" cy="5" r="3" fill="#DCE0F2" fillOpacity="0.45" />
            </>
          )}
        </g>

        {/* Drifting Clouds */}
        <g
          style={{
            opacity: isNight ? 0.22 : 0.85,
            transition: 'opacity 700ms ease',
            animation: 'cloud-drift 44s ease-in-out infinite',
          }}
        >
          <path
            d="M110 132c-12 0-21-7-21-17s9-16 20-16c4-11 15-19 28-19 15 0 28 11 29 25 10 1 18 8 18 17 0 6-5 10-12 10H110z"
            fill="#FFFFFF"
            fillOpacity="0.82"
          />
          <path
            d="M650 112c-14 0-24-8-24-19s10-18 22-18c5-12 17-20 32-20 17 0 31 12 33 28 11 1 20 9 20 19 0 6-6 10-14 10H650z"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
        </g>

        {/* Hot-Air Balloon (visible daytime / sunrise / sunset) */}
        <g
          style={{
            opacity: isNight ? 0.35 : 1,
            transition: 'opacity 700ms ease',
            animation: 'balloon-bob 6.5s ease-in-out infinite',
          }}
          transform="translate(722, 86)"
        >
          <ellipse cx="0" cy="0" rx="15" ry="18" fill="#D46E53" />
          <path d="M0 -18 C-7 -8 -7 8 0 18 C7 8 7 -8 0 -18 Z" fill="#F8E7B4" />
          <path d="M-15 0 Q0 4 15 0" stroke="#5A8FB8" strokeWidth="3.5" fill="none" />
          <line x1="-5" y1="17" x2="-3" y2="25" stroke="#6B4C35" strokeWidth="1" />
          <line x1="5" y1="17" x2="3" y2="25" stroke="#6B4C35" strokeWidth="1" />
          <rect x="-4" y="25" width="8" height="6" rx="1.5" fill="#7D563B" />
        </g>

        {/* Tiny Birds */}
        {!isNight && (
          <g stroke={palette.text} strokeOpacity="0.35" strokeWidth="1.4" fill="none">
            <path d="M926 98 q4 -5 8 0 q4 -5 8 0" />
            <path d="M948 92 q3 -4 6 0 q3 -4 6 0" />
          </g>
        )}

        {/* Distant Horizon Hill */}
        <path
          d="M0 176 Q260 154 540 166 T1120 170 L1120 300 L0 300 Z"
          fill={palette.farHill}
          style={{ transition: 'fill 700ms ease' }}
        />

        {/* Lake Strip */}
        <rect
          x="0"
          y="182"
          width="1120"
          height="52"
          fill={palette.lake}
          style={{ transition: 'fill 700ms ease' }}
        />
        {/* Lake shimmer lines */}
        <line x1="420" y1="198" x2="540" y2="198" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
        <line x1="600" y1="212" x2="720" y2="212" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />

        {/* Bobbing Sailboat */}
        <g transform="translate(500, 198)">
          <g style={{ animation: 'boat-bob 5.5s ease-in-out infinite' }}>
            <polygon points="0,-16 0,2 14,2" fill="#FFFFFF" fillOpacity="0.95" />
            <polygon points="-2,-12 -2,2 -10,2" fill="#F2E4D0" />
            <path d="M-12 3 L16 3 L11 9 L-8 9 Z" fill="#B5654D" />
          </g>
        </g>

        {/* Pine Trees along shore */}
        <g fill={palette.pine} style={{ transition: 'fill 700ms ease' }}>
          {[45, 76, 112, 146, 224, 258, 868, 902, 938, 1052, 1084].map((x, i) => {
            const h = 28 + (i % 3) * 8;
            return (
              <polygon
                key={x}
                points={`${x},${192 - h} ${x - 10},196 ${x + 10},196`}
              />
            );
          })}
        </g>

        {/* Cozy Cottage with Chimney Smoke */}
        <g transform="translate(972, 168)">
          {/* Smoke puffs */}
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx="23"
              cy="-8"
              r="4"
              fill="#FFFFFF"
              fillOpacity="0.6"
              style={{
                animation: `smoke-rise 4.5s ease-out infinite`,
                animationDelay: `${i * 1.4}s`,
              }}
            />
          ))}
          <rect x="20" y="-4" width="6" height="12" fill="#8C513D" />
          <polygon points="-4,10 15,-6 34,10" fill="#B85A42" />
          <rect x="1" y="10" width="28" height="20" rx="1" fill={isNight ? '#3A425E' : '#FAF6EE'} />
          <rect x="12" y="18" width="6" height="12" rx="1" fill="#7D563B" />
          <rect
            x="5"
            y="14"
            width="5"
            height="5"
            rx="1"
            fill={isNight || isSunset ? '#FFE082' : '#96BDD9'}
          />
          <rect
            x="21"
            y="14"
            width="5"
            height="5"
            rx="1"
            fill={isNight || isSunset ? '#FFE082' : '#96BDD9'}
          />
        </g>

        {/* Mid Rolling Meadow */}
        <path
          d="M0 210 Q280 192 560 222 T1120 202 L1120 300 L0 300 Z"
          fill={palette.midHill}
          style={{ transition: 'fill 700ms ease' }}
        />

        {/* Foreground Meadow */}
        <path
          d="M0 242 Q320 226 640 246 T1120 236 L1120 300 L0 300 Z"
          fill={palette.nearHill}
          style={{ transition: 'fill 700ms ease' }}
        />

        {/* Fluttering Butterfly (Day/Sunrise) */}
        {!isNight && (
          <g
            transform="translate(860, 148)"
            style={{ animation: 'butterfly-flutter 7s ease-in-out infinite' }}
          >
            <ellipse cx="-3" cy="-2" rx="4" ry="2.6" fill="#C49CE6" transform="rotate(-20)" />
            <ellipse cx="3" cy="-2" rx="4" ry="2.6" fill="#D9B8F5" transform="rotate(20)" />
          </g>
        )}

        {/* Night Fireflies */}
        {isNight &&
          FIREFLIES.map((f, idx) => (
            <circle
              key={idx}
              cx={f.x}
              cy={f.y}
              r="2.4"
              fill="#FFE98A"
              style={{
                animation: `firefly-float ${f.d}s ease-in-out infinite`,
                animationDelay: `${idx * 0.6}s`,
                filter: 'drop-shadow(0 0 6px #FFE98A)',
              }}
            />
          ))}

        {/* Living Habit Flowers (1 per habit, up to 14) */}
        {dataset.habits.slice(0, 14).map((habit, idx) => {
          const slot = FLOWER_POSITIONS[idx % FLOWER_POSITIONS.length];
          const isBloomed = completedHabitIds.has(habit.id);
          const pal = HABIT_PALETTES[habit.color_key] ?? HABIT_PALETTES.sage;

          return (
            <g key={habit.id} transform={`translate(${slot.x}, ${slot.y}) scale(${slot.scale})`}>
              <title>
                {habit.title} — {isBloomed ? 'In bloom' : 'Sprouting'}
              </title>
              <g
                style={{
                  transformOrigin: '0px 26px',
                  animation: isBloomed
                    ? `flower-sway ${4.2 + (idx % 4) * 0.5}s ease-in-out infinite`
                    : undefined,
                }}
              >
                {/* Stem & Leaves */}
                <line
                  x1="0"
                  y1={isBloomed ? -18 : 6}
                  x2="0"
                  y2="26"
                  stroke={isNight ? '#3E7A56' : '#3C7A49'}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  style={{ transition: 'all 500ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                />
                <ellipse
                  cx="-7"
                  cy="16"
                  rx="7"
                  ry="3.2"
                  fill={isNight ? '#4A8C62' : '#4E945B'}
                  transform="rotate(-24 -7 16)"
                />
                <ellipse
                  cx="7"
                  cy="14"
                  rx="7"
                  ry="3.2"
                  fill={isNight ? '#4A8C62' : '#4E945B'}
                  transform="rotate(24 7 14)"
                />

                {/* Bloom vs Bud */}
                {isBloomed ? (
                  <motion.g
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    transform="translate(0, -22)"
                  >
                    {slot.type === 'tulip' ? (
                      <>
                        <path
                          d="M-9 4 C-11 -8 -4 -14 0 -10 C4 -14 11 -8 9 4 Q0 10 -9 4 Z"
                          fill={pal.flowerPetal}
                        />
                        <path d="M-4 3 C-5 -6 5 -6 4 3 Z" fill={pal.flowerCenter} fillOpacity="0.6" />
                      </>
                    ) : slot.type === 'lupine' ? (
                      <>
                        <ellipse cx="0" cy="-12" rx="4.5" ry="5" fill={pal.flowerPetal} />
                        <ellipse cx="-3" cy="-5" rx="4.5" ry="4.5" fill={pal.flowerPetal} />
                        <ellipse cx="3" cy="-5" rx="4.5" ry="4.5" fill={pal.flowerPetal} />
                        <ellipse cx="0" cy="1" rx="5.5" ry="4.5" fill={pal.flowerPetal} />
                      </>
                    ) : (
                      <>
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <ellipse
                            key={deg}
                            cx="0"
                            cy="-7"
                            rx="4.2"
                            ry="6.5"
                            fill={pal.flowerPetal}
                            transform={`rotate(${deg})`}
                          />
                        ))}
                        <circle cx="0" cy="0" r="4.2" fill={pal.flowerCenter} />
                      </>
                    )}
                  </motion.g>
                ) : (
                  <circle cx="0" cy="4" r="4.2" fill={pal.flowerPetal} fillOpacity="0.72" />
                )}
              </g>
            </g>
          );
        })}
      </svg>

      {/* Overlay UI: Greeting + Top-Right Streak / XP / Time-of-day Switcher */}
      <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1
              className="font-serif-display text-3xl leading-none sm:text-[42px]"
              style={{ color: palette.text, transition: 'color 500ms ease' }}
            >
              {greeting}
            </h1>
            <p
              className="mt-1.5 text-xs font-medium sm:text-[13px]"
              style={{ color: palette.subtext, transition: 'color 500ms ease' }}
            >
              {formatHeroDate()} · {completedCount} of {totalHabits} in bloom.
            </p>
            <SmoothClock color={palette.subtext} />
          </div>

          <div className="flex flex-col items-end gap-2">
            {/* Streak & XP Pills */}
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors"
                style={{ backgroundColor: palette.chipBg, color: palette.chipText }}
              >
                <Flame className="h-3.5 w-3.5 text-[#D88062]" />
                <span>{dataset.profile.streak} days</span>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md transition-colors"
                style={{ backgroundColor: palette.chipBg, color: palette.chipText }}
              >
                <Zap className="h-3.5 w-3.5 text-[#C6A256]" />
                <span>{todayXpEarned} XP today</span>
              </div>
            </div>

            {/* 4-Way Time-of-Day Switcher */}
            <div
              className="flex items-center gap-0.5 rounded-full p-1 backdrop-blur-md transition-colors"
              style={{ backgroundColor: palette.chipBg }}
              role="group"
              aria-label="Time of day scene"
            >
              {(
                [
                  { id: 'sunrise', icon: Sunrise, label: 'Sunrise' },
                  { id: 'day', icon: Sun, label: 'Day' },
                  { id: 'sunset', icon: Sunset, label: 'Sunset' },
                  { id: 'night', icon: Moon, label: 'Night' },
                ] as { id: ActiveScene; icon: typeof Sun; label: string }[]
              ).map((item) => {
                const Icon = item.icon;
                const active = activeScene === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleScenePick(item.id)}
                    title={
                      sceneMode === item.id
                        ? `${item.label} (click to return to auto)`
                        : `Switch scene to ${item.label}`
                    }
                    aria-label={item.label}
                    aria-pressed={active}
                    className="flex h-7 w-7 items-center justify-center rounded-full transition-all"
                    style={{
                      backgroundColor: active ? 'var(--bg-surface-elevated)' : 'transparent',
                      color: active ? 'var(--text-primary)' : palette.chipText,
                      opacity: active ? 1 : 0.72,
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
