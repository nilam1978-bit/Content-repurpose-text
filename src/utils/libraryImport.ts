import { ReadyPost } from '../types';

export interface ParsedDraftPost {
  kind: 'draft';
  title: string;
  text: string;
  caption: string;
  hashtags: string;
  uploadKey?: string;
}

export interface ParsedSinglePost {
  kind: 'single';
  title: string;
  headline: string;
  body: string;
  caption: string;
  hashtags: string;
  uploadKey?: string;
}

export interface ParsedCarouselPost {
  kind: 'carousel';
  title: string;
  slides: Array<{ title: string; body: string }>;
  caption: string;
  hashtags: string;
  uploadKey?: string;
}

export type ParsedImportPost = ParsedDraftPost | ParsedSinglePost | ParsedCarouselPost;

export interface ImportEntryRow {
  title: string;
  post?: ParsedImportPost;
  error?: string;
  line?: number;
  index?: number;
}

export interface ImportParseResult {
  posts: ParsedImportPost[];
  errors: string[];
  entries: ImportEntryRow[];
}

export const CONTENT_JSON_EXAMPLE = [
  {
    format: 'draft',
    title: 'An idea for later',
    text: 'Paste your complete writing here. Choose its format later.'
  },
  {
    format: 'single',
    title: 'A handmade story',
    headline: 'Made with care',
    body: 'Each piece starts with your choice of fabric.',
    caption: 'A little look behind the scenes.',
    hashtags: ['#WonderPads', '#Handmade']
  },
  {
    format: 'carousel',
    title: 'Getting started',
    slides: [
      { heading: 'Start here', body: 'A small change for your next cycle.' },
      { heading: 'Find your fit', body: 'Choose the length and absorbency that work for you.' }
    ],
    caption: 'Save this guide for later.',
    hashtags: '#WonderPads'
  }
];

export function contentImportTitle(title?: string, text?: string): string {
  return (
    String(title || '').trim() ||
    String(text || '')
      .trim()
      .split(/\r?\n/)[0]
      .slice(0, 80) ||
    'Untitled draft'
  );
}

export function parsePlainContent(text: string, title = ''): ImportParseResult {
  if (!String(text || '').trim()) {
    return { posts: [], errors: [], entries: [] };
  }
  const post: ParsedDraftPost = {
    kind: 'draft',
    title: contentImportTitle(title, text),
    text: String(text),
    caption: '',
    hashtags: ''
  };
  return {
    posts: [post],
    errors: [],
    entries: [{ title: post.title, post }]
  };
}

export function parseStructuredContent(input: string): ImportParseResult {
  const posts: ParsedImportPost[] = [];
  const errors: string[] = [];
  const entries: ImportEntryRow[] = [];

  interface DraftAccumulator {
    title: string;
    headline: string;
    body: string[];
    caption: string[];
    hashtags: string[];
  }

  let current: DraftAccumulator | null = null;
  let mode: 'body' | 'caption' | 'hashtags' = 'body';
  let lineStart = 1;
  let orphan: Array<{ text: string; line: number }> = [];

  const start = (title: string): DraftAccumulator => ({
    title,
    headline: '',
    body: [],
    caption: [],
    hashtags: []
  });

  const invalid = (title: string, error: string, line?: number) => {
    errors.push(error);
    entries.push({ title, error, line });
  };

  const finish = () => {
    if (!current) return;
    const title = current.title.trim() || current.headline.trim() || 'Untitled post';
    if (!current.headline.trim()) {
      invalid(title, 'Add a ## headline below this post’s # title.', lineStart);
    } else {
      const post: ParsedSinglePost = {
        kind: 'single',
        title,
        headline: current.headline.trim(),
        body: current.body.join('\n').trim(),
        caption: current.caption.join('\n').trim(),
        hashtags: current.hashtags.join('\n').trim()
      };
      posts.push(post);
      entries.push({ title, post, line: lineStart });
    }
  };

  const orphanEnd = () => {
    if (orphan.length) {
      invalid(
        orphan[0].text.slice(0, 80),
        'Start this entry with # Library title or ## Image headline, or save it in Plain text.',
        orphan[0].line
      );
      orphan = [];
    }
  };

  const lines = String(input || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .split('\n');

  for (const [index, line] of lines.entries()) {
    const titleMatch = line.match(/^#\s+(.+)$/);
    const headingMatch = line.match(/^##\s+(.+)$/);
    const labelMatch = line.match(/^\s*(Caption|Hashtags):\s*(.*)$/i);

    if (titleMatch) {
      orphanEnd();
      finish();
      current = start(titleMatch[1]);
      lineStart = index + 1;
      mode = 'body';
      continue;
    }

    if (headingMatch) {
      orphanEnd();
      if (!current) {
        current = start('');
        lineStart = index + 1;
      } else if (current.headline) {
        finish();
        current = start('');
        lineStart = index + 1;
      }
      current.headline = headingMatch[1];
      mode = 'body';
      continue;
    }

    if (!current) {
      if (line.trim()) {
        orphan.push({ text: line, line: index + 1 });
      }
      continue;
    }

    if (labelMatch) {
      mode = labelMatch[1].toLowerCase() as 'caption' | 'hashtags';
      if (labelMatch[2]) {
        current[mode].push(labelMatch[2]);
      }
      continue;
    }

    current[mode].push(line);
  }

  orphanEnd();
  finish();
  return { posts, errors, entries };
}

export function parseContentJson(input: string): ImportParseResult {
  const posts: ParsedImportPost[] = [];
  const errors: string[] = [];
  const entries: ImportEntryRow[] = [];

  if (!String(input || '').trim()) {
    return { posts, errors, entries };
  }

  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch {
    const error =
      'This JSON is not valid. Check commas, quotes and brackets, or start with the example.';
    return { posts, errors: [error], entries: [{ title: 'JSON input', error }] };
  }

  if (
    data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.prototype.hasOwnProperty.call(data, 'posts')
  ) {
    const obj = data as Record<string, unknown>;
    if (Object.keys(obj).some((k) => k !== 'posts')) {
      const error = 'The wrapper should contain only a posts array.';
      return { posts, errors: [error], entries: [{ title: 'JSON input', error }] };
    }
    data = obj.posts;
  }

  const items: unknown[] = Array.isArray(data) ? data : [data];
  if (!items.length || items.length > 200) {
    const error = 'Include between 1 and 200 entries.';
    return { posts, errors: [error], entries: [{ title: 'JSON input', error }] };
  }

  items.forEach((rawItem, index) => {
    let title = `Entry ${index + 1}`;
    try {
      if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) {
        throw new Error('Each entry must be an object.');
      }
      const item = rawItem as Record<string, unknown>;

      const readString = (value: unknown, label: string, required = false): string => {
        if (value == null && !required) return '';
        if (typeof value !== 'string' || (required && !value.trim())) {
          throw new Error(
            `${label} must be ${required ? 'a non-empty' : 'a'} text string.`
          );
        }
        return value;
      };

      const format =
        typeof item.format === 'string'
          ? item.format
          : Object.prototype.hasOwnProperty.call(item, 'text')
          ? 'draft'
          : Array.isArray(item.slides)
          ? 'carousel'
          : 'single';

      if (!['draft', 'single', 'carousel'].includes(format)) {
        throw new Error('Format must be draft, single or carousel.');
      }

      const allowed = [
        'title',
        'format',
        'caption',
        'hashtags',
        ...(format === 'draft'
          ? ['text']
          : format === 'single'
          ? ['headline', 'body']
          : ['slides'])
      ];
      const extra = Object.keys(item).filter((k) => !allowed.includes(k));
      if (extra.length) {
        throw new Error(
          `Unknown field: ${extra.join(', ')}. Check the example for this format.`
        );
      }

      const name = readString(item.title, 'Title');
      title = name.trim() || title;
      const caption = readString(item.caption, 'Caption');
      const hashtags = Array.isArray(item.hashtags)
        ? item.hashtags.map((v, i) => readString(v, `Hashtag ${i + 1}`, true)).join(' ')
        : readString(item.hashtags, 'Hashtags');

      let post: ParsedImportPost;
      if (format === 'draft') {
        const text = readString(item.text, 'Text', true);
        post = {
          kind: 'draft',
          title: contentImportTitle(name, text),
          text,
          caption,
          hashtags
        };
      } else if (format === 'single') {
        const headline = readString(item.headline, 'Headline', true);
        post = {
          kind: 'single',
          title: name.trim() || headline,
          headline,
          body: readString(item.body, 'Body'),
          caption,
          hashtags
        };
      } else {
        if (!Array.isArray(item.slides) || item.slides.length < 2 || item.slides.length > 30) {
          throw new Error('A carousel needs 2 to 30 slides.');
        }
        const slides = item.slides.map((rawSlide, i) => {
          if (!rawSlide || typeof rawSlide !== 'object' || Array.isArray(rawSlide)) {
            throw new Error(`Slide ${i + 1} should contain heading and body fields only.`);
          }
          const slide = rawSlide as Record<string, unknown>;
          if (Object.keys(slide).some((k) => !['heading', 'body'].includes(k))) {
            throw new Error(`Slide ${i + 1} should contain heading and body fields only.`);
          }
          return {
            title: readString(slide.heading, `Slide ${i + 1} heading`, true),
            body: readString(slide.body, `Slide ${i + 1} body`)
          };
        });
        post = {
          kind: 'carousel',
          title: name.trim() || slides[0].title,
          slides,
          caption,
          hashtags
        };
      }

      posts.push(post);
      entries.push({ title: post.title, post, index });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid entry.';
      errors.push(`${title}: ${msg}`);
      entries.push({ title, error: msg, index });
    }
  });

  return { posts, errors, entries };
}

export function contentUploadKey(post: ParsedImportPost | ReadyPost): string {
  if ('uploadKey' in post && post.uploadKey) {
    return post.uploadKey;
  }
  if ('kind' in post) {
    if (post.kind === 'draft') {
      return JSON.stringify([
        'draft',
        post.title,
        post.text,
        post.caption || '',
        post.hashtags || ''
      ]);
    }
    if (post.kind === 'carousel') {
      return JSON.stringify([
        'carousel',
        post.title,
        post.slides,
        post.caption || '',
        post.hashtags || ''
      ]);
    }
    return JSON.stringify(
      [post.title, post.headline, post.body, post.caption, post.hashtags].map((s) =>
        String(s || '').trim()
      )
    );
  }

  // Existing ReadyPost
  if (post.isDraft || post.layout === 'source-draft') {
    return JSON.stringify([
      'draft',
      post.title,
      post.sourceText || '',
      post.caption || '',
      post.hashtags || ''
    ]);
  }
  if ((post.slides && post.slides.length > 1) || post.format.toLowerCase() === 'carousel') {
    return JSON.stringify([
      'carousel',
      post.title,
      (post.slides || []).map((s) => ({ title: s.title, body: s.body })),
      post.caption || '',
      post.hashtags || ''
    ]);
  }
  return JSON.stringify(
    [
      post.title,
      post.hook || post.imageText || post.slides?.[0]?.title || post.title,
      post.slides?.[0]?.body || '',
      post.caption || '',
      post.hashtags || ''
    ].map((s) => String(s || '').trim())
  );
}

export function buildLibraryEntriesFromImport(
  items: ParsedImportPost[],
  batchId: string
): ReadyPost[] {
  const now = Date.now();
  return items.map((p, idx) => {
    const id = `usr-${batchId}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
    const uploadKey = p.uploadKey || contentUploadKey(p);
    if (p.kind === 'draft') {
      return {
        id,
        librarySection: 'uploads',
        format: 'Draft',
        title: p.title,
        hook: '',
        slides: [],
        caption: p.caption || '',
        hashtags: p.hashtags || '',
        notes: 'Saved writing. Choose a format when you are ready.',
        isUserAdded: true,
        isDraft: true,
        layout: 'source-draft',
        sourceText: p.text,
        status: 'draft',
        uploadKey,
        importBatchId: batchId,
        addedAt: now
      };
    }

    if (p.kind === 'carousel') {
      return {
        id,
        librarySection: 'uploads',
        format: 'Carousel',
        title: p.title,
        hook: p.slides[0]?.title || p.title,
        imageText: p.slides[0]?.title || p.title,
        slides: p.slides,
        caption: p.caption || '',
        hashtags: p.hashtags || '',
        notes: 'Your headline and body go on the image. Caption and hashtags stay separate.',
        isUserAdded: true,
        layout: 'uploaded-carousel',
        status: 'queued',
        uploadKey,
        importBatchId: batchId,
        addedAt: now
      };
    }

    return {
      id,
      librarySection: 'uploads',
      format: 'Single',
      title: p.title,
      hook: p.headline,
      imageText: p.headline,
      slides: [{ title: p.headline, body: p.body }],
      caption: p.caption || '',
      hashtags: p.hashtags || '',
      notes: 'Your headline and body go on the image. Caption and hashtags stay separate.',
      isUserAdded: true,
      layout: 'uploaded-single',
      status: 'queued',
      uploadKey,
      importBatchId: batchId,
      addedAt: now
    };
  });
}

const USER_LIBRARY_STORAGE_KEY = 'wonder_pads_user_library_posts_v1';
const LIBRARY_OVERRIDES_STORAGE_KEY = 'wonder_pads_library_overrides_v1';

export function loadUserLibraryPosts(): ReadyPost[] {
  try {
    const raw = localStorage.getItem(USER_LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUserLibraryPosts(posts: ReadyPost[]): boolean {
  try {
    localStorage.setItem(USER_LIBRARY_STORAGE_KEY, JSON.stringify(posts));
    return true;
  } catch {
    return false;
  }
}

export function loadLibraryPostOverrides(): Record<string, Partial<ReadyPost>> {
  try {
    const raw = localStorage.getItem(LIBRARY_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLibraryPostOverrides(
  overrides: Record<string, Partial<ReadyPost>>
): boolean {
  try {
    localStorage.setItem(LIBRARY_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
    return true;
  } catch {
    return false;
  }
}
