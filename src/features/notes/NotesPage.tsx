import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import type { Note } from '@/types/database';

export function NotesPage() {
  const { dataset, addNote, updateNote, deleteNote } = usePlannerData();
  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [lifeAreaId, setLifeAreaId] = useState<string>('');
  const [pinned, setPinned] = useState(false);

  const filtered = useMemo(() => {
    return dataset.notes
      .filter((n) => {
        if (areaFilter !== 'all' && n.life_area_id !== areaFilter) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [dataset.notes, areaFilter, query]);

  function openNew() {
    setEditing(null);
    setTitle('');
    setContent('');
    setLifeAreaId(dataset.lifeAreas[0]?.id ?? '');
    setPinned(false);
    setEditorOpen(true);
  }

  function openEdit(note: Note) {
    setEditing(note);
    setTitle(note.title);
    setContent(note.content);
    setLifeAreaId(note.life_area_id ?? '');
    setPinned(note.pinned);
    setEditorOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      await updateNote(editing.id, {
        title: title.trim(),
        content,
        life_area_id: lifeAreaId || null,
        pinned,
      });
    } else {
      await addNote({
        title: title.trim(),
        content,
        life_area_id: lifeAreaId || null,
        pinned,
      });
    }
    setEditorOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Notes
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">
            Things worth keeping
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Markdown supported. Pin what matters most.
          </p>
        </div>
        <Button size="sm" onClick={openNew}>
          <Plus className="h-3.5 w-3.5" />
          New note
        </Button>
      </div>

      {/* Search + Life Area Filter Chips */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes…"
            className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3.5 text-xs outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <button
          type="button"
          onClick={() => setAreaFilter('all')}
          className="rounded-full px-3 py-1.5 text-xs font-medium transition"
          style={{
            backgroundColor: areaFilter === 'all' ? 'var(--accent-primary)' : 'var(--bg-surface)',
            color: areaFilter === 'all' ? '#FFFFFF' : 'var(--text-secondary)',
          }}
        >
          All
        </button>
        {dataset.lifeAreas.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAreaFilter(a.id)}
            className="flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium transition"
            style={{
              backgroundColor:
                areaFilter === a.id ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
              borderColor: areaFilter === a.id ? a.color : 'var(--border-subtle)',
            }}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: a.color }} />
            {a.name}
          </button>
        ))}
      </div>

      {/* Masonry Notes Grid */}
      <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
        {filtered.map((note) => {
          const area = dataset.lifeAreas.find((a) => a.id === note.life_area_id);
          return (
            <article
              key={note.id}
              onClick={() => openEdit(note)}
              className="calm-card break-inside-avoid cursor-pointer p-5 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-tile-hover)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-tertiary)]">
                  {area && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: area.color }}
                    />
                  )}
                  {area?.name || 'General'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateNote(note.id, { pinned: !note.pinned });
                  }}
                  aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                  className="text-[var(--text-tertiary)] hover:text-[var(--accent-primary)]"
                >
                  <Pin
                    className="h-3.5 w-3.5"
                    fill={note.pinned ? 'currentColor' : 'none'}
                  />
                </button>
              </div>
              <h2 className="font-serif-display mt-2 text-2xl text-[var(--text-primary)]">
                {note.title}
              </h2>
              <div className="prose prose-sm mt-2 max-w-none text-xs leading-relaxed text-[var(--text-secondary)]">
                <ReactMarkdown>{note.content}</ReactMarkdown>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="calm-card p-10 text-center text-sm text-[var(--text-secondary)]">
          No notes match your filter yet.
        </div>
      )}

      {/* Note Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? 'Edit note' : 'New note'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
          />
          <textarea
            rows={7}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write in Markdown… (- bullet, **bold**, # heading)"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 font-mono text-xs leading-relaxed outline-none focus:border-[var(--accent-primary)]"
          />
          <div className="flex items-center justify-between gap-3">
            <select
              value={lifeAreaId}
              onChange={(e) => setLifeAreaId(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs outline-none"
            >
              <option value="">No life area</option>
              {dataset.lifeAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              Pin to top
            </label>
          </div>
          <div className="flex items-center justify-between pt-2">
            {editing ? (
              <Button
                variant="ghost"
                size="sm"
                className="text-[#C84B4B]"
                onClick={() => {
                  deleteNote(editing.id);
                  setEditorOpen(false);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setEditorOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save note</Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
