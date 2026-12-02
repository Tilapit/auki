import { describe, expect, it } from 'vitest';
import { doctorEmailField } from '@/components/DoctorEmailParts';
import { HERE } from '@/data/countries/here';
import { DOCTOR_EMAIL_COUNTRIES, doctorEmailOf } from '@/lib/doctorEmail';
import { leipzigEmail } from '@/lib/fixtures/leipzig';
import { DOCTOR_EMAIL } from '@/lib/i18n/doctorEmail';
import en from '@/lib/i18n/en';
import fi from '@/lib/i18n/fi';
import sv from '@/lib/i18n/sv';

/**
 * "A doctor can email the prescription to this pharmacy" (PLAN.md section 5): only where the
 * pharmacy's own country is one where the trip has a result for a prescription emailed to the
 * pharmacy, only for a prescription from another country, and only where OpenStreetMap has an
 * email a mailto link can carry (Janne, 29 Nov 2026).
 */

describe('the countries where a doctor can email the prescription', () => {
  it('are the same in the first load and in the data', () => {
    expect([...DOCTOR_EMAIL_COUNTRIES].sort()).toEqual(
      HERE.filter((here) => here.doctorEmail)
        .map((here) => here.code)
        .sort(),
    );
  });

  it('are the eight where the trip saw an emailed prescription accepted', () => {
    expect([...DOCTOR_EMAIL_COUNTRIES].sort()).toEqual(['AT', 'CH', 'DE', 'HR', 'IT', 'PT', 'SI', 'SK']);
  });

  it('have the trip\'s result in every language, with its city, its month and a count', () => {
    for (const code of DOCTOR_EMAIL_COUNTRIES) {
      const field = doctorEmailField(code);
      expect(field, code).toBeDefined();
      expect(field!.fi, code).toMatch(/^Kokeiltu \S+ss[aä] 11\/2026/);
      expect(field!.en, code).toMatch(/^Tried in \S+, 11\/2026/);
      expect(field!.fi, code).toMatch(/\d+\/\d+ apteek|\d+ apteekkia/);
      expect(field!.en, code).toMatch(/\d+ of \d+|\d+ pharmacies/);
      expect(field!.fi + field!.en, code).toMatch(/sähköpost|email/);
      expect(field!.fi + field!.en, code).not.toMatch(/!|—|Treat/);
      // The same in Swedish: the place and the month first, the same numbers, and the email in words.
      expect(field!.sv, code).toMatch(/^Prövat i \S+ 11\/2026/);
      expect(field!.sv, code).toMatch(/\d+\/\d+ apotek|\d+ apotek/);
      expect(field!.sv.match(/\d+/g), code).toEqual(field!.fi.match(/\d+/g));
      expect(field!.sv, code).toMatch(/e-post/);
      expect(field!.sv, code).not.toMatch(/!|—|Treat/);
    }
  });

  it('do not include Denmark, Norway, Sweden, Finland or a country the trip did not go to', () => {
    for (const code of ['DK', 'NO', 'SE', 'FI', 'EE', 'ES', 'FR', 'BE']) {
      expect(doctorEmailOf({ country: code, email: 'apteekki@example.fi' }, 'FI' === code ? 'EE' : 'FI'), code).toBeUndefined();
      expect(doctorEmailField(code), code).toBeUndefined();
    }
  });
});

describe('the line in a pharmacy\'s details', () => {
  it('is there for a German pharmacy with an email, with the address alone', () => {
    expect(doctorEmailOf({ country: 'DE', email: 'apotheke@example.de' }, 'FI')).toBe('apotheke@example.de');
    // OpenStreetMap's value is free text: the first address, and nothing a link could pick up.
    expect(doctorEmailOf({ country: 'AT', email: 'apotheke@example.at; info@example.at' }, 'FI')).toBe('apotheke@example.at');
  });

  it('is there only for a prescription from another country, and one that is known', () => {
    const pharmacy = { country: 'DE', email: 'apotheke@example.de' };
    expect(doctorEmailOf(pharmacy, 'DE')).toBeUndefined();
    expect(doctorEmailOf(pharmacy, undefined)).toBeUndefined();
    expect(doctorEmailOf(pharmacy, 'AT')).toBe('apotheke@example.de');
    // A country outside the list (lib/home.ts's OTHER) is still another country.
    expect(doctorEmailOf(pharmacy, 'XX')).toBe('apotheke@example.de');
  });

  it('is not there without an email, or with one a mailto link cannot carry', () => {
    expect(doctorEmailOf({ country: 'DE' }, 'FI')).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: '' }, 'FI')).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: 'apotheke at example.de' }, 'FI')).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: 'a@example.de?cc=b@example.de' }, 'FI')).toBeUndefined();
  });

  it('is not there where the pharmacy\'s country is not known', () => {
    expect(doctorEmailOf({ email: 'apotheke@example.de' }, 'FI')).toBeUndefined();
  });

  it('is there in the view of /dev/states for the one with an email, and not for its neighbour', () => {
    const byId = (id: string) => leipzigEmail.pharmacies.find((pharmacy) => pharmacy.id === id)!;
    expect(doctorEmailOf(byId('n507'), leipzigEmail.home ?? undefined)).toBe('apotheke.bahnhof@example.de');
    expect(doctorEmailOf(byId('n503'), leipzigEmail.home ?? undefined)).toBeUndefined();
  });
});

describe('its words', () => {
  it('promise no more than that a doctor can send it, and name no one', () => {
    for (const text of [DOCTOR_EMAIL.fi.sends, DOCTOR_EMAIL.sv.sends, DOCTOR_EMAIL.en.sends]) {
      expect(text).not.toMatch(/!|—|Treat|aina|always|alltid|varmasti|surely|säkert/i);
    }
    expect(DOCTOR_EMAIL.fi.sends).toMatch(/jos apteekki hyväksyy/);
    expect(DOCTOR_EMAIL.en.sends).toMatch(/if the pharmacy accepts/);
    expect(DOCTOR_EMAIL.sv.sends).toMatch(/om apoteket godkänner/);
  });

  it('give the button a name that starts with its word (WCAG 2.5.3)', () => {
    for (const words of [DOCTOR_EMAIL.fi, DOCTOR_EMAIL.sv, DOCTOR_EMAIL.en]) expect(words.copyLabel.startsWith(words.copy)).toBe(true);
  });

  it('are not part of the first window\'s strings', () => {
    expect(JSON.stringify(fi)).not.toContain(DOCTOR_EMAIL.fi.sends);
    expect(JSON.stringify(en)).not.toContain(DOCTOR_EMAIL.en.sends);
    expect(JSON.stringify(sv)).not.toContain(DOCTOR_EMAIL.sv.sends);
  });
});
