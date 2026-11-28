'use client';

import { useI18n } from '@/lib/i18n/context';
import { rich } from '@/lib/i18n/rich';
import { isOpenNow } from '@/lib/status';
import type { Pharmacy } from '@/lib/types';
import { cx } from './cx';
import styles from './HoursChecked.module.css';

interface Props {
  pharmacy: Pharmacy;
  /**
   * 'card': a section of the card's own column, pulled up to the status or the timeline above it.
   * 'block': a line inside a block, right under the status: the late warning, a pharmacy's details.
   */
  place: 'card' | 'block';
}

/**
 * Old hours, said plainly (DESIGN-LOG.md 28 Nov 2026): where the hours were last checked more
 * than a year ago, one quiet line next to the status says when, and while the pharmacy is open,
 * where there is a number, the call is one tap away: a call to a closed door has no one to answer
 * it (Janne, 28 Nov 2026). The status itself, the ranking and ehditkö stay as they are. Nothing
 * where the check is recent, where no check date is known, or where the hours weren't read
 * (`checkedLongAgo` in lib/status.ts).
 */
export function HoursChecked({ pharmacy, place }: Props) {
  const { t, f } = useI18n();
  if (!pharmacy.checkedLongAgo || !pharmacy.checkDate) return null;
  const month = <time dateTime={pharmacy.checkDate.slice(0, 7)}>{f.inMonth(pharmacy.checkDate)}</time>;
  return (
    <p className={cx(styles.line, styles[place])} data-checked>
      {rich(t.status.checked, { month })}
      {pharmacy.phone && isOpenNow(pharmacy.status) && (
        <>
          {' '}
          {/* Its name is its words: the sentence before it says why, the button row says whom. */}
          <a href={`tel:${pharmacy.phone.replace(/\s/g, '')}`}>{t.status.checkedCall}</a>
        </>
      )}
    </p>
  );
}
