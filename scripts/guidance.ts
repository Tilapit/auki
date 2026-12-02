/**
 * Writes data/countries/guidance.json (`npm run guidance`): what the "Resepti kotimaasta?"
 * banner and the counter card need, taken from data/countries/ and nothing else, as one JSON
 * file for the iOS app (Tilapit/auki-ios copies it into its Shared/ folder).
 *
 * The answers are written out as the web shows them, pair by pair and format by format, so
 * that the other app has no sentence of its own to build and the Finnish stays the web's. A
 * sentence or a note that many pairs share is written once, in a table, and the pairs point
 * to it by its place there.
 *
 * - `homes`: the countries a prescription can be from, and `order`, the list as a reader of
 *   each language picks from it (homesFor).
 * - `here`: the countries one can be in, with the research trip's result in each (`field`:
 *   sample size, month and city, made with prescriptions from Finland).
 * - `sources`: every page the answers rest on, with the date the page shows and the day it was read.
 * - `pairs[home][here]`: the two answers, `e` for the electronic prescription and `p` for the
 *   paper one, each with its status, its sentence, its notes and its sources; and `card`, the
 *   counter card's formats for the pair, left out where the web shows no card.
 * - `phrases`: the counter card's lines by language, each language with its `reviewed` flag;
 *   `names`: each home country's name in each of those languages, as the web's browser
 *   gives it (Intl.DisplayNames), for the card's "Riik: Soome." line.
 *
 * - `details`: what a pharmacy's details show beyond OpenStreetMap's facts, country by country:
 *   - `medicine`: the countries' own stock searches the app hands over to (lib/stock/providers.ts,
 *     the live ones only), each with its `link` as data and its texts, and the dialog's own texts;
 *   - `duty`: where pharmacies take turns out of hours, the country's lookup, its number and
 *     its source (data/countries/duty.ts), and the lookup's texts;
 *   - `doctorEmail`: the research trip's result for a prescription emailed to a pharmacy, in
 *     the countries where the line is shown (data/countries/here.ts), and the line's texts.
 *   Slots in braces are filled by the app: {site}, {phone}, {date}, {country}, {number}, {by},
 *   {checked}, {pharmacy}, and the Finnish site's own words {price}, {button}, {column}, {yes}, {no}.
 *
 * tests/unit/guidance.export.test.ts fails when this file and data/countries/ disagree, and
 * reads every pair back from it to check that it gives what guideFor gives.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { CardVariant } from '../lib/types';
import { HERE, HOMES, OTHER, PHRASES, REQUIRED, SOURCES, countryName, everyPair, guideFor, homesFor, inEea, type Note } from '../data/countries/index.ts';
import { DUTY } from '../data/countries/duty.ts';
import { DOCTOR_EMAIL } from '../lib/i18n/doctorEmail.ts';
import en from '../lib/i18n/en.ts';
import fi from '../lib/i18n/fi.ts';
import sv from '../lib/i18n/sv.ts';
import { MEDICINE_MAX_LENGTH } from '../lib/stock/provider.ts';
import { PROVIDERS } from '../lib/stock/providers.ts';

type Text = { fi: string; sv: string; en: string };

/** The card's formats in the order the card offers them (components/CounterCard.tsx). */
export const CARD_ORDER: CardVariant[] = ['ePrescription', 'paper', 'doctorSends'];

export interface ExportAnswer {
  status: string;
  /** A place in `texts`. */
  text: number;
  /** Places in `notes`. */
  notes: number[];
  sources: string[];
}

export interface ExportPair {
  e: ExportAnswer;
  p: ExportAnswer;
  card?: CardVariant[];
}

/** Hands out a place in a table, the same place for the same value. */
function table<T>(): { rows: T[]; place: (value: T) => number } {
  const rows: T[] = [];
  const seen = new Map<string, number>();
  return {
    rows,
    place(value) {
      const key = JSON.stringify(value);
      let index = seen.get(key);
      if (index === undefined) {
        index = rows.length;
        rows.push(value);
        seen.set(key, index);
      }
      return index;
    },
  };
}

/** Every language of one text of lib/i18n, picked the same way from each. */
const both = <T>(pick: (t: typeof fi) => T): { fi: T; sv: T; en: T } => ({ fi: pick(fi), sv: pick(sv as typeof fi), en: pick(en as typeof fi) });

/** Every string of a service's texts in every language: { intro: {fi, sv, en}, steps: { lead: {fi, sv, en}, … }, … }. */
function paired(a: unknown, b: unknown, c: unknown): unknown {
  if (typeof a === 'string') return { fi: a, sv: b as string, en: c as string };
  return Object.fromEntries(
    Object.entries(a as Record<string, unknown>).map(([key, value]) => [key, paired(value, (b as Record<string, unknown>)[key], (c as Record<string, unknown>)[key])]),
  );
}

/**
 * What a pharmacy's details show beyond OpenStreetMap's facts: the medicine hand-off, the duty
 * lookup and the doctor's email line, each with its data and its texts. Only what the live
 * web app offers: a provider that waits for an agreement is not here.
 */
export function buildDetails() {
  const services = fi.medicine.services as Record<string, unknown>;
  const servicesSv = sv.medicine.services as Record<string, unknown>;
  const servicesEn = en.medicine.services as Record<string, unknown>;
  return {
    medicine: {
      maxLength: MEDICINE_MAX_LENGTH,
      texts: {
        title: both((t) => t.medicine.title),
        short: both((t) => t.medicine.short),
        label: both((t) => t.medicine.label),
        sent: both((t) => t.medicine.sent),
        nothingSent: both((t) => t.medicine.nothingSent),
        confirm: both((t) => t.medicine.confirm),
        confirmCall: both((t) => t.medicine.confirmCall),
        coverage: {
          most: both((t) => t.medicine.coverage.most),
          some: both((t) => t.medicine.coverage.some),
          chain: both((t) => t.medicine.coverage.chain),
        },
      },
      providers: Object.fromEntries(
        PROVIDERS.map((provider) => [
          provider.country,
          {
            id: provider.id,
            hosts: provider.hosts,
            channel: provider.channel,
            ...(provider.coverage ? { coverage: provider.coverage } : {}),
            takesMedicine: provider.takesMedicine,
            link: provider.link,
            checked: provider.checked,
            texts: paired(services[provider.id], servicesSv[provider.id], servicesEn[provider.id]),
          },
        ]),
      ),
    },
    duty: {
      texts: {
        title: both((t) => t.duty.title),
        why: both((t) => t.duty.why('{country}')),
        find: both((t) => t.duty.find),
        regions: both((t) => t.duty.regions),
        call: both((t) => t.duty.call('{number}')),
        callSub: both((t) => t.duty.callSub),
        turns: both((t) => t.duty.turns),
        door: both((t) => t.duty.door),
        source: both((t) => t.duty.source),
      },
      countries: Object.fromEntries(DUTY.map(({ code, ...duty }) => [code, duty])),
    },
    doctorEmail: {
      texts: {
        sends: { fi: DOCTOR_EMAIL.fi.sends, sv: DOCTOR_EMAIL.sv.sends, en: DOCTOR_EMAIL.en.sends },
        copy: { fi: DOCTOR_EMAIL.fi.copy, sv: DOCTOR_EMAIL.sv.copy, en: DOCTOR_EMAIL.en.copy },
        copyLabel: { fi: DOCTOR_EMAIL.fi.copyLabel, sv: DOCTOR_EMAIL.sv.copyLabel, en: DOCTOR_EMAIL.en.copyLabel },
        copied: { fi: DOCTOR_EMAIL.fi.copied, sv: DOCTOR_EMAIL.sv.copied, en: DOCTOR_EMAIL.en.copied },
        /** The label every line of the research trip stands under: it was made with prescriptions from Finland. */
        field: both((t) => t.banner.field),
      },
      countries: Object.fromEntries(HERE.flatMap((place) => (place.doctorEmail ? [[place.code, place.doctorEmail]] : []))),
    },
  };
}

export function buildGuidance() {
  const texts = table<Text>();
  const notes = table<Note>();
  const answer = (facts: { status: string; text: Text; notes: Note[]; sources: string[] }): ExportAnswer => ({
    status: facts.status,
    text: texts.place({ fi: facts.text.fi, sv: facts.text.sv, en: facts.text.en }),
    notes: facts.notes.map((note) => notes.place({ text: { fi: note.text.fi, sv: note.text.sv, en: note.text.en }, source: note.source })),
    sources: facts.sources,
  });

  const pairs: Record<string, Record<string, ExportPair>> = {};
  for (const { home, here } of everyPair()) {
    const guide = guideFor(home, here);
    if (!guide) throw new Error(`no guidance for ${home} → ${here}`);
    const card = guide.card && CARD_ORDER.filter((variant) => guide.card!.variants[variant]);
    (pairs[home] ??= {})[here] = { e: answer(guide.ePrescription), p: answer(guide.paper), ...(card ? { card } : {}) };
  }

  const languages = Object.keys(PHRASES).sort();
  return {
    about:
      'Written by scripts/guidance.ts in Tilapit/auki from data/countries/ (npm run guidance). Do not edit: change data/countries/ and run it again. ' +
      'Texts are {fi, sv, en}. pairs[home][here].e is the electronic prescription, .p the paper one; text and notes are places in texts and notes. ' +
      'card lists the counter card\'s formats for the pair, in the order the card offers them; without it there is no card. ' +
      `A home country the list does not have is "${OTHER}". There is nothing to say at home, nor in a country "here" does not list. ` +
      'details is what a pharmacy\'s details show by its country: medicine.providers (the stock search to hand over to, with link.search?parameter=<the name, as encodeURIComponent writes it> or link.plain), ' +
      'duty.countries (how pharmacies cover the hours when others are closed, and where the one on duty is found) and doctorEmail.countries (the research trip\'s result for an emailed prescription). ' +
      'A country without an entry gets nothing. Slots in braces are filled by the app.',
    other: OTHER,
    homes: HOMES.map((entry) => ({ code: entry.code, eea: inEea(entry.code), name: entry.name, inCountry: entry.inCountry })),
    order: { fi: homesFor('fi').map((entry) => entry.code), sv: homesFor('sv').map((entry) => entry.code), en: homesFor('en').map((entry) => entry.code) },
    here: HERE.map((place) => ({
      code: place.code,
      inCountry: place.inCountry,
      inLanguage: place.inLanguage,
      language: place.language,
      ...(place.doctorSends ? { doctorSends: true } : {}),
      ...(place.field ? { field: place.field } : {}),
    })),
    sources: SOURCES,
    required: REQUIRED,
    texts: texts.rows,
    notes: notes.rows,
    pairs,
    phrases: Object.fromEntries(languages.map((key) => [key, PHRASES[key]])),
    names: Object.fromEntries(
      languages.map((key) => [key, Object.fromEntries(HOMES.flatMap((entry) => {
        const name = countryName(entry.code, PHRASES[key].lang);
        return name ? [[entry.code, name]] : [];
      }))]),
    ),
    details: buildDetails(),
  };
}

export const serialize = (value: unknown): string => `${JSON.stringify(value, null, 1)}\n`;

export const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '../data/countries/guidance.json');

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(OUT, serialize(buildGuidance()));
  console.log(path.relative(process.cwd(), OUT), `${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
}
