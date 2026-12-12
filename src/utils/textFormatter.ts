import { Slide } from '../types';

/**
 * Strips markdown markup, bracketed video/visual production cues,
 * and formatting artifacts to produce clean, simple, human-readable plain text.
 */
export function toSimpleText(raw: string): string {
  if (!raw) return '';

  return (
    raw
      // Remove bracketed production cues like [Visual cue: ...], [Voiceover: ...], [Hook: ...], [CTA: ...]
      .replace(
        /\[(?:Visual|On-screen|Text on screen|Voiceover|VO|Audio|Camera|Scene|Shot|Music|Hook|CTA|Takeaway|Sticker|Poll|Interactive)[^\]]*\]:?\s*/gi,
        ''
      )
      // Remove parenthesized interactive cues like (Sticker: ...), (Poll: ...)
      .replace(/\((?:Sticker|Poll|Question|Visual cue|Action step)[^)]*\):?\s*/gi, '')
      // Remove slide labels like [Slide 1], Slide 1:, Slide 01 -
      .replace(/^(?:\[?Slide\s*\d+\]?:?|Slide\s*\d+\s*[-:]?)\s*/gim, '')
      // Remove markdown bold / italic: **text**, *text*, __text__, _text_, ~~text~~
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      .replace(/~~([^~]+)~~/g, '$1')
      // Remove markdown headers: #, ##, ###
      .replace(/^#{1,6}\s+/gm, '')
      // Remove markdown blockquotes >
      .replace(/^>\s+/gm, '')
      // Normalize bullet points to clean simple bullets
      .replace(/^[-*]\s+/gm, '• ')
      // Clean up orphaned colons at line beginnings
      .replace(/^:\s+/gm, '')
      // Collapse 3+ consecutive line breaks into 2
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

/**
 * Compiles the entire carousel deck (all slides + caption + hashtags)
 * into a single structured, comprehensive text document.
 */
export function compileWholeCarouselText(
  slides: Slide[],
  caption?: string,
  hashtags: string[] = []
): string {
  if (!slides || slides.length === 0) return '';

  const slidesBlocks = slides.map((s, idx) => {
    const lines: string[] = [];
    lines.push(`--- SLIDE ${idx + 1} (${s.type.toUpperCase()}) ---`);
    if (s.eyebrow) lines.push(`[${s.eyebrow}]`);
    if (s.title) lines.push(s.title);
    if (s.body) lines.push(s.body);
    if (s.statValue) lines.push(`${s.statValue} — ${s.statLabel || ''}`.trim());
    if (s.quoteAuthor) lines.push(`— ${s.quoteAuthor}`);
    return lines.join('\n');
  });

  const sections: string[] = [
    `=== FULL CAROUSEL DECK (${slides.length} SLIDES) ===\n\n${slidesBlocks.join('\n\n')}`
  ];

  if (caption && caption.trim()) {
    sections.push(`=== INSTAGRAM CAPTION ===\n\n${caption.trim()}`);
  }

  if (hashtags && hashtags.length > 0) {
    const tagLine = hashtags
      .map((t) => (t.startsWith('#') ? t : `#${t}`))
      .join(' ');
    sections.push(`=== HASHTAGS ===\n\n${tagLine}`);
  }

  return sections.join('\n\n');
}

/**
 * Compiles the entire carousel deck into clean, continuous simple text
 * without slide numbers or markup headers—ideal for reading, blogging, or notes.
 */
export function compileCarouselSimpleText(
  slides: Slide[],
  caption?: string
): string {
  if (!slides || slides.length === 0) return '';

  const slideTexts = slides
    .map((s) => {
      const parts: string[] = [];
      if (s.title) parts.push(s.title.trim());
      if (s.body) parts.push(toSimpleText(s.body));
      if (s.statValue) parts.push(`${s.statValue} ${s.statLabel || ''}`.trim());
      return parts.join('\n');
    })
    .filter((txt) => txt.length > 0);

  let compiled = slideTexts.join('\n\n');

  if (caption && caption.trim()) {
    compiled += `\n\n${toSimpleText(caption.trim())}`;
  }

  return toSimpleText(compiled);
}

/**
 * Compiles all generated platform texts in the Repurpose Suite into one complete document.
 */
export function compileWholeRepurposedText(
  outputs: Record<string, string | string[]>,
  platforms: string[],
  activeVariant: Record<string, number>,
  templateLabels: Record<string, string>
): string {
  const activeItems = platforms
    .filter((p) => outputs[p] !== undefined)
    .map((p) => {
      const val = outputs[p];
      const variants = Array.isArray(val) ? val : [val];
      const activeIdx = activeVariant[p] || 0;
      const text = variants[activeIdx] || '';
      const label = templateLabels[p] || p.toUpperCase();
      return `=== ${label.toUpperCase()} ===\n\n${text.trim()}`;
    })
    .filter((item) => item.length > 0);

  return activeItems.join('\n\n' + '='.repeat(40) + '\n\n');
}

/**
 * Compiles all generated platform texts in the Repurpose Suite as clean, simple text.
 */
export function compileRepurposedSimpleText(
  outputs: Record<string, string | string[]>,
  platforms: string[],
  activeVariant: Record<string, number>,
  templateLabels: Record<string, string>
): string {
  const activeItems = platforms
    .filter((p) => outputs[p] !== undefined)
    .map((p) => {
      const val = outputs[p];
      const variants = Array.isArray(val) ? val : [val];
      const activeIdx = activeVariant[p] || 0;
      const text = variants[activeIdx] || '';
      const label = templateLabels[p] || p.toUpperCase();
      const simple = toSimpleText(text);
      return `【 ${label} 】\n\n${simple}`;
    })
    .filter((item) => item.length > 0);

  return activeItems.join('\n\n---\n\n');
}

/**
 * Safe clipboard copy utility with fallback for restricted iframe environments.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    console.warn('navigator.clipboard failed, attempting execCommand fallback:', err);
  }

  // Fallback for sandboxed iframe without clipboard permissions
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '0';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textarea);
    return successful;
  } catch (err) {
    console.error('All clipboard copy methods failed:', err);
    return false;
  }
}

export const HEADING_MAX_RECOMMENDED = 80;
export const HEADING_HARD_ERROR = 120;

export function splitHeadingOverflow(
  text: string,
  maxChars: number = 70
): { title: string; overflow: string } {
  const clean = (text || '').trim();
  if (!clean || clean.length <= maxChars) {
    return { title: clean, overflow: '' };
  }

  const minBreak = Math.floor(maxChars * 0.45);
  const windowStr = clean.slice(0, maxChars + 1);

  const clauseMatches = [...windowStr.matchAll(/[,:;—–-]\s+/g)];
  for (let i = clauseMatches.length - 1; i >= 0; i--) {
    const m = clauseMatches[i];
    if (m.index !== undefined && m.index >= minBreak) {
      const splitIdx = m.index + m[0].length;
      return {
        title: clean.slice(0, m.index + (m[0].startsWith(',') || m[0].startsWith(':') || m[0].startsWith(';') ? 1 : 0)).trim(),
        overflow: clean.slice(splitIdx).trim()
      };
    }
  }

  const lastSpace = windowStr.lastIndexOf(' ');
  if (lastSpace >= minBreak) {
    return {
      title: clean.slice(0, lastSpace).trim(),
      overflow: clean.slice(lastSpace + 1).trim()
    };
  }

  const nextSpace = clean.indexOf(' ', maxChars);
  if (nextSpace !== -1) {
    return {
      title: clean.slice(0, nextSpace).trim(),
      overflow: clean.slice(nextSpace + 1).trim()
    };
  }

  return { title: clean, overflow: '' };
}

export function mergeOverflowIntoBody(
  title: string,
  currentBody: string,
  maxChars: number = 70
): { title: string; body: string; moved: boolean } {
  const { title: nextTitle, overflow } = splitHeadingOverflow(title, maxChars);
  if (!overflow) {
    return { title: (title || '').trim(), body: currentBody || '', moved: false };
  }

  const existingBody = (currentBody || '').trim();
  const nextBody = existingBody ? `${overflow}\n\n${existingBody}` : overflow;
  return { title: nextTitle, body: nextBody, moved: true };
}

export function getHeadingValidation(title: string): {
  length: number;
  isTooLong: boolean;
  severity: 'ok' | 'warning' | 'error';
  message: string | null;
} {
  const length = (title || '').trim().length;
  if (length > HEADING_HARD_ERROR) {
    return {
      length,
      isTooLong: true,
      severity: 'error',
      message: `Heading is too long (${length} chars). Keep under ${HEADING_MAX_RECOMMENDED} chars or move the rest to body text.`
    };
  }
  if (length > HEADING_MAX_RECOMMENDED) {
    return {
      length,
      isTooLong: true,
      severity: 'warning',
      message: `Long heading (${length}/${HEADING_MAX_RECOMMENDED} chars) — may wrap across multiple lines on the slide.`
    };
  }
  return {
    length,
    isTooLong: false,
    severity: 'ok',
    message: null
  };
}

export function compileSingleSlideText(slide: Slide, index?: number): string {
  const num = index !== undefined ? index + 1 : slide.slideNumber;
  const parts: string[] = [];
  if (slide.eyebrow) parts.push(`[${slide.eyebrow}]`);
  if (slide.title) parts.push(slide.title.trim());
  if (slide.body) parts.push(slide.body.trim());
  if (slide.statValue) parts.push(`${slide.statValue} — ${slide.statLabel || ''}`.trim());
  if (slide.quoteAuthor) parts.push(`— ${slide.quoteAuthor}`);
  if (parts.length === 0) return `Slide ${num}`;
  return parts.join('\n\n');
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export interface CanvaCsvPostRow {
  title: string;
  slides: Array<{ title?: string; body?: string; eyebrow?: string }>;
  caption?: string;
  hashtags?: string | string[];
}

/**
 * Builds a Canva Bulk Create CSV containing Title, Body, Slide 1..Slide N, Caption, and Hashtags columns.
 * Includes UTF-8 BOM so Excel, Google Sheets, and Canva Bulk Create read emojis and line breaks cleanly.
 */
export function buildCanvaBulkCsvForPosts(posts: CanvaCsvPostRow[]): string {
  const maxSlides = Math.max(1, ...posts.map((p) => p.slides.length));
  const slideHeaders = Array.from({ length: maxSlides }, (_, i) => `Slide ${i + 1}`);
  const headers = ['Title', 'Body', ...slideHeaders, 'Caption', 'Hashtags'];

  const rows = posts.map((post) => {
    const formattedSlides = post.slides.map((s) => {
      const heading = (s.title || '').trim();
      const body = (s.body || '').trim();
      if (heading && body) return `${heading}\n${body}`;
      return heading || body;
    });

    const bodySummary =
      post.slides.length === 1
        ? (post.slides[0]?.body || post.slides[0]?.title || '').trim()
        : formattedSlides
            .map((txt, idx) => `Slide ${idx + 1}: ${txt}`)
            .filter(Boolean)
            .join('\n\n');

    const tagString = Array.isArray(post.hashtags)
      ? post.hashtags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(' ')
      : String(post.hashtags || '').trim();

    const paddedSlides = Array.from({ length: maxSlides }, (_, i) => formattedSlides[i] || '');

    return [
      post.title || '',
      bodySummary,
      ...paddedSlides,
      (post.caption || '').trim(),
      tagString
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

/**
 * Builds a slide-by-slide Canva Bulk Create CSV for a single carousel or multi-slide post
 * alongside Slide 1..N columns so it works seamlessly whether mapping 1 page per slide or 1 row per post.
 */
export function buildCanvaBulkCsvForDeck(
  title: string,
  slides: Array<{ title?: string; body?: string; eyebrow?: string }>,
  caption = '',
  hashtags: string | string[] = []
): string {
  return buildCanvaBulkCsvForPosts([{ title, slides, caption, hashtags }]);
}

export function downloadCsvFile(csvContent: string, filename: string): void {
  const safeName = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

