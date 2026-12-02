/**
 * The prescription guidance as the app reads it (PLAN.md section 8): for a prescription from
 * one country (`home`) and a pharmacy in another (`here`), what the "Resepti kotimaasta?"
 * banner says and what the counter card shows.
 *
 * Every sentence a pair gets is one of a few, picked by what the official pages say
 * (eprescription.ts, paper.ts), with the two countries' names put in. Nothing is said about a
 * pair that no page speaks of, except that nothing was found.
 */

import type { Locale } from '../../lib/i18n';
import { date } from '../../lib/format.ts';
import type { CardPhrases, CardVariant } from '../../lib/types';
import { EXCHANGE, ePrescription, type EPrescription, type Note } from './eprescription.ts';
import { HERE, hereOf, type Here } from './here.ts';
import { HOMES, OTHER, homeOf, inEea } from './homes.ts';
import { paper, type PaperStatus } from './paper.ts';
import { cardFor } from './phrases.ts';
import { SOURCES, type Source, type SourceId } from './sources.ts';

export { EXCHANGE, NO_FOREIGN, NOT_ABROAD, ePrescription } from './eprescription.ts';
export type { Note } from './eprescription.ts';
export { HERE, hereOf } from './here.ts';
export { HOMES, OTHER, homeFromLanguages, homeOf, homesFor, inEea } from './homes.ts';
export { EVERYWHERE, REQUIRED, paper } from './paper.ts';
export { PHRASES, cardFor, countryName } from './phrases.ts';
export { SOURCES } from './sources.ts';
export type { Source, SourceId } from './sources.ts';

type Text = Record<Locale, string>;

export interface Guide {
  /** The country the prescription is from: one of HOMES, or OTHER. */
  home: string;
  /** The country of the pharmacy: one of HERE. */
  here: string;
  ePrescription: { status: EPrescription['status']; text: Text; notes: Note[]; sources: SourceId[] };
  paper: { status: PaperStatus; text: Text; notes: Note[]; sources: SourceId[] };
  /** The research trip's result in this country, made with prescriptions from Finland. */
  field?: Text;
  /** "latviaksi" / "in Latvian": the language of the counter card. */
  inLanguage: Text;
  /**
   * The card to show at the counter. Left out where it would have nothing to ask for: a pair
   * whose paper prescription an authority says is not accepted, with no other way offered.
   */
  card?: CardPhrases;
}

/** How a home country outside the list stands in a sentence. */
const ELSEWHERE: Text = { fi: 'EU:n ja Eta-alueen ulkopuolella', sv: 'utanför EU och EES', en: 'outside the EU and the EEA' };

function electronic(status: Exclude<EPrescription['status'], 'notListed'>, from: Text, to: Text): Text {
  switch (status) {
    case 'works':
      return { fi: `${from.fi} kirjoitettu sähköinen resepti käy ${to.fi}.`, sv: `Ett elektroniskt recept som skrivits ${from.sv} kan användas ${to.sv}.`, en: `An e-prescription written ${from.en} can be used ${to.en}.` };
    case 'notHere':
      return { fi: `Toisessa maassa kirjoitettu sähköinen resepti ei käy ${to.fi}.`, sv: `Ett elektroniskt recept som skrivits i ett annat land kan inte användas ${to.sv}.`, en: `An e-prescription written in another country cannot be used ${to.en}.` };
    case 'notAbroad':
      return { fi: `${from.fi} kirjoitettu sähköinen resepti ei käy ulkomailla.`, sv: `Ett elektroniskt recept som skrivits ${from.sv} kan inte användas utomlands.`, en: `An e-prescription written ${from.en} cannot be used abroad.` };
    case 'disagree':
      return {
        fi: `Maiden omat sivut kertovat eri tavoin, käykö ${from.fi} kirjoitettu sähköinen resepti ${to.fi}.`,
        sv: `Ländernas egna sidor säger olika om huruvida ett elektroniskt recept som skrivits ${from.sv} kan användas ${to.sv}.`,
        en: `The two countries’ own pages disagree on whether an e-prescription written ${from.en} can be used ${to.en}.`,
      };
    case 'unknown':
      return {
        fi: `Virallista tietoa siitä, käykö ${from.fi} kirjoitettu sähköinen resepti ${to.fi}, ei löytynyt. EU:n ohje on pyytää lääkäriltä myös paperinen resepti.`,
        sv: `Ingen officiell uppgift hittades om huruvida ett elektroniskt recept som skrivits ${from.sv} kan användas ${to.sv}. EU:s råd är att också be läkaren om ett pappersrecept.`,
        en: `No official statement was found on whether an e-prescription written ${from.en} can be used ${to.en}. The EU’s advice is to ask your doctor for a paper prescription as well.`,
      };
  }
}

/** Whose page a source is: its label up to the colon, "TEHIK (Viro)". */
const publisher = (source: SourceId, locale: Locale): string => SOURCES[source].label[locale].split(': ')[0];

/** "TEHIK (Viro), luettu 26.11.2026" / "TEHIK (Estland), läst 26.11.2026": whose list it is, with the page's own date where it shows one and the day it was read where it shows none. */
function listOf(source: SourceId): Text {
  const { updated, checked }: Source = SOURCES[source];
  return {
    fi: `${publisher(source, 'fi')}, ${updated ? `päivitetty ${date('fi', updated)}` : `luettu ${date('fi', checked)}`}`,
    sv: `${publisher(source, 'sv')}, ${updated ? `uppdaterad ${date('sv', updated)}` : `läst ${date('sv', checked)}`}`,
    en: `${publisher(source, 'en')}, ${updated ? `updated ${date('en', updated)}` : `read ${date('en', checked)}`}`,
  };
}

/** How a country stands as the last word of an English sentence: "Germany", "the Netherlands". */
const theCountry = (inCountry: Text): string => inCountry.en.replace(/^in /, '');

/** "Alankomaat" is a plural in Finnish, and so is its verb: "Alankomaat eivät ole luettelossa". Swedish needs no such care: "Nederländerna finns inte i förteckningen". */
const isNot = (code: string): string => (code === 'NL' ? 'eivät ole' : 'ei ole');

/**
 * A pair that a list of partners leaves out. Nobody has said that the e-prescription is
 * refused: a list was read and the country is not on it. So the answer is not "ei käy". It
 * says which list the country is missing from, whose list that is and its date, and where the
 * EU's rule covers the pair, that a paper prescription is the way that works.
 */
function notListed(home: string, here: string, names: { home?: Text; here: Text }, from: Text, to: Text, sources: SourceId[], onPaper: boolean): Text {
  // The home country's list of where its e-prescriptions are dispensed, read as current.
  const own = EXCHANGE[home] && !EXCHANGE[home].dated;
  const theirs = EXCHANGE[here] && !EXCHANGE[here].dated;
  const lists = sources.map(listOf);
  const found: Text =
    own && theirs
      ? {
          // Both lists, and this direction only: the other way round the same two countries may well be listed.
          fi: `Kummankaan maan luettelossa ei mainita, että ${from.fi} kirjoitettu sähköinen resepti kävisi ${to.fi}.`,
          sv: `Ingetdera landets förteckning nämner att ett elektroniskt recept som skrivits ${from.sv} skulle kunna användas ${to.sv}.`,
          en: `Neither country’s list says that an e-prescription written ${from.en} can be used ${to.en}.`,
        }
      : theirs
        ? names.home
          ? {
              fi: `${names.home.fi} ${isNot(home)} niiden maiden luettelossa, joiden sähköiset reseptit käyvät ${to.fi}.`,
              sv: `${names.home.sv} finns inte i förteckningen över de länder vars elektroniska recept kan användas ${to.sv}.`,
              en: `The list of countries whose e-prescriptions are dispensed ${to.en} does not include ${theCountry(from)}.`,
            }
          : {
              fi: `Niiden maiden luettelossa, joiden sähköiset reseptit käyvät ${to.fi}, ei ole maita EU:n ja Eta-alueen ulkopuolelta.`,
              sv: `Förteckningen över de länder vars elektroniska recept kan användas ${to.sv} har inga länder utanför EU och EES.`,
              en: `The list of countries whose e-prescriptions are dispensed ${to.en} has none from outside the EU and the EEA.`,
            }
        : {
            fi: `${names.here.fi} ${isNot(here)} niiden maiden luettelossa, joissa ${from.fi} kirjoitettu sähköinen resepti käy.`,
            sv: `${names.here.sv} finns inte i förteckningen över de länder där ett elektroniskt recept som skrivits ${from.sv} kan användas.`,
            en: `The list of countries where an e-prescription written ${from.en} can be used does not include ${theCountry(to)}.`,
          };
  const whose: Text = {
    fi: `${lists.length > 1 ? 'Luettelot' : 'Luettelo'}: ${lists.map((list) => list.fi).join('; ')}.`,
    sv: `${lists.length > 1 ? 'Förteckningar' : 'Förteckning'}: ${lists.map((list) => list.sv).join('; ')}.`,
    en: `${lists.length > 1 ? 'Lists' : 'List'}: ${lists.map((list) => list.en).join('; ')}.`,
  };
  const way: Text | undefined = onPaper ? { fi: 'Paperinen resepti käy EU:n säännön nojalla.', sv: 'Ett pappersrecept gäller enligt EU:s regel.', en: 'A paper prescription works under the EU’s rule.' } : undefined;
  return { fi: [found.fi, whose.fi, way?.fi].filter(Boolean).join(' '), sv: [found.sv, whose.sv, way?.sv].filter(Boolean).join(' '), en: [found.en, whose.en, way?.en].filter(Boolean).join(' ') };
}

function onPaper(status: PaperStatus, home: string, here: string, from: Text, to: Text): Text {
  switch (status) {
    case 'recognised':
      return { fi: `${from.fi} kirjoitettu paperinen resepti kelpaa ${to.fi}, kun siinä on vaaditut tiedot.`, sv: `Ett pappersrecept som skrivits ${from.sv} gäller ${to.sv} när det har de uppgifter som krävs.`, en: `A paper prescription written ${from.en} is valid ${to.en} when it has the required details.` };
    case 'accepted':
      return { fi: `${from.fi} kirjoitetulla paperisella reseptillä voi ostaa lääkkeitä ${to.fi}.`, sv: `Med ett pappersrecept som skrivits ${from.sv} kan man köpa läkemedel ${to.sv}.`, en: `A paper prescription written ${from.en} can be used to buy medicines ${to.en}.` };
    case 'notObliged':
      return here === 'CH'
        ? { fi: 'Sveitsin apteekkien ei tarvitse hyväksyä muissa maissa kirjoitettuja reseptejä.', sv: 'Apoteken i Schweiz behöver inte godkänna recept som skrivits i andra länder.', en: 'Pharmacies in Switzerland are not obliged to accept prescriptions written in other countries.' }
        : { fi: 'EU-maiden ei tarvitse hyväksyä Sveitsissä kirjoitettuja reseptejä.', sv: 'EU-länderna behöver inte godkänna recept som skrivits i Schweiz.', en: 'EU countries are not obliged to recognise prescriptions written in Switzerland.' };
    case 'refused':
      // Each in the words of the country's own authority: Sweden's speaks of the EEA, Finland's also takes Swiss prescriptions.
      return here === 'SE'
        ? { fi: 'EU- ja Eta-maiden ulkopuolella kirjoitettu resepti ei käy Ruotsissa.', sv: 'Ett recept som skrivits utanför EU- och EES-länderna kan inte användas i Sverige.', en: 'A prescription written outside the EU and the EEA is not accepted in Sweden.' }
        : { fi: 'EU- ja Eta-maiden sekä Sveitsin ulkopuolella kirjoitettu resepti ei käy Suomessa.', sv: 'Ett recept som skrivits utanför EU- och EES-länderna och Schweiz kan inte användas i Finland.', en: 'A prescription written outside the EU, the EEA and Switzerland is not accepted in Finland.' };
    case 'unknown':
      return {
        fi: `EU:n sääntö toisessa maassa kirjoitetuista resepteistä koskee EU- ja Eta-maiden reseptejä. Virallista tietoa siitä, käykö ${from.fi} kirjoitettu resepti ${to.fi}, ei löytynyt.`,
        sv: `EU:s regel om recept som skrivits i ett annat land gäller recept från EU- och EES-länderna. Ingen officiell uppgift hittades om huruvida ett recept som skrivits ${from.sv} kan användas ${to.sv}.`,
        en: `The EU’s rule on prescriptions from another country covers those written in EU and EEA countries. No official statement was found on whether a prescription written ${from.en} is accepted ${to.en}.`,
      };
  }
}

/**
 * The card's variants for a pair. E-prescription lines only where a page says the pair works.
 * No paper line where the country's own authority says a paper prescription from there is not
 * accepted: the card would ask the pharmacy for what the banner has just said it will not do.
 * "Not obliged" and "nothing found" are not a no, and keep the line.
 */
function variantsFor(status: EPrescription['status'], onPaper: PaperStatus, here: Here): CardVariant[] {
  return [
    ...(status === 'works' || status === 'disagree' ? (['ePrescription'] as const) : []),
    ...(onPaper === 'refused' ? [] : (['paper'] as const)),
    ...(here.doctorSends ? (['doctorSends'] as const) : []),
  ];
}

/**
 * The guidance for a prescription from `home` at a pharmacy in `here`. Undefined at home, in a
 * country the app does not cover, and while the home country is not known: then there is
 * nothing to say yet, and the banner asks.
 */
export function guideFor(home: string | undefined, here: string | undefined): Guide | undefined {
  const place = hereOf(here);
  if (!place || !home || home === place.code) return undefined;
  const known = homeOf(home);
  const code = known ? known.code : OTHER;
  const from = known ? known.inCountry : ELSEWHERE;
  const to = place.inCountry;

  const electronicFacts = ePrescription(code, place.code);
  const paperFacts = paper(code, place.code);
  const card = cardFor(place.language, variantsFor(electronicFacts.status, paperFacts.status, place), { code: known?.code, eea: inEea(code) });
  if (!card) return undefined;
  // A card with no lines to show is no card: the pharmacist's line alone asks for nothing.
  const offered = Object.keys(card.variants).length > 0;

  return {
    home: code,
    here: place.code,
    ePrescription: {
      status: electronicFacts.status,
      text:
        electronicFacts.status === 'notListed'
          ? notListed(code, place.code, { home: known?.name, here: homeOf(place.code)!.name }, from, to, electronicFacts.sources, paperFacts.status === 'recognised')
          : electronic(electronicFacts.status, from, to),
      notes: electronicFacts.notes,
      sources: electronicFacts.sources,
    },
    paper: { status: paperFacts.status, text: onPaper(paperFacts.status, code, place.code, from, to), notes: paperFacts.notes, sources: paperFacts.sources },
    ...(place.field ? { field: place.field } : {}),
    inLanguage: place.inLanguage,
    ...(offered ? { card } : {}),
  };
}

/** Every pair the app can be asked about: for the tests, and for reading the texts through in /dev/states. */
export function everyPair(): { home: string; here: string }[] {
  return [...HOMES.map((entry) => entry.code), OTHER].flatMap((home) => HERE.filter((place) => place.code !== home).map((place) => ({ home, here: place.code })));
}
