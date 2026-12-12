import { Slide } from '../types';

export interface GenerateCarouselParams {
  text: string;
  slideCount?: number;
  tone?: string;
  handle?: string;
  brandVoice?: string;
  targetAudience?: string;
}

export interface GenerateCarouselResult {
  title: string;
  slides: Slide[];
  caption: string;
  hashtags: string[];
  hookVariations: string[];
}

async function postGeminiApi<T>(endpoint: string, payload: unknown): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string' && data.error
        ? data.error
        : `Request failed (${response.status})`
    );
  }

  return data as T;
}

/**
 * Generate a structured carousel script deck via server-side Gemini API
 */
export async function generateCarouselAi(
  params: GenerateCarouselParams
): Promise<GenerateCarouselResult> {
  if (!params.text || !params.text.trim()) {
    throw new Error('Source text passage is required.');
  }

  return postGeminiApi<GenerateCarouselResult>('/api/gemini/generate-carousel', params);
}

/**
 * Generate 5 viral hook headline titles via server-side Gemini API
 */
export async function generateHooksAi(
  topicText: string,
  tone = 'Warm & Curiosity-driven'
): Promise<string[]> {
  if (!topicText || !topicText.trim()) return [];

  const data = await postGeminiApi<{ hooks?: string[] }>('/api/gemini/generate-hooks', {
    topicText,
    tone,
  });
  return data.hooks || [];
}

/**
 * Rephrase, adjust tone, or shorten text for a single slide via server-side Gemini API
 */
export async function rephraseSlideAi(
  title: string,
  body: string,
  instruction = 'Make punchier and shorter for mobile',
  brandVoice?: string
): Promise<{ title: string; body: string; highlightWords?: string[] }> {
  return postGeminiApi<{ title: string; body: string; highlightWords?: string[] }>(
    '/api/gemini/rephrase-slide',
    { title, body, instruction, brandVoice }
  );
}

/**
 * Rephrase or modify a standalone string of text via server-side Gemini API
 */
export async function rephraseTextAi(text: string, instruction: string): Promise<string> {
  if (!text || !text.trim()) return text;

  const data = await postGeminiApi<{ text?: string }>('/api/gemini/rephrase-text', {
    text,
    instruction,
  });
  return data.text?.trim() || text;
}

/**
 * Generate an Instagram caption and hashtags for an existing deck of slides via server-side Gemini API
 */
export async function generateCaptionAi(
  slides: Slide[],
  tone = 'Educational & Insightful'
): Promise<{ caption: string; hashtags: string[] }> {
  if (!slides || slides.length === 0) {
    return { caption: '', hashtags: [] };
  }

  return postGeminiApi<{ caption: string; hashtags: string[] }>(
    '/api/gemini/generate-caption',
    { slides, tone }
  );
}
