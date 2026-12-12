import { CreateFormat, Slide, SlideType, SplitMode } from '../types';
import { splitHeadingOverflow } from './textFormatter';

export interface SmartSplitOptions {
  format?: CreateFormat;
  splitMode?: SplitMode;
  requestedCount?: number;
  handle?: string;
  includeCover?: boolean;
  includeClosing?: boolean;
}

export function hasSlideMarkers(text: string): boolean {
  return /(?:^|\n)\s*#(?!#)\s+\S/.test(text);
}

/**
 * Splits text using # slide markers and ## subheading markers (matching repo ContentWorkspace),
 * paragraphs, balanced sentence length, or smart auto split; also supports single post mode.
 */
export function buildSlidesFromScript(text: string, options: SmartSplitOptions = {}): Slide[] {
  const clean = text.trim();
  if (!clean) return [];

  const {
    format = 'carousel',
    splitMode = 'auto',
    requestedCount = 6,
    handle = '@wonderpads',
    includeCover = true,
    includeClosing = true
  } = options;

  // Single post mode: clean 1-slide post
  if (format === 'post') {
    const stripped = clean.replace(/^\s*#\s+/gm, '');
    const lines = stripped.split('\n').map((l) => l.trim()).filter(Boolean);
    const title = lines[0] || stripped;
    const body = lines.slice(1).join('\n');
    const { title: cleanTitle, overflow } = splitHeadingOverflow(title, 72);
    return [
      {
        id: `slide-1-${Date.now()}`,
        slideNumber: 1,
        type: 'hook',
        eyebrow: 'FEATURED POST',
        title: cleanTitle,
        body: [overflow, body].filter(Boolean).join('\n') || '',
        highlightWords: extractHighlightWords(cleanTitle),
        bgType: 'theme',
        footerHandle: handle
      }
    ];
  }

  // If explicit # slide markers are present (and mode is markers or auto), parse each # chunk directly
  if (splitMode === 'markers' || (splitMode === 'auto' && hasSlideMarkers(clean))) {
    const rawChunks = clean
      .replace(/\r/g, '')
      .split(/(?:^|\n)\s*#(?!#)\s+/)
      .map((c) => c.trim())
      .filter(Boolean);

    if (rawChunks.length > 0) {
      const parsedSlides: Slide[] = rawChunks.map((chunk, idx) => {
        const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
        const firstLine = lines.shift() || `Point ${idx + 1}`;
        let eyebrow = idx === 0 && includeCover ? 'MUST READ' : `STEP 0${idx + 1}`;
        const bodyParts: string[] = [];

        for (const line of lines) {
          if (/^##\s+/.test(line)) {
            eyebrow = line.replace(/^##\s+/, '').trim().toUpperCase();
          } else {
            bodyParts.push(line);
          }
        }

        const { title: cleanTitle, overflow } = splitHeadingOverflow(firstLine, 70);
        const bodyText = [overflow, bodyParts.join('\n')].filter(Boolean).join('\n').trim();
        const isCover = idx === 0 && includeCover;
        const isCta = !includeClosing && idx === rawChunks.length - 1 && rawChunks.length > 1;

        return {
          id: `slide-${idx + 1}-${Date.now()}`,
          slideNumber: idx + 1,
          type: isCover ? 'hook' : isCta ? 'cta' : 'content',
          eyebrow,
          title: cleanTitle,
          body: bodyText || (isCover ? 'Swipe to learn more →' : ''),
          highlightWords: extractHighlightWords(cleanTitle),
          bgType: 'theme',
          footerHandle: handle
        };
      });

      if (includeClosing) {
        parsedSlides.push({
          id: `slide-cta-${Date.now()}`,
          slideNumber: parsedSlides.length + 1,
          type: 'cta',
          eyebrow: "THAT'S A WRAP",
          title: 'Found this helpful?',
          body: `Save this for your next cycle 📌\nShare with a friend who needs it\nFollow ${handle} for more calm cloth pad care`,
          highlightWords: ['Save', 'Share', 'Follow'],
          bgType: 'theme',
          footerHandle: handle
        });
      }

      return parsedSlides.map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
    }
  }

  // Paragraph mode: each double-newline paragraph becomes its own slide (plus optional CTA)
  if (splitMode === 'paragraphs') {
    const paras = clean
      .replace(/\r/g, '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (paras.length > 0) {
      const built: Slide[] = paras.map((para, idx) => {
        if (idx === 0 && includeCover) {
          const firstSentence = para.split(/(?<=[.!?])\s+/)[0] || para;
          const { title, overflow } = splitHeadingOverflow(firstSentence, 68);
          const rest = para.slice(firstSentence.length).trim();
          return {
            id: `slide-1-${Date.now()}`,
            slideNumber: 1,
            type: 'hook',
            eyebrow: 'MUST READ',
            title,
            body: [overflow, rest].filter(Boolean).join(' ').trim() || 'Swipe to learn more →',
            highlightWords: extractHighlightWords(title),
            bgType: 'theme',
            footerHandle: handle
          };
        }
        return createContentSlide(idx + 1, para, handle);
      });

      if (includeClosing) {
        built.push({
          id: `slide-cta-${Date.now()}`,
          slideNumber: built.length + 1,
          type: 'cta',
          eyebrow: "THAT'S A WRAP",
          title: 'Found this helpful?',
          body: `Save this post for later 📌\nShare with a friend who needs it\nFollow ${handle} for more tips!`,
          highlightWords: ['Save', 'Share', 'Follow'],
          bgType: 'theme',
          footerHandle: handle
        });
      }
      return built.map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
    }
  }

  return clientSmartSplit(clean, requestedCount, handle);
}

export function clientSmartSplit(
  text: string,
  requestedCount: number = 6,
  handle: string = '@creator'
): Slide[] {
  const clean = text.trim();
  if (!clean) return [];

  // Split into paragraphs or bullet points
  const paragraphs = clean
    .split(/\n\s*\n|\n(?=[•\-\*\d]+\.?\s)/)
    .map((p) => p.replace(/^[•\-\*\d]+\.?\s*/, '').trim())
    .filter((p) => p.length > 0);

  const totalSlides = Math.max(3, Math.min(12, requestedCount));
  const slides: Slide[] = [];

  // 1. Hook Slide (Cover)
  const firstPara = paragraphs[0] || clean;
  const firstSentence = firstPara.split(/(?<=[.!?])\s+/)[0] || firstPara;
  const { title: mainTitle, overflow: hookOverflow } = splitHeadingOverflow(firstSentence, 68);
  const paraRemainder = firstPara.length > firstSentence.length ? firstPara.slice(firstSentence.length).trim() : '';
  const hookBody = [hookOverflow, paraRemainder].filter(Boolean).join(' ').trim();

  slides.push({
    id: `slide-1-${Date.now()}`,
    slideNumber: 1,
    type: 'hook',
    eyebrow: 'MUST READ',
    title: mainTitle,
    body: hookBody || 'Swipe to learn more →',
    highlightWords: extractHighlightWords(mainTitle),
    bgType: 'theme',
    footerHandle: handle
  });

  // Middle content slides
  const remainingParas = paragraphs.slice(1);
  const middleCount = totalSlides - 2;

  if (remainingParas.length === 0) {
    // Break up first paragraph into chunks
    const sentences = clean.split(/(?<=[.!?])\s+/);
    const chunkSize = Math.ceil(sentences.length / middleCount) || 1;
    for (let i = 0; i < middleCount; i++) {
      const chunkSentences = sentences.slice(i * chunkSize, (i + 1) * chunkSize);
      const chunkText = chunkSentences.join(' ').trim();
      if (chunkText) {
        slides.push(createContentSlide(i + 2, chunkText, handle));
      }
    }
  } else {
    // Distribute paragraphs into middle slides
    for (let i = 0; i < middleCount; i++) {
      const paraIndex = Math.floor((i / middleCount) * remainingParas.length);
      const paraText = remainingParas[paraIndex] || remainingParas[i] || 'Key takeaway ' + (i + 1);
      slides.push(createContentSlide(i + 2, paraText, handle));
    }
  }

  // Final CTA Slide
  slides.push({
    id: `slide-${totalSlides}-${Date.now()}`,
    slideNumber: totalSlides,
    type: 'cta',
    eyebrow: "THAT'S A WRAP",
    title: 'Found this valuable?',
    body: 'Save this post for later 📌\nShare with a friend who needs it 🚀\nFollow ' + handle + ' for more insights!',
    highlightWords: ['Save', 'Share', 'Follow'],
    bgType: 'theme',
    footerHandle: handle
  });

  // Re-index slides
  return slides.slice(0, totalSlides).map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
}

function createContentSlide(slideNumber: number, text: string, handle: string): Slide {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const rawHeadline = sentences[0] || text;
  const { title: cleanHeadline, overflow: headlineOverflow } = splitHeadingOverflow(rawHeadline, 72);
  const restSentences = sentences.slice(1).join(' ').trim();
  const body = [headlineOverflow, restSentences].filter(Boolean).join(' ').trim();

  // Determine slide layout type based on content
  let type: SlideType = 'content';
  if (text.includes('"') || text.toLowerCase().includes('quote')) {
    type = 'quote';
  } else if (/\d+%|\$\d+|\b\d+\b/.test(cleanHeadline)) {
    type = 'stat';
  }

  const statMatch = cleanHeadline.match(/\d+[\d,.]*%?|\$\d+[\d,.]*/);
  const statVal = statMatch ? statMatch[0] : undefined;

  return {
    id: `slide-${slideNumber}-${Date.now()}`,
    slideNumber,
    type,
    eyebrow: `STEP 0${slideNumber - 1}`,
    title: cleanHeadline,
    body,
    highlightWords: extractHighlightWords(cleanHeadline),
    statValue: statVal,
    statLabel: statVal ? cleanHeadline.replace(statVal, '').trim() : undefined,
    bgType: 'theme',
    footerHandle: handle
  };
}

function extractHighlightWords(text: string): string[] {
  const words = text.split(/\s+/).map((w) => w.replace(/[^a-zA-Z0-9]/g, ''));
  const important = words.filter((w) => w.length > 4);
  return important.slice(0, 2);
}
