'use client';

import type { ReactNode } from 'react';
import { useI18n } from '@/lib/i18n/context';
import { MAP_CREDITS, OSM_COPYRIGHT_URL } from '@/lib/maps';
import { ExternalLink } from './NewTab';
import { LanguageSwitch } from './LanguageSwitch';
import { SiteFooter } from './SiteFooter';
import styles from './MapScene.module.css';

interface Props {
  /** The map under everything: decoration, never a control (FirstMap). */
  backdrop: ReactNode;
  left: ReactNode;
  actions: ReactNode;
  children: ReactNode;
}

/**
 * The first window on the map (a proposal, DESIGN-LOG.md 28 Nov 2026): the product itself
 * behind the question. The city's map fills the screen, dimmed, with its pharmacies lit; the
 * wordmark and the language sit on it as the results' bar does, and the one line and the two
 * buttons in a panel where the results' sheet will be, at the bottom of a phone and beside the
 * map on a desktop.
 */
export function MapScene({ backdrop, left, actions, children }: Props) {
  const { t } = useI18n();
  return (
    <div className={styles.scene} data-scene="map">
      <div aria-hidden="true" className={styles.backdrop}>
        {backdrop}
      </div>
      <header className={styles.top}>
        <div className={styles.plate}>{left}</div>
        <LanguageSwitch variant="round" />
      </header>
      <main className={styles.panel}>
        <div className={styles.content}>{children}</div>
        <div className={styles.actions}>{actions}</div>
        <SiteFooter variant="panel" />
        {/* The map's credit, on its edge above the panel, as the results map has it. */}
        <p className={styles.credit}>
          {MAP_CREDITS.map((credit) => (
            <ExternalLink key={credit.url} href={credit.url}>
              {credit.label}
            </ExternalLink>
          ))}
          <ExternalLink href={OSM_COPYRIGHT_URL}>{t.map.attribution}</ExternalLink>
        </p>
      </main>
    </div>
  );
}
