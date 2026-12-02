'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import type { Locale } from './index';

/**
 * One dictionary per page. Each language's strings are a piece of JavaScript of their own, and
 * a page asks for the one of its language: with three languages in one piece, the first
 * window's JavaScript would be over its budget (PLAN.md section 12). The server renders the
 * page with the strings in it, and names the piece in the HTML, so the browser fetches it with
 * the rest and nothing waits for it on screen.
 */
const PROVIDERS = {
  fi: dynamic(() => import('./provide/fi')),
  sv: dynamic(() => import('./provide/sv')),
  en: dynamic(() => import('./provide/en')),
} satisfies Record<Locale, unknown>;

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const Provider = PROVIDERS[locale];
  return <Provider>{children}</Provider>;
}
