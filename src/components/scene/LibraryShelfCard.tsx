import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';

const TOP_SHELF_DECOR_SPINES = [
  { title: 'Piranesi', color: '#5A4E7E', band: '#E4C88B', w: 22, h: 92 },
  { title: 'Circe', color: '#B35D4B', band: '#F5E1B8', w: 26, h: 98 },
  { title: 'Wintering', color: '#5882A6', band: '#DCE9F5', w: 20, h: 86 },
  { title: 'The Creative Act', color: '#7D6A56', band: '#F2E5CF', w: 24, h: 94 },
];

export function LibraryShelfCard() {
  const { dataset } = usePlannerData();
  const reading = dataset.books.filter((b) => b.status === 'reading').slice(0, 2);
  const finished = dataset.books.filter((b) => b.status === 'finished');
  const year = new Date().getFullYear();

  return (
    <section
      className="relative overflow-hidden rounded-[28px] border-[4px] border-[#66432B] p-4 sm:p-5 text-[#F9EFE3] shadow-[var(--shadow-card)]"
      style={{
        background:
          'linear-gradient(180deg, #4B301E 0%, #3E2616 48%, #341F12 100%)',
        boxShadow:
          'inset 0 10px 26px rgba(0,0,0,0.45), 0 12px 28px -12px rgba(29,42,68,0.22)',
      }}
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-serif-display text-2xl leading-none text-[#FDF6EC]">Library</h2>
          <span className="text-xs text-[#E3CEB8]/80">{finished.length} finished this year</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            to="/library"
            aria-label="Add book"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-[#FDF6EC] transition hover:bg-white/22"
          >
            <Plus className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/library"
            aria-label="Go to Library"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/12 text-[#FDF6EC] transition hover:bg-white/22"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* TOP SHELF: Face-out Reading Covers + Standing Spines + Lush Potted Plant */}
      <div className="relative flex items-end justify-between gap-3 px-2 pt-2">
        <div className="flex items-end gap-3.5 overflow-x-auto pb-0.5">
          {reading.map((book) => {
            const pct = Math.min(100, Math.round((book.current_page / book.total_pages) * 100));
            return (
              <Link
                key={book.id}
                to="/library"
                className="group flex shrink-0 items-end gap-2.5 transition-transform duration-200 hover:-translate-y-1.5"
              >
                {/* Realistic 3D Hardcover Book */}
                <div
                  className="relative flex h-[102px] w-[72px] shrink-0 flex-col justify-between overflow-hidden rounded-r-[6px] rounded-l-[2px] p-2.5 shadow-[4px_6px_12px_rgba(0,0,0,0.45)]"
                  style={{
                    background: `linear-gradient(135deg, ${book.cover_color} 0%, ${book.cover_color}DD 100%)`,
                  }}
                >
                  {/* Spine crease & sheen */}
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/30 via-white/15 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-2 top-2 h-[1px] bg-white/30" />
                  <p className="relative z-10 line-clamp-3 pl-1 pt-1 font-serif-display text-[11px] leading-tight text-white">
                    {book.title}
                  </p>
                  {/* Gold bookmark ribbon & page progress */}
                  <div className="relative z-10 pl-1">
                    <div className="h-1 w-full overflow-hidden rounded-full bg-black/30">
                      <div className="h-full bg-[#F5D28B]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
                <div className="hidden max-w-[106px] pb-1 sm:block">
                  <p className="line-clamp-2 text-[11px] font-medium leading-snug text-[#FDF6EC]">
                    {book.title}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#E3CEB8]/70">{book.author}</p>
                  <p className="mt-1 text-[10px] text-[#F5D28B]">
                    Page {book.current_page} of {book.total_pages}
                  </p>
                </div>
              </Link>
            );
          })}

          {/* Standing Decorative Spines next to Reading Now (matches film frame 10-11) */}
          <div className="hidden items-end gap-[3px] pl-1 md:flex">
            {TOP_SHELF_DECOR_SPINES.map((sp) => (
              <Link
                key={sp.title}
                to="/library"
                title={sp.title}
                className="relative flex flex-col items-center justify-between overflow-hidden rounded-t-[3px] py-2 shadow-[2px_4px_8px_rgba(0,0,0,0.4)] transition-transform duration-200 hover:-translate-y-2 hover:-rotate-2"
                style={{
                  width: sp.w,
                  height: sp.h,
                  background: `linear-gradient(90deg, rgba(255,255,255,0.14) 0%, ${sp.color} 28%, rgba(0,0,0,0.22) 100%)`,
                  backgroundColor: sp.color,
                }}
              >
                <span className="h-[2px] w-full opacity-75" style={{ backgroundColor: sp.band }} />
                <span
                  className="max-h-[60px] overflow-hidden text-[8px] font-medium text-white/90"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  {sp.title}
                </span>
                <span className="h-[2px] w-full opacity-75" style={{ backgroundColor: sp.band }} />
              </Link>
            ))}
          </div>
        </div>

        {/* Lush Potted Succulent */}
        <svg viewBox="0 0 60 68" className="h-16 w-14 shrink-0" aria-hidden="true">
          <path d="M30 42 C22 28 11 24 6 29 C11 36 20 42 30 42 Z" fill="#5B9B65" />
          <path d="M30 42 C38 28 49 24 54 29 C49 36 40 42 30 42 Z" fill="#478452" />
          <path d="M30 42 C24 23 22 12 30 7 C38 12 36 23 30 42 Z" fill="#74B97E" />
          <path d="M18 42 L42 42 L38 66 L22 66 Z" fill="#EFE7DA" />
          <rect x="16" y="40" width="28" height="5" rx="2" fill="#FAF5ED" />
        </svg>
      </div>

      {/* Bevelled Walnut Shelf Plank 1 + Cast Shadow */}
      <div className="relative z-10 h-3 w-full rounded-[3px] bg-gradient-to-b from-[#9A6E4B] via-[#7A5234] to-[#573822] shadow-[0_6px_12px_rgba(0,0,0,0.5)]" />

      {/* BOTTOM SHELF: Dense Row of Embossed Spines + Framed Plaque + Glowing Candle + Black Cat */}
      <div className="relative mt-4 flex items-end justify-between gap-2 px-2">
        <div className="flex items-end gap-[4px] overflow-x-auto pb-0.5">
          {finished.slice(0, 10).map((book, i) => (
            <Link
              key={book.id}
              to="/library"
              title={`${book.title} — ${book.author}`}
              className="group relative flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-t-[4px] rounded-b-[1px] py-2 shadow-[2px_4px_8px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:-translate-y-2.5 hover:-rotate-2"
              style={{
                backgroundColor: book.spine_color,
                backgroundImage:
                  'linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 30%, rgba(0,0,0,0.22) 100%)',
                width: 24 + (i % 3) * 4,
                height: 82 + (i % 4) * 7,
              }}
            >
              <span className="h-[2px] w-full bg-[#F5DCA0]/65" />
              <span
                className="max-h-[64px] overflow-hidden text-[8.5px] font-medium tracking-wide text-white/95"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                {book.title.length > 16 ? `${book.title.slice(0, 15)}…` : book.title}
              </span>
              <span className="h-[2px] w-full bg-[#F5DCA0]/65" />
            </Link>
          ))}
        </div>

        {/* Right Side: Framed Goal Plaque + Warm Glowing Candle + Cozy Black Cat */}
        <div className="flex shrink-0 items-end gap-3">
          <div className="flex flex-col items-center justify-center rounded-[5px] border-[3px] border-[#C9A47C] bg-[#F8F2E4] px-3 py-2 text-center text-[#2E241C] shadow-[0_4px_10px_rgba(0,0,0,0.4)]">
            <span className="font-serif-display text-xl leading-none">{finished.length}</span>
            <span className="mt-0.5 text-[8.5px] font-medium text-[#6B5A4C]">
              of 24 in {year}
            </span>
          </div>

          <svg viewBox="0 0 36 56" className="h-12 w-8" aria-hidden="true">
            <defs>
              <radialGradient id="candle-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE184" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FFE184" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="18" cy="16" r="16" fill="url(#candle-halo)" />
            <path
              d="M18 6 C21 12 21 17 18 19 C15 17 15 12 18 6 Z"
              fill="#FFD86E"
              style={{
                transformOrigin: '18px 18px',
                animation: 'candle-flicker 2.4s ease-in-out infinite',
              }}
            />
            <rect x="12" y="21" width="12" height="33" rx="2" fill="#F6EFE2" />
            <rect x="12" y="36" width="12" height="5" fill="#C9735B" />
          </svg>

          <svg viewBox="0 0 48 46" className="hidden h-12 w-12 sm:block" aria-hidden="true">
            <ellipse cx="23" cy="36" rx="14" ry="9" fill="#1F1E26" />
            <circle cx="23" cy="21" r="10" fill="#1F1E26" />
            <polygon points="14,16 16,6 21,13" fill="#1F1E26" />
            <polygon points="32,16 30,6 25,13" fill="#1F1E26" />
            <circle cx="19.5" cy="20.5" r="1.9" fill="#F8D568" />
            <circle cx="26.5" cy="20.5" r="1.9" fill="#F8D568" />
            <path
              d="M35 38 Q45 36 43 27"
              stroke="#1F1E26"
              strokeWidth="3.6"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Bevelled Walnut Shelf Plank 2 */}
      <div className="relative z-10 h-3 w-full rounded-[3px] bg-gradient-to-b from-[#9A6E4B] via-[#7A5234] to-[#573822] shadow-[0_6px_12px_rgba(0,0,0,0.5)]" />
    </section>
  );
}
