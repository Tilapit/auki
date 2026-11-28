import type { Locale } from './index';

/**
 * The words of the line in a pharmacy's details where a doctor can email the prescription to it
 * (lib/doctorEmail.ts), Finnish first. In a file of their own, read only by the line's own file
 * (components/DoctorEmailParts.tsx): fi.ts and en.ts are part of the first window's JavaScript.
 *
 * The trip's line follows the sentence under the banner's label, `banner.field` in fi.ts. The
 * sentence promises no more than that line shows: a doctor can send it, if the pharmacy accepts
 * it. The copy rules of fi.ts hold here too.
 */
const fi = {
  sends: 'Lääkäri voi lähettää reseptin tähän apteekkiin sähköpostilla, jos apteekki hyväksyy sen.',
  copy: 'Kopioi',
  /** The button's name: its word first (WCAG 2.5.3). */
  copyLabel: 'Kopioi sähköpostiosoite',
  copied: 'Kopioitu',
};

const en: typeof fi = {
  sends: 'A doctor can email the prescription to this pharmacy, if the pharmacy accepts it.',
  copy: 'Copy',
  copyLabel: 'Copy email address',
  copied: 'Copied',
};

export const DOCTOR_EMAIL: Record<Locale, typeof fi> = { fi, en };
