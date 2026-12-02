'use client';

import type { ReactNode } from 'react';
import { Provide } from '../context';
import t from '../sv';

/** The page's dictionary, in a file of its own so that a browser fetches this language and no other (provider.tsx). */
export default function Provider({ children }: { children: ReactNode }) {
  return (
    <Provide locale="sv" t={t}>
      {children}
    </Provide>
  );
}
