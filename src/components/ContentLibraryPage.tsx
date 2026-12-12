import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BookOpen,
  CheckCircle2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import { CreateFormat, ReadyPost, SgCalendarPost, Slide } from '../types';
import {
  READY_CONTENT_SECTIONS,
  READY_POSTS,
  SG_CALENDAR_PARTS,
  SG_CALENDAR_POSTS,
  readyPostToSlides,
  sgCalendarPostToSlides
} from '../data/readyContent';
import { LibraryImportPanel } from './LibraryImportPanel';
import {
  ParsedImportPost,
  buildLibraryEntriesFromImport,
  loadLibraryPostOverrides,
  loadUserLibraryPosts,
  saveLibraryPostOverrides,
  saveUserLibraryPosts
} from '../utils/libraryImport';

interface ContentLibraryPageProps {
  handle?: string;
  refreshVersion?: number;
  onLoadCarousel: (
    slides: Slide[],
    caption: string,
    hashtags: string[],
    title?: string,
    rawScript?: string,
    format?: CreateFormat
  ) => void;
  onShowToast?: (msg: string) => void;
}

interface ImportReceipt {
  batchId: string;
  ids: string[];
  drafts: number;
  saved: boolean;
}

export const ContentLibraryPage: React.FC<ContentLibraryPageProps> = ({
  handle = '@wonderpads',
  refreshVersion = 0,
  onLoadCarousel,
  onShowToast
}) => {
  const [userPosts, setUserPosts] = useState<ReadyPost[]>(() => loadUserLibraryPosts());
  const [postOverrides, setPostOverrides] = useState<Record<string, Partial<ReadyPost>>>(() =>
    loadLibraryPostOverrides()
  );
  const [libraryTab, setLibraryTab] = useState<'ready' | 'sg'>('ready');
  const [readySection, setReadySection] = useState<string>('all');
  const [readyFormat, setReadyFormat] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'active' | 'added' | 'archived'>('active');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sgPart, setSgPart] = useState<string>('all');

  const [showImportPanel, setShowImportPanel] = useState<boolean>(false);
  const [importReceipt, setImportReceipt] = useState<ImportReceipt | null>(null);
  const [lastBatchIds, setLastBatchIds] = useState<string[] | null>(null);

  // Sync if a JSON backup was restored externally
  useEffect(() => {
    if (refreshVersion > 0) {
      setUserPosts(loadUserLibraryPosts());
      setPostOverrides(loadLibraryPostOverrides());
    }
  }, [refreshVersion]);

  // Merge user-imported posts & built-in posts with localStorage edits/status overrides
  const allReadyPosts: ReadyPost[] = useMemo(() => {
    const combined = [...userPosts, ...READY_POSTS];
    return combined.map((p) => {
      const ov = postOverrides[p.id];
      return ov ? { ...p, ...ov } : p;
    });
  }, [userPosts, postOverrides]);

  useEffect(() => {
    saveUserLibraryPosts(userPosts);
  }, [userPosts]);

  useEffect(() => {
    saveLibraryPostOverrides(postOverrides);
  }, [postOverrides]);

  const patchPost = (postId: string, patch: Partial<ReadyPost>) => {
    const isUser = userPosts.some((u) => u.id === postId);
    if (isUser) {
      setUserPosts((prev) => prev.map((u) => (u.id === postId ? { ...u, ...patch } : u)));
    } else {
      setPostOverrides((prev) => ({
        ...prev,
        [postId]: { ...(prev[postId] || {}), ...patch }
      }));
    }
  };

  const filteredReady = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allReadyPosts.filter((p) => {
      const isArchived = Boolean(p.archived);
      if (viewMode === 'archived') {
        if (!isArchived) return false;
      } else if (viewMode === 'added') {
        if (!p.isUserAdded || isArchived) return false;
      } else {
        if (isArchived) return false;
      }

      if (viewMode !== 'added') {
        if (readySection !== 'all' && p.librarySection !== readySection) return false;
        if (readyFormat !== 'all') {
          const fmt = p.format.toLowerCase();
          if (readyFormat === 'single' && fmt !== 'single' && fmt !== 'static post') return false;
          else if (readyFormat !== 'single' && fmt !== readyFormat) return false;
        }
      }

      if (q) {
        const hay = `${p.title} ${p.hook} ${p.caption} ${p.hashtags} ${p.sourceText || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allReadyPosts, viewMode, readySection, readyFormat, searchQuery]);

  const filteredSg = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SG_CALENDAR_POSTS.filter((p) => {
      if (sgPart !== 'all' && p.part !== sgPart) return false;
      if (q) {
        const hay = `${p.title} ${p.audience} ${p.caption} ${p.hashtags} ${p.week}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sgPart, searchQuery]);

  const parseHashtags = (raw: string): string[] =>
    (raw || '')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.startsWith('#'));

  const handleImportItems = (items: ParsedImportPost[]) => {
    const batchId = `batch-${Date.now()}`;
    const newEntries = buildLibraryEntriesFromImport(items, batchId);
    const nextUserPosts = [...newEntries, ...userPosts];
    const saved = saveUserLibraryPosts(nextUserPosts);
    setUserPosts(nextUserPosts);
    const ids = newEntries.map((e) => e.id);
    const drafts = newEntries.filter((e) => e.isDraft).length;
    setLastBatchIds(ids);
    setImportReceipt({ batchId, ids, drafts, saved });
    setShowImportPanel(false);
    setLibraryTab('ready');
    setViewMode('added');
  };

  const handleUndoLastImport = () => {
    const targetIds = importReceipt?.ids || lastBatchIds;
    if (!targetIds || !targetIds.length) return;
    const idSet = new Set(targetIds);
    const nextUserPosts = userPosts.filter((u) => !idSet.has(u.id));
    setUserPosts(nextUserPosts);
    setImportReceipt(null);
    setLastBatchIds(null);
    if (viewMode === 'added' && nextUserPosts.length === 0) {
      setViewMode('active');
    }
  };

  const getReadyFullSlides = (post: ReadyPost): Slide[] => {
    if (
      post.layout === 'uploaded-single' ||
      (post.format.toLowerCase() === 'single' && post.slides.length <= 1)
    ) {
      return [
        {
          id: `rc-${post.id}-single-${Date.now()}`,
          slideNumber: 1,
          type: 'hook',
          eyebrow:
            READY_CONTENT_SECTIONS.find((s) => s.id === post.librarySection)?.label.toUpperCase() ||
            'WONDER PADS',
          title: post.slides[0]?.title || post.imageText || post.hook || post.title,
          body: post.slides[0]?.body || '',
          highlightWords: [],
          bgType: 'theme',
          footerHandle: handle,
          styleKitId: post.kitId
        }
      ];
    }
    return readyPostToSlides(post, handle);
  };

  const handleOpenReadyInWrite = (post: ReadyPost) => {
    const tags = parseHashtags(post.hashtags);
    const fmt = (post.format || '').toLowerCase();
    const isSingleFormat =
      post.layout === 'uploaded-single' ||
      fmt === 'single' ||
      fmt === 'static post' ||
      fmt === 'static' ||
      fmt === 'poster' ||
      fmt === 'quote' ||
      post.librarySection === 'posters' ||
      post.librarySection === 'quotes';

    const isDraft = Boolean(post.isDraft || post.layout === 'source-draft');
    if (isDraft) {
      onLoadCarousel(
        [],
        post.caption || '',
        tags,
        post.title,
        post.sourceText || post.title,
        isSingleFormat ? 'post' : 'carousel'
      );
      onShowToast?.(`Opened draft "${post.title}" in Write ✓`);
      return;
    }
    const slides = getReadyFullSlides(post);
    const resolvedFormat: CreateFormat = isSingleFormat || slides.length <= 1 ? 'post' : 'carousel';
    onLoadCarousel(slides, post.caption, tags, post.title, undefined, resolvedFormat);
    onShowToast?.(`Opened "${post.title}" in Write ✓`);
  };

  const handleOpenSgInWrite = (post: SgCalendarPost) => {
    const slides = sgCalendarPostToSlides(post, handle);
    const tags = parseHashtags(post.hashtags);
    const fmt = (post.format || '').toLowerCase();
    const resolvedFormat: CreateFormat =
      slides.length <= 1 || fmt.includes('static') || fmt.includes('single') || fmt.includes('quote')
        ? 'post'
        : 'carousel';
    onLoadCarousel(slides, post.caption, tags, post.title, undefined, resolvedFormat);
    onShowToast?.(`Opened "${post.title}" in Write ✓`);
  };

  const topicOptions = useMemo(() => {
    const base = [...READY_CONTENT_SECTIONS];
    if (userPosts.length > 0 && !base.some((b) => b.id === 'uploads')) {
      base.splice(1, 0, { id: 'uploads', label: `My Added Content (${userPosts.length})` });
    }
    return base;
  }, [userPosts.length]);

  const totalCount = allReadyPosts.length + SG_CALENDAR_POSTS.length;
  const visibleCount = libraryTab === 'ready' ? filteredReady.length : filteredSg.length;

  return (
    <div className="w-full space-y-2.5 animate-in fade-in duration-150">
      {/* Tight Cardless Header & Filter Strip */}
      <div className="space-y-1.5 pb-2 border-b border-[#E8C5D8]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#B85593] shrink-0" />
            <h1 className="text-base sm:text-lg font-extrabold text-[#361929] tracking-tight truncate">
              Content Library
            </h1>
            <span className="text-[11px] font-semibold text-[#8C5A78] tabular-nums whitespace-nowrap">
              {visibleCount}/{totalCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex bg-white p-0.5 rounded-lg border border-[#E8C5D8]">
              <button
                type="button"
                onClick={() => setLibraryTab('ready')}
                className={`h-6 px-2 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  libraryTab === 'ready'
                    ? 'bg-[#C574A9] text-white'
                    : 'text-[#6E495E] hover:text-[#361929]'
                }`}
              >
                Ready ({allReadyPosts.length})
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab('sg')}
                className={`h-6 px-2 rounded-md text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                  libraryTab === 'sg'
                    ? 'bg-[#C574A9] text-white'
                    : 'text-[#6E495E] hover:text-[#361929]'
                }`}
              >
                SG ({SG_CALENDAR_POSTS.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowImportPanel((v) => !v)}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                showImportPanel
                  ? 'bg-[#7A2359] text-white'
                  : 'bg-[#C574A9] hover:bg-[#B35E96] text-white'
              }`}
            >
              <Plus className="w-3 h-3 shrink-0" />
              <span>{showImportPanel ? 'Close' : 'Add'}</span>
            </button>

            {lastBatchIds && lastBatchIds.length > 0 && !importReceipt && (
              <button
                type="button"
                onClick={handleUndoLastImport}
                className="h-7 px-2 rounded-lg bg-white hover:bg-[#FAF0F5] border border-[#D892C2] text-[11px] font-bold text-[#7A2359] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Undo</span>
              </button>
            )}
          </div>
        </div>

        {!showImportPanel && (
          <div className="grid grid-cols-12 gap-1 items-center">
            <div className="relative col-span-12 md:col-span-5">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#8C5A78]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, hooks, captions, hashtags..."
                className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg pl-8 pr-7 text-xs text-[#361929] placeholder-[#8C5A78]/65 focus:outline-none focus:border-[#C574A9]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8C5A78] hover:text-[#361929] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {libraryTab === 'ready' ? (
              <>
                <div className="col-span-4 md:col-span-2">
                  <select
                    aria-label="Format"
                    value={readyFormat}
                    onChange={(e) => setReadyFormat(e.target.value)}
                    className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg px-1.5 text-[11px] font-bold text-[#7A2359] cursor-pointer truncate"
                  >
                    <option value="all">All Formats</option>
                    <option value="carousel">Carousel</option>
                    <option value="single">Single post</option>
                    <option value="draft">Draft</option>
                    <option value="reel">Reel</option>
                  </select>
                </div>

                <div className="col-span-4 md:col-span-3">
                  <select
                    aria-label="Topic"
                    value={readySection}
                    onChange={(e) => {
                      setReadySection(e.target.value);
                      setViewMode((prev) => (prev === 'added' ? 'active' : prev));
                    }}
                    className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg px-1.5 text-[11px] font-bold text-[#7A2359] cursor-pointer truncate"
                  >
                    {topicOptions.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-4 md:col-span-2">
                  <select
                    aria-label="View"
                    value={viewMode}
                    onChange={(e) =>
                      setViewMode(e.target.value as 'active' | 'added' | 'archived')
                    }
                    className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg px-1.5 text-[11px] font-bold text-[#361929] cursor-pointer truncate"
                  >
                    <option value="active">Active</option>
                    <option value="added">Added ({userPosts.filter((u) => !u.archived).length})</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </>
            ) : (
              <div className="col-span-12 md:col-span-7">
                <select
                  aria-label="Singapore Calendar Section"
                  value={sgPart}
                  onChange={(e) => setSgPart(e.target.value)}
                  className="w-full h-8 bg-white border border-[#E8C5D8] rounded-lg px-2 text-[11px] font-bold text-[#7A2359] cursor-pointer"
                >
                  {SG_CALENDAR_PARTS.map((part) => (
                    <option key={part.id} value={part.id}>
                      {part.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Save Confirmation Receipt Banner */}
      {importReceipt && (
        <section
          aria-label="Library save confirmation"
          className="bg-emerald-50/90 border border-emerald-300 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <p role="status" className="text-xs font-extrabold text-emerald-950">
            {importReceipt.saved
              ? `Added ${importReceipt.ids.length} ${
                  importReceipt.drafts === importReceipt.ids.length
                    ? importReceipt.ids.length === 1
                      ? 'draft'
                      : 'drafts'
                    : importReceipt.drafts === 0
                    ? importReceipt.ids.length === 1
                      ? 'post'
                      : 'posts'
                    : importReceipt.ids.length === 1
                    ? 'item'
                    : 'items'
                } to your library.`
              : 'Added to your workspace, though browser storage reported a quota limit.'}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                const first = allReadyPosts.find((p) => p.id === importReceipt.ids[0]);
                if (first) handleOpenReadyInWrite(first);
              }}
              className="h-7 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Open in Write
            </button>
            <button
              type="button"
              onClick={handleUndoLastImport}
              className="h-7 px-2.5 rounded-lg bg-white hover:bg-rose-50 border border-emerald-300 text-rose-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => setImportReceipt(null)}
              aria-label="Dismiss save notice"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-emerald-800 hover:bg-emerald-200/60 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Inline Add Content Importer OR Direct-Tap Library Grid */}
      {showImportPanel ? (
        <LibraryImportPanel
          existingPosts={allReadyPosts}
          onImport={handleImportItems}
          onClose={() => setShowImportPanel(false)}
        />
      ) : libraryTab === 'ready' ? (
        filteredReady.length === 0 ? (
          <div className="bg-white border border-dashed border-[#D892C2] rounded-2xl py-10 px-4 text-center text-xs text-[#8C5A78] space-y-2.5">
            <p>
              {viewMode === 'added'
                ? 'You have not added any custom library content yet.'
                : viewMode === 'archived'
                ? 'No archived items.'
                : 'No posts matched your filters. Try clearing your search or choosing "All Topics".'}
            </p>
            {viewMode === 'added' && (
              <button
                type="button"
                onClick={() => setShowImportPanel(true)}
                className="h-8 px-3.5 rounded-lg bg-[#C574A9] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add content</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {filteredReady.map((post) => {
              const isDraft = Boolean(post.isDraft || post.layout === 'source-draft');
              const isPosted = post.status === 'posted';
              const isArchived = Boolean(post.archived);
              const isNew =
                post.isUserAdded &&
                post.addedAt &&
                Date.now() - post.addedAt < 86400000;
              const normalizedTitle = post.title.trim().toLowerCase();
              const rawSub = (isDraft ? post.sourceText || '' : post.hook || '').trim();
              const subMatchesTitle =
                !rawSub ||
                rawSub.toLowerCase() === normalizedTitle ||
                rawSub.toLowerCase().startsWith(normalizedTitle.slice(0, 24));
              const previewSnippet = !subMatchesTitle
                ? rawSub
                : post.slides[0]?.title || post.caption || '';

              return (
                <div
                  key={post.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpenReadyInWrite(post)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenReadyInWrite(post);
                    }
                  }}
                  className="bg-white border border-[#E8C5D8] hover:border-[#C574A9] hover:bg-[#FAF0F5]/45 rounded-xl p-3 transition-colors cursor-pointer flex flex-col justify-between gap-2 [content-visibility:auto]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#8C5A78] font-semibold tabular-nums">
                      <span className="capitalize flex items-center gap-1.5 truncate">
                        {isNew && (
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.2 rounded bg-[#7A2359] text-white">
                            New
                          </span>
                        )}
                        <span className="text-[#7A2359] font-bold">{post.format}</span>
                        <span>·</span>
                        <span>
                          {isDraft
                            ? 'Draft'
                            : post.slides.length > 1
                            ? `${post.slides.length + 2} slides`
                            : 'Single'}
                        </span>
                      </span>

                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!isDraft && (
                          <button
                            type="button"
                            onClick={() =>
                              patchPost(post.id, { status: isPosted ? 'queued' : 'posted' })
                            }
                            title={isPosted ? 'Mark not posted' : 'Mark posted'}
                            className={`h-6 px-1.5 rounded-md border text-[10px] font-bold inline-flex items-center gap-0.5 cursor-pointer ${
                              isPosted
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                : 'bg-[#FAF0F5]/70 hover:bg-[#F3D8E8] border-[#E8C5D8] text-[#8C5A78]'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isPosted ? 'Posted' : 'Post'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => patchPost(post.id, { archived: !isArchived })}
                          title={isArchived ? 'Return to library' : 'Archive'}
                          className="w-6 h-6 rounded-md bg-white hover:bg-[#FAF0F5] border border-[#E8C5D8] text-[#8C5A78] hover:text-[#361929] flex items-center justify-center cursor-pointer"
                        >
                          {isArchived ? (
                            <ArchiveRestore className="w-3 h-3" />
                          ) : (
                            <Archive className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="text-[13px] font-extrabold text-[#361929] leading-snug line-clamp-2">
                      {post.title}
                    </div>

                    {previewSnippet && (
                      <p className="text-xs text-[#6E495E] line-clamp-2 leading-snug">
                        {previewSnippet}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredSg.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D892C2] rounded-2xl py-10 px-4 text-center text-xs text-[#8C5A78] flex flex-col items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#B85593]" />
          <span>No Singapore posts matched your search.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredSg.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => handleOpenSgInWrite(post)}
              className="w-full text-left bg-white border border-[#E8C5D8] hover:border-[#C574A9] hover:bg-[#FAF0F5]/45 rounded-xl p-3 transition-colors cursor-pointer space-y-1 [content-visibility:auto]"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8C5A78] tabular-nums">
                <span className="uppercase tracking-wider text-[#B85593] font-extrabold">
                  #{post.num} · {post.format}
                </span>
                <span className="truncate">{post.week}</span>
              </div>
              <div className="text-[13px] font-extrabold text-[#361929] leading-snug line-clamp-2">
                {post.title}
              </div>
              <p className="text-xs text-[#6E495E] line-clamp-2 leading-snug">{post.caption}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
