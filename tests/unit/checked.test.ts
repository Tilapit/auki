import { describe, expect, it } from 'vitest';
import { checkedHours, KAMPPI, MONDAY_EVENING } from '@/lib/fixtures/tiles';
import { helsinki } from '@/lib/fixtures/helsinki';
import { inMonth } from '@/lib/format';
import { distanceMeters } from '@/lib/geo';
import { toPharmacy } from '@/lib/live';
import { checkedLongAgo } from '@/lib/status';
import type { OpenStatus } from '@/lib/types';

/** Old hours, said plainly (DESIGN-LOG.md 28 Nov 2026): the rule, the month it names, and the live path. */

const NBSP = '\u00A0';

const OPEN: OpenStatus = { kind: 'open', closes: '18:00' };

describe('checkedLongAgo', () => {
  it('holds a check for exactly a year, and says so from the day after', () => {
    expect(checkedLongAgo('2025-11-28', OPEN, '2026-11-28')).toBe(false);
    expect(checkedLongAgo('2025-11-27', OPEN, '2026-11-28')).toBe(true);
    expect(checkedLongAgo('2024-06-04', OPEN, '2026-11-28')).toBe(true);
    expect(checkedLongAgo('2026-03-12', OPEN, '2026-11-28')).toBe(false);
  });

  it('counts the year across a leap day without a date that is not one', () => {
    expect(checkedLongAgo('2024-02-29', OPEN, '2025-02-28')).toBe(false);
    expect(checkedLongAgo('2024-02-29', OPEN, '2025-03-01')).toBe(true);
  });

  it('says nothing without a check date, or with one that is no date', () => {
    expect(checkedLongAgo(undefined, OPEN, '2026-11-28')).toBe(false);
    expect(checkedLongAgo('', OPEN, '2026-11-28')).toBe(false);
    for (const bad of ['2024-06', '2024', '2023-02-30', '2024-13-01', '04.06.2024', 'yes', '0024-06-04', '2024-6-4']) {
      expect(checkedLongAgo(bad, OPEN, '2026-11-28')).toBe(false);
    }
  });

  it('says nothing of a check after the day of the status', () => {
    expect(checkedLongAgo('2027-01-01', OPEN, '2026-11-28')).toBe(false);
    expect(checkedLongAgo('9999-12-31', OPEN, '2026-11-28')).toBe(false);
  });

  it('stands on every status read from hours, and on none of the others', () => {
    const read: OpenStatus[] = [OPEN, { kind: 'soon', closes: '21:00' }, { kind: 'open24' }, { kind: 'closed' }, { kind: 'closed', opens: { day: 'tomorrow', time: '09:00' } }];
    for (const status of read) expect(checkedLongAgo('2023-09-13', status, '2026-11-28')).toBe(true);
    const unread: OpenStatus[] = [{ kind: 'missing' }, { kind: 'unparseable', raw: 'soita' }, { kind: 'uncertain', raw: 'kesällä lyhyemmin' }, { kind: 'stale' }];
    for (const status of unread) expect(checkedLongAgo('2023-09-13', status, '2026-11-28')).toBe(false);
  });
});

describe('inMonth', () => {
  it('puts the month in the inessive in Finnish, for every month', () => {
    const months = ['tammikuussa', 'helmikuussa', 'maaliskuussa', 'huhtikuussa', 'toukokuussa', 'kesäkuussa', 'heinäkuussa', 'elokuussa', 'syyskuussa', 'lokakuussa', 'marraskuussa', 'joulukuussa'];
    months.forEach((month, index) => expect(inMonth('fi', `2024-${String(index + 1).padStart(2, '0')}-15`)).toBe(`${month}${NBSP}2024`));
  });

  it('names the month and the year in English, the sentence has its own "in"', () => {
    expect(inMonth('en', '2024-06-04')).toBe(`June${NBSP}2024`);
    expect(inMonth('en', '2023-09-13')).toBe(`September${NBSP}2023`);
    expect(inMonth('en', '2024-01-31')).toBe(`January${NBSP}2024`);
  });

  it('reads the month from the date alone, whatever the time zone', () => {
    expect(inMonth('fi', '2024-06-01')).toBe(`kesäkuussa${NBSP}2024`);
    expect(inMonth('fi', '2024-06-30')).toBe(`kesäkuussa${NBSP}2024`);
  });
});

describe('the live path', () => {
  const at = (id: string, now = MONDAY_EVENING) => {
    const pharmacy = checkedHours.find((p) => p.id === id)!;
    return toPharmacy({ pharmacy, meters: distanceMeters(KAMPPI, pharmacy) }, now, 'Europe/Helsinki');
  };

  it('marks hours checked over a year before the moment of the status, and only those', () => {
    expect(at('n501').checkedLongAgo).toBe(true);
    expect(at('n501').checkDate).toBe('2024-06-04');
    expect(at('n502').checkedLongAgo).toBeUndefined();
    // Closed for the night: the status still rests on the hours.
    expect(at('n503').status.kind).toBe('closed');
    expect(at('n503').checkedLongAgo).toBe(true);
    // No hours to doubt.
    expect(at('n504').status.kind).toBe('missing');
    expect(at('n504').checkedLongAgo).toBeUndefined();
  });

  it('takes the day from the moment of the status, on the pharmacy\'s calendar', () => {
    const pharmacy = { ...checkedHours[0], checkDate: '2025-11-23' };
    const found = { pharmacy, meters: 100 };
    // Monday 23 November 2026 at 20.41 in Helsinki: exactly a year.
    expect(toPharmacy(found, MONDAY_EVENING, 'Europe/Helsinki').checkedLongAgo).toBeUndefined();
    // 00.10 on Tuesday in Helsinki, still Monday in UTC: a year and a day on the pharmacy's calendar.
    expect(toPharmacy(found, Date.parse('2026-11-23T22:10:00Z') / 1000, 'Europe/Helsinki').checkedLongAgo).toBe(true);
  });

  it('marks the Helsinki fixture by its own day, as the views show it', () => {
    const marked = helsinki.pharmacies.filter((p) => p.checkedLongAgo).map((p) => p.id);
    expect(marked).toEqual(['yliopiston']);
  });
});
