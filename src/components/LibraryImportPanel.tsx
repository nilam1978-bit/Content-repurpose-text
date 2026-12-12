import React, { useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileText,
  FileUp,
  Plus,
  Sparkles,
  X
} from 'lucide-react';
import { ReadyPost } from '../types';
import {
  CONTENT_JSON_EXAMPLE,
  ImportParseResult,
  ParsedImportPost,
  contentUploadKey,
  parseContentJson,
  parsePlainContent,
  parseStructuredContent
} from '../utils/libraryImport';

type ImportTab = 'plain' | 'structured' | 'json';

interface LibraryImportPanelProps {
  existingPosts: ReadyPost[];
  onImport: (posts: ParsedImportPost[]) => void;
  onClose: () => void;
}

const STRUCTURED_EXAMPLE = `# My library post
## Headline on the image
Supporting words on the image.

Caption:
Words for Instagram.
Hashtags: #WonderPads`;

export const LibraryImportPanel: React.FC<LibraryImportPanelProps> = ({
  existingPosts,
  onImport,
  onClose
}) => {
  const [tab, setTab] = useState<ImportTab>('plain');
  const [sources, setSources] = useState<Record<ImportTab, string>>({
    plain: '',
    structured: '',
    json: ''
  });
  const [plainTitle, setPlainTitle] = useState('');
  const [fileError, setFileError] = useState('');
  const [excludedIndices, setExcludedIndices] = useState<number[]>([]);
  const baseId = useId();
  const fileSeq = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const source = sources[tab];

  const existingKeys = useMemo(
    () => new Set(existingPosts.map((p) => contentUploadKey(p))),
    [existingPosts]
  );

  const parseResult: ImportParseResult = useMemo(() => {
    if (tab === 'plain') return parsePlainContent(sources.plain, plainTitle);
    if (tab === 'structured') return parseStructuredContent(sources.structured);
    return parseContentJson(sources.json);
  }, [tab, sources, plainTitle]);

  const rows = useMemo(() => {
    const seen = new Set(existingKeys);
    return parseResult.entries.map((entry, idx) => {
      if (!entry.post) {
        return {
          idx,
          title: entry.title,
          error: entry.error || 'Needs fixing before import.',
          line: entry.line,
          duplicate: false,
          key: ''
        };
      }
      const key = contentUploadKey(entry.post);
      const duplicate = seen.has(key);
      seen.add(key);
      return {
        idx,
        title: entry.title,
        post: entry.post,
        line: entry.line,
        duplicate,
        key
      };
    });
  }, [parseResult, existingKeys]);

  const chosenRows = useMemo(
    () =>
      rows.filter(
        (r): r is typeof r & { post: ParsedImportPost } =>
          Boolean(r.post) && !r.duplicate && !excludedIndices.includes(r.idx)
      ),
    [rows, excludedIndices]
  );

  const duplicateCount = rows.filter((r) => r.duplicate).length;

  const updateSource = (value: string) => {
    setSources((prev) => ({ ...prev, [tab]: value }));
    setFileError('');
    setExcludedIndices([]);
  };

  const switchTab = (next: ImportTab) => {
    setTab(next);
    setFileError('');
    setExcludedIndices([]);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const order: ImportTab[] = ['plain', 'structured', 'json'];
    const currentIdx = order.indexOf(tab);
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % order.length;
    else if (e.key === 'ArrowLeft') nextIdx = (currentIdx + order.length - 1) % order.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = order.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      switchTab(order[nextIdx]);
    }
  };

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFileError('This file is larger than 2 MB. Split it into smaller batches.');
      return;
    }
    const seq = ++fileSeq.current;
    file
      .text()
      .then((text) => {
        if (fileSeq.current === seq) {
          updateSource(text);
        }
      })
      .catch(() => {
        if (fileSeq.current === seq) {
          setFileError('Could not read that file. Try pasting the text instead.');
        }
      });
  };

  const handleDownloadExample = () => {
    const blob = new Blob([JSON.stringify(CONTENT_JSON_EXAMPLE, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wonder-pads-content-example.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const jsonExampleText = useMemo(() => JSON.stringify(CONTENT_JSON_EXAMPLE, null, 2), []);

  const handleSubmitImport = () => {
    if (!chosenRows.length) return;
    onImport(chosenRows.map((r) => ({ ...r.post, uploadKey: r.key })));
  };

  const renderPostPreview = (post: ParsedImportPost) => {
    if (post.kind === 'draft') {
      return (
        <pre className="whitespace-pre-wrap text-xs text-[#361929] bg-white border border-[#E8C5D8] rounded-xl p-3 font-sans leading-relaxed max-h-44 overflow-y-auto">
          {post.text}
        </pre>
      );
    }

    const slideList =
      post.kind === 'carousel'
        ? post.slides
        : [{ title: post.headline, body: post.body }];

    return (
      <div className="space-y-2.5 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {slideList.map((s, i) => (
            <div
              key={i}
              className="p-2.5 rounded-xl bg-white border border-[#E8C5D8] space-y-1"
            >
              {post.kind === 'carousel' && (
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#B85593] tabular-nums">
                  Slide {i + 1}
                </div>
              )}
              <div className="font-bold text-[#361929]">{s.title}</div>
              <p className="text-[#6E495E] whitespace-pre-wrap leading-snug">
                {s.body || 'No body text'}
              </p>
            </div>
          ))}
        </div>
        <div className="p-2.5 rounded-xl bg-white border border-[#E8C5D8]/80 space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C5A78]">
            Caption (off the image)
          </div>
          <p className="text-[#361929] whitespace-pre-wrap">{post.caption || 'No caption'}</p>
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8C5A78] pt-1">
            Hashtags
          </div>
          <p className="text-[#7A2359] font-medium">{post.hashtags || 'No hashtags'}</p>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Add library content"
      className="bg-white border-2 border-[#C574A9] rounded-3xl p-4 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-150"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[#FAF0F5] border border-[#D892C2] flex items-center justify-center text-[#7A2359] shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#361929]">Add content</h2>
            <p className="text-[11px] text-[#6E495E]">
              Save drafts, structured posts, or bulk JSON batches into your local library
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="h-9 px-3 rounded-xl bg-[#FAF0F5] hover:bg-[#F3D8E8] border border-[#E8C5D8] text-xs font-bold text-[#7A2359] inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
        >
          <X className="w-3.5 h-3.5" />
          <span>Close</span>
        </button>
      </div>

      {/* Format Tabs */}
      <div
        role="tablist"
        aria-label="Content input format"
        onKeyDown={handleTabKeyDown}
        className="inline-flex bg-[#FAF0F5] p-1 rounded-2xl border border-[#E8C5D8] gap-1"
      >
        {(
          [
            ['plain', 'Plain text'],
            ['structured', 'Structured text'],
            ['json', 'JSON']
          ] as Array<[ImportTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            id={`${baseId}-${key}`}
            role="tab"
            type="button"
            tabIndex={tab === key ? 0 : -1}
            aria-selected={tab === key}
            aria-controls={`${baseId}-panel`}
            onClick={() => switchTab(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              tab === key
                ? 'bg-[#7A2359] text-white shadow-2xs'
                : 'text-[#6E495E] hover:text-[#361929]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Panel */}
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-${tab}`}
        className="space-y-3.5"
      >
        <div className="text-xs text-[#6E495E] bg-[#FAF0F5]/80 border border-[#E8C5D8] rounded-2xl px-3.5 py-2.5 leading-relaxed">
          {tab === 'plain' ? (
            <span>
              Save your writing now and choose a format or design later. No markers needed.
            </span>
          ) : tab === 'structured' ? (
            <div className="space-y-1">
              <p>
                Import image headlines and body text. Use <code className="font-mono font-bold text-[#7A2359]">#</code> for a library post title and{' '}
                <code className="font-mono font-bold text-[#7A2359]">##</code> for its headline.
              </p>
              <p>
                Use <code className="font-mono font-bold text-[#7A2359]">Caption:</code> and{' '}
                <code className="font-mono font-bold text-[#7A2359]">Hashtags:</code> for words off the image. Valid entries can still import even if another entry needs fixing.
              </p>
            </div>
          ) : (
            <span>
              Paste JSON or upload a <code className="font-mono font-bold">.json</code> file. Drafts, single posts, and carousels (up to 200 items) are supported.
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${baseId}-source`}
            className="block text-xs font-extrabold uppercase tracking-wider text-[#7A2359]"
          >
            {tab === 'plain'
              ? 'Your writing'
              : tab === 'structured'
              ? 'Structured posts'
              : 'JSON content'}
          </label>
          <textarea
            id={`${baseId}-source`}
            value={source}
            spellCheck={tab !== 'json'}
            onChange={(e) => updateSource(e.target.value)}
            rows={7}
            placeholder={
              tab === 'plain'
                ? 'Paste or write your story, article, or idea…'
                : tab === 'structured'
                ? '# Library title\n## Headline on the image\nSupporting words on the image.\n\nCaption:\nWords for your social caption.\nHashtags: #WonderPads'
                : '[\n  { "format": "draft", "title": "My idea", "text": "Your writing" }\n]'
            }
            className={`w-full rounded-2xl border border-[#D892C2] bg-[#FAF0F5]/55 focus:bg-white p-3.5 text-xs sm:text-sm text-[#361929] placeholder-[#8C5A78]/65 focus:outline-none focus:border-[#C574A9] leading-relaxed ${
              tab === 'json' ? 'font-mono text-xs' : ''
            }`}
          />
        </div>

        {tab === 'plain' && (
          <div className="space-y-1.5">
            <label
              htmlFor={`${baseId}-plain-title`}
              className="block text-xs font-bold text-[#361929]"
            >
              Library title <span className="text-[#8C5A78] font-normal">(optional)</span>
            </label>
            <input
              id={`${baseId}-plain-title`}
              type="text"
              value={plainTitle}
              onChange={(e) => {
                setPlainTitle(e.target.value);
                setExcludedIndices([]);
              }}
              placeholder="Uses your first line if left empty"
              className="w-full h-10 rounded-xl border border-[#D892C2] bg-[#FAF0F5]/55 focus:bg-white px-3.5 text-xs sm:text-sm text-[#361929] placeholder-[#8C5A78]/65 focus:outline-none focus:border-[#C574A9]"
            />
          </div>
        )}

        {/* Utilities strip: Upload file + Download example */}
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept={
              tab === 'json'
                ? '.json,application/json'
                : '.txt,.md,text/plain,text/markdown'
            }
            onChange={handleFileRead}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-3.5 rounded-xl bg-[#FAF0F5] hover:bg-[#F3D8E8] border border-[#D892C2] text-xs font-bold text-[#7A2359] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>{tab === 'json' ? 'Upload .json' : 'Upload .txt or .md'}</span>
          </button>

          {tab === 'json' && (
            <button
              type="button"
              onClick={handleDownloadExample}
              className="h-9 px-3.5 rounded-xl bg-white hover:bg-[#FAF0F5] border border-[#E8C5D8] text-xs font-bold text-[#6E495E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download example</span>
            </button>
          )}
        </div>

        {/* Example accordion for Structured / JSON */}
        {tab !== 'plain' && (
          <details className="rounded-2xl border border-[#E8C5D8] bg-[#FAF0F5]/60 p-3 text-xs">
            <summary className="font-bold text-[#7A2359] cursor-pointer select-none flex items-center gap-1.5">
              <ChevronDown className="w-3.5 h-3.5" />
              <span>See an example</span>
            </summary>
            <div className="mt-2.5 space-y-2">
              <pre className="whitespace-pre-wrap font-mono text-[11px] bg-white border border-[#E8C5D8] rounded-xl p-3 text-[#361929] overflow-x-auto max-h-52">
                {tab === 'json' ? jsonExampleText : STRUCTURED_EXAMPLE}
              </pre>
              {!source.trim() && (
                <button
                  type="button"
                  onClick={() =>
                    updateSource(tab === 'json' ? jsonExampleText : STRUCTURED_EXAMPLE)
                  }
                  className="h-8 px-3 rounded-xl bg-white hover:bg-[#F3D8E8] border border-[#C574A9] text-xs font-bold text-[#7A2359] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Use this example</span>
                </button>
              )}
            </div>
          </details>
        )}

        {fileError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 font-semibold"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{fileError}</span>
          </div>
        )}

        {/* Status summary */}
        {source.trim() && (
          <div
            role="status"
            className="text-xs font-bold text-[#361929] bg-[#FAF0F5] border border-[#E8C5D8] rounded-xl px-3.5 py-2 tabular-nums flex flex-wrap items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#7A2359] shrink-0" />
            <span>
              {chosenRows.length}{' '}
              {tab === 'plain'
                ? 'draft'
                : (tab === 'json' ? 'item' : 'post') +
                  (chosenRows.length === 1 ? '' : 's')}{' '}
              ready to add
              {duplicateCount > 0
                ? ` · ${duplicateCount} already added or repeated`
                : ''}
              {parseResult.errors.length > 0
                ? ` · ${parseResult.errors.length} ${
                    parseResult.errors.length === 1 ? 'entry needs' : 'entries need'
                  } fixing`
                : ''}
            </span>
          </div>
        )}

        {/* Parsed Entry Rows (errors + expandable previews with checkboxes) */}
        {rows.length > 0 && (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {rows.map((r) =>
              r.error ? (
                <article
                  key={r.idx}
                  role="alert"
                  className="rounded-2xl border border-rose-300 bg-rose-50/80 p-3 text-xs space-y-1"
                >
                  <div className="font-extrabold text-rose-900">{r.title}</div>
                  <p className="text-rose-800">
                    {r.line ? `Line ${r.line}: ` : ''}
                    {r.error}
                  </p>
                  <div className="text-[11px] text-rose-700 font-medium">
                    This entry will stay out of this import.
                  </div>
                </article>
              ) : (
                <details
                  key={r.idx}
                  className="rounded-2xl border border-[#E8C5D8] bg-[#FAF0F5]/65 p-3 text-xs"
                >
                  <summary className="font-bold text-[#361929] cursor-pointer select-none flex items-center justify-between gap-2">
                    <span className="truncate">
                      {r.post?.kind === 'draft' ? 'Draft: ' : ''}
                      {r.title}
                      {r.duplicate ? ' · already added or repeated' : ''}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#7A2359] shrink-0">
                      {r.post?.kind}
                    </span>
                  </summary>
                  <div className="mt-2.5 space-y-2.5">
                    <label className="inline-flex items-center gap-2 font-semibold text-[#361929] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        disabled={r.duplicate}
                        checked={!r.duplicate && !excludedIndices.includes(r.idx)}
                        onChange={(e) =>
                          setExcludedIndices((xs) =>
                            e.target.checked
                              ? xs.filter((x) => x !== r.idx)
                              : [...xs, r.idx]
                          )
                        }
                        className="w-4 h-4 accent-[#C574A9] cursor-pointer"
                      />
                      <span>
                        Add this {r.post?.kind === 'draft' ? 'draft' : 'post'}
                      </span>
                    </label>
                    {r.post && renderPostPreview(r.post)}
                  </div>
                </details>
              )
            )}
          </div>
        )}

        {/* Footer Submit */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F3D8E8]">
          <button
            type="button"
            disabled={!chosenRows.length}
            onClick={handleSubmitImport}
            className="h-11 px-5 rounded-xl bg-[#C574A9] hover:bg-[#B35E96] disabled:opacity-45 disabled:pointer-events-none text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-xs transition cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>
              {tab === 'plain'
                ? 'Save draft'
                : `Add ${chosenRows.length}${parseResult.errors.length ? ' valid' : ''} ${
                    tab === 'json'
                      ? chosenRows.length === 1
                        ? 'item'
                        : 'items'
                      : chosenRows.length === 1
                      ? 'post'
                      : 'posts'
                  }`}
            </span>
          </button>
          <p className="text-[11px] text-[#8C5A78] leading-snug">
            Saved in this browser on this device. No automatic sync — use a backup export to move content between devices.
          </p>
        </div>
      </div>
    </section>
  );
};
