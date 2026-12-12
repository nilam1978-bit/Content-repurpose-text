export type SlideType = 'hook' | 'content' | 'quote' | 'stat' | 'cta' | 'split';

export interface Slide {
  id: string;
  slideNumber: number;
  type: SlideType;
  eyebrow: string;
  title: string;
  body: string;
  highlightWords: string[];
  statValue?: string;
  statLabel?: string;
  quoteAuthor?: string;
  footerHandle?: string;
  styleKitId?: string;
  ctaGoalId?: string;
  // Optional legacy fields preserved only if loading older JSON backups
  bgType?: string;
}

export type CreateFormat = 'carousel' | 'post';
export type SplitMode = 'auto' | 'markers' | 'paragraphs' | 'balanced';

export interface CarouselProject {
  id: string;
  title: string;
  handle: string;
  slides: Slide[];
  caption: string;
  hashtags: string[];
  hookVariations?: string[];
  sourceText?: string;
  format?: CreateFormat;
  finished?: boolean;
  finishedAt?: string | null;
  archived?: boolean;
  socialCopies?: {
    facebookPost?: string;
    tiktokScript?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SavedWritingItem {
  id: string;
  ts: number;
  kind: 'repurpose' | 'launch';
  title: string;
  sourceText: string;
  productName?: string;
  angle?: string;
  outputs: Record<string, string>;
}

export interface GenerateCarouselRequest {
  text: string;
  slideCount: number;
  tone: string;
  handle: string;
  brandVoice?: string;
  targetAudience?: string;
}

export interface GenerateCarouselResponse {
  title: string;
  slides: Array<{
    type: SlideType;
    eyebrow: string;
    title: string;
    body: string;
    highlightWords?: string[];
    statValue?: string;
    statLabel?: string;
    quoteAuthor?: string;
  }>;
  caption: string;
  hashtags: string[];
  hookVariations: string[];
}

export type BrandPlatformId =
  | 'instagram'
  | 'tiktok'
  | 'facebook'
  | 'youtube'
  | 'twitter'
  | 'website'
  | 'email'
  | 'phone';

export interface BrandHandleEntry {
  id: string;
  platform: BrandPlatformId;
  value: string;
}

export interface StudioSettings {
  shopName?: string;
  tagline?: string;
  defaultHandle: string;
  brandHandles?: BrandHandleEntry[];
  brandVoice?: string;
  defaultHashtags?: string[];
  defaultTone?: string;
  showHandle: boolean;
}

export interface ReadyPost {
  id: string;
  ideaId?: number;
  librarySection: string;
  priority?: number;
  format: string;
  title: string;
  hook: string;
  slides: Array<{ title: string; body: string; photo?: boolean }>;
  caption: string;
  hashtags: string;
  notes?: string;
  confirmation?: string;
  imageText?: string;
  script?: string;
  cta?: string;
  stylePair?: string;
  kitId?: string;
  defaultSize?: string;
  footerLine?: string;
  isUserAdded?: boolean;
  isDraft?: boolean;
  layout?: string;
  sourceText?: string;
  status?: 'queued' | 'posted' | 'draft';
  archived?: boolean;
  confirmed?: boolean;
  uploadKey?: string;
  importBatchId?: string;
  addedAt?: number;
}

export interface SgCalendarPost {
  id: string;
  kind: string;
  num: number;
  title: string;
  part: string;
  week: string;
  audience: string;
  format: string;
  caption: string;
  slides: string[];
  visualBrief?: string;
  cta?: string;
  hashtags: string;
  hook?: string;
}

export interface CalendarEntry {
  id: string;
  ts: number;
  platform: string;
  text: string;
  note?: string;
  status?: 'queued' | 'posted';
}

export interface ContentBankQuote {
  id: string;
  text: string;
  cat: string;
  created: number;
  used: boolean;
  fav: boolean;
}
