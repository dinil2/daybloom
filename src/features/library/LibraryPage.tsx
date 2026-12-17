import React, { useState } from 'react';
import { BookOpen, Check, Plus, Shuffle, Trash2 } from 'lucide-react';
import { usePlannerData } from '@/hooks/usePlannerData';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useUIStore } from '@/stores/useUIStore';
import type { Book } from '@/types/database';

const COVER_SWATCHES = ['#43698A', '#C79B46', '#5B5082', '#3D7E6E', '#B5624E', '#4F7A5A', '#7A6394'];

export function LibraryPage() {
  const { dataset, addBook, updateBook, deleteBook } = usePlannerData();
  const { pushToast } = useUIStore();

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(320);
  const [status, setStatus] = useState<Book['status']>('reading');
  const [color, setColor] = useState(COVER_SWATCHES[0]);

  const reading = dataset.books.filter((b) => b.status === 'reading');
  const finished = dataset.books.filter((b) => b.status === 'finished');
  const want = dataset.books.filter((b) => b.status === 'want');
  const totalPagesRead = dataset.books.reduce((s, b) => s + b.current_page, 0);

  async function handleAddBook(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await addBook({
      title: title.trim(),
      author: author.trim(),
      status,
      total_pages: Math.max(1, totalPages),
      current_page: status === 'finished' ? totalPages : 0,
      cover_color: color,
      spine_color: color,
      finished_at: status === 'finished' ? new Date().toISOString().slice(0, 10) : null,
    });
    setTitle('');
    setAuthor('');
    setAddOpen(false);
  }

  function handlePickNext() {
    if (want.length === 0) {
      pushToast({ title: 'Add books to "Want to read" first' });
      return;
    }
    const pick = want[Math.floor(Math.random() * want.length)];
    updateBook(pick.id, { status: 'reading' });
    pushToast({ title: `Started "${pick.title}"`, description: pick.author });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            Library
          </p>
          <h1 className="font-serif-display text-4xl text-[var(--text-primary)]">Library</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {finished.length} books finished · {totalPagesRead.toLocaleString()} pages on these shelves.
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add book
        </Button>
      </div>

      {/* Wooden Bookshelf Container */}
      <div
        className="overflow-hidden rounded-[28px] border border-[#5B3E2B]/40 p-6 text-[#FDF6EC] shadow-[var(--shadow-card)]"
        style={{ background: 'linear-gradient(180deg, #543724 0%, #3E2617 100%)' }}
      >
        {/* Reading Now */}
        <div>
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#E3CEB8]/80">
            Reading now ({reading.length})
          </p>
          <div className="grid gap-4 pb-3 sm:grid-cols-2 lg:grid-cols-3">
            {reading.map((book) => {
              const pct = Math.min(100, Math.round((book.current_page / book.total_pages) * 100));
              return (
                <div
                  key={book.id}
                  className="flex gap-4 rounded-2xl bg-black/20 p-3.5 backdrop-blur-sm"
                >
                  <div
                    className="relative flex h-28 w-20 shrink-0 flex-col justify-between rounded-r-md rounded-l-sm p-2 shadow-lg"
                    style={{ backgroundColor: book.cover_color }}
                  >
                    <div className="absolute inset-y-0 left-0 w-1.5 bg-black/20" />
                    <p className="line-clamp-3 pl-1 font-serif-display text-xs leading-tight text-white">
                      {book.title}
                    </p>
                    <span className="pl-1 text-[10px] text-white/80">{pct}%</span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-medium leading-snug">{book.title}</h3>
                      <p className="text-[11px] text-[#E3CEB8]/75">{book.author}</p>
                      <p className="mt-1 text-xs text-[#F5D28B]">
                        Page {book.current_page} of {book.total_pages}
                      </p>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const next = Math.min(book.total_pages, book.current_page + 15);
                          updateBook(book.id, {
                            current_page: next,
                            status: next >= book.total_pages ? 'finished' : 'reading',
                            finished_at:
                              next >= book.total_pages ? new Date().toISOString().slice(0, 10) : null,
                          });
                        }}
                        className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium hover:bg-white/25"
                      >
                        +15 pages
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateBook(book.id, {
                            current_page: book.total_pages,
                            status: 'finished',
                            finished_at: new Date().toISOString().slice(0, 10),
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-[#5C9E72] px-2.5 py-1 text-[11px] font-medium text-white"
                      >
                        <Check className="h-3 w-3" />
                        Finish
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {reading.length === 0 && (
              <p className="text-xs text-[#E3CEB8]/70">No books currently open.</p>
            )}
          </div>
          <div className="h-3 w-full rounded-full bg-gradient-to-b from-[#8A6143] to-[#6B472E] shadow-md" />
        </div>

        {/* Finished Shelf */}
        <div className="mt-6">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-[#E3CEB8]/80">
            Finished ({finished.length})
          </p>
          <div className="flex flex-wrap items-end gap-2 pb-2">
            {finished.map((book, i) => (
              <div
                key={book.id}
                title={`${book.title} by ${book.author}`}
                className="group relative flex items-center justify-center rounded-t-md rounded-b-sm shadow-md transition-transform hover:-translate-y-2 hover:-rotate-2"
                style={{
                  backgroundColor: book.spine_color,
                  width: 30 + (i % 3) * 5,
                  height: 112 + (i % 4) * 10,
                }}
              >
                <span
                  className="max-h-[98px] overflow-hidden text-[10px] font-medium text-white/95"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  {book.title.length > 20 ? `${book.title.slice(0, 19)}…` : book.title}
                </span>
              </div>
            ))}
            <div className="ml-auto flex flex-col items-center justify-center rounded-md border-[3px] border-[#C9A984] bg-[#F7F1E4] px-4 py-3 text-[#2E241C] shadow">
              <span className="font-serif-display text-2xl leading-none">{finished.length}</span>
              <span className="mt-0.5 text-[10px] font-medium text-[#6B5A4C]">
                of 24 in {new Date().getFullYear()}
              </span>
            </div>
          </div>
          <div className="h-3 w-full rounded-full bg-gradient-to-b from-[#8A6143] to-[#6B472E] shadow-md" />
        </div>

        {/* Want to Read */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#E3CEB8]" />
            <span className="text-xs font-medium text-[#E3CEB8]">
              Want to read ({want.length})
            </span>
          </div>
          <button
            type="button"
            onClick={handlePickNext}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/25"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Pick my next read
          </button>
        </div>

        {want.length > 0 && (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {want.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-2xl bg-black/20 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.title}</p>
                  <p className="truncate text-[10px] text-[#E3CEB8]/70">{b.author}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateBook(b.id, { status: 'reading' })}
                    className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] hover:bg-white/25"
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBook(b.id)}
                    aria-label={`Remove ${b.title}`}
                    className="text-white/50 hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Book Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add a book">
        <form onSubmit={handleAddBook} className="space-y-4">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title"
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none"
          />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Author"
            className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min={1}
              value={totalPages}
              onChange={(e) => setTotalPages(Number(e.target.value))}
              placeholder="Total pages"
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Book['status'])}
              className="h-10 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm outline-none"
            >
              <option value="reading">Reading now</option>
              <option value="want">Want to read</option>
              <option value="finished">Finished</option>
            </select>
          </div>
          <div className="flex gap-2">
            {COVER_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full border-2"
                style={{
                  backgroundColor: c,
                  borderColor: color === c ? 'var(--text-primary)' : 'transparent',
                }}
              />
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add to shelf</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
