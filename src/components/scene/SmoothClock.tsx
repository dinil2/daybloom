import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function RollingDigit({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.25em] w-[0.65em] items-center justify-center overflow-hidden align-bottom tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '65%', opacity: 0, filter: 'blur(1.5px)' }}
          animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: '-65%', opacity: 0, filter: 'blur(1.5px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-center justify-center"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function SmoothClock({ color }: { color: string }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const hours24 = now.getHours();
  const hours12 = hours24 % 12 || 12;
  const hh = String(hours12).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const meridiem = hours24 >= 12 ? 'PM' : 'AM';

  return (
    <div
      className="mt-0.5 flex items-center gap-0.5 text-xs font-medium tracking-wide sm:text-[13px]"
      style={{ color, transition: 'color 500ms ease' }}
      aria-label={`Current time ${hh}:${mm}:${ss} ${meridiem}`}
    >
      <RollingDigit value={hh[0]} />
      <RollingDigit value={hh[1]} />
      <span className="opacity-65">:</span>
      <RollingDigit value={mm[0]} />
      <RollingDigit value={mm[1]} />
      <span className="opacity-65">:</span>
      <span className="inline-flex opacity-85">
        <RollingDigit value={ss[0]} />
        <RollingDigit value={ss[1]} />
      </span>
      <span className="ml-1 text-[10px] uppercase tracking-wider opacity-75">{meridiem}</span>
    </div>
  );
}
