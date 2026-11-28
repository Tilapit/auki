'use client';

import { useI18n } from '@/lib/i18n/context';
import { glyphFor } from '@/lib/status';
import { travel } from '@/lib/travel';
import type { Pharmacy, Scene } from '@/lib/types';
import { CrossGlyph } from './CrossGlyph';
import { cx } from './cx';
import styles from './MapMarker.module.css';

interface Props {
  pharmacy: Pharmacy;
  distance: Scene['distance'];
  /** Named like the list row: "Töölön apteekki, sulkeutuu pian, klo 21, 3 minuuttia kävellen". */
  label: string;
  selected?: boolean;
  /** The nearest open pharmacy, the answer: the one marker with a halo (DESIGN-LOG.md 28 Nov 2026, the glow). */
  nearest?: boolean;
  onSelect?: (pharmacy: Pharmacy) => void;
}

/**
 * A pharmacy on the map. Open or closing: a capsule with the cross and the walking time.
 * Closed: a small unlit disc without a time. Hours unknown: a dashed cross.
 *
 * Each also holds the small sign the map itself draws for the pharmacies beyond the list
 * (mapSigns.ts). The map shows that in the marker's stead where markers would lie on top of
 * each other, by setting data-small on the element around it (lib/map/declutter.ts). The full
 * form keeps its box meanwhile (data-full), so that the map knows the room it would take.
 */
export function MapMarker({ pharmacy, distance, label, selected, nearest, onSelect }: Props) {
  const i18n = useI18n();
  const glyph = glyphFor(pharmacy.status);
  const lit = glyph === 'open' || glyph === 'soon';
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      className={cx(styles.marker, styles[glyph], selected && styles.selected, nearest && lit && styles.nearest)}
      onClick={() => onSelect?.(pharmacy)}
    >
      {lit ? (
        <span data-lit data-full className={cx(styles.capsule, 'tnum')}>
          <CrossGlyph state="mono" size={selected ? 17 : 15} />
          {travel(i18n, pharmacy, distance).primary.short}
        </span>
      ) : (
        <span data-full className={styles.disc}>
          <CrossGlyph state={glyph} size={selected ? 17 : 14} stroke={2.2} />
        </span>
      )}
      <span className={styles.sign}>{lit ? <CrossGlyph state="mono" size={11} /> : <CrossGlyph state={glyph} size={10} stroke={2.6} />}</span>
    </button>
  );
}

/**
 * You are here: cobalt dot, white ring, accuracy halo. The halo's width is `--halo`, which
 * the map sets from the accuracy the device reports; `approximate` is for where no map does.
 */
export function YouAreHere({ approximate }: { approximate?: boolean }) {
  return (
    <span aria-hidden="true" className={cx(styles.you, approximate && styles.approximate)}>
      <span className={styles.halo} />
      <span className={styles.dot} />
    </span>
  );
}

/** The halo alone: on the map it lies under every marker, so that it never dims one. */
export function YouHalo() {
  return (
    <span aria-hidden="true" className={styles.you}>
      <span className={styles.halo} />
    </span>
  );
}

/** The dot alone: on the map it stands above the unlit markers and under the lit ones. */
export function YouDot() {
  return (
    <span aria-hidden="true" className={styles.you}>
      <span className={styles.dot} />
    </span>
  );
}
