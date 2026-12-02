import type { Formatters } from '../format';
import type fi from './fi';

/**
 * The UI languages, in the order the picker lists them: Finland's two, then English.
 * This file has no dictionary in it: a browser gets the one of its page (provider.tsx), and
 * the server and the tests read them from dictionaries.ts.
 */
export const locales = ['fi', 'sv', 'en'] as const;
export type Locale = (typeof locales)[number];
export type Dictionary = typeof fi;

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Each language by its own name, as the picker shows it, and the two letters its button shows. */
export const LANGUAGE_NAMES: Record<Locale, { name: string; short: string }> = {
  fi: { name: 'Suomi', short: 'FI' },
  sv: { name: 'Svenska', short: 'SV' },
  en: { name: 'English', short: 'EN' },
};

export interface I18n {
  locale: Locale;
  t: Dictionary;
  f: Formatters;
}

/**
 * Picks /fi, /sv or /en from an Accept-Language header: the one of the three the browser ranks
 * highest. Everyone else gets English.
 */
export function pickLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return 'en';
  const ranked = acceptLanguage
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.toLowerCase().split('-')[0], weight: Number.isFinite(weight) ? weight : 0, index };
    })
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index);
  for (const { lang } of ranked) {
    if (isLocale(lang)) return lang;
  }
  return 'en';
}
