import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { everyPair, guideFor } from '@/data/countries';
import type { CardPhrases, CardVariant } from '@/lib/types';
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
});
