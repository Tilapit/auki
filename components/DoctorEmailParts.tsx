'use client';

/**
 * "A doctor can email the prescription to this pharmacy": the data and what draws it, in one
 * file that arrives when a pharmacy's details need it (lib/doctorEmail.ts). Nothing else
 * imports this file.
 *
 * The caveat is the research trip's result for a prescription emailed to a pharmacy in that
 * country (`doctorEmail` in data/countries/here.ts), under the label the prescription banner
 * gives every trip line: it was made with prescriptions from Finland, and it says where, when
 * and how many pharmacies. The copy button writes the address to the
 * clipboard and nothing else: no request, nothing kept.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HERE } from '@/data/countries/here';
import type { Locale } from '@/lib/i18n';
import { useI18n } from '@/lib/i18n/context';
import { DOCTOR_EMAIL } from '@/lib/i18n/doctorEmail';
import styles from './DoctorEmailParts.module.css';

type Text = Record<Locale, string>;

/** How long "Kopioitu" stays after a copy. */
const COPIED_FOR = 2000;

/** The trip's result for a prescription emailed to a pharmacy in this country, or undefined where there is none to show. */
export function doctorEmailField(code: string | undefined): Text | undefined {
  return HERE.find((entry) => entry.code === code)?.doctorEmail;
}

/**
 * The address as it is (`children`, the mailto link) with the copy button at the end of its
 * first line. After a copy the button says "Kopioitu" for a moment, and a polite live region
 * says it too: a name that changes is not read out where the focus stays.
 */
export function CopyAddress({ address, children }: { address: string; children: ReactNode }) {
  const words = DOCTOR_EMAIL[useI18n().locale];
  const shown = useRef<HTMLSpanElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_FOR);
    return () => clearTimeout(timer);
  }, [copied]);

  // Where the page may not write to the clipboard, the address is selected instead, for the device's own copy.
  const select = () => {
    const selection = window.getSelection();
    if (shown.current && selection) selection.selectAllChildren(shown.current);
  };
  const copy = () => {
    setCopied(false);
    if (!navigator.clipboard?.writeText) return select();
    navigator.clipboard.writeText(address).then(() => setCopied(true), select);
  };

  return (
    <span className={styles.line}>
      <span ref={shown} className={styles.address}>
        {children}
      </span>
      {/* Both words take the same place, so the address does not move when one gives way to the other. */}
      <button type="button" className={styles.copy} data-copied={copied || undefined} aria-label={copied ? words.copied : words.copyLabel} onClick={copy}>
        <span className={styles.word}>{words.copy}</span>
        <span className={styles.word}>{words.copied}</span>
      </button>
      <span role="status" className="visually-hidden">
        {copied ? words.copied : ''}
      </span>
    </span>
  );
}

/** The sentence and the trip's line, under the banner's label for every such line. */
export function DoctorEmailNote({ field }: { field: Text }) {
  const { t, locale } = useI18n();
  const words = DOCTOR_EMAIL[locale];
  return (
    <span className={styles.note} data-doctor-email>
      <span className={styles.sends}>{words.sends}</span>
      <span className={styles.field}>
        <span className={styles.fieldLabel}>{t.banner.field}</span> {field[locale]}
      </span>
    </span>
  );
}
