import React, { useRef, useState } from 'react';
import { format, subDays } from 'date-fns';
import { formatHoursMinutes, todayIso } from '@/lib/date';
import { usePlannerData } from '@/hooks/usePlannerData';

const MIN_HOURS = 4;
const MAX_HOURS = 12;

export function SleepDialCard() {
  const { dataset, setSleepHours } = usePlannerData();
  const today = todayIso();
  const goal = dataset.profile.sleep_goal || 8;
  const todayLog = dataset.sleepLogs.find((s) => s.log_date === today);
  const [draggingHours, setDraggingHours] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const hours = draggingHours ?? todayLog?.hours ?? 8;
  const ratio = (hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS);
  // Arc from 180 deg (left) to 0 deg (right)
  const angleRad = Math.PI * (1 - ratio);
  const cx = 120;
  const cy = 114;
  const r = 74;
  const moonX = cx + r * Math.cos(angleRad);
  const moonY = cy - r * Math.sin(angleRad);

  const diff = hours - goal;
  const statusLabel =
    diff >= 0
      ? 'Well rested'
      : `${formatHoursMinutes(Math.abs(diff))} short of ${goal}h`;

  function updateFromPointer(clientX: number, clientY: number, commit: boolean) {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 240;
    const y = ((clientY - rect.top) / rect.height) * 140;
    const dx = x - cx;
    const dy = cy - y;
    let theta = Math.atan2(Math.max(0, dy), dx); // 0..PI
    theta = Math.max(0, Math.min(Math.PI, theta));
    const nextRatio = 1 - theta / Math.PI;
    const raw = MIN_HOURS + nextRatio * (MAX_HOURS - MIN_HOURS);
    const snapped = Math.round(raw * 2) / 2;
    setDraggingHours(snapped);
    if (commit) {
      setSleepHours(snapped);
      setDraggingHours(null);
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY, false);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (draggingHours === null) return;
    updateFromPointer(e.clientX, e.clientY, false);
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
    if (draggingHours === null) return;
    updateFromPointer(e.clientX, e.clientY, true);
  }

  // Last 7 days bar data
  const now = new Date();
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(now, 6 - i);
    const iso = format(d, 'yyyy-MM-dd');
    const found = dataset.sleepLogs.find((s) => s.log_date === iso);
    return {
      dayLetter: format(d, 'EEEEE'),
      hours: i === 6 ? hours : (found?.hours ?? 7.5),
      isToday: i === 6,
    };
  });

  // Arc path for active progress
  const startX = cx - r;
  const startY = cy;
  const activeArcPath = `M ${startX} ${startY} A ${r} ${r} 0 0 1 ${moonX} ${moonY}`;

  return (
    <section
      className="relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-white/10 p-5 text-[#F4F5FF] shadow-[var(--shadow-card)] select-none"
      style={{
        background: 'linear-gradient(180deg, #1E1B47 0%, #312B66 100%)',
      }}
    >
      {/* Subtle twinkling background stars */}
      <div className="pointer-events-none absolute inset-0 opacity-60">
        {[
          { l: '14%', t: '18%' },
          { l: '32%', t: '12%' },
          { l: '72%', t: '16%' },
          { l: '86%', t: '28%' },
          { l: '20%', t: '52%' },
          { l: '82%', t: '54%' },
        ].map((s, idx) => (
          <span
            key={idx}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{
              left: s.l,
              top: s.t,
              animation: `twinkle ${2.8 + idx * 0.4}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between">
        <h2 className="font-serif-display text-2xl leading-none text-white">Sleep</h2>
        <span className="text-[11px] font-medium text-[#C9CCF0]">{statusLabel}</span>
      </div>

      {/* Interactive Moon Arc */}
      <div className="relative z-10 my-1 flex flex-col items-center">
        <svg
          ref={svgRef}
          viewBox="0 0 240 132"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="h-[138px] w-full max-w-[240px] cursor-grab touch-none outline-none select-none focus:outline-none active:cursor-grabbing"
          style={{ WebkitTapHighlightColor: 'transparent' }}
          role="slider"
          aria-label="Sleep hours"
          aria-valuemin={MIN_HOURS}
          aria-valuemax={MAX_HOURS}
          aria-valuenow={hours}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
              setSleepHours(Math.min(MAX_HOURS, hours + 0.5));
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
              setSleepHours(Math.max(MIN_HOURS, hours - 0.5));
            }
          }}
        >
          <defs>
            <linearGradient id="sleep-arc-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#A68EF0" />
              <stop offset="100%" stopColor="#F5D9AE" />
            </linearGradient>
          </defs>

          {/* Base Track */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Active Progress Arc */}
          <path
            d={activeArcPath}
            fill="none"
            stroke="url(#sleep-arc-grad)"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Tick Dots */}
          {Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (1 - i / 8);
            return (
              <circle
                key={i}
                cx={cx + (r - 14) * Math.cos(a)}
                cy={cy - (r - 14) * Math.sin(a)}
                r="1.4"
                fill="rgba(255,255,255,0.35)"
              />
            );
          })}

          {/* Draggable Moon Handle */}
          <g transform={`translate(${moonX}, ${moonY})`}>
            <circle cx="0" cy="0" r="22" fill="#FFFFFF" fillOpacity="0.14" />
            <circle cx="0" cy="0" r="13.5" fill="#F5F4FC" />
            <circle cx="-4" cy="-3" r="2.8" fill="#DCDCEB" />
            <circle cx="4" cy="3" r="2.1" fill="#DCDCEB" />
            <circle cx="2" cy="-5" r="1.4" fill="#DCDCEB" />
          </g>

          {/* Center Readout */}
          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            fill="#FFFFFF"
            style={{ fontFamily: 'var(--font-serif)', fontSize: '34px' }}
          >
            {formatHoursMinutes(hours)}
          </text>
          <text x={cx} y={cy + 10} textAnchor="middle" fill="#B6BCE0" fontSize="11">
            Drag the moon
          </text>
        </svg>
      </div>

      {/* 7-Day Sleep Pill Bars */}
      <div className="relative z-10 mt-1 grid grid-cols-7 gap-2 pt-1">
        {last7.map((item, idx) => {
          const fillPct = Math.min(100, Math.max(20, (item.hours / 10) * 100));
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div className="flex h-7 w-4 items-end overflow-hidden rounded-full bg-white/12 p-[2px]">
                <div
                  className="w-full rounded-full transition-all duration-300"
                  style={{
                    height: `${fillPct}%`,
                    background: item.isToday
                      ? 'linear-gradient(180deg, #F8DEB4 0%, #B39BF2 100%)'
                      : 'linear-gradient(180deg, #EED6B5 0%, #9687D4 100%)',
                  }}
                />
              </div>
              <span
                className="text-[10px]"
                style={{
                  color: item.isToday ? '#FFFFFF' : 'rgba(201,204,240,0.65)',
                  fontWeight: item.isToday ? 600 : 400,
                }}
              >
                {item.dayLetter}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
