import { useState } from 'react';
import { Flame, Moon, Sun, Sunrise, Sunset, Zap } from 'lucide-react';
import type { ActiveScene, SceneMode } from '@/lib/config';
import { formatHeroDate, getGreeting, resolveSceneMode } from '@/lib/date';
import { SmoothClock } from './SmoothClock';

const PALETTES: Record<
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
    subtext: 'rgba(29, 42, 68, 0.78)',
    chipBg: 'rgba(255, 253, 248, 0.78)',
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
    subtext: 'rgba(29, 42, 68, 0.75)',
    chipBg: 'rgba(255, 253, 248, 0.82)',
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
    subtext: 'rgba(250, 248, 255, 0.82)',
    chipBg: 'rgba(26, 24, 48, 0.48)',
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
    subtext: 'rgba(242, 244, 252, 0.78)',
    chipBg: 'rgba(18, 22, 42, 0.56)',
    chipText: '#F2F4FC',
    sunX: 790,
    sunY: 86,
    sunColor: '#F6F7FF',
    sunGlow: '#A5B2F0',
  },
};

export function LiveSkyPreview() {
  const [sceneMode, setSceneMode] = useState<SceneMode>('auto');
  const activeScene = resolveSceneMode(sceneMode);
  const palette = PALETTES[activeScene];
  const isNight = activeScene === 'night';
  const isSunset = activeScene === 'sunset';

  const greeting =
    sceneMode === 'auto'
      ? getGreeting('Friend')
      : sceneMode === 'sunrise' || sceneMode === 'day'
        ? 'Good morning, Friend'
        : sceneMode === 'sunset'
          ? 'Good evening, Friend'
          : 'Still up, Friend';

  return (
    <div
      className="relative w-full overflow-hidden rounded-[28px] border border-white/12 shadow-2xl"
      style={{ height: 'clamp(236px, 27vw, 310px)' }}
    >
      <svg
        viewBox="0 0 1120 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="live-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.skyTop} style={{ transition: 'stop-color 700ms' }} />
            <stop offset="58%" stopColor={palette.skyMid} style={{ transition: 'stop-color 700ms' }} />
            <stop offset="100%" stopColor={palette.skyBottom} style={{ transition: 'stop-color 700ms' }} />
          </linearGradient>
          <radialGradient id="live-celestial" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.sunColor} stopOpacity="0.95" />
            <stop offset="40%" stopColor={palette.sunGlow} stopOpacity="0.45" />
            <stop offset="100%" stopColor={palette.sunGlow} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1120" height="300" fill="url(#live-sky-grad)" />

        {/* Night Stars */}
        <g style={{ opacity: isNight ? 1 : 0, transition: 'opacity 700ms ease' }}>
          {[
            { x: 140, y: 36 },
            { x: 320, y: 54 },
            { x: 480, y: 32 },
            { x: 630, y: 48 },
            { x: 920, y: 40 },
            { x: 1020, y: 62 },
          ].map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r="1.6"
              fill="#FFFFFF"
              style={{ animation: `twinkle ${2.8 + idx * 0.4}s ease-in-out infinite` }}
            />
          ))}
        </g>

        {/* Sun / Moon */}
        <g
          style={{
            transform: `translate(${palette.sunX}px, ${palette.sunY}px)`,
            transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <circle cx="0" cy="0" r="114" fill="url(#live-celestial)" />
          {!isNight && (
            <g style={{ animation: 'sun-rays-spin 54s linear infinite' }}>
              {Array.from({ length: 12 }, (_, i) => (
                <polygon
                  key={i}
                  points="-5,-26 5,-26 14,-124 -14,-124"
                  fill={palette.sunColor}
                  fillOpacity="0.16"
                  transform={`rotate(${i * 30})`}
                />
              ))}
            </g>
          )}
          <circle cx="0" cy="0" r={isNight ? 20 : 24} fill={palette.sunColor} />
        </g>

        {/* Clouds */}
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

        {/* Far Hill + Lake + Sailboat */}
        <path d="M0 176 Q260 154 540 166 T1120 170 L1120 300 L0 300 Z" fill={palette.farHill} />
        <rect x="0" y="182" width="1120" height="52" fill={palette.lake} />
        <g transform="translate(500, 198)">
          <g style={{ animation: 'boat-bob 5.5s ease-in-out infinite' }}>
            <polygon points="0,-16 0,2 14,2" fill="#FFFFFF" />
            <polygon points="-2,-12 -2,2 -10,2" fill="#F2E4D0" />
            <path d="M-12 3 L16 3 L11 9 L-8 9 Z" fill="#B5654D" />
          </g>
        </g>

        {/* Pines */}
        <g fill={palette.pine}>
          {[60, 96, 134, 210, 880, 916, 1054].map((x, i) => (
            <polygon key={x} points={`${x},${162 - (i % 2) * 8} ${x - 10},196 ${x + 10},196`} />
          ))}
        </g>

        {/* Cottage */}
        <g transform="translate(968, 168)">
          <rect x="20" y="-4" width="6" height="12" fill="#8C513D" />
          <polygon points="-4,10 15,-6 34,10" fill="#B85A42" />
          <rect x="1" y="10" width="28" height="20" fill={isNight ? '#3A425E' : '#FAF6EE'} />
          <rect x="12" y="18" width="6" height="12" fill="#7D563B" />
          <rect x="5" y="14" width="5" height="5" fill={isNight || isSunset ? '#FFE082' : '#96BDD9'} />
          <rect x="21" y="14" width="5" height="5" fill={isNight || isSunset ? '#FFE082' : '#96BDD9'} />
        </g>

        {/* Rolling Meadow + Blooming Flowers */}
        <path d="M0 210 Q280 192 560 222 T1120 202 L1120 300 L0 300 Z" fill={palette.midHill} />
        <path d="M0 242 Q320 226 640 246 T1120 236 L1120 300 L0 300 Z" fill={palette.nearHill} />

        {[140, 260, 410, 580, 760, 920].map((x, i) => (
          <g
            key={x}
            transform={`translate(${x}, 264)`}
            style={{
              transformOrigin: `${x}px 290px`,
              animation: `flower-sway ${4 + i * 0.4}s ease-in-out infinite`,
            }}
          >
            <line x1="0" y1="-14" x2="0" y2="26" stroke="#3E7A56" strokeWidth="2.4" />
            <circle
              cx="0"
              cy="-18"
              r="7.5"
              fill={['#A496DE', '#EC9D92', '#82BE96', '#F4C572', '#E498B8', '#7FAFD4'][i]}
            />
            <circle cx="0" cy="-18" r="3" fill="#FFF3BC" />
          </g>
        ))}

        {/* Night Fireflies */}
        {isNight &&
          [
            { x: 180, y: 238 },
            { x: 430, y: 248 },
            { x: 690, y: 234 },
            { x: 860, y: 244 },
          ].map((f, idx) => (
            <circle
              key={idx}
              cx={f.x}
              cy={f.y}
              r="2.4"
              fill="#FFE98A"
              style={{ animation: `firefly-float ${5 + idx * 0.6}s ease-in-out infinite` }}
            />
          ))}
      </svg>

      {/* Live Overlay: Greeting, Real Date, Smooth Live Clock & Working 4-Way Switcher */}
      <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3
              className="font-serif-display text-3xl leading-none sm:text-[42px]"
              style={{ color: palette.text, transition: 'color 500ms ease' }}
            >
              {greeting}
            </h3>
            <p
              className="mt-1.5 text-xs font-medium sm:text-[13px]"
              style={{ color: palette.subtext, transition: 'color 500ms ease' }}
            >
              {formatHeroDate()} · 6 of 14 in bloom.
            </p>
            <SmoothClock color={palette.subtext} />
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md"
                style={{ backgroundColor: palette.chipBg, color: palette.chipText }}
              >
                <Flame className="h-3.5 w-3.5 text-[#D88062]" />
                <span>47 days</span>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-md"
                style={{ backgroundColor: palette.chipBg, color: palette.chipText }}
              >
                <Zap className="h-3.5 w-3.5 text-[#C6A256]" />
                <span>110 XP today</span>
              </div>
            </div>

            <div
              className="flex items-center gap-0.5 rounded-full p-1 backdrop-blur-md"
              style={{ backgroundColor: palette.chipBg }}
              role="group"
              aria-label="Preview time of day"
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
                    onClick={() => setSceneMode((prev) => (prev === item.id ? 'auto' : item.id))}
                    title={
                      sceneMode === item.id
                        ? `${item.label} (click to return to live local time)`
                        : `Preview ${item.label}`
                    }
                    aria-label={item.label}
                    className="flex h-7 w-7 items-center justify-center rounded-full transition-all"
                    style={{
                      backgroundColor: active ? '#FFFFFF' : 'transparent',
                      color: active ? '#1D2A44' : palette.chipText,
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
    </div>
  );
}
