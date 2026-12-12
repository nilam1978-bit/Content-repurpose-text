import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CheckCircle2,
  Copy,
  Heart,
  MessageSquareQuote,
  Plus,
  Search,
  Trash2,
  X
} from 'lucide-react';
import { ContentBankQuote } from '../types';
import {
  CONTENT_BANK_DEFAULTS,
  loadContentBankQuotes,
  saveContentBankQuotes
} from '../data/contentBankSeed';
import { copyTextToClipboard } from '../utils/textFormatter';

type StatusFilter = 'all' | 'unused' | 'used' | 'fav';

interface ContentBankScreenProps {
  refreshVersion?: number;
  onShowToast?: (msg: string) => void;
}

export const ContentBankScreen: React.FC<ContentBankScreenProps> = ({
  refreshVersion = 0,
  onShowToast
}) => {
  const [quotes, setQuotes] = useState<ContentBankQuote[]>(() => loadContentBankQuotes());
  const [cat, setCat] = useState<string>('All');
  const [term, setTerm] = useState<string>('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [newText, setNewText] = useState<string>('');
  const [selectedCat, setSelectedCat] = useState<string>(CONTENT_BANK_DEFAULTS[0]);
  const [newCatName, setNewCatName] = useState<string>('');
  const [armedDeleteId, setArmedDeleteId] = useState<string | null>(null);
  const [localToast, setLocalToast] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const armedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (refreshVersion > 0) {
      setQuotes(loadContentBankQuotes());
    }
  }, [refreshVersion]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (armedTimerRef.current) window.clearTimeout(armedTimerRef.current);
    };
  }, []);

  const showNotice = (msg: string) => {
    if (onShowToast) {
      onShowToast(msg);
      return;
    }
    setLocalToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setLocalToast(null), 1600);
  };

  const updateQuotes = (updater: (prev: ContentBankQuote[]) => ContentBankQuote[]) => {
    setQuotes((prev) => {
      const next = updater(prev);
      saveContentBankQuotes(next);
      return next;
    });
  };

  const categories = useMemo(() => {
    const s = [...CONTENT_BANK_DEFAULTS];
    quotes.forEach((q) => {
      if (q.cat && !s.includes(q.cat)) s.push(q.cat);
    });
    return s;
  }, [quotes]);

  useEffect(() => {
    if (selectedCat !== '__new' && !categories.includes(selectedCat) && categories.length > 0) {
      setSelectedCat(categories[0]);
    }
  }, [categories, selectedCat]);

  const filteredQuotes = useMemo(() => {
    const t = term.toLowerCase();
    return quotes.filter(
      (q) =>
        (cat === 'All' || q.cat === cat) &&
        (!t ||
          (q.text || '').toLowerCase().includes(t) ||
          (q.cat || '').toLowerCase().includes(t)) &&
        (status === 'all' ||
          (status === 'used' && q.used) ||
          (status === 'unused' && !q.used) ||
          (status === 'fav' && q.fav))
    );
  }, [quotes, cat, term, status]);

  const handleToggleAdd = () => {
    const nextOpen = !formOpen;
    setFormOpen(nextOpen);
    if (nextOpen) {
      setTimeout(() => textareaRef.current?.focus(), 20);
    }
  };

  const handleSaveQuote = () => {
    const text = newText.trim();
    if (!text) {
      showNotice('Type a quote first');
      return;
    }
    const chosenCat = selectedCat === '__new' ? newCatName.trim() : selectedCat;
    if (!chosenCat) {
      showNotice('Add a category name');
      return;
    }

    const entry: ContentBankQuote = {
      id: `q_${Date.now()}`,
      text,
      cat: chosenCat,
      used: false,
      fav: false,
      created: Date.now()
    };

    updateQuotes((prev) => [entry, ...prev]);
    setNewText('');
    setNewCatName('');
    setSelectedCat(chosenCat);
    setFormOpen(false);
    showNotice('Saved');
  };

  const handleToggleField = (id: string, field: 'used' | 'fav') => {
    updateQuotes((prev) =>
      prev.map((q) => (q.id === id ? { ...q, [field]: !q[field] } : q))
    );
  };

  const handleDeleteTap = (id: string) => {
    if (armedDeleteId !== id) {
      setArmedDeleteId(id);
      showNotice('Tap the bin again to delete');
      if (armedTimerRef.current) window.clearTimeout(armedTimerRef.current);
      armedTimerRef.current = window.setTimeout(() => {
        setArmedDeleteId(null);
      }, 3000);
    } else {
      if (armedTimerRef.current) window.clearTimeout(armedTimerRef.current);
      setArmedDeleteId(null);
      updateQuotes((prev) => prev.filter((q) => q.id !== id));
    }
  };

  const handleCopy = async (text: string) => {
    await copyTextToClipboard(text);
    showNotice('Copied');
  };

  return (
    <div className="w-full space-y-2.5 animate-in fade-in duration-150">
      {/* Tight Cardless Header & Filter Strip matching Content Library */}
      <div className="space-y-1.5 pb-2 border-b border-[#E8C5D8]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <MessageSquareQuote className="w-4 h-4 text-[#B85593] shrink-0" />
            <h1 className="text-base sm:text-lg font-extrabold text-[#361929] tracking-tight truncate">
              Content Bank
            </h1>
            <span className="text-[11px] font-semibold text-[#8C5A78] tabular-nums whitespace-nowrap">
              {filteredQuotes.length}/{quotes.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            <div className="inline-flex bg-white p-0.5 rounded-lg border border-[#E8C5D8]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'unused', label: 'Unused' },
                  { id: 'used', label: 'Used' },
                  { id: 'fav', label: 'Favourites' }
                ] as Array<{ id: StatusFilter; label: string }>
              ).map((seg) => {
                const active = status === seg.id;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => setStatus(seg.id)}
                    className={`h-6 px-2 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#C574A9] text-white'
                        : 'text-[#6E495E] hover:text-[#361929]'
                    }`}
                  >
                    {seg.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggleAdd}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                formOpen
                  ? 'bg-[#7A2359] text-white'
                  : 'bg-[#C574A9] hover:bg-[#B35E96] text-white'
              }`}
            >
              <Plus className="w-3 h-3 shrink-0" />
              <span>{formOpen ? 'Close' : 'Add quote'}</span>
            </button>
          </div>
        </div>

        {/* Search + Persistent All Button + Topics Dropdown */}
        <div className="grid grid-cols-12 gap-1.5 items-center">
          <div className="relative col-span-12 md:col-span-6">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8C5A78]" />
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search quotes or topics..."
              className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg pl-8 pr-7 text-xs text-[#361929] placeholder-[#8C5A78]/65 focus:outline-none focus:border-[#C574A9]"
            />
            {term && (
              <button
                type="button"
                onClick={() => setTerm('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8C5A78] hover:text-[#361929] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="col-span-12 md:col-span-6 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCat('All')}
              className={`h-8 px-3 rounded-lg border text-[11px] font-bold cursor-pointer transition shrink-0 ${
                cat === 'All'
                  ? 'bg-[#361929] text-white border-[#361929]'
                  : 'bg-white text-[#7A2359] border-[#E8C5D8] hover:bg-[#FAF0F5]'
              }`}
            >
              All
            </button>

            <select
              aria-label="Filter by topic"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
              className={`flex-1 min-w-0 h-8 rounded-lg border px-2 text-[11px] font-bold cursor-pointer transition focus:outline-none truncate ${
                cat !== 'All'
                  ? 'bg-[#F3D8E8] border-[#C574A9] text-[#361929]'
                  : 'bg-white border-[#E8C5D8] text-[#7A2359]'
              }`}
            >
              <option value="All">Topics</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Add Quote Inline Form */}
      {formOpen && (
        <div className="bg-white border border-[#E8C5D8] rounded-xl p-3.5 space-y-2.5 max-w-2xl">
          <textarea
            ref={textareaRef}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Type your quote or reel line…"
            className="w-full min-h-[84px] resize-y px-3 py-2 rounded-lg border border-[#E8C5D8] bg-white text-[#361929] text-sm leading-snug focus:outline-none focus:border-[#C574A9]"
          />
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="flex-1 h-9 px-2.5 rounded-lg border border-[#E8C5D8] bg-white text-[#361929] text-xs font-bold focus:outline-none focus:border-[#C574A9]"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="__new">+ New category…</option>
            </select>
            {selectedCat === '__new' && (
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name"
                className="flex-1 h-9 px-2.5 rounded-lg border border-[#E8C5D8] bg-white text-[#361929] text-xs focus:outline-none focus:border-[#C574A9]"
              />
            )}
            <div className="flex gap-1.5 justify-end shrink-0">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="h-9 px-3 rounded-lg border border-[#E8C5D8] bg-white hover:bg-[#FAF0F5] text-[#6E495E] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveQuote}
                className="h-9 px-4 rounded-lg bg-[#C574A9] hover:bg-[#B35E96] text-white text-xs font-extrabold cursor-pointer"
              >
                Save quote
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Desktop/Mobile Quote Cards Grid (1 col mobile, 2 md, 3 lg like Library) */}
      {filteredQuotes.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D892C2] rounded-2xl py-10 px-4 text-center text-xs text-[#8C5A78]">
          {quotes.length
            ? 'No quotes match. Try another filter.'
            : 'No quotes yet. Tap Add quote to start your bank.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredQuotes.map((q) => {
            const isArmed = armedDeleteId === q.id;
            return (
              <div
                key={q.id}
                className="bg-white border border-[#E8C5D8] hover:border-[#C574A9] hover:bg-[#FAF0F5]/35 rounded-xl p-3 transition-colors flex flex-col justify-between gap-2.5 [content-visibility:auto]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8C5A78]">
                    <span className="text-[#7A2359] font-bold truncate">
                      {q.cat || 'Uncategorised'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleField(q.id, 'used')}
                      className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold cursor-pointer transition shrink-0 ${
                        q.used
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-[#FAF0F5]/70 hover:bg-[#F3D8E8] border-[#E8C5D8] text-[#8C5A78]'
                      }`}
                    >
                      {q.used ? 'Used' : 'Unused'}
                    </button>
                  </div>

                  <p
                    className={`text-[13px] sm:text-sm font-bold text-[#361929] leading-snug whitespace-pre-wrap break-words ${
                      q.used ? 'opacity-55' : ''
                    }`}
                  >
                    {q.text}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-[#F6E9F1]">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => handleToggleField(q.id, 'fav')}
                      title="Favourite"
                      aria-label="Favourite"
                      className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition hover:bg-[#FAF0F5] ${
                        q.fav ? 'text-[#B85593]' : 'text-[#8C5A78]'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${q.fav ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleField(q.id, 'used')}
                      title="Mark as used"
                      aria-label="Mark as used"
                      className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition hover:bg-[#FAF0F5] ${
                        q.used ? 'text-emerald-600' : 'text-[#8C5A78]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTap(q.id)}
                      title={isArmed ? 'Tap again to confirm delete' : 'Delete'}
                      aria-label="Delete"
                      className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition ${
                        isArmed
                          ? 'bg-rose-50 text-rose-600'
                          : 'text-[#8C5A78] hover:bg-rose-50 hover:text-rose-600'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(q.text)}
                    className="h-7 px-2.5 rounded-lg bg-[#FAF0F5] hover:bg-[#F3D8E8] border border-[#E8C5D8] text-[#7A2359] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {localToast && (
        <div className="fixed left-1/2 bottom-16 -translate-x-1/2 bg-[#361929] text-white px-4 py-2 rounded-full text-xs font-bold z-50 shadow-xl">
          {localToast}
        </div>
      )}
    </div>
  );
};
