import { describe, expect, it } from 'vitest';
import { doctorEmailField } from '@/components/DoctorEmailParts';
import { HERE } from '@/data/countries/here';
import { DOCTOR_SENDS, doctorEmailOf } from '@/lib/doctorEmail';
import { leipzigEmail } from '@/lib/fixtures/leipzig';
import { DOCTOR_EMAIL } from '@/lib/i18n/doctorEmail';
import en from '@/lib/i18n/en';
import fi from '@/lib/i18n/fi';

/**
 * "A doctor can email the prescription to this pharmacy" (PLAN.md section 5): only where the
 * pharmacy's own country is one where the trip saw a doctor's email accepted and has a line
 * for it, and only where OpenStreetMap has an email a mailto link can carry.
 */

describe('the countries where a doctor can email the prescription', () => {
  it('are the same in the first load and in the data: doctorSends, with a line from the trip', () => {
    expect([...DOCTOR_SENDS].sort()).toEqual(
      HERE.filter((here) => here.doctorSends && here.field)
        .map((here) => here.code)
        .sort(),
    );
  });

  it('have the trip\'s line in both languages, with its month and its count', () => {
    for (const code of DOCTOR_SENDS) {
      const field = doctorEmailField(code);
      expect(field, code).toBeDefined();
      expect(field!.fi, code).toMatch(/^Kokeiltu .+ 11\/2026/);
      expect(field!.en, code).toMatch(/^Tried in .+ 11\/2026/);
      expect(field!.fi + field!.en, code).toMatch(/\d/);
    }
  });

  it('do not include Finland, Sweden or a country the trip did not go to', () => {
    for (const code of ['FI', 'SE', 'EE', 'ES', 'FR', 'BE']) {
      expect(doctorEmailOf({ country: code, email: 'apteekki@example.fi' }), code).toBeUndefined();
      expect(doctorEmailField(code), code).toBeUndefined();
    }
  });
});

describe('the line in a pharmacy\'s details', () => {
  it('is there for a German pharmacy with an email, with the address alone', () => {
    expect(doctorEmailOf({ country: 'DE', email: 'apotheke@example.de' })).toBe('apotheke@example.de');
    // OpenStreetMap's value is free text: the first address, and nothing a link could pick up.
    expect(doctorEmailOf({ country: 'AT', email: 'apotheke@example.at; info@example.at' })).toBe('apotheke@example.at');
  });

  it('is not there without an email, or with one a mailto link cannot carry', () => {
    expect(doctorEmailOf({ country: 'DE' })).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: '' })).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: 'apotheke at example.de' })).toBeUndefined();
    expect(doctorEmailOf({ country: 'DE', email: 'a@example.de?cc=b@example.de' })).toBeUndefined();
  });

  it('is not there where the pharmacy\'s country is not known', () => {
    expect(doctorEmailOf({ email: 'apotheke@example.de' })).toBeUndefined();
  });

  it('is there in the view of /dev/states for the one with an email, and not for its neighbour', () => {
    const byId = (id: string) => leipzigEmail.pharmacies.find((pharmacy) => pharmacy.id === id)!;
    expect(doctorEmailOf(byId('n507'))).toBe('apotheke.bahnhof@example.de');
    expect(doctorEmailOf(byId('n503'))).toBeUndefined();
  });
});

describe('its words', () => {
  it('promise no more than that a doctor can send it, and name no one', () => {
    for (const text of [DOCTOR_EMAIL.fi.sends, DOCTOR_EMAIL.en.sends]) {
      expect(text).not.toMatch(/!|—|Treat|aina|always|varmasti|surely/i);
    }
    expect(DOCTOR_EMAIL.fi.sends).toMatch(/jos apteekki hyväksyy/);
    expect(DOCTOR_EMAIL.en.sends).toMatch(/if the pharmacy accepts/);
  });

  it('give the button a name that starts with its word (WCAG 2.5.3)', () => {
    for (const words of [DOCTOR_EMAIL.fi, DOCTOR_EMAIL.en]) expect(words.copyLabel.startsWith(words.copy)).toBe(true);
  });

  it('are not part of the first window\'s strings', () => {
    expect(JSON.stringify(fi)).not.toContain(DOCTOR_EMAIL.fi.sends);
    expect(JSON.stringify(en)).not.toContain(DOCTOR_EMAIL.en.sends);
  });
});
