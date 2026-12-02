import { EN, EN_PATTERNS, bindTranslate } from "./en";

/**
 * Korean → English for the language switch. The app's source text stays Korean (labels, messages
 * from validation and server actions), and is translated only where it is shown:
 * - JSX text: wrap it in <T> (`@/components/i18n/t`)
 * - attributes and other strings in client components: `useT()` (`@/components/i18n/use-lang`)
 *
 * Lookup order: exact entry in EN → a pattern in EN_PATTERNS → each part of a "A · B" string →
 * the Korean text unchanged (missing translations are listed by `npm run i18n:check`).
 */
export type Lang = "ko" | "en";

export const LANG_COOKIE = "lang";

const HANGUL = /[가-힣]/;
export const hasHangul = (text: string) => HANGUL.test(text);

export function translate(text: string): string {
  if (!hasHangul(text)) return text;
  const trimmed = text.trim();
  const exact = EN[trimmed];
  if (exact !== undefined) return text.replace(trimmed, exact);
  for (const [pattern, replace] of EN_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match) return text.replace(trimmed, replace(...match.slice(1)));
  }
  // Lists such as "약 700 kcal, 단백질 약 30 g, 균형": translate each part when every part is known.
  for (const sep of [" · ", ", "]) {
    if (!trimmed.includes(sep)) continue;
    const parts = trimmed.split(sep).map(translate);
    if (!parts.some(hasHangul)) return text.replace(trimmed, parts.join(sep));
  }
  return text;
}

bindTranslate(translate);

/** True when `translate` has no English for this Korean text. Used by the i18n check script. */
export function isMissing(text: string) {
  return hasHangul(text) && hasHangul(translate(text));
}
