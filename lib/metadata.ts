import type { Metadata } from 'next';
import type { Locale } from './i18n';
import { getDictionary } from './i18n/dictionaries';

/** Title and description for a locale. The name in the title comes from lib/brand.ts through the dictionary. */
export function siteMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: { languages: { fi: '/fi', sv: '/sv', en: '/en' } },
    // Not for search engines before the launch (M7).
    robots: { index: false, follow: false },
  };
}
