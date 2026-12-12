import React, { useState } from 'react';
import { FileText, Copy, Check, Hash, Sparkles } from 'lucide-react';
import { toSimpleText, copyTextToClipboard } from '../utils/textFormatter';

interface CaptionBoxProps {
  caption: string;
  hashtags: string[];
  onUpdateCaption: (text: string) => void;
  onUpdateHashtags: (tags: string[]) => void;
  onGenerateCaptionAi?: () => void;
  isGeneratingCaption?: boolean;
  onShowToast?: (msg: string) => void;
}

export const CaptionBox: React.FC<CaptionBoxProps> = ({
  caption,
  hashtags,
  onUpdateCaption,
  onUpdateHashtags,
  onGenerateCaptionAi,
  isGeneratingCaption = false,
  onShowToast
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedSimple, setCopiedSimple] = useState(false);

  const fullPostText = hashtags.length > 0 ? `${caption}\n\n${hashtags.join(' ')}` : caption;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(fullPostText);
    if (ok) {
      setCopied(true);
      onShowToast?.('Copied caption & hashtags! ✓');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopySimple = async () => {
    const simple = toSimpleText(caption);
    const ok = await copyTextToClipboard(simple);
    if (ok) {
      setCopiedSimple(true);
      onShowToast?.('Copied simple caption text! ✓');
      setTimeout(() => setCopiedSimple(false), 2000);
    }
  };

  const hashtagString = hashtags.join(' ');

  const handleHashtagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    onUpdateHashtags(tags);
  };

  return (
    <div className="bg-white border border-[#E8C5D8] rounded-2xl p-3 sm:p-4 text-[#361929] flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2E4EC] pb-2.5">
        <div className="flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#7A2359]" />
          <h2 className="text-[11px] font-black uppercase tracking-wider text-[#7A2359]">
            Caption &amp; Hashtags
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onGenerateCaptionAi && (
            <button
              type="button"
              onClick={onGenerateCaptionAi}
              disabled={isGeneratingCaption}
              className="h-8 px-2.5 rounded-lg text-[11px] font-extrabold bg-[#FAF0F5] hover:bg-[#F3DFEC] text-[#7A2359] border border-[#D892C2] flex items-center gap-1 transition disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className={`w-3 h-3 ${isGeneratingCaption ? 'animate-spin' : ''}`} />
              <span>{isGeneratingCaption ? 'Writing...' : 'AI Caption'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySimple}
            className="h-8 px-2.5 rounded-lg text-[11px] font-bold bg-white hover:bg-[#FAF0F5] text-[#5C3A4F] border border-[#E8C5D8] flex items-center gap-1 transition cursor-pointer"
          >
            {copiedSimple ? (
              <Check className="w-3 h-3 text-emerald-600" />
            ) : (
              <FileText className="w-3 h-3 text-[#8E6F80]" />
            )}
            <span>{copiedSimple ? 'Copied' : 'Plain'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="h-8 px-2.5 rounded-lg text-[11px] font-extrabold bg-[#7A2359] hover:bg-[#5E1A44] text-white flex items-center gap-1 transition cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-300" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? 'Copied!' : 'Copy Caption'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <textarea
          value={caption}
          onChange={(e) => onUpdateCaption(e.target.value)}
          placeholder="Write or AI-generate your post caption here..."
          className="w-full h-24 bg-[#FAF0F5]/45 border border-[#E8C5D8] rounded-xl p-2.5 text-xs sm:text-sm text-[#361929] focus:outline-none focus:border-[#7A2359] focus:bg-white leading-relaxed"
        />
        <div className="flex justify-between text-[10px] text-[#7A6170] px-0.5">
          <span>{caption.length} / 2,200 chars</span>
          <span>Separate from slide text</span>
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-[11px] font-bold text-[#5C3A4F]">
          Hashtags
        </label>
        <div className="relative">
          <Hash className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#8E6F80]" />
          <input
            type="text"
            value={hashtagString}
            onChange={handleHashtagChange}
            placeholder="#WonderPads #ClothPadsSG #ReusablePads"
            className="w-full bg-[#FAF0F5]/45 border border-[#E8C5D8] rounded-lg pl-7 pr-2.5 py-1.5 text-xs text-[#7A2359] font-mono focus:outline-none focus:border-[#7A2359] focus:bg-white"
          />
        </div>
      </div>
    </div>
  );
};
