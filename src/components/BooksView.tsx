import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Plus, Star, Trash2, X } from 'lucide-react';
import { BookItem } from '../types';
import { FoodDoodle } from './FoodDoodles';

const SPINE_COLORS = ['#a8d8a2', '#f8be86', '#b6d6f6', '#f9b4c9', '#d8c2f0', '#ffe38c', '#9be2d5'];

interface BooksViewProps {
  books: BookItem[];
  onAddBook: (book: Omit<BookItem, 'id'>) => void;
  onUpdateBook: (id: string, patch: Partial<BookItem>) => void;
  onDeleteBook: (id: string) => void;
}

export const BooksView: React.FC<BooksViewProps> = ({
  books,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(250);

  const selectedBook = books.find((b) => b.id === selectedId) || null;
  const finishedCount = books.filter((b) => b.status === 'finished').length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddBook({
      title: title.trim(),
      author: author.trim() || 'Unknown',
      pagesRead: 0,
      totalPages: Math.max(10, totalPages),
      color: SPINE_COLORS[books.length % SPINE_COLORS.length],
      status: 'reading',
      notes: '',
    });
    setTitle('');
    setAuthor('');
    setShowAdd(false);
  };

  const bumpPages = (book: BookItem, delta: number) => {
    const next = Math.max(0, Math.min(book.totalPages, book.pagesRead + delta));
    const finished = next >= book.totalPages;
    onUpdateBook(book.id, {
      pagesRead: next,
      status: finished ? 'finished' : next > 0 ? 'reading' : 'wishlist',
      finishedDate: finished && !book.finishedDate ? new Date().toISOString().slice(0, 10) : book.finishedDate,
    });
  };

  return (
    <div className="space-y-5">
      <div className="doodle-card p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FoodDoodle food="pancake" size={44} />
          <div>
            <h2 className="font-display text-2xl font-bold">Reading Café Shelf</h2>
            <p className="font-hand text-lg text-[var(--ink-soft)]">
              {finishedCount} finished so far · Tap any book spine to flip it open!
            </p>
          </div>
        </div>
        <button type="button" onClick={() => setShowAdd((v) => !v)} className="doodle-btn doodle-btn-primary px-4 py-2 text-sm">
          <Plus size={16} /> Add Book
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="doodle-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 bg-[var(--surface-3)]">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book title" className="doodle-input sm:col-span-2" required />
          <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" className="doodle-input" />
          <div className="flex gap-2">
            <input type="number" min={10} value={totalPages} onChange={(e) => setTotalPages(Number(e.target.value) || 200)} className="doodle-input w-20" />
            <button type="submit" className="doodle-btn doodle-btn-primary flex-1 text-xs">Shelve</button>
          </div>
        </form>
      )}

      {/* Visual Wooden Bookshelf */}
      <div className="doodle-card p-5 pb-0 overflow-x-auto bg-[var(--surface-2)]">
        <div className="flex items-end gap-2.5 min-h-[190px] px-2 pb-1">
          {books.map((book) => {
            const pct = Math.round((book.pagesRead / Math.max(1, book.totalPages)) * 100);
            const h = 140 + (book.totalPages % 45);
            return (
              <motion.button
                key={book.id}
                type="button"
                whileHover={{ y: -12, rotate: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedId(book.id)}
                className="relative w-12 sm:w-14 shrink-0 rounded-t-xl border-[2.5px] border-b-0 border-[#463529] flex flex-col items-center justify-between py-3 px-1 cursor-pointer shadow-[2px_0_0_rgba(0,0,0,0.12)]"
                style={{ height: h, backgroundColor: book.color }}
                title={`${book.title} (${pct}%)`}
              >
                <span className="text-[9px] font-bold text-[#463529] bg-white/70 rounded-full px-1.5 py-0.5">
                  {pct}%
                </span>
                <span
                  className="font-display text-xs font-bold text-[#463529] truncate max-h-[82px]"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  {book.title}
                </span>
                {book.status === 'finished' ? (
                  <Star size={12} className="fill-[#ffd166] text-[#463529]" />
                ) : (
                  <span className="w-6 h-1 rounded-full bg-[#463529]/30" />
                )}
              </motion.button>
            );
          })}
          {books.length === 0 && (
            <div className="py-10 font-hand text-lg text-[var(--ink-soft)]">Shelf is empty — add your next cozy read!</div>
          )}
        </div>
        {/* Wooden shelf plank */}
        <div className="h-5 -mx-5 bg-[#c99663] border-t-[3px] border-[#463529] shadow-inner" />
      </div>

      {/* Book Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((book) => {
          const pct = Math.round((book.pagesRead / Math.max(1, book.totalPages)) * 100);
          return (
            <div key={book.id} className="doodle-card p-4 flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border border-[#463529]/40" style={{ backgroundColor: book.color, color: '#463529' }}>
                    {book.status}
                  </span>
                  <h3 className="font-display font-bold text-base mt-1">{book.title}</h3>
                  <p className="text-xs font-bold text-[var(--ink-soft)]">{book.author}</p>
                </div>
                <button type="button" onClick={() => setSelectedId(book.id)} className="doodle-btn doodle-btn-secondary px-2.5 py-1 text-xs">
                  <BookOpen size={13} /> Open
                </button>
              </div>
              <div className="h-2.5 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: book.color }} />
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{book.pagesRead} / {book.totalPages} pages ({pct}%)</span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => bumpPages(book, 10)} className="doodle-btn doodle-btn-warm px-2 py-0.5 text-[11px]">
                    +10p
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Open Book Journal Modal */}
      <AnimatePresence>
        {selectedBook && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, rotate: -1 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="doodle-card w-full max-w-lg p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl font-bold">{selectedBook.title}</h3>
                  <p className="text-sm font-bold text-[var(--ink-soft)]">{selectedBook.author}</p>
                </div>
                <button type="button" onClick={() => setSelectedId(null)} className="w-8 h-8 rounded-full border-2 border-[var(--ink)] bg-[var(--surface-2)] flex items-center justify-center cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <div className="rounded-2xl border-2 border-[var(--ink)] bg-[var(--surface-2)] p-4 text-center space-y-2">
                <div className="font-display text-3xl font-bold">
                  {selectedBook.pagesRead} <span className="text-lg text-[var(--ink-soft)]">/ {selectedBook.totalPages} pages</span>
                </div>
                <p className="text-xs font-bold text-[var(--ink-soft)]">
                  {selectedBook.totalPages - selectedBook.pagesRead > 0
                    ? `At 20 pages/day, you’ll finish in ~${Math.ceil((selectedBook.totalPages - selectedBook.pagesRead) / 20)} days!`
                    : 'All done! Treat yourself to a cupcake!'}
                </p>
                <div className="flex justify-center gap-2 pt-1">
                  {[-10, 1, 10, 25].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => bumpPages(selectedBook, delta)}
                      className={`doodle-btn px-3 py-1 text-xs ${delta > 0 ? 'doodle-btn-primary' : 'doodle-btn-secondary'}`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[var(--ink-soft)]">What stayed with you?</label>
                <textarea
                  rows={4}
                  value={selectedBook.notes}
                  onChange={(e) => onUpdateBook(selectedBook.id, { notes: e.target.value })}
                  placeholder="A favorite quote, lesson, or thought..."
                  className="doodle-input w-full font-hand text-lg"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => onUpdateBook(selectedBook.id, { rating: star })}
                      className="cursor-pointer"
                    >
                      <Star
                        size={20}
                        className={
                          (selectedBook.rating || 0) >= star
                            ? 'fill-[#ffd166] text-[#463529]'
                            : 'text-[var(--ink-faint)]'
                        }
                      />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteBook(selectedBook.id);
                    setSelectedId(null);
                  }}
                  className="doodle-btn doodle-btn-secondary px-3 py-1.5 text-xs text-[#c93c3c]"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
