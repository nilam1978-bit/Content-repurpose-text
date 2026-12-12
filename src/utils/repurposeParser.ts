import { Slide, SlideType } from '../types';
import { clientSmartSplit } from './smartSplitter';

/**
 * Estimates an ideal Instagram Carousel slide count (3–10) from the source text's structure & length.
 */
export function computeAutoCarouselSlideCount(rawText: string): number {
  const clean = rawText.trim();
  if (!clean) return 5;

  const explicitMarkers = clean
    .replace(/\r/g, '')
    .split(/(?:^|\n)\s*#(?!#)\s+/)
    .map((c) => c.trim())
    .filter(Boolean);
  if (explicitMarkers.length >= 2) {
    return Math.max(3, Math.min(10, explicitMarkers.length));
  }

  const bulletLines = clean
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => /^([-•*]|\d+[.)]|✓)\s+/.test(l));
  if (bulletLines.length >= 2) {
    return Math.max(3, Math.min(10, bulletLines.length + 2));
  }

  const paragraphs = clean
    .replace(/\r/g, '')
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length >= 3) {
    return Math.max(3, Math.min(10, paragraphs.length + 1));
  }

  const words = clean.split(/\s+/).filter(Boolean).length;
  const sentences = clean.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0).length;

  if (words <= 14 && sentences <= 1) return 3;
  if (words <= 28 && sentences <= 2) return 4;
  if (words <= 60 && sentences <= 3) return 5;
  if (words <= 105 && sentences <= 5) return 6;
  if (words <= 155 && sentences <= 7) return 7;
  if (words <= 210 && sentences <= 9) return 8;
  return 9;
}

/**
 * Parses structured repurpose text (e.g. from Instagram Carousel template)
 * into concrete Slide objects ready for the Wonder Pads Carousel Studio.
 */
export function parseRepurposedCarouselToSlides(
  rawText: string,
  handle: string = '@wonderpads',
  requestedCount?: number
): Slide[] {
  const text = rawText.trim();
  if (!text) return [];

  // Check if the text has explicit slide divisions
  // Pattern 1: "Slide 1:", "Slide 2 -", "[Slide 1]", "--- Slide 1 ---"
  const slideDelimiterRegex = /(?:^|\n)(?:[-=]{3,}\s*)?(?:\[?\s*Slide\s*(\d+)\s*(?:[:\-\–]|\])?\s*(.*?)(?=\n|$))/gi;
  const matches = [...text.matchAll(slideDelimiterRegex)];

  if (matches.length >= 2) {
    const slides: Slide[] = [];
    
    // Split the text based on Slide headers
    const chunks: Array<{ header: string; content: string }> = [];
    let lastIndex = 0;

    for (let i = 0; i < matches.length; i++) {
      const currentMatch = matches[i];
      const matchIndex = currentMatch.index ?? 0;
      
      if (i > 0) {
        const prevMatch = matches[i - 1];
        const content = text.slice(lastIndex, matchIndex).trim();
        chunks.push({ header: (prevMatch[2] || '').trim(), content });
      }

      lastIndex = matchIndex + currentMatch[0].length;
    }

    // Add the final slide chunk
    if (matches.length > 0) {
      const lastMatch = matches[matches.length - 1];
      const content = text.slice(lastIndex).trim();
      chunks.push({ header: (lastMatch[2] || '').trim(), content });
    }

    const totalCount = chunks.length;

    chunks.forEach((chunk, index) => {
      const slideNum = index + 1;
      const isFirst = index === 0;
      const isLast = index === totalCount - 1;
      
      const slideType: SlideType = isFirst ? 'hook' : isLast ? 'cta' : 'content';
      const lines = chunk.content.split('\n').map(l => l.trim()).filter(Boolean);

      let title = chunk.header;
      let body = '';
      let eyebrow = isFirst ? 'MUST READ' : isLast ? 'ACTION STEP' : `STEP 0${slideNum}`;

      // Look inside lines for "Title:", "Headline:", "Eyebrow:", "Body:"
      const bodyLines: string[] = [];

      for (const line of lines) {
        if (/^(?:title|headline):\s*(.*)/i.test(line)) {
          const matched = line.match(/^(?:title|headline):\s*(.*)/i);
          if (matched && matched[1]) title = matched[1];
        } else if (/^(?:eyebrow|tag):\s*(.*)/i.test(line)) {
          const matched = line.match(/^(?:eyebrow|tag):\s*(.*)/i);
          if (matched && matched[1]) eyebrow = matched[1];
        } else if (/^(?:body|content|text):\s*(.*)/i.test(line)) {
          const matched = line.match(/^(?:body|content|text):\s*(.*)/i);
          if (matched && matched[1]) bodyLines.push(matched[1]);
        } else if (/^(?:cta|call to action):\s*(.*)/i.test(line)) {
          const matched = line.match(/^(?:cta|call to action):\s*(.*)/i);
          if (matched && matched[1]) bodyLines.push(matched[1]);
        } else {
          // If no title yet and line looks like a title
          if (!title && bodyLines.length === 0) {
            title = line;
          } else {
            bodyLines.push(line);
          }
        }
      }

      body = bodyLines.join('\n');
      if (!title) {
        title = lines[0] || `Key Point #${slideNum}`;
        body = lines.slice(1).join('\n') || body;
      }

      // Highlight words: extract prominent capitalized or quoted words
      const words = title.split(/\s+/).filter(w => w.length > 4 && !/^(about|which|their|these|where)/i.test(w));
      const highlightWords = words.slice(0, 2).map(w => w.replace(/[^\w]/g, ''));

      slides.push({
        id: `repurpose-slide-${slideNum}-${Date.now()}`,
        slideNumber: slideNum,
        type: slideType,
        eyebrow: eyebrow.toUpperCase(),
        title: title.replace(/^["'\s]+|["'\s]+$/g, ''),
        body: body || 'Swipe to see the next tip →',
        highlightWords,
        bgType: 'theme',
        footerHandle: handle
      });
    });

    return slides;
  }

  // Fallback to clientSmartSplit
  return clientSmartSplit(text, requestedCount || computeAutoCarouselSlideCount(text), handle);
}
