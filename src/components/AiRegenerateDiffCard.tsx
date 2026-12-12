import React from 'react';
import { AlertTriangle, Check, RotateCcw, Sparkles, X } from 'lucide-react';

export interface AiRegenerateDiff {
  id: string;
  actionLabel: string;
  targetLabel: string;
  slideIndex?: number;
  elementId?: string;
  beforeTitle?: string;
  beforeBody?: string;
  beforeType?: string;
  beforeEyebrow?: string;
  beforeHighlightWords?: string[];
  afterTitle?: string;
  afterBody?: string;
  beforeText?: string;
  afterText?: string;
  changed: boolean;
}

interface AiRegenerateDiffCardProps {
  diff: AiRegenerateDiff;
  onRevert: () => void;
  onKeep: () => void;
  onRetry?: () => void;
  compact?: boolean;
}

export const AiRegenerateDiffCard: React.FC<AiRegenerateDiffCardProps> = ({
  diff,
  onRevert,
  onKeep,
  onRetry,
  compact = false
}) => {
  const isSingleText = diff.beforeText !== undefined || diff.afterText !== undefined;

  return (
    <div
      className={`bg-white border rounded-2xl shadow-lg overflow-hidden animate-in fade-in duration-150 ${
        diff.changed ? 'border-[#C574A9]' : 'border-amber-300'
      }`}
    >
      {/* Header */}
      <div
        className={`px-3.5 py-2 border-b flex items-center justify-between gap-2 ${
          diff.changed
            ? 'bg-[#FAF0F5] border-[#E8C5D8]'
            : 'bg-amber-50 border-amber-200'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {diff.changed ? (
            <Sparkles className="w-3.5 h-3.5 text-[#B85593] shrink-0" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          )}
          <span className="text-xs font-extrabold text-[#361929] truncate">
            {diff.actionLabel} · {diff.targetLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[10px] font-extrabold ${
              diff.changed ? 'text-[#3B5237]' : 'text-amber-800'
            }`}
          >
            {diff.changed ? 'Updated ✓' : 'Identical output'}
          </span>
          <button
            type="button"
            onClick={onKeep}
            aria-label="Close comparison"
            className="w-6 h-6 rounded-full bg-white/80 hover:bg-white border border-[#E8C5D8] flex items-center justify-center text-[#6E495E] cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Before / After Comparison Body */}
      <div className={`${compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'} text-xs`}>
        {!diff.changed && (
          <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900">
            AI returned the exact same text. Tap &ldquo;Try Again&rdquo; for a fresh variation.
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {/* BEFORE */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
              Before
            </span>
            {isSingleText ? (
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap break-words line-through decoration-slate-400/70">
                {diff.beforeText || '(empty)'}
              </p>
            ) : (
              <div className="space-y-1">
                <div className="font-bold text-slate-700 leading-snug">
                  {diff.beforeTitle || '(no headline)'}
                </div>
                {diff.beforeBody && (
                  <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {diff.beforeBody}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* AFTER */}
          <div className="p-2.5 rounded-xl bg-[#E2EFE0]/55 border border-[#C5DEC1] space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B5237] block">
              After (AI Result)
            </span>
            {isSingleText ? (
              <p className="text-[#361929] font-semibold leading-relaxed whitespace-pre-wrap break-words">
                {diff.afterText || '(empty)'}
              </p>
            ) : (
              <div className="space-y-1">
                <div className="font-extrabold text-[#361929] leading-snug">
                  {diff.afterTitle || '(no headline)'}
                </div>
                {diff.afterBody && (
                  <p className="text-[#361929] leading-relaxed whitespace-pre-wrap">
                    {diff.afterBody}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
          <button
            type="button"
            onClick={onRevert}
            className="h-8 px-3 rounded-xl bg-white hover:bg-rose-50 border border-[#E8C5D8] hover:border-rose-200 text-xs font-bold text-[#7A2359] hover:text-rose-700 inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Revert to Before</span>
          </button>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="h-8 px-3 rounded-xl bg-[#FAF0F5] hover:bg-[#F3D8E8] border border-[#D892C2] text-xs font-bold text-[#7A2359] inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-[#B85593]" />
              <span>Try Again</span>
            </button>
          )}

          <button
            type="button"
            onClick={onKeep}
            className="h-8 px-3.5 rounded-xl bg-[#C574A9] hover:bg-[#B35E96] text-white text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Keep After</span>
          </button>
        </div>
      </div>
    </div>
  );
};
