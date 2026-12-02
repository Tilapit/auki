'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, type KeyboardEvent } from 'react';
import { useHandoff } from '@/hooks/useHandoff';
import { handoffFragment } from '@/lib/handoff';
import { LANGUAGE_NAMES, locales } from '@/lib/i18n';
import { useI18n } from '@/lib/i18n/context';
import { cx } from './cx';
import styles from './LanguageSwitch.module.css';

type Variant = 'text' | 'dusk' | 'round';

function Picker({ variant, query }: { variant: Variant; query: string }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const root = useRef<HTMLDetailsElement>(null);
  const rest = pathname.split('/').slice(2).join('/');
  // A hand-off link's parameters go along (PLAN.md 7.8): a link without a fragment would drop them.
  const fragment = handoffFragment(useHandoff());
  const shown = variant === 'round' ? LANGUAGE_NAMES[locale].short : LANGUAGE_NAMES[locale].name;

  // A press anywhere else closes the list, as it would a menu.
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const details = root.current;
      if (details?.open && !details.contains(event.target as Node)) details.open = false;
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDetailsElement>) => {
    const details = root.current;
    if (event.key !== 'Escape' || !details?.open) return;
    // Escape closes this list and nothing behind it, and the focus goes back to the button.
    event.stopPropagation();
    details.open = false;
    details.querySelector('summary')?.focus();
  };

  return (
    <details ref={root} data-language={locale} className={cx(styles.picker, styles[variant])} onKeyDown={onKeyDown}>
      <summary className={styles.button} aria-label={t.app.languageLabel(shown)}>
        {shown}
      </summary>
      <ul className={styles.list}>
        {locales.map((target) => (
          <li key={target}>
            <a
              href={`/${target}${rest ? `/${rest}` : ''}${query}${fragment}`}
              hrefLang={target}
              lang={target}
              aria-current={target === locale ? 'true' : undefined}
              className={styles.option}
            >
              {LANGUAGE_NAMES[target].name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function WithQuery({ variant }: { variant: Variant }) {
  const params = useSearchParams().toString();
  return <Picker variant={variant} query={params ? `?${params}` : ''} />;
}

/**
 * The language picker: a button that shows the page's language and opens a list of the three,
 * each named in itself and each a real link to the same page, since the locale lives in the
 * URL. A `details` element, so it opens before the page's JavaScript has arrived and without it.
 */
export function LanguageSwitch({ variant = 'text' }: { variant?: Variant }) {
  return (
    <Suspense fallback={<Picker variant={variant} query="" />}>
      <WithQuery variant={variant} />
    </Suspense>
  );
}
