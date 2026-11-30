import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { everyPair, guideFor } from '@/data/countries';
import type { CardPhrases, CardVariant } from '@/lib/types';
import { DUTY } from '@/data/countries/duty';
import { DOCTOR_EMAIL_COUNTRIES } from '@/lib/doctorEmail';
import { DUTY_ROTATES } from '@/lib/duty';
import { handoffOf, type StockLink } from '@/lib/stock/provider';
import { AWAITING_AGREEMENT, PROVIDERS } from '@/lib/stock/providers';
import { OUT, buildGuidance, serialize } from '@/scripts/guidance';

type Export = ReturnType<typeof buildGuidance>;

/**
 * A pair read back from data/countries/guidance.json the way the iOS app reads it
 * (auki-ios, Auki/Core/Guidance.swift): the sentences from the tables, the card's lines put
 * together from the language's phrases and the home country's name in that language.
 */
function readBack(data: Export, home: string, here: string) {
  const known = data.homes.find((entry) => entry.code === home);
  const code = known ? known.code : data.other;
  const place = data.here.find((entry) => entry.code === here)!;
  const pair = data.pairs[code][here];
  const answer = (facts: Export['pairs'][string][string]['e']) => ({
    status: facts.status,
    text: data.texts[facts.text],
    notes: facts.notes.map((index) => data.notes[index]),
    sources: facts.sources,
  });
  const lines = (key: string, variant: CardVariant): string[] => {
    const language = data.phrases[key];
    const name = known ? data.names[key][known.code] : undefined;
    const from = name ? `${language.country}: ${name}.` : undefined;
    if (variant === 'ePrescription') {
      const [have, look, id] = language.ePrescription!;
      return [have, [look, from].filter(Boolean).join(' '), (known?.code === 'FI' && language.finnishId) || id];
    }
    if (variant === 'paper') {
      const [eea, other, ask] = language.paper;
      return [known?.eea ? eea : other, [from, ask].filter(Boolean).join(' ')];
    }
    return language.doctorSends!;
  };
  const language = data.phrases[place.language];
  const card: CardPhrases | undefined = pair.card && {
    lang: language.lang,
    reviewed: language.reviewed,
    variants: Object.fromEntries(pair.card.map((variant) => [variant, { local: lines(place.language, variant), english: lines('en', variant).join(' ') }])),
    pharmacist: { local: language.pharmacist, english: data.phrases.en.pharmacist },
  };
  return {
    home: code,
    here,
    ePrescription: answer(pair.e),
    paper: answer(pair.p),
    ...(place.field ? { field: place.field } : {}),
    inLanguage: place.inLanguage,
    ...(card ? { card } : {}),
  };
}

/**
 * data/countries/guidance.json is what the iOS app shows in the "Resepti kotimaasta?" banner
 * and on the counter card. It is written from data/countries/ by `npm run guidance`. If the
 * data or the sentences change, this fails until the file has been written again.
 */
describe('the guidance exported for the iOS app', () => {
  const data = buildGuidance();

  it('is what data/countries/ says today', () => {
    expect(fs.existsSync(OUT), 'data/countries/guidance.json is missing: run "npm run guidance"').toBe(true);
    expect(fs.readFileSync(OUT, 'utf8'), 'data/countries/guidance.json is out of date: run "npm run guidance"').toBe(serialize(data));
  });

  it('gives back, for every pair, what guideFor gives', () => {
    for (const { home, here } of everyPair()) expect(readBack(data, home, here), `${home} → ${here}`).toEqual(guideFor(home, here));
  });

  it('answers a home country the list does not have as one outside it', () => {
    expect(readBack(data, 'US', 'EE')).toEqual(guideFor('US', 'EE'));
    expect(readBack(data, 'US', 'FI').paper.text.en).toBe('A prescription written outside the EU, the EEA and Switzerland is not accepted in Finland.');
  });

  it('has the date of every source and a reviewed flag for every language of the card', () => {
    for (const source of Object.values(data.sources)) expect(source.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    for (const language of Object.values(data.phrases)) expect(typeof language.reviewed).toBe('boolean');
  });

  describe('details: what a pharmacy\'s details show by its country', () => {
    const { medicine, duty, doctorEmail } = data.details;

    it('has every stock search the live app hands over to, and none that waits for an agreement', () => {
      expect(Object.keys(medicine.providers).sort()).toEqual(PROVIDERS.map((provider) => provider.country).sort());
      for (const waiting of AWAITING_AGREEMENT) expect(medicine.providers[waiting.country]).toBeUndefined();
    });

    it('gives, from the link written out as data, the address each provider\'s own hand-off gives', () => {
      const names = [undefined, '', 'Burana', '  Pänädöl   forte ', 'a&b=c?d#e'];
      for (const provider of PROVIDERS) {
        const exported = medicine.providers[provider.country];
        const fromData = handoffOf(exported.link as StockLink);
        for (const name of names) expect(fromData({ medicine: name }), `${provider.country} ${name}`).toEqual(provider.handoff({ medicine: name }));
        // Every address is on one of the provider's hosts, and a provider that takes no name has no search page.
        expect(exported.hosts).toContain(new URL(exported.link.plain).host);
        expect('search' in exported.link).toBe(provider.takesMedicine);
        expect((exported.texts as { open: { fi: string; en: string } }).open.fi).toMatch(/^Avaa /);
      }
    });

    it('has every country with a duty entry, and the ones where pharmacies take turns are the web\'s own list', () => {
      expect(Object.keys(duty.countries).sort()).toEqual(DUTY.map((entry) => entry.code).sort());
      const rotating = Object.entries(duty.countries).filter(([, entry]) => entry.kind === 'rotating').map(([code]) => code);
      expect(rotating.sort()).toEqual([...DUTY_ROTATES].sort());
      for (const entry of Object.values(duty.countries)) expect(entry.source.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(duty.texts.why.fi).toBe('{country}: apteekit päivystävät vuorotellen, kun muut ovat kiinni. Vuoro ei näy näissä aukioloajoissa.');
      expect(duty.texts.call.en).toBe('Call {number}');
    });

    it('has the trip\'s email result for exactly the countries where the line is shown', () => {
      expect(Object.keys(doctorEmail.countries).sort()).toEqual([...DOCTOR_EMAIL_COUNTRIES].sort());
      expect(doctorEmail.texts.sends.fi).toBe('Lääkäri voi lähettää reseptin tähän apteekkiin sähköpostilla, jos apteekki hyväksyy sen.');
      expect(doctorEmail.texts.field.fi).toBe('Suomalaisella reseptillä.');
    });
  });
});
