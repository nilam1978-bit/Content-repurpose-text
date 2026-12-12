import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  X,
  Check,
  Copy,
  ClipboardPaste,
  Sparkles,
  Wand2,
  Save,
  FolderOpen,
  Repeat,
  RotateCcw,
  FileText,
  MessageSquareText,
  Library,
  Clipboard,
  RefreshCw,
  HelpCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { CaptionBox } from './CaptionBox';
import { copyTextToClipboard } from '../utils/textFormatter';
import { rephraseTextAi } from '../services/gemini';
import { CarouselProject } from '../types';

interface WriteWorkspaceProps {
  deckVersion: number;
  projectTitle: string;
  onUpdateProjectTitle: (title: string) => void;
  sourceText: string;
  setSourceText: (text: string) => void;
  caption: string;
  onUpdateCaption: (caption: string) => void;
  hashtags: string[];
  defaultHashtags: string[];
  onUpdateHashtags: (hashtags: string[]) => void;
  brandVoice?: string;
  isGenerating: boolean;
  isGeneratingCaption: boolean;
  onGenerateAi: () => void;
  onGenerateCaptionAi: () => void;
  onOpenHookGenerator: () => void;
  onCopyScriptClean: () => void;
  onCopyCaptionOnly: () => void;
  onCopyAllPlain: () => void;
  onSaveProject: () => void;
  createOrUpdateActiveProject: (override?: Partial<CarouselProject>) => void;
  onOpenProjects: () => void;
  onSendToRepurpose: () => void;
  onOpenContentLibrary: () => void;
  onClearAll: () => void;
  onShowToast?: (msg: string) => void;
}

const REWRITE_PRESETS: Array<{ label: string; instruction: string }> = [
  { label: 'Punchier', instruction: 'Make punchier, clearer, and crisper for mobile readers' },
  { label: 'Shorter', instruction: 'Tighten into fewer words while keeping the heart of the message' },
  { label: 'Warmer', instruction: 'Rewrite in a gentler, warmer, empathetic friend-to-friend tone' },
  { label: 'Educational', instruction: 'Make educational, structured, and easy to understand at a glance' },
  { label: 'SG Tone', instruction: 'Rewrite naturally as warm, everyday conversational Singaporean English' }
];

export const WriteWorkspace: React.FC<WriteWorkspaceProps> = ({
  deckVersion,
  projectTitle,
  onUpdateProjectTitle,
  sourceText,
  setSourceText,
  caption,
  onUpdateCaption,
  hashtags,
  defaultHashtags,
  onUpdateHashtags,
  brandVoice,
  isGenerating,
  isGeneratingCaption,
  onGenerateAi,
  onGenerateCaptionAi,
  onOpenHookGenerator,
  onCopyScriptClean,
  onCopyCaptionOnly,
  onCopyAllPlain,
  onSaveProject,
  createOrUpdateActiveProject,
  onOpenProjects,
  onSendToRepurpose,
  onOpenContentLibrary,
  onClearAll,
  onShowToast
}) => {
  const [writeTab, setWriteTab] = useState<'script' | 'caption'>('script');
  const [hamburgerOpen, setHamburgerOpen] = useState<boolean>(false);
  const [pasteBlockedNotice, setPasteBlockedNotice] = useState<string | null>(null);
  const [isTextareaFocused, setIsTextareaFocused] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  // Targeted AI Rewrite state
  const [isAiRewriteOpen, setIsAiRewriteOpen] = useState<boolean>(false);
  const [partToRewrite, setPartToRewrite] = useState<string>('');
  const [customInstruction, setCustomInstruction] = useState<string>(REWRITE_PRESETS[0].instruction);
  const [isRewritingPart, setIsRewritingPart] = useState<boolean>(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteResult, setRewriteResult] = useState<{
    before: string;
    after: string;
    applied: boolean;
  } | null>(null);
  const [selectedScriptSnippet, setSelectedScriptSnippet] = useState<string>('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const lastDeckVersionRef = useRef<number>(deckVersion);
  const lastSavedSnapshotRef = useRef<{ sourceText: string; caption: string }>({
    sourceText,
    caption
  });
  const pendingAutoSaveRef = useRef<boolean>(false);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestFlushRef = useRef<() => void>(() => {});

  latestFlushRef.current = () => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    if (!pendingAutoSaveRef.current) return;
    pendingAutoSaveRef.current = false;
    if (!sourceText.trim() && !caption.trim()) return;
    lastSavedSnapshotRef.current = { sourceText, caption };
    createOrUpdateActiveProject({ sourceText, caption });
  };

  useEffect(() => {
    setWriteTab('script');
    setRewriteResult(null);
    setRewriteError(null);
    setPartToRewrite('');
    setSelectedScriptSnippet('');
  }, [deckVersion]);

  useEffect(() => {
    if (lastDeckVersionRef.current !== deckVersion) {
      lastDeckVersionRef.current = deckVersion;
      lastSavedSnapshotRef.current = { sourceText, caption };
      pendingAutoSaveRef.current = false;
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      return;
    }

    if (
      lastSavedSnapshotRef.current.sourceText === sourceText &&
      lastSavedSnapshotRef.current.caption === caption
    ) {
      return;
    }

    if (!sourceText.trim() && !caption.trim()) {
      pendingAutoSaveRef.current = false;
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
      return;
    }

    pendingAutoSaveRef.current = true;
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null;
      if (!pendingAutoSaveRef.current) return;
      pendingAutoSaveRef.current = false;
      lastSavedSnapshotRef.current = { sourceText, caption };
      createOrUpdateActiveProject({ sourceText, caption });
    }, 800);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [sourceText, caption, deckVersion, createOrUpdateActiveProject]);

  useEffect(() => {
    const handlePageHide = () => {
      latestFlushRef.current();
    };
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    return () => {
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      latestFlushRef.current();
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setHamburgerOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const wordCount = useMemo(
    () => (sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0),
    [sourceText]
  );

  const hasCaptionOrTags = Boolean(caption.trim() || hashtags.length > 0);
  const showEmptyGuide = !sourceText.trim() && !pasteBlockedNotice && !isTextareaFocused;

  const insertMarkerAtCursor = (marker: '# ' | '## ') => {
    const el = textareaRef.current;
    if (!el) {
      setSourceText((sourceText ? sourceText + '\n' : '') + marker);
      return;
    }
    const start = el.selectionStart ?? sourceText.length;
    const end = el.selectionEnd ?? sourceText.length;
    const before = sourceText.slice(0, start);
    const needsNewline = before.length > 0 && !before.endsWith('\n');
    const insertion = `${needsNewline ? '\n' : ''}${marker}`;
    const next = before + insertion + sourceText.slice(end);
    setSourceText(next);
    setTimeout(() => {
      el.focus();
      const pos = start + insertion.length;
      el.setSelectionRange(pos, pos);
    }, 20);
  };

  const handleScriptSelectionChange = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    if (end > start) {
      const snippet = sourceText.slice(start, end).trim();
      setSelectedScriptSnippet(snippet);
    }
  };

  const handlePasteFromClipboard = async () => {
    setPasteBlockedNotice(null);
    if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
      try {
        const text = await navigator.clipboard.readText();
        if (text && text.trim().length > 0) {
          setSourceText(text);
          onShowToast?.('Pasted text into script! ✓');
          setTimeout(() => {
            if (textareaRef.current) {
              textareaRef.current.focus();
              textareaRef.current.setSelectionRange(text.length, text.length);
            }
          }, 50);
          return;
        } else if (text === '') {
          onShowToast?.('Clipboard is currently empty');
          return;
        }
      } catch (err) {
        console.warn('Clipboard readText restricted:', err);
      }
    }

    setPasteBlockedNotice(
      'Direct clipboard read is restricted by your browser. Tap inside the box and press Ctrl+V (or ⌘V on Mac) to paste.'
    );
    onShowToast?.('Press Ctrl+V (or ⌘V) to paste directly into the box');
    textareaRef.current?.focus();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    setPasteBlockedNotice(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        if (content) {
          setSourceText(content);
          onShowToast?.(`Loaded ${file.name}! ✓`);
        }
      };
      reader.readAsText(file);
      return;
    }

    const plainText = e.dataTransfer.getData('text/plain');
    if (plainText) {
      setSourceText(plainText);
      onShowToast?.('Dropped text into script! ✓');
    }
  };

  const handleApplyDefaultHashtags = () => {
    if (!defaultHashtags.length) return;
    const merged = Array.from(new Set([...hashtags, ...defaultHashtags]));
    onUpdateHashtags(merged);
    onShowToast?.('Added your default Wonder Pads hashtags ✓');
  };

  const handleRunPartialRewrite = async (instructionOverride?: string) => {
    const snippet = partToRewrite.trim();
    if (!snippet) {
      onShowToast?.('Enter or pull a part of the text first');
      return;
    }
    const inst = (instructionOverride || customInstruction || 'Make punchier and clearer').trim();
    if (instructionOverride) {
      setCustomInstruction(instructionOverride);
    }
    const fullInstruction = brandVoice?.trim()
      ? `${inst}. Brand voice context: ${brandVoice.trim()}. Preserve any # or ## prefix if present.`
      : `${inst}. Preserve any # or ## prefix if present.`;

    setIsRewritingPart(true);
    setRewriteError(null);
    try {
      const rewritten = await rephraseTextAi(snippet, fullInstruction);
      setRewriteResult({
        before: snippet,
        after: rewritten.trim() || snippet,
        applied: false
      });
    } catch (err) {
      const msg = (err as Error)?.message || 'AI rewrite failed. Please try again.';
      setRewriteError(msg);
      onShowToast?.(msg);
    } finally {
      setIsRewritingPart(false);
    }
  };

  const canReplaceInScript = Boolean(
    rewriteResult && rewriteResult.before && sourceText.includes(rewriteResult.before)
  );

  const handleApplyRewriteToScript = () => {
    if (!rewriteResult) return;
    if (sourceText.includes(rewriteResult.before)) {
      const updated = sourceText.replace(rewriteResult.before, rewriteResult.after);
      setSourceText(updated);
      setPartToRewrite(rewriteResult.after);
      setRewriteResult({ ...rewriteResult, applied: true });
      onShowToast?.('Replaced that part in your Script ✓');
    } else {
      const appended = sourceText.trim()
        ? `${sourceText.trim()}\n\n${rewriteResult.after}`
        : rewriteResult.after;
      setSourceText(appended);
      setPartToRewrite(rewriteResult.after);
      setRewriteResult({ ...rewriteResult, applied: true });
      onShowToast?.('Added rewritten text to your Script ✓');
    }
  };

  const handleRevertAppliedRewrite = () => {
    if (!rewriteResult || !rewriteResult.applied) return;
    if (sourceText.includes(rewriteResult.after)) {
      setSourceText(sourceText.replace(rewriteResult.after, rewriteResult.before));
      setPartToRewrite(rewriteResult.before);
      setRewriteResult({ ...rewriteResult, applied: false });
      onShowToast?.('Reverted to original wording ✓');
    }
  };

  return (
    <div className="w-full space-y-2.5 select-auto">
      {/* Row 1: Title + Hamburger Menu */}
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={projectTitle}
          onChange={(e) => onUpdateProjectTitle(e.target.value)}
          placeholder="Untitled Wonder Pads Post"
          className="flex-1 min-w-0 h-9 text-sm sm:text-base font-black text-[#361929] bg-white border border-[#E8C5D8] focus:border-[#C574A9] rounded-xl px-3 focus:outline-none transition"
        />

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setHamburgerOpen((v) => !v)}
            className="h-9 px-2.5 rounded-xl bg-white hover:bg-[#FAF0F5] border border-[#E8C5D8] text-[#361929] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            aria-label="Post actions menu"
            title="More post actions"
          >
            <Menu className="w-4 h-4 text-[#7A2359]" />
            <span className="hidden sm:inline">Menu</span>
          </button>

          {hamburgerOpen && (
            <div className="absolute right-0 mt-1.5 w-60 bg-white border border-[#E8D5E1] rounded-2xl shadow-xl p-1.5 z-40 space-y-0.5">
              <button
                type="button"
                disabled={!sourceText.trim() || isGenerating}
                onClick={() => {
                  setHamburgerOpen(false);
                  onGenerateAi();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-extrabold text-[#7A2359] hover:bg-[#FAF0F5] disabled:opacity-40 cursor-pointer text-left"
              >
                <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'Generating AI Script...' : 'Generate AI Script'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  onOpenHookGenerator();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-extrabold text-[#7A2359] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <Wand2 className="w-3.5 h-3.5 shrink-0" />
                <span>Viral Hooks AI</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  setWriteTab('script');
                  if (selectedScriptSnippet && !partToRewrite.trim()) {
                    setPartToRewrite(selectedScriptSnippet);
                  }
                  setIsAiRewriteOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>AI Rewrite Part</span>
              </button>

              <div className="my-1 border-t border-[#F2E4EC]" />

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  onCopyAllPlain();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <Copy className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>Copy Script + Caption</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  setHamburgerOpen(false);
                  if (!sourceText.trim()) {
                    onShowToast?.('Script is empty');
                    return;
                  }
                  const ok = await copyTextToClipboard(sourceText.trim());
                  onShowToast?.(ok ? 'Copied raw # marked script! ✓' : 'Copy failed');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <FileText className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>Copy Raw (# Marked)</span>
              </button>

              <div className="my-1 border-t border-[#F2E4EC]" />

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  onSaveProject();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <Save className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>Save Script</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  onOpenProjects();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <FolderOpen className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>Saved Scripts &amp; AI Runs</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHamburgerOpen(false);
                  onSendToRepurpose();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#361929] hover:bg-[#FAF0F5] cursor-pointer text-left"
              >
                <Repeat className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                <span>Send to Repurpose</span>
              </button>

              {(sourceText.trim().length > 0 || caption.trim().length > 0) && (
                <>
                  <div className="my-1 border-t border-[#F2E4EC]" />
                  <button
                    type="button"
                    onClick={() => {
                      setHamburgerOpen(false);
                      onClearAll();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer text-left"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Clear Draft</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Single-Line [ Script | Caption ] + 1-Tap Copy Script / Copy Caption */}
      <div className="bg-white/90 border border-[#E8D5E1] rounded-xl p-1 flex items-center justify-between gap-1 overflow-x-auto">
        <div className="inline-flex items-center bg-[#FAF0F5] p-0.5 rounded-lg border border-[#E8D5E1] shrink-0">
          <button
            type="button"
            onClick={() => setWriteTab('script')}
            className={`h-7 px-2 sm:px-3 rounded-md text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
              writeTab === 'script'
                ? 'bg-[#7A2359] text-white'
                : 'text-[#5C3A4F] hover:text-[#361929]'
            }`}
          >
            <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Script</span>
          </button>
          <button
            type="button"
            onClick={() => setWriteTab('caption')}
            className={`h-7 px-2 sm:px-3 rounded-md text-[11px] sm:text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition whitespace-nowrap ${
              writeTab === 'caption'
                ? 'bg-[#7A2359] text-white'
                : 'text-[#5C3A4F] hover:text-[#361929]'
            }`}
          >
            <MessageSquareText className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>Caption</span>
            {hasCaptionOrTags && writeTab !== 'caption' && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#B85593]" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onCopyScriptClean}
            disabled={!sourceText.trim()}
            className="h-7 px-2 sm:px-2.5 rounded-lg bg-[#361929] hover:bg-[#4F263D] disabled:opacity-40 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Copy clean script text (markers stripped)"
          >
            <Copy className="w-3 h-3 shrink-0" />
            <span>Copy Script</span>
          </button>
          <button
            type="button"
            onClick={onCopyCaptionOnly}
            disabled={!caption.trim() && hashtags.length === 0}
            className="h-7 px-2 sm:px-2.5 rounded-lg bg-[#FAF0F5] hover:bg-[#F3DFEC] disabled:opacity-40 border border-[#D892C2] text-[#7A2359] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Copy Caption & Hashtags"
          >
            <Copy className="w-3 h-3 shrink-0" />
            <span>Copy Caption</span>
          </button>
        </div>
      </div>

      {isGenerating && (
        <div className="px-3 py-2 rounded-xl bg-[#FAF0F5] border border-[#D892C2] text-xs font-extrabold text-[#7A2359] flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>Generating AI script &amp; caption...</span>
        </div>
      )}

      {/* TAB 1: SCRIPT (# and ## Marked) + AI TOOLS */}
      {writeTab === 'script' ? (
        <div className="space-y-2.5">
          <div className="bg-white border border-[#E8C5D8] rounded-2xl overflow-hidden">
            <div
              onClick={() => textareaRef.current?.focus()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingOver(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsDraggingOver(false);
              }}
              onDrop={handleDrop}
              className={`w-full relative bg-white flex flex-col transition-colors cursor-text ${
                isDraggingOver ? 'bg-[#FAF0F5]/60 ring-2 ring-inset ring-dashed ring-[#C574A9]' : ''
              }`}
            >
              {pasteBlockedNotice && (
                <div className="mx-3 mt-2.5 p-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center justify-between gap-2 z-10">
                  <div className="flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{pasteBlockedNotice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPasteBlockedNotice(null);
                    }}
                    className="p-1 text-amber-700 hover:text-amber-950 cursor-pointer shrink-0"
                    aria-label="Dismiss notice"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {showEmptyGuide && (
                <div className="p-4 sm:p-5 flex flex-col items-center text-center gap-2.5 border-b border-dashed border-[#E8C5D8]/70 bg-[#FAF0F5]/40">
                  <div className="flex items-center gap-2">
                    <Clipboard className="w-4 h-4 text-[#B85593]" />
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#361929]">
                      Write, paste, or pick a post
                    </h3>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#6E495E] max-w-md leading-snug">
                    Use <code className="bg-white px-1 rounded font-mono">#</code> for slide headings
                    and <code className="bg-white px-1 rounded font-mono">##</code> for subheadings,
                    or generate a full script with AI.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePasteFromClipboard();
                      }}
                      className="h-8 px-3 rounded-lg bg-[#7A2359] hover:bg-[#5E1A44] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5" />
                      <span>Paste</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenContentLibrary();
                      }}
                      className="h-8 px-3 rounded-lg bg-white hover:bg-[#F3D8E8] text-[#7A2359] border border-[#D892C2] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Library className="w-3.5 h-3.5 text-[#B85593]" />
                      <span>Pick from Library</span>
                    </button>
                  </div>
                </div>
              )}

              <textarea
                ref={textareaRef}
                id="source-text-input"
                rows={11}
                value={sourceText}
                onFocus={() => setIsTextareaFocused(true)}
                onBlur={() => setIsTextareaFocused(false)}
                onSelect={handleScriptSelectionChange}
                onMouseUp={handleScriptSelectionChange}
                onKeyUp={handleScriptSelectionChange}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  setPasteBlockedNotice(null);
                }}
                onPaste={() => {
                  setPasteBlockedNotice(null);
                  onShowToast?.('Text pasted into script! ✓');
                }}
                placeholder="Paste or type your post script here (# heading, ## subheading)..."
                className="w-full px-3 sm:px-4 py-3 text-sm sm:text-base text-slate-800 placeholder-[#8C5A78]/45 focus:outline-none bg-white resize-y font-normal leading-relaxed border-0 selection:bg-[#E8B8D8]"
              />
            </div>

            {/* Word Count & Marker Strip */}
            <div className="px-2.5 sm:px-3.5 py-1.5 border-t border-[#F3D8E8] bg-[#FAF0F5]/45 flex items-center justify-between gap-1.5 text-[11px] text-[#6E495E]">
              <div className="flex items-center gap-1 font-mono tabular-nums whitespace-nowrap shrink-0">
                <span>{wordCount}w</span>
                <span aria-hidden="true" className="text-[#D892C2]">·</span>
                <span>{sourceText.length}c</span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => insertMarkerAtCursor('# ')}
                  className="h-7 px-2 rounded-md bg-white hover:bg-[#F3D8E8] text-[#7A2359] border border-[#E8C5D8] text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                  title="Insert heading marker (#)"
                >
                  + #
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkerAtCursor('## ')}
                  className="h-7 px-2 rounded-md bg-white hover:bg-[#F3D8E8] text-[#7A2359] border border-[#E8C5D8] text-[11px] font-bold transition cursor-pointer whitespace-nowrap shrink-0"
                  title="Insert subheading marker (##)"
                >
                  + ##
                </button>
                <button
                  type="button"
                  onClick={handlePasteFromClipboard}
                  className="h-7 px-2 rounded-md bg-white hover:bg-[#F3D8E8] text-[#7A2359] border border-[#E8C5D8] text-[11px] font-bold inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ClipboardPaste className="w-3 h-3 text-[#B85593]" />
                  <span>Paste</span>
                </button>
              </div>
            </div>

          </div>

          {/* Targeted "Rewrite Only This Part" AI Box */}
          {isAiRewriteOpen && (
            <div className="bg-white border border-[#D892C2] rounded-2xl p-3 sm:p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#7A2359] shrink-0" />
                  <h3 className="text-xs font-black text-[#361929] truncate">
                    AI Rewrite Specific Part
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedScriptSnippet && (
                    <button
                      type="button"
                      onClick={() => {
                        setPartToRewrite(selectedScriptSnippet);
                        setRewriteResult(null);
                      }}
                      className="h-6 px-2 rounded-md bg-[#FAF0F5] hover:bg-[#F3DFEC] border border-[#D892C2] text-[10.5px] font-extrabold text-[#7A2359] cursor-pointer whitespace-nowrap"
                    >
                      Use Highlighted Text
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsAiRewriteOpen(false)}
                    className="w-6 h-6 rounded-lg bg-[#FAF0F5] hover:bg-[#F3DFEC] text-[#6E495E] flex items-center justify-center cursor-pointer"
                    aria-label="Close AI rewrite box"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <textarea
                rows={3}
                value={partToRewrite}
                onChange={(e) => {
                  setPartToRewrite(e.target.value);
                  setRewriteError(null);
                }}
                placeholder="Paste or type the exact line or paragraph you want to regenerate with AI (or highlight it in the script above)..."
                className="w-full px-3 py-2 text-xs sm:text-sm text-[#361929] bg-[#FAF0F5]/45 border border-[#E8C5D8] focus:border-[#7A2359] rounded-xl focus:outline-none leading-relaxed"
              />

              {/* Tone / Instruction Presets */}
              <div className="flex flex-wrap items-center gap-1">
                {REWRITE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={isRewritingPart}
                    onClick={() => handleRunPartialRewrite(preset.instruction)}
                    className={`h-7 px-2.5 rounded-lg border text-[11px] font-bold transition cursor-pointer disabled:opacity-45 ${
                      customInstruction === preset.instruction
                        ? 'bg-[#F3D8E8] border-[#C574A9] text-[#7A2359]'
                        : 'bg-white hover:bg-[#FAF0F5] border-[#E8D5E1] text-[#5C3A4F]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom Instruction + Rewrite Button */}
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={customInstruction}
                  onChange={(e) => setCustomInstruction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleRunPartialRewrite();
                    }
                  }}
                  placeholder="Instruction (e.g. Make shorter, warmer, SG tone...)"
                  className="flex-1 min-w-0 h-8 px-3 rounded-lg border border-[#E8D5E1] bg-white text-xs text-[#361929] focus:outline-none focus:border-[#7A2359]"
                />
                <button
                  type="button"
                  disabled={!partToRewrite.trim() || isRewritingPart}
                  onClick={() => handleRunPartialRewrite()}
                  className="h-8 px-3 rounded-lg bg-[#7A2359] hover:bg-[#5E1A44] disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isRewritingPart ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{isRewritingPart ? 'Rewriting...' : 'Rewrite Part'}</span>
                </button>
              </div>

              {rewriteError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-900">
                  {rewriteError}
                </div>
              )}

              {rewriteResult && (
                <div className="p-3 rounded-xl bg-[#E2EFE0]/55 border border-[#C5DEC1] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#3B5237]">
                      AI Result
                    </span>
                    {rewriteResult.applied && (
                      <span className="text-[11px] font-extrabold text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Applied to Script
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#361929] font-semibold whitespace-pre-wrap leading-relaxed">
                    {rewriteResult.after}
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                    {rewriteResult.applied ? (
                      <button
                        type="button"
                        onClick={handleRevertAppliedRewrite}
                        className="h-7 px-2.5 rounded-lg bg-white hover:bg-rose-50 border border-[#E8C5D8] text-rose-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Undo Replace</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyRewriteToScript}
                        className="h-7 px-2.5 rounded-lg bg-[#3B5237] hover:bg-[#2B3E28] text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>{canReplaceInScript ? 'Replace in Script' : 'Add to Script'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyTextToClipboard(rewriteResult.after);
                        onShowToast?.(ok ? 'Copied AI rewrite! ✓' : 'Copy failed');
                      }}
                      className="h-7 px-2.5 rounded-lg bg-white hover:bg-[#FAF0F5] border border-[#E8D5E1] text-[#361929] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-[#7A2359]" />
                      <span>Copy</span>
                    </button>

                    <button
                      type="button"
                      disabled={isRewritingPart}
                      onClick={() => handleRunPartialRewrite()}
                      className="h-7 px-2.5 rounded-lg bg-white hover:bg-[#FAF0F5] border border-[#E8D5E1] text-[#7A2359] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${isRewritingPart ? 'animate-spin' : ''}`} />
                      <span>Try Again</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* TAB 2: CAPTION & HASHTAGS */
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-[#361929]">
              Post Caption &amp; Hashtags
            </span>
            {defaultHashtags.length > 0 && (
              <button
                type="button"
                onClick={handleApplyDefaultHashtags}
                className="text-xs font-extrabold text-[#7A2359] hover:underline cursor-pointer"
              >
                + Add Saved Default Hashtags
              </button>
            )}
          </div>
          <CaptionBox
            caption={caption}
            hashtags={hashtags}
            onUpdateCaption={onUpdateCaption}
            onUpdateHashtags={onUpdateHashtags}
            onGenerateCaptionAi={onGenerateCaptionAi}
            isGeneratingCaption={isGeneratingCaption}
            onShowToast={onShowToast}
          />
        </div>
      )}
    </div>
  );
};
