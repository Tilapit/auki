import { formatters } from '../format';
import en from './en';
import fi from './fi';
import type { Dictionary, I18n, Locale } from './index';
import sv from './sv';

/**
 * Every dictionary at once, for the server and the tests. Never imported by a client component:
 * a browser gets only the dictionary of its page's language (provider.tsx), and the budget for
 * the first window's JavaScript (PLAN.md section 12) has no room for three.
 */
const dictionaries: Record<Locale, Dictionary> = { fi, sv, en };

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export function makeI18n(locale: Locale): I18n {
  return { locale, t: getDictionary(locale), f: formatters(locale) };
}
