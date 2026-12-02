'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { formatters } from '../format';
import type { Dictionary, I18n, Locale } from './index';

const I18nContext = createContext<I18n | null>(null);

/** Gives the tree below it one language's strings and formatters. Used by the three files of provide/, each with its own dictionary. */
export function Provide({ locale, t, children }: { locale: Locale; t: Dictionary; children: ReactNode }) {
  const value = useMemo(() => ({ locale, t, f: formatters(locale) }), [locale, t]);
  return <I18nContext value={value}>{children}</I18nContext>;
}

/** Strings (`t`) and Intl formatters (`f`) for the locale in the URL. */
export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n needs an I18nProvider above it');
  return value;
}
