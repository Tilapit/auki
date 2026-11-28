'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useI18n } from '@/lib/i18n/context';
import type { SkyAt } from '@/lib/sky';
import { AppMark } from './AppMark';
import { Button } from './Button';
import { CrossGlyph } from './CrossGlyph';
import { DuskScene } from './DuskScene';
import styles from './FirstVisit.module.css';

interface Props {
  /** ready: the two actions. locating and waiting: the button gives way to a status line. */
  phase?: 'ready' | 'locating' | 'waiting';
  onLocate?: () => void;
  onSearch?: () => void;
  /** A fixed moment for the sky, for /dev/states and tests. */
  sky?: SkyAt;
  /**
   * Another layout for the window's parts, in place of the dusk scene: the proposal of the first
   * window on the map (MapScene with FirstMap, DESIGN-LOG.md 28 Nov 2026). Set only by /dev, and
   * given rather than imported, so that the first load stays as it is.
   */
  layout?: (parts: { left: ReactNode; actions: ReactNode; headline: ReactNode }) => ReactNode;
}

export function Wordmark({ size = 30 }: { size?: number }) {
  const { t } = useI18n();
  return (
    <div className={styles.brand}>
      <AppMark size={size} />
      <span className={styles.wordmark}>{t.app.name}</span>
    </div>
  );
}

/** First visit: one window, no questions. Location is asked only from the button. */
export function FirstVisit({ phase = 'ready', onLocate, onSearch, sky, layout }: Props) {
  const { t } = useI18n();
  const status = useRef<HTMLDivElement>(null);
  const before = useRef(phase);

  // The button that was pressed is gone: keep the keyboard where it was, on the line that replaced it.
  useEffect(() => {
    if (before.current === 'ready' && phase !== 'ready' && document.activeElement === document.body) status.current?.focus();
    before.current = phase;
  }, [phase]);

  const onMap = layout !== undefined;
  const actions = (
    <>
      {phase === 'ready' ? (
        <Button variant={onMap ? 'primary' : 'dusk'} size="lg" className={styles.locate} onClick={onLocate}>
          {t.first.locate}
        </Button>
      ) : (
        <div ref={status} role="status" tabIndex={-1} className={styles.status}>
          <CrossGlyph state="mono" size={20} className={styles.pulse} />
          <p>
            {phase === 'locating' ? t.first.locating : t.first.waiting}
            {phase === 'waiting' && <span className={styles.hint}>{t.first.waitingHint}</span>}
          </p>
        </div>
      )}
      <Button variant={onMap ? 'text' : 'duskText'} onClick={onSearch}>
        {t.first.search}
      </Button>
    </>
  );

  if (layout) return layout({ left: <Wordmark size={26} />, actions, headline: <h1>{t.first.headline}</h1> });

  return (
    <DuskScene sky={sky} left={<Wordmark />} actions={actions}>
      <h1 className={styles.headline}>{t.first.headline}</h1>
    </DuskScene>
  );
}
