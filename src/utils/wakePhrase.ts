export const WAKE_PHRASES = [
  'hello sona',
  'helo sona',
  'hallo sona',
  'hullo sona',
  'hey sona',
  'हेलो सोना',
  'हैलो सोना',
  'हलो सोना',
  'हे सोना',
  'नमस्ते सोना',
];

/**
 * Checks whether a recognized speech transcript contains the "Hello Sona" wake phrase.
 * Handles punctuation, extra spaces, Devanagari variants, and split multi-chunk transcripts.
 */
export function containsWakePhrase(raw: string): boolean {
  const normalized = raw
    .toLowerCase()
    .replace(/[.,!?।;:"'’\-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) return false;
  return WAKE_PHRASES.some((phrase) => normalized.includes(phrase));
}
