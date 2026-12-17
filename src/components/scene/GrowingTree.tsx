import { cn } from '@/lib/utils';

const STAGES = [
  { src: '/art/tree-stage-1.jpg', label: 'Sprout', baseScale: 0.84 },
  { src: '/art/tree-stage-2.jpg', label: 'Young sapling', baseScale: 0.92 },
  { src: '/art/tree-stage-3.jpg', label: 'Blossoming tree', baseScale: 1.0 },
  { src: '/art/tree-stage-4.jpg', label: 'Full cherry blossom', baseScale: 1.14 },
] as const;

interface GrowingTreeProps {
  /** Normalized growth progress from 0 (Day 1) to 1 (Day 365) */
  progress: number;
  withered?: boolean;
  className?: string;
}

/**
 * Smoothly crossfades across 4 distinct illustrated cherry-blossom growth stages
 * (Sprout -> Young Sapling -> Blossoming Tree -> Full Cherry Blossom),
 * with progressive scale so every stage grows visibly larger than the last.
 */
export function GrowingTree({ progress, withered = false, className }: GrowingTreeProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const stageFloat = clamped * (STAGES.length - 1);

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-3xl bg-[#111524]',
        className
      )}
    >
      {STAGES.map((stage, idx) => {
        const dist = Math.abs(stageFloat - idx);
        const opacity = Math.max(0, 1 - dist);
        const scale = stage.baseScale * (0.97 + opacity * 0.03);

        return (
          <img
            key={stage.src}
            src={stage.src}
            alt={stage.label}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain select-none"
            style={{
              opacity,
              transformOrigin: '50% 82%',
              transform: `scale(${scale})`,
              filter: withered ? 'grayscale(0.75) brightness(0.75)' : undefined,
              transition: 'opacity 360ms ease-out, transform 420ms ease-out, filter 400ms ease',
              maskImage: 'radial-gradient(ellipse 80% 80% at 50% 50%, black 64%, transparent 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 80% at 50% 50%, black 64%, transparent 100%)',
            }}
          />
        );
      })}
    </div>
  );
}
