import type { Locale } from './i18n';

const INTL: Record<Locale, string> = { fi: 'fi-FI', sv: 'sv-FI', en: 'en-GB' };

/**
 * Finnish and the Swedish of Finland write times and dates the same way: "20.45", "22.11.2026",
 * a decimal comma, ranges with an en dash and no spaces. English is the one that differs.
 */
const nordic = (locale: Locale) => locale !== 'en';

/** The word before a time of day: "klo 21" / "kl. 21". The space after it doesn't break. */
const AT: Record<Exclude<Locale, 'en'>, string> = { fi: `klo\u00A0`, sv: `kl.\u00A0` };

const NBSP = '\u00A0';

/** A number never parts from its unit at a line break: "3 min", "220 m", "1,1 km". */
const glue = (text: string) => text.replace(/(\d)\s+(?=\p{L})/gu, `$1${NBSP}`);

function wallToDate(wall: string): Date {
  const [h, m] = wall.split(':').map(Number);
  return new Date(Date.UTC(2026, 0, 1, h % 24, m));
}

const isMidnightEnd = (wall: string) => wall === '24:00';

/**
 * The numbers of a date or a time in Swedish, by `Intl` in sv-FI. Only the numbers: how sv-FI
 * joins them is not the same in every browser (CI's WebKit on Linux writes "21/11" and "3:25",
 * Sweden's forms, where Chromium and Safari write "21.11" and "3.25"), and the copy rules say
 * Finland's forms. So the rules join them here.
 */
function swedishNumbers(options: Intl.DateTimeFormatOptions, date: Date) {
  const found = { day: 0, month: 0, year: 0, hour: 0, minute: 0 };
  for (const part of new Intl.DateTimeFormat(INTL.sv, options).formatToParts(date)) {
    if (part.type in found) found[part.type as keyof typeof found] = Number(part.value);
  }
  return found;
}

const swedishTime = (date: Date, timeZone?: string) => {
  const { hour, minute } = swedishNumbers({ hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }, date);
  return `${hour}.${String(minute).padStart(2, '0')}`;
};

/** Full clock time for places where two times are compared: "20.44" / "20:44". Swedish as Finnish. */
export function clock(locale: Locale, wall: string): string {
  // Closing at midnight reads as the end of the day: "8.00–24.00", not "8.00–0.00".
  if (isMidnightEnd(wall)) return nordic(locale) ? '24.00' : '24:00';
  if (locale === 'sv') return swedishTime(wallToDate(wall), 'UTC');
  return new Intl.DateTimeFormat(INTL[locale], {
    hour: nordic(locale) ? 'numeric' : '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'UTC',
  }).format(wallToDate(wall));
}

/** Time for status lines: "klo 21", "klo 20.45" / "kl. 21", "kl. 20.45" / "21:00", "midnight". The space after "klo" and "kl." doesn't break. */
export function clockShort(locale: Locale, wall: string): string {
  if (locale === 'en') return isMidnightEnd(wall) ? 'midnight' : clock(locale, wall);
  const [h, m] = wall.split(':').map(Number);
  return m === 0 ? `${AT[locale]}${h}` : `${AT[locale]}${clock(locale, wall)}`;
}

/** Hour range without minutes when both are whole hours: "8–10". */
export function hourRange(locale: Locale, from: string, to: string): string {
  const whole = (w: string) => w.endsWith(':00');
  if (whole(from) && whole(to)) return `${Number(from.split(':')[0])}–${Number(to.split(':')[0])}`;
  return `${clock(locale, from)}–${clock(locale, to)}`;
}

/** 0–994 m to the nearest 10 m, from there on kilometres with one decimal. */
export function distance(locale: Locale, meters: number, long = false): string {
  const rounded = Math.round(meters / 10) * 10;
  const km = rounded >= 1000;
  return glue(
    new Intl.NumberFormat(INTL[locale], {
      style: 'unit',
      unit: km ? 'kilometer' : 'meter',
      unitDisplay: long ? 'long' : 'short',
      minimumFractionDigits: km ? 1 : 0,
      maximumFractionDigits: km ? 1 : 0,
    }).format(km ? rounded / 1000 : rounded),
  );
}

export function minutes(locale: Locale, value: number, long = false): string {
  // en-GB abbreviates to "3 mins"; the copy uses "3 min" in every language.
  if (locale === 'en' && !long) return `${new Intl.NumberFormat(INTL.en).format(value)}${NBSP}min`;
  return glue(
    new Intl.NumberFormat(INTL[locale], {
      style: 'unit',
      unit: 'minute',
      unitDisplay: long ? 'long' : 'short',
    }).format(value),
  );
}

/** ISO date to "13.9.2023" (Finnish and Swedish) / "13 Sept 2023". */
export function date(locale: Locale, iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (locale === 'sv') {
    const { day, month, year } = swedishNumbers({ day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }, new Date(Date.UTC(y, m - 1, d)));
    return `${day}.${month}.${year}`;
  }
  return new Intl.DateTimeFormat(INTL[locale], {
    day: 'numeric',
    month: nordic(locale) ? 'numeric' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/**
 * The month of an ISO date as a sentence says when something was done in it: "kesäkuussa 2024" /
 * "June 2024". Finnish puts the "in" into the word (the inessive: every month's name ends in
 * "kuu", which takes "-ssa"); the English and the Swedish sentence have their own "in" and "i"
 * ("juni 2024"). The year never parts from its month at a line break.
 */
export function inMonth(locale: Locale, iso: string): string {
  const [y, m] = iso.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  // The month's name standing alone is the nominative, "kesäkuu" / "June"; in a Finnish date it would be "kesäkuuta".
  const month = new Intl.DateTimeFormat(INTL[locale], { month: 'long', timeZone: 'UTC' }).format(first);
  return locale === 'fi' ? `${month}ssa${NBSP}${y}` : `${month}${NBSP}${y}`;
}

/**
 * Two ISO dates as a range: "12.11.2026–26.11.2026" / "12 Nov 2026 – 26 Nov 2026", or the one
 * date when they are the same day. An en dash: without spaces in Finnish, where the dates have
 * none, and with them in English, where they do.
 */
export function dateRange(locale: Locale, from: string, to: string): string {
  if (from === to) return date(locale, from);
  return nordic(locale) ? `${date(locale, from)}–${date(locale, to)}` : `${date(locale, from)} – ${date(locale, to)}`;
}

/** The day an instant falls on, on the device's clock: "22.11." / "22.11" (Swedish, no full stop of its own) / "22 Nov". For "data fetched on …". */
export function dayOf(locale: Locale, epochSeconds: number, timeZone?: string): string {
  if (locale === 'sv') {
    const { day, month } = swedishNumbers({ day: 'numeric', month: 'numeric', timeZone }, new Date(epochSeconds * 1000));
    return `${day}.${month}`;
  }
  return new Intl.DateTimeFormat(INTL[locale], { day: 'numeric', month: nordic(locale) ? 'numeric' : 'short', timeZone }).format(new Date(epochSeconds * 1000));
}

/** A day and a time, for the data page: "22.11. klo 3.17" / "22.11 kl. 3.17" / "22 Nov, 03:17". */
export function dayAndTime(locale: Locale, epochSeconds: number, timeZone?: string): string {
  const date = new Date(epochSeconds * 1000);
  if (locale === 'sv') return `${dayOf(locale, epochSeconds, timeZone)} ${AT.sv}${swedishTime(date, timeZone)}`;
  const time = new Intl.DateTimeFormat(INTL[locale], { hour: nordic(locale) ? 'numeric' : '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(date);
  return locale === 'en' ? `${dayOf(locale, epochSeconds, timeZone)}, ${time}` : `${dayOf(locale, epochSeconds, timeZone)} ${AT[locale]}${time}`;
}

/** A share as a percentage: "79,3 %" / "79.3%". In a sentence, without the decimal: "18 %" / "18%". */
export function percent(locale: Locale, share: number, decimals = 1): string {
  return new Intl.NumberFormat(INTL[locale], { style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(share);
}

/** A count with the language's grouping: "13 489" / "13,489". */
export function count(locale: Locale, value: number): string {
  return new Intl.NumberFormat(INTL[locale]).format(value);
}

/** Names in a sentence: "Ranska ja Andorra" / "France and Andorra". */
export function list(locale: Locale, items: string[]): string {
  return new Intl.ListFormat(INTL[locale], { style: 'long', type: 'conjunction' }).format(items);
}

/** A country's name in the UI language, from its ISO code. */
export function countryName(locale: Locale, code: string): string {
  try {
    return new Intl.DisplayNames([INTL[locale]], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export interface Formatters {
  clock: (wall: string) => string;
  clockShort: (wall: string) => string;
  hourRange: (from: string, to: string) => string;
  distance: (meters: number, long?: boolean) => string;
  minutes: (value: number, long?: boolean) => string;
  date: (iso: string) => string;
  inMonth: (iso: string) => string;
  dateRange: (from: string, to: string) => string;
  dayOf: (epochSeconds: number) => string;
  /** On the device's clock, unless a zone is given. */
  dayAndTime: (epochSeconds: number, timeZone?: string) => string;
  percent: (share: number, decimals?: number) => string;
  count: (value: number) => string;
  list: (items: string[]) => string;
  countryName: (code: string) => string;
}

export function formatters(locale: Locale): Formatters {
  return {
    clock: (wall) => clock(locale, wall),
    clockShort: (wall) => clockShort(locale, wall),
    hourRange: (from, to) => hourRange(locale, from, to),
    distance: (meters, long) => distance(locale, meters, long),
    minutes: (value, long) => minutes(locale, value, long),
    date: (iso) => date(locale, iso),
    inMonth: (iso) => inMonth(locale, iso),
    dateRange: (from, to) => dateRange(locale, from, to),
    dayOf: (epochSeconds) => dayOf(locale, epochSeconds),
    dayAndTime: (epochSeconds, timeZone) => dayAndTime(locale, epochSeconds, timeZone),
    percent: (share, decimals) => percent(locale, share, decimals),
    count: (value) => count(locale, value),
    list: (items) => list(locale, items),
    countryName: (code) => countryName(locale, code),
  };
}
