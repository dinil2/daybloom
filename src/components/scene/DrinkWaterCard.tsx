import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronsUpDown, Minus, Plus } from 'lucide-react';
import { todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';

export function DrinkWaterCard() {
  const { dataset, setWaterGlasses, updateProfile } = usePlannerData();
  const today = todayIso();
  const waterLog = dataset.waterLogs.find((w) => w.log_date === today);
  const glasses = waterLog?.glasses ?? 0;
  const goal = waterLog?.goal ?? dataset.profile.water_goal ?? 8;

  const [pouring, setPouring] = useState(false);
  const [goalPopover, setGoalPopover] = useState(false);

  const pitcherRef = useRef<SVGGElement>(null);
  const streamRef = useRef<SVGPathElement>(null);
  const splashRef = useRef<SVGGElement>(null);
  const bubblesRef = useRef<SVGGElement>(null);

  const fillRatio = Math.min(1, goal > 0 ? glasses / goal : 0);
  // Glass interior goes from y=102 (rim) to y=228 (bottom), fillable height=114
  const waterTopY = 228 - fillRatio * 112;

  function handlePour() {
    if (pouring) return;
    setPouring(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setPouring(false);
      },
    });

    if (pitcherRef.current && streamRef.current && splashRef.current && bubblesRef.current) {
      tl.set(pitcherRef.current, { opacity: 0, x: 20, y: -8, rotation: 16, svgOrigin: '120 44' })
        .set(streamRef.current, { opacity: 0, scaleY: 0, transformOrigin: '120px 44px' })
        .set(splashRef.current, { opacity: 0, scale: 0.6, transformOrigin: 'center center' })
        .set(bubblesRef.current, { opacity: 0, y: 12 })
        // Carafe glides into position high above the glass rim
        .to(pitcherRef.current, {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.25,
          ease: 'power2.out',
        })
        // Tilt forward around the exact spout tip (120, 44) so spout never drops into the glass
        .to(pitcherRef.current, {
          rotation: -18,
          duration: 0.26,
          ease: 'power2.inOut',
        })
        // Tapered water stream flows directly from spout tip (120, 44) into ice cubes
        .to(
          streamRef.current,
          { opacity: 0.92, scaleY: 1, duration: 0.2, ease: 'power1.out' },
          '-=0.06'
        )
        .to(splashRef.current, { opacity: 0.85, scale: 1.18, duration: 0.22, ease: 'power1.out' }, '<')
        .to(bubblesRef.current, { opacity: 1, y: -6, duration: 0.45, ease: 'power1.out' }, '<')
        .call(() => {
          setWaterGlasses(glasses + 1, goal);
        })
        .to(streamRef.current, { opacity: 0, duration: 0.18 }, '+=0.26')
        .to(splashRef.current, { opacity: 0, scale: 1.4, duration: 0.2 }, '<')
        .to(bubblesRef.current, { opacity: 0, y: -18, duration: 0.25 }, '<')
        .to(pitcherRef.current, {
          rotation: 16,
          opacity: 0,
          x: 16,
          y: -8,
          duration: 0.26,
          ease: 'power2.in',
        });
    } else {
      setWaterGlasses(glasses + 1, goal);
      setPouring(false);
    }
  }

  function handleGoalChange(delta: number) {
    const nextGoal = Math.max(1, Math.min(24, goal + delta));
    setWaterGlasses(glasses, nextGoal);
    updateProfile({ water_goal: nextGoal });
  }

  const streamEndY = Math.max(114, waterTopY + 8);

  return (
    <section className="calm-card relative flex flex-col justify-between p-5">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-serif-display text-2xl leading-none text-[var(--text-primary)]">
            Drink water
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">{glasses}</strong> of {goal}{' '}
            glasses
          </p>
        </div>
      </div>

      {/* Illustrated Glass + Elevated Glass Carafe Pour Animation */}
      <div className="relative my-1 flex items-center justify-center">
        <svg
          viewBox="0 0 220 246"
          onClick={handlePour}
          className="h-[212px] w-[204px] cursor-pointer overflow-visible outline-none select-none focus:outline-none"
          style={{ WebkitTapHighlightColor: 'transparent' }}
          role="button"
          tabIndex={0}
          aria-label="Pour a glass of water"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePour();
            }
          }}
        >
          <defs>
            <clipPath id="water-glass-clip">
              <path d="M56 102 L164 102 L151 228 Q150 235 142 235 L78 235 Q70 235 69 228 Z" />
            </clipPath>
            <linearGradient id="water-fill-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9BC7E8" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#5A8FB8" stopOpacity="0.94" />
            </linearGradient>
            <linearGradient id="glass-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
              <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.1" />
              <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id="stream-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B8DCF5" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#6CA3CC" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          {/* Elevated Glass Pitcher (spout anchored cleanly at 120,44 high above rim) */}
          <g ref={pitcherRef} style={{ opacity: 0 }}>
            {/* Pitcher body — spout lip at (120, 44) */}
            <path
              d="M120 44 L132 22 L176 34 Q182 36 179 44 L168 68 Q164 75 154 73 L128 64 Q121 61 122 52 Z"
              fill="#DCEEFB"
              fillOpacity="0.65"
              stroke="#82B0D1"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Water inside tilted pitcher */}
            <path
              d="M122 47 L173 54 L167 67 Q163 74 154 72 L129 63 Q122 60 122 51 Z"
              fill="#6AA4D0"
              fillOpacity="0.82"
            />
            {/* Handle on top-right of pitcher */}
            <path
              d="M144 25 Q162 8 176 22 Q184 30 176 36"
              fill="none"
              stroke="#82B0D1"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Glass rim highlight */}
            <line x1="133" y1="24" x2="174" y2="35" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.5" />
          </g>

          {/* Tapered Curved Pouring Water Stream directly from spout (120, 44) to water surface */}
          <path
            ref={streamRef}
            d={`M 122 44 Q 112 72 108 ${streamEndY} L 113 ${streamEndY} Q 116 72 125 45 Z`}
            fill="url(#stream-grad)"
            style={{ opacity: 0 }}
          />

          {/* Glass Base Shadow */}
          <ellipse cx="110" cy="238" rx="44" ry="5" fill="#1D2A44" fillOpacity="0.08" />

          {/* Clipped Water, Wave, Ice Cubes & Bubbles */}
          <g clipPath="url(#water-glass-clip)">
            <g
              style={{
                transform: `translateY(${waterTopY}px)`,
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Animated Double-width Wave */}
              <g style={{ animation: 'water-wave 4.2s linear infinite' }}>
                <path
                  d="M0 4 Q28 -3 55 4 T110 4 T165 4 T220 4 T275 4 T330 4 T385 4 T440 4 L440 160 L0 160 Z"
                  fill="url(#water-fill-grad)"
                />
              </g>

              {/* Floating Translucent Ice Cubes */}
              {glasses > 0 && (
                <g opacity="0.76">
                  <rect
                    x="74"
                    y="4"
                    width="22"
                    height="18"
                    rx="5"
                    fill="#EBF6FF"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    transform="rotate(-9 85 13)"
                  />
                  <rect
                    x="100"
                    y="2"
                    width="24"
                    height="20"
                    rx="5"
                    fill="#F2F9FF"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    transform="rotate(7 112 12)"
                  />
                  <rect
                    x="126"
                    y="5"
                    width="20"
                    height="17"
                    rx="5"
                    fill="#E4F2FC"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    transform="rotate(-5 136 13)"
                  />
                </g>
              )}
            </g>

            {/* Surface Splash Ripple */}
            <g ref={splashRef} style={{ opacity: 0 }}>
              <ellipse
                cx="110"
                cy={streamEndY}
                rx="16"
                ry="4"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.6"
              />
            </g>

            {/* Rising Bubbles inside Water */}
            <g ref={bubblesRef} style={{ opacity: 0 }} fill="#FFFFFF" fillOpacity="0.75">
              <circle cx="105" cy={Math.min(220, streamEndY + 18)} r="2.6" />
              <circle cx="115" cy={Math.min(224, streamEndY + 30)} r="2" />
              <circle cx="109" cy={Math.min(228, streamEndY + 42)} r="3" />
              <circle cx="117" cy={Math.min(218, streamEndY + 14)} r="1.8" />
              <circle cx="102" cy={Math.min(226, streamEndY + 36)} r="2.2" />
            </g>
          </g>

          {/* Glass Outline + Sheen + Measurement Ticks */}
          <path
            d="M54 100 L166 100 L152 228 Q151 236 142 236 L78 236 Q69 236 68 228 Z"
            fill="url(#glass-sheen)"
            stroke="var(--border-strong)"
            strokeWidth="1.6"
          />
          <ellipse
            cx="110"
            cy="100"
            rx="56"
            ry="6"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.4"
          />
          {[122, 140, 158, 176, 194, 212].map((y, idx) => (
            <line
              key={y}
              x1={idx % 2 === 0 ? 142 : 146}
              y1={y}
              x2={155 - idx * 1.1}
              y2={y}
              stroke="var(--text-tertiary)"
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          ))}
        </svg>

        {/* Floating Daily Goal Stepper Button */}
        <div className="absolute right-2 top-[58%] -translate-y-1/2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setGoalPopover((v) => !v);
            }}
            aria-label="Adjust daily water goal"
            title="Adjust daily goal"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] shadow-sm transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <ChevronsUpDown className="h-3.5 w-3.5" />
          </button>
          {goalPopover && (
            <div className="absolute right-0 top-9 z-20 flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs shadow-lg">
              <button
                type="button"
                onClick={() => handleGoalChange(-1)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-surface-subtle)]"
                aria-label="Decrease water goal"
              >
                -
              </button>
              <span className="min-w-[44px] text-center font-medium">{goal} gl</span>
              <button
                type="button"
                onClick={() => handleGoalChange(1)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-surface-subtle)]"
                aria-label="Increase water goal"
              >
                +
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Controls: Minus + Full-Width Pour Pill */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setWaterGlasses(Math.max(0, glasses - 1), goal)}
          disabled={glasses <= 0}
          aria-label="Remove one glass"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handlePour}
          disabled={pouring}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--water-blue)] px-4 text-xs font-medium text-white shadow-sm transition hover:bg-[var(--water-blue-deep)] active:scale-[0.98]"
        >
          <Plus className="h-3.5 w-3.5" />
          Pour a glass
        </button>
      </div>
    </section>
  );
}
