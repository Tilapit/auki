import Link from 'next/link';
import { locales } from '@/lib/i18n';
import { getDictionary } from '@/lib/i18n/dictionaries';

/** not-found doesn't receive the locale, so it says it in every language. */
export default function NotFound() {
  return (
    <main style={{ padding: '48px 20px', maxWidth: 560 }}>
      <h1 style={{ fontSize: '1.65625rem', fontWeight: 750, lineHeight: 1.2 }}>
        {locales.map((locale, index) => (
          <span key={locale} lang={locale}>
            {index > 0 && <br />}
            {getDictionary(locale).notFound.title}
          </span>
        ))}
      </h1>
      <p style={{ marginTop: 16 }}>
        {locales.map((locale, index) => (
          <span key={locale}>
            {index > 0 && ' / '}
            <Link href={`/${locale}`} lang={locale}>
              {getDictionary(locale).notFound.home}
            </Link>
          </span>
        ))}
      </p>
    </main>
  );
}
