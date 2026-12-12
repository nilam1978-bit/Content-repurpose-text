import { BrandHandleEntry, StudioSettings } from '../types';

const SETTINGS_KEY = 'wonder_pads_studio_settings';

export const DEFAULT_BRAND_HANDLES: BrandHandleEntry[] = [
  { id: 'bh-ig', platform: 'instagram', value: '@wonderpads' },
  { id: 'bh-web', platform: 'website', value: 'wonder-pads.com' },
  { id: 'bh-tt', platform: 'tiktok', value: '@wonderpads' }
];

export const DEFAULT_BRAND_VOICE =
  'Warm, honest, calm, and zero-shame. Speak gently like a trusted friend in Singapore explaining handmade reusable cloth pads—practical care steps, breathable organic comfort, and everyday confidence without clinical jargon or plastic-guilt lecturing.';

export const DEFAULT_HASHTAGS: string[] = [
  '#WonderPads',
  '#ClothPadsSG',
  '#ReusablePads',
  '#EcoPeriodCare',
  '#HandmadeSingapore',
  '#SustainablePeriod'
];

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  shopName: 'Wonder Pads Reusables',
  tagline: 'Handmade Cloth Pads · Singapore',
  defaultHandle: '@wonderpads',
  brandHandles: DEFAULT_BRAND_HANDLES,
  brandVoice: DEFAULT_BRAND_VOICE,
  defaultHashtags: DEFAULT_HASHTAGS,
  defaultTone: 'Warm & Candid',
  showHandle: true
};

export function loadStudioSettings(): StudioSettings {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_STUDIO_SETTINGS,
        shopName: typeof parsed.shopName === 'string' ? parsed.shopName : DEFAULT_STUDIO_SETTINGS.shopName,
        tagline: typeof parsed.tagline === 'string' ? parsed.tagline : DEFAULT_STUDIO_SETTINGS.tagline,
        defaultHandle:
          typeof parsed.defaultHandle === 'string' && parsed.defaultHandle.trim()
            ? parsed.defaultHandle
            : DEFAULT_STUDIO_SETTINGS.defaultHandle,
        brandHandles:
          Array.isArray(parsed.brandHandles) && parsed.brandHandles.length > 0
            ? parsed.brandHandles
            : DEFAULT_BRAND_HANDLES,
        brandVoice:
          typeof parsed.brandVoice === 'string' && parsed.brandVoice.trim()
            ? parsed.brandVoice
            : DEFAULT_BRAND_VOICE,
        defaultHashtags:
          Array.isArray(parsed.defaultHashtags) && parsed.defaultHashtags.length > 0
            ? parsed.defaultHashtags
            : DEFAULT_HASHTAGS,
        defaultTone:
          typeof parsed.defaultTone === 'string' && parsed.defaultTone.trim()
            ? parsed.defaultTone
            : DEFAULT_STUDIO_SETTINGS.defaultTone,
        showHandle: typeof parsed.showHandle === 'boolean' ? parsed.showHandle : true
      };
    }
  } catch (e) {
    console.warn('Failed to load studio settings from localStorage', e);
  }
  return DEFAULT_STUDIO_SETTINGS;
}

export function saveStudioSettings(settings: StudioSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save studio settings to localStorage', e);
  }
}
