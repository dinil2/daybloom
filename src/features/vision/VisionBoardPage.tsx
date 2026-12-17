import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, LayoutGrid, Quote, Trash2, Upload } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/stores/useUIStore';

interface CardLayout {
  x: number;
  y: number;
  z: number;
}

const LAYOUT_STORAGE_KEY = 'daybloom_vision_layout_v1';

function PresetArt({ preset }: { preset: string | null }) {
  switch (preset) {
    case 'sunset-sea':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="vs-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5CBA8" />
              <stop offset="50%" stopColor="#E69BB4" />
              <stop offset="52%" stopColor="#6D72A8" />
              <stop offset="100%" stopColor="#464B80" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#vs-sea)" />
          <circle cx="120" cy="90" r="28" fill="#FFF3C4" />
          <rect x="0" y="92" width="240" height="88" fill="#5D6296" fillOpacity="0.65" />
          <line x1="92" y1="108" x2="148" y2="108" stroke="#FFE9B5" strokeWidth="3" strokeOpacity="0.7" />
          <line x1="104" y1="118" x2="136" y2="118" stroke="#FFE9B5" strokeWidth="2" strokeOpacity="0.5" />
        </svg>
      );
    case 'mountains':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="180" fill="#DDE9F4" />
          <circle cx="186" cy="40" r="16" fill="#FFF8DC" />
          <polygon points="0,180 65,68 135,180" fill="#8EA2B8" />
          <polygon points="65,68 48,96 82,96" fill="#F8FAFC" />
          <polygon points="72,180 148,54 224,180" fill="#6E849C" />
          <polygon points="148,54 128,88 168,88" fill="#F8FAFC" />
          <polygon points="150,180 212,92 240,140 240,180" fill="#546A82" />
        </svg>
      );
    case 'lisbon':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="180" fill="#C7E4F2" />
          <circle cx="204" cy="34" r="16" fill="#FFF1B8" />
          <rect x="18" y="64" width="54" height="92" fill="#E8BFA8" />
          <polygon points="14,64 45,42 76,64" fill="#C25E44" />
          <rect x="72" y="54" width="60" height="102" fill="#F2DEC2" />
          <polygon points="68,54 102,32 136,54" fill="#B8533B" />
          <rect x="132" y="72" width="64" height="84" fill="#D5DEC8" />
          <polygon points="128,72 164,52 200,72" fill="#C25E44" />
          <rect x="58" y="114" width="96" height="40" rx="8" fill="#F0CE4E" />
          <rect x="68" y="122" width="22" height="14" rx="2" fill="#FFF9DC" />
          <rect x="96" y="122" width="22" height="14" rx="2" fill="#FFF9DC" />
          <rect x="124" y="122" width="22" height="14" rx="2" fill="#FFF9DC" />
          <rect x="0" y="154" width="240" height="26" fill="#A89F92" />
        </svg>
      );
    case 'sunlit-plant':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="180" fill="#F4EDE2" />
          <rect x="26" y="22" width="64" height="80" fill="#FFFDF8" stroke="#DDD4C5" strokeWidth="4" />
          <line x1="58" y1="22" x2="58" y2="102" stroke="#DDD4C5" strokeWidth="3" />
          <line x1="26" y1="62" x2="90" y2="62" stroke="#DDD4C5" strokeWidth="3" />
          <path d="M148 122 C136 86 112 72 104 80 C114 96 132 114 148 122 Z" fill="#5D9460" />
          <path d="M148 122 C164 82 186 72 192 82 C180 98 164 114 148 122 Z" fill="#4B7F4E" />
          <path d="M148 122 C142 78 144 48 150 42 C156 54 156 84 148 122 Z" fill="#73AD76" />
          <path d="M122 122 L174 122 L166 172 L130 172 Z" fill="#C47456" />
        </svg>
      );
    case 'night-cabin':
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="180" fill="#322C5A" />
          <circle cx="176" cy="46" r="18" fill="#FFF7D6" />
          <path d="M0 132 Q120 112 240 136 L240 180 L0 180 Z" fill="#231F40" />
          <polygon points="104,132 134,104 164,132" fill="#1C1834" />
          <rect x="112" y="132" width="44" height="32" fill="#1C1834" />
          <rect x="122" y="140" width="9" height="9" fill="#FFE082" />
          <rect x="137" y="140" width="9" height="9" fill="#FFE082" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="180" fill="#F2D2B8" />
          <circle cx="120" cy="112" r="34" fill="#FFF3CC" />
          <path d="M0 120 Q120 100 240 120 L240 180 L0 180 Z" fill="#C98A74" />
          <polygon points="96,180 114,116 126,116 144,180" fill="#EFE4D6" />
          <rect x="66" y="64" width="108" height="24" rx="4" fill="#FAF6EE" />
          <text x="120" y="80" textAnchor="middle" fill="#6E4F40" fontSize="12" fontWeight="600">
            FINISH
          </text>
        </svg>
      );
  }
}

function defaultCardLayout(index: number): CardLayout {
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    x: 24 + col * 296,
    y: 24 + row * 284,
    z: index + 1,
  };
}

export function VisionBoardPage() {
  const { user, isDemo } = useAuth();
  const { dataset, addVisionItem, updateVisionItem, deleteVisionItem } = usePlannerData();
  const { pushToast } = useUIStore();

  const [addOpen, setAddOpen] = useState<'image' | 'quote' | null>(null);
  const [caption, setCaption] = useState('');
  const [preset, setPreset] = useState('sunset-sea');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [layouts, setLayouts] = useState<Record<string, CardLayout>>(() => {
    try {
      const saved = localStorage.getItem(LAYOUT_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Record<string, CardLayout>;
    } catch {
      // ignore
    }
    return {};
  });

  const [dragState, setDragState] = useState<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layouts));
    } catch {
      // ignore
    }
  }, [layouts]);

  useEffect(() => {
    if (!dragState) return;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - dragState.startClientX;
      const dy = e.clientY - dragState.startClientY;
      setLayouts((prev) => ({
        ...prev,
        [dragState.id]: {
          ...(prev[dragState.id] ?? { x: dragState.origX, y: dragState.origY, z: 10 }),
          x: Math.max(0, dragState.origX + dx),
          y: Math.max(0, dragState.origY + dy),
        },
      }));
    };
    const onUp = () => setDragState(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragState]);

  function getCardLayout(id: string, index: number): CardLayout {
    return layouts[id] ?? defaultCardLayout(index);
  }

  function handlePointerDownCard(e: React.PointerEvent, id: string, index: number) {
    if ((e.target as HTMLElement).closest('button, input')) return;
    const current = getCardLayout(id, index);
    const maxZ = Math.max(
      10,
      ...Object.values(layouts).map((l) => l.z),
      dataset.visionItems.length + 1
    );
    setLayouts((prev) => ({
      ...prev,
      [id]: { ...current, z: maxZ + 1 },
    }));
    setDragState({
      id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: current.x,
      origY: current.y,
    });
  }

  function handleTidyGrid() {
    const fresh: Record<string, CardLayout> = {};
    dataset.visionItems.forEach((item, idx) => {
      fresh[item.id] = defaultCardLayout(idx);
    });
    setLayouts(fresh);
    pushToast({ title: 'Vision board tidied' });
  }

  async function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (isDemo || !user) {
      const reader = new FileReader();
      reader.onload = () => setImageUrl(reader.result as string);
      reader.readAsDataURL(file);
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/vision-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('vision-board').upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('vision-board').getPublicUrl(path);
      setImageUrl(data.publicUrl);
    } catch (err) {
      pushToast({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Try a smaller image',
        variant: 'error',
      });
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!caption.trim()) return;
    const rot = Number(((Math.random() - 0.5) * 4.2).toFixed(1));
    await addVisionItem({
      kind: addOpen === 'quote' ? 'quote' : 'image',
      title: caption.trim(),
      caption: caption.trim(),
      image_url: addOpen === 'image' ? imageUrl : null,
      preset_key: addOpen === 'image' && !imageUrl ? preset : null,
      rotation: rot,
      sort_order: dataset.visionItems.length + 1,
    });
    setCaption('');
    setImageUrl(null);
    setAddOpen(null);
  }

  const maxCardBottom = dataset.visionItems.reduce((acc, item, idx) => {
    const pos = getCardLayout(item.id, idx);
    return Math.max(acc, pos.y + 300);
  }, 640);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Vision board
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
            The life you&apos;re building
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Hold &amp; drag any card to arrange or overlap freely. Double-click a caption to edit.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={handleTidyGrid} className="hidden md:inline-flex">
            <LayoutGrid className="h-3.5 w-3.5" />
            Tidy grid
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setAddOpen('quote')}>
            <Quote className="h-3.5 w-3.5" />
            Add quote
          </Button>
          <Button size="sm" onClick={() => setAddOpen('image')}>
            <ImagePlus className="h-3.5 w-3.5" />
            Add card
          </Button>
        </div>
      </div>

      {/* Desktop/Tablet Free-Drag & Overlap Corkboard Canvas */}
      <div
        ref={boardRef}
        className="calm-card relative hidden overflow-auto md:block"
        style={{ minHeight: maxCardBottom }}
      >
        {dataset.visionItems.map((item, idx) => {
          const pos = getCardLayout(item.id, idx);
          const isDragging = dragState?.id === item.id;

          if (item.kind === 'quote') {
            return (
              <div
                key={item.id}
                onPointerDown={(e) => handlePointerDownCard(e, item.id, idx)}
                className="group absolute flex min-h-[150px] w-[264px] cursor-grab select-none flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 text-center shadow-lg transition-shadow active:cursor-grabbing"
                style={{
                  left: pos.x,
                  top: pos.y,
                  zIndex: pos.z,
                  transform: `rotate(${item.rotation}deg) scale(${isDragging ? 1.03 : 1})`,
                  boxShadow: isDragging ? 'var(--shadow-modal)' : undefined,
                }}
              >
                <p className="font-serif-display text-3xl leading-snug text-[var(--text-primary)]">
                  {item.title}
                </p>
                <button
                  type="button"
                  onClick={() => deleteVisionItem(item.id)}
                  aria-label="Delete quote"
                  className="absolute right-3 top-3 text-[var(--text-tertiary)] opacity-0 transition hover:text-[#C84B4B] group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          }

          return (
            <figure
              key={item.id}
              onPointerDown={(e) => handlePointerDownCard(e, item.id, idx)}
              className="group absolute w-[264px] cursor-grab select-none rounded-xl bg-white p-3 pb-4 text-[#1D2A44] shadow-lg transition-shadow active:cursor-grabbing dark:bg-[#23283D] dark:text-[#EEF1FA]"
              style={{
                left: pos.x,
                top: pos.y,
                zIndex: pos.z,
                transform: `rotate(${item.rotation}deg) scale(${isDragging ? 1.03 : 1})`,
                boxShadow: isDragging ? 'var(--shadow-modal)' : undefined,
              }}
            >
              <div className="pointer-events-none aspect-[4/3] w-full overflow-hidden rounded-md bg-[var(--bg-surface-subtle)]">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.caption} className="h-full w-full object-cover" />
                ) : (
                  <PresetArt preset={item.preset_key} />
                )}
              </div>

              <figcaption
                className="mt-3 text-center font-serif-display text-lg italic"
                onDoubleClick={() => setEditingId(item.id)}
              >
                {editingId === item.id ? (
                  <input
                    autoFocus
                    defaultValue={item.caption}
                    onBlur={(e) => {
                      updateVisionItem(item.id, { caption: e.target.value });
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        updateVisionItem(item.id, {
                          caption: (e.target as HTMLInputElement).value,
                        });
                        setEditingId(null);
                      }
                    }}
                    className="w-full bg-transparent text-center underline outline-none"
                  />
                ) : (
                  item.caption
                )}
              </figcaption>

              <button
                type="button"
                onClick={() => deleteVisionItem(item.id)}
                aria-label={`Delete ${item.caption}`}
                className="absolute right-4 top-4 rounded-full bg-black/45 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </figure>
          );
        })}
      </div>

      {/* Mobile Clean Responsive Stack */}
      <div className="calm-card grid grid-cols-1 gap-6 p-5 sm:grid-cols-2 md:hidden">
        {dataset.visionItems.map((item) =>
          item.kind === 'quote' ? (
            <div
              key={item.id}
              className="flex min-h-[140px] items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-6 text-center shadow"
            >
              <p className="font-serif-display text-2xl">{item.title}</p>
            </div>
          ) : (
            <figure
              key={item.id}
              className="rounded-xl bg-white p-3 pb-4 text-[#1D2A44] shadow dark:bg-[#23283D] dark:text-[#EEF1FA]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-md">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.caption} className="h-full w-full object-cover" />
                ) : (
                  <PresetArt preset={item.preset_key} />
                )}
              </div>
              <figcaption className="mt-2.5 text-center font-serif-display text-lg italic">
                {item.caption}
              </figcaption>
            </figure>
          )
        )}
      </div>

      {/* Add Card / Quote Modal with Prominent Upload Button */}
      <Modal
        open={Boolean(addOpen)}
        onClose={() => {
          setAddOpen(null);
          setImageUrl(null);
        }}
        title={addOpen === 'quote' ? 'Add a quote card' : 'Add a vision card'}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={addOpen === 'quote' ? '2027: calm, strong, free.' : 'Slow summers by the sea'}
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
          />

          {addOpen === 'image' && (
            <>
              <div className="space-y-2.5">
                <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--accent-primary)]/50 bg-[var(--accent-primary-soft)] px-4 py-4 text-xs font-medium text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary-soft)]/80">
                  <Upload className="h-4 w-4" />
                  <span>
                    {uploading
                      ? 'Uploading image…'
                      : imageUrl
                        ? 'Change uploaded photo'
                        : 'Upload photo from device'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                    className="hidden"
                  />
                </label>

                {imageUrl && (
                  <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                    <img src={imageUrl} alt="Preview" className="h-36 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImageUrl(null)}
                      className="absolute right-2 top-2 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-medium text-white"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {!imageUrl && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                    Or pick an illustrated scene
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'sunset-sea', label: 'Sea' },
                      { id: 'mountains', label: 'Mountains' },
                      { id: 'lisbon', label: 'City' },
                      { id: 'sunlit-plant', label: 'Home' },
                      { id: 'night-cabin', label: 'Cabin' },
                      { id: 'finish-line', label: 'Finish' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPreset(p.id)}
                        className="rounded-xl border py-2 text-xs font-medium transition"
                        style={{
                          borderColor:
                            preset === p.id ? 'var(--accent-primary)' : 'var(--border-subtle)',
                          backgroundColor:
                            preset === p.id ? 'var(--accent-primary-soft)' : 'var(--bg-surface)',
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={uploading}>
              Pin to board
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
