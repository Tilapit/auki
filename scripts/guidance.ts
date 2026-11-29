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
 * tests/unit/guidance.export.test.ts fails when this file and data/countries/ disagree, and
 * reads every pair back from it to check that it gives what guideFor gives.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import type { CardVariant } from '../lib/types';
import { HERE, HOMES, OTHER, PHRASES, REQUIRED, SOURCES, countryName, everyPair, guideFor, homesFor, inEea, type Note } from '../data/countries/index.ts';

type Text = { fi: string; en: string };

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

export function buildGuidance() {
  const texts = table<Text>();
  const notes = table<Note>();
  const answer = (facts: { status: string; text: Text; notes: Note[]; sources: string[] }): ExportAnswer => ({
    status: facts.status,
    text: texts.place({ fi: facts.text.fi, en: facts.text.en }),
    notes: facts.notes.map((note) => notes.place({ text: { fi: note.text.fi, en: note.text.en }, source: note.source })),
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
      'Texts are {fi, en}. pairs[home][here].e is the electronic prescription, .p the paper one; text and notes are places in texts and notes. ' +
      'card lists the counter card\'s formats for the pair, in the order the card offers them; without it there is no card. ' +
      `A home country the list does not have is "${OTHER}". There is nothing to say at home, nor in a country "here" does not list.`,
    other: OTHER,
    homes: HOMES.map((entry) => ({ code: entry.code, eea: inEea(entry.code), name: entry.name, inCountry: entry.inCountry })),
    order: { fi: homesFor('fi').map((entry) => entry.code), en: homesFor('en').map((entry) => entry.code) },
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
  };
}

export const serialize = (value: unknown): string => `${JSON.stringify(value, null, 1)}\n`;

export const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), '../data/countries/guidance.json');

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(OUT, serialize(buildGuidance()));
  console.log(path.relative(process.cwd(), OUT), `${(fs.statSync(OUT).size / 1024).toFixed(1)} KB`);
}
