export interface RepurposeTemplate {
  key: string;
  label: string;
  shortLabel?: string;
  icon: string;
  bridge?: 'carousel';
  variableCount?: boolean;
  supportsAuto?: boolean;
  defaultCount?: number;
  minCount?: number;
  maxCount?: number;
  hint: string;
  characterLimit?: number;
}

export interface BrandProduct {
  id: string;
  name: string;
  absorbency: string;
  price: number;
  description: string;
  tagline: string;
}

export interface CopyBlock {
  id: string;
  title: string;
  category: string;
  content: string;
}

export interface ContentIdea {
  id: string;
  angle: 'spotlight' | 'education' | 'faq' | 'seasonal' | 'personal' | 'tip';
  title: string;
  seed: string;
}

export const REPURPOSE_TEMPLATES: Record<string, RepurposeTemplate> = {
  'instagram-caption': {
    key: 'instagram-caption',
    label: 'Instagram Caption',
    shortLabel: 'IG Caption',
    icon: 'instagram',
    hint: 'Hook in first line, 3-4 bullet points, CTA to save/share, 5-8 relevant hashtags.',
    characterLimit: 2200
  },
  'instagram-carousel': {
    key: 'instagram-carousel',
    label: 'Instagram Carousel',
    shortLabel: 'Carousel',
    icon: 'carousel',
    bridge: 'carousel',
    variableCount: true,
    supportsAuto: true,
    defaultCount: 6,
    minCount: 3,
    maxCount: 10,
    hint: 'Slide 1: Scroll-stopping Hook. Slides 2 to N-1: Key takeaways. Slide N: Strong CTA.'
  },
  'tiktok-hook': {
    key: 'tiktok-hook',
    label: 'TikTok Hook & Script',
    shortLabel: 'TikTok',
    icon: 'tiktok',
    hint: '3-second curiosity hook, quick visual cue [text on screen], 30-second conversational story, closing question.'
  },
  'facebook-post': {
    key: 'facebook-post',
    label: 'Facebook Post',
    shortLabel: 'Facebook',
    icon: 'facebook',
    hint: 'Relatable storytelling opening, paragraph spacing for readability, community discussion prompt.'
  },
  'youtube-shorts': {
    key: 'youtube-shorts',
    label: 'YouTube Shorts',
    shortLabel: 'Shorts',
    icon: 'youtube',
    hint: 'Engaging first frame hook, fast-paced value narrative, subscribe/comment loop CTA.'
  },
  'story-frames': {
    key: 'story-frames',
    label: 'Story Frames',
    shortLabel: 'Stories',
    icon: 'story',
    variableCount: true,
    defaultCount: 4,
    minCount: 2,
    maxCount: 8,
    hint: 'N sequential tap-through Instagram stories: Frame 1 Hook, Frame 2-3 Problem & Solution, Frame N Link sticker / Poll CTA.'
  },
  'website-blurb': {
    key: 'website-blurb',
    label: 'Website Blurb',
    shortLabel: 'Website',
    icon: 'website',
    hint: 'Compelling 2-3 sentence product or editorial blurb with SEO keywords and benefits.'
  },
  'reel-hook': {
    key: 'reel-hook',
    label: 'Reel Hook & Cue',
    shortLabel: 'Reel Hook',
    icon: 'sparkles',
    hint: '3 high-performing alternative hook angles + B-roll text overlays.'
  }
};

export const BRAND_PRODUCTS: BrandProduct[] = [
  {
    id: 'pantyliner',
    name: 'Everyday Pantyliner',
    absorbency: 'Light / Daily',
    price: 12,
    description: 'Ultra-thin, breathable organic cotton topper for daily freshness, spotting, and light flow.',
    tagline: 'Fresh everyday protection with zero plastic rash.'
  },
  {
    id: 'day-pad',
    name: 'Day Pad',
    absorbency: 'Regular / Medium',
    price: 16,
    description: 'Dual-layer bamboo charcoal core with leak-proof wings. Perfect for standard flow daytime hours.',
    tagline: 'Reliable all-day comfort that moves with your body.'
  },
  {
    id: 'overnight-pad',
    name: 'Overnight Winged Pad',
    absorbency: 'Heavy / Overnight',
    price: 20,
    description: 'Extended contour back with double snaps to prevent midnight shifting or side leaks.',
    tagline: 'Sleep on your back or side in complete serenity.'
  },
  {
    id: 'postpartum-pad',
    name: 'Postpartum Wonder Pad',
    absorbency: 'Super Max / Postpartum',
    price: 24,
    description: 'Maximum coverage and cushioned softness for post-birth healing, heavy days, and tender skin.',
    tagline: 'Tender postpartum healing and unmatched absorption.'
  },
  {
    id: 'starter-bundle',
    name: 'Starter Eco-Bundle (4-Pack)',
    absorbency: 'Multi-Pack Variety',
    price: 49,
    description: '1 Pantyliner, 2 Day Pads, 1 Overnight Pad, plus a waterproof zippered wet bag.',
    tagline: 'Everything you need to make the switch to reusable pads.'
  }
];

export const COPY_BLOCKS: CopyBlock[] = [
  {
    id: 'cb-eco',
    title: 'Plastic vs Cloth Impact',
    category: 'Sustainability',
    content: 'One standard disposable pad contains the plastic equivalent of 4 shopping bags and takes 500+ years to decompose. Switching to reusable cloth pads prevents up to 120 single-use pads from entering landfills every single year.'
  },
  {
    id: 'cb-wash',
    title: 'Washing & Care Routine',
    category: 'Care',
    content: '1. Rinse in cold water until it runs clear. 2. Toss in your regular laundry cycle (warm or cold, gentle detergent). 3. Hang to dry in the sun (natural sunlight acts as a stain lifter and disinfectant). No fabric softener or bleach!'
  },
  {
    id: 'cb-rash',
    title: 'Why No Rashes / Chafing',
    category: 'Comfort',
    content: 'Unlike disposable synthetic plastic liners that trap heat, sweat, and moisture against delicate skin, our breathable organic cotton weave lets air circulate naturally. No chafing, no plastic crinkling, no artificial perfumes.'
  },
  {
    id: 'cb-wings',
    title: 'Double Snap Security',
    category: 'Design',
    content: 'Engineered with double nickel-free snaps and contoured wings that lock snugly around underwear gussets of any width. Zero bunching, zero backward sliding, even during cycling, yoga, or deep sleep.'
  },
  {
    id: 'cb-stigma',
    title: 'Normalizing Period Realities',
    category: 'Empowerment',
    content: 'Bleeding is natural, healthy, and human. We are here to talk openly about flow, cramps, clots, cycle tracking, and body autonomy without sugarcoating or blue liquid commercials.'
  }
];

export const DEFAULT_IDEAS: ContentIdea[] = [
  {
    id: 'idea-1',
    angle: 'education',
    title: 'The Hidden Plastic in Disposable Pads',
    seed: 'Did you know standard pads are 90% plastic? That equals 4 grocery bags per pad. Here is what happens when you switch to organic cloth.'
  },
  {
    id: 'idea-2',
    angle: 'faq',
    title: 'How do you clean cloth pads without the ick factor?',
    seed: 'The most common question we get: "Isn\'t washing them gross?" Here is the 3-step rinse-wash-dry routine that takes under 2 minutes.'
  },
  {
    id: 'idea-3',
    angle: 'spotlight',
    title: 'Overnight Winged Pad: Zero Leak Sleep',
    seed: 'Our extended back overnight pad has double snap wings. You can sleep in any position without waking up to stained sheets.'
  },
  {
    id: 'idea-4',
    angle: 'tip',
    title: '3 Warning Signs Your Pad is Giving You Chafing',
    seed: 'If you feel burning, itching, or redness after day 2 of your period, it is likely the plastic bleach chemicals in standard pads, not your flow.'
  },
  {
    id: 'idea-5',
    angle: 'seasonal',
    title: 'Packing for Travel with Reusable Pads',
    seed: 'How to travel with cloth pads: folding techniques, zippered waterproof wet bags, and quick bathroom sink rinses on the road.'
  },
  {
    id: 'idea-6',
    angle: 'personal',
    title: 'Why I Ditched Disposables 3 Years Ago',
    seed: 'I spent $15 every single month on synthetic pads that gave me recurring rashes. After one month with cloth, I never looked back.'
  }
];

export interface VoiceRule {
  label: string;
  desc: string;
  guidance: string;
}

export const VOICE_RULES: VoiceRule[] = [
  {
    label: 'Educational',
    desc: 'Clear facts, how-it-works insight & practical takeaways',
    guidance:
      'Teach something specific and illuminating: break down the why/how with concrete, easy-to-remember details and zero fluff.'
  },
  {
    label: 'Funny',
    desc: 'Playful humor, dry wit & relatable laughs',
    guidance:
      'Lead with comedic timing, playful exaggeration, or wry observational humor that makes readers grin without sounding forced or corporate.'
  },
  {
    label: 'Relatable',
    desc: 'Everyday "tell me I\'m not the only one" honesty',
    guidance:
      'Zoom into a hyper-specific real-life cycle moment so the reader instantly feels seen, like texting a close friend.'
  },
  {
    label: 'Satirical',
    desc: 'Cheeky roast of plastic pads, blue-liquid ads & taboos',
    guidance:
      'Use sharp, tongue-in-cheek wit to poke fun at absurd mainstream period tropes, crinkly plastic pads, and weird taboos.'
  },
  {
    label: 'Questioning',
    desc: 'Curious "wait—why do we accept this?" prompts',
    guidance:
      'Frame around thought-provoking questions that challenge autopilot habits and genuinely invite readers to share their take.'
  },
  {
    label: 'Storytelling',
    desc: 'Founder & maker anecdote with studio warmth',
    guidance:
      'Tell a brief, vivid human story or behind-the-scenes studio moment that anchors the takeaway emotionally.'
  },
  {
    label: 'Myth-Busting',
    desc: 'Flips common reusable pad misconceptions calmly',
    guidance:
      'Call out a widespread assumption right away and replace it with surprising, grounded reality.'
  },
  {
    label: 'Candid & Warm',
    desc: 'Honest, gentle, zero-shame studio reassurance',
    guidance:
      'Speak calmly, reassuringly, and straight from the heart with zero pressure or judgment.'
  }
];

export const DEFAULT_ACTIVE_TONES = [
  'Educational',
  'Funny',
  'Relatable',
  'Satirical',
  'Questioning'
];

export const PLATFORM_TONE_AFFINITY: Record<string, string> = {
  'instagram-carousel': 'Educational',
  'instagram-caption': 'Relatable',
  'tiktok-hook': 'Funny',
  'story-frames': 'Questioning',
  'reel-hook': 'Satirical',
  'facebook-post': 'Storytelling',
  'youtube-shorts': 'Myth-Busting',
  'website-blurb': 'Candid & Warm'
};

export function assignTonesToPlatforms(
  platforms: string[],
  activeTones: string[],
  manualOverrides: Record<string, string> = {},
  varyAcrossPlatforms = true,
  rotationOffset = 0
): Record<string, string> {
  const pool =
    activeTones.length > 0 ? activeTones : DEFAULT_ACTIVE_TONES;
  const result: Record<string, string> = {};

  if (!varyAcrossPlatforms || pool.length === 1) {
    const single = pool[0];
    for (const p of platforms) {
      result[p] = manualOverrides[p] || single;
    }
    return result;
  }

  const used = new Set<string>();
  const rotatedPool = pool.map((_, idx) => pool[(idx + rotationOffset) % pool.length]);

  // First pass: respect explicit manual overrides
  for (const p of platforms) {
    const override = manualOverrides[p];
    if (override) {
      result[p] = override;
      used.add(override);
    }
  }

  // Second pass: prefer each platform's natural affinity tone if available & unused (when rotationOffset === 0)
  if (rotationOffset === 0) {
    for (const p of platforms) {
      if (result[p]) continue;
      const preferred = PLATFORM_TONE_AFFINITY[p];
      if (preferred && pool.includes(preferred) && !used.has(preferred)) {
        result[p] = preferred;
        used.add(preferred);
      }
    }
  }

  // Third pass: assign remaining unused tones from rotatedPool, then cycle cleanly if platforms > tones
  let fallbackIdx = 0;
  for (const p of platforms) {
    if (result[p]) continue;
    const nextUnused = rotatedPool.find((t) => !used.has(t));
    if (nextUnused) {
      result[p] = nextUnused;
      used.add(nextUnused);
    } else {
      result[p] = rotatedPool[fallbackIdx % rotatedPool.length];
      fallbackIdx += 1;
    }
  }

  return result;
}
