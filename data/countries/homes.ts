/**
 * The countries a prescription can be from: the "home" side of every pair (PLAN.md section 8).
 * The 27 EU member states, the three other countries of the European Economic Area, Switzerland
 * and the United Kingdom, each with the group that decides which rule applies to its paper
 * prescriptions (data/countries/paper.ts). Any other country is `OTHER`.
 *
 * Names are written out here and not taken from the browser: the same text on the server, in
 * the tests and on every phone. `inFi` is the Finnish inessive ("Saksassa"), which the app's
 * sentences need; the Swedish and English forms are "i Tyskland" and "in Germany", written out
 * only where they are not that plain ("på Malta", "in the Netherlands").
 */

import type { Locale } from '../../lib/i18n';

/** eu: a member state. eea: Iceland, Liechtenstein, Norway. ch: Switzerland. none: outside all of them. */
export type Union = 'eu' | 'eea' | 'ch' | 'none';

export interface Home {
  code: string;
  union: Union;
  name: Record<Locale, string>;
  /** "Saksassa" / "i Tyskland" / "in Germany" */
  inCountry: Record<Locale, string>;
}

// The codes alone, and the country a browser suggests, are in codes.ts: the first load needs
// them, and not this file.
export { OTHER, homeFromLanguages } from './codes.ts';

/** `forms`: the "in" form where it is not the plain one: "på Malta", "in the Netherlands". */
const home = (code: string, union: Union, fi: string, inFi: string, sv: string, en: string, forms: { sv?: string; en?: string } = {}): Home => ({
  code,
  union,
  name: { fi, sv, en },
  inCountry: { fi: inFi, sv: forms.sv ?? `i ${sv}`, en: forms.en ?? `in ${en}` },
});

/** In Finnish alphabetical order of the Finnish names: the order of the list a Finnish reader picks from. */
export const HOMES: Home[] = [
  home('NL', 'eu', 'Alankomaat', 'Alankomaissa', 'Nederländerna', 'Netherlands', { en: 'in the Netherlands' }),
  home('BE', 'eu', 'Belgia', 'Belgiassa', 'Belgien', 'Belgium'),
  home('BG', 'eu', 'Bulgaria', 'Bulgariassa', 'Bulgarien', 'Bulgaria'),
  home('ES', 'eu', 'Espanja', 'Espanjassa', 'Spanien', 'Spain'),
  home('IE', 'eu', 'Irlanti', 'Irlannissa', 'Irland', 'Ireland', { sv: 'på Irland' }),
  home('IS', 'eea', 'Islanti', 'Islannissa', 'Island', 'Iceland', { sv: 'på Island' }),
  home('GB', 'none', 'Iso-Britannia', 'Isossa-Britanniassa', 'Storbritannien', 'United Kingdom', { en: 'in the United Kingdom' }),
  home('IT', 'eu', 'Italia', 'Italiassa', 'Italien', 'Italy'),
  home('AT', 'eu', 'Itävalta', 'Itävallassa', 'Österrike', 'Austria'),
  home('GR', 'eu', 'Kreikka', 'Kreikassa', 'Grekland', 'Greece'),
  home('HR', 'eu', 'Kroatia', 'Kroatiassa', 'Kroatien', 'Croatia'),
  home('CY', 'eu', 'Kypros', 'Kyproksella', 'Cypern', 'Cyprus', { sv: 'på Cypern' }),
  home('LV', 'eu', 'Latvia', 'Latviassa', 'Lettland', 'Latvia'),
  home('LI', 'eea', 'Liechtenstein', 'Liechtensteinissa', 'Liechtenstein', 'Liechtenstein'),
  home('LT', 'eu', 'Liettua', 'Liettuassa', 'Litauen', 'Lithuania'),
  home('LU', 'eu', 'Luxemburg', 'Luxemburgissa', 'Luxemburg', 'Luxembourg'),
  home('MT', 'eu', 'Malta', 'Maltalla', 'Malta', 'Malta', { sv: 'på Malta' }),
  home('NO', 'eea', 'Norja', 'Norjassa', 'Norge', 'Norway'),
  home('PT', 'eu', 'Portugali', 'Portugalissa', 'Portugal', 'Portugal'),
  home('PL', 'eu', 'Puola', 'Puolassa', 'Polen', 'Poland'),
  home('FR', 'eu', 'Ranska', 'Ranskassa', 'Frankrike', 'France'),
  home('RO', 'eu', 'Romania', 'Romaniassa', 'Rumänien', 'Romania'),
  home('SE', 'eu', 'Ruotsi', 'Ruotsissa', 'Sverige', 'Sweden'),
  home('DE', 'eu', 'Saksa', 'Saksassa', 'Tyskland', 'Germany'),
  home('SK', 'eu', 'Slovakia', 'Slovakiassa', 'Slovakien', 'Slovakia'),
  home('SI', 'eu', 'Slovenia', 'Sloveniassa', 'Slovenien', 'Slovenia'),
  home('FI', 'eu', 'Suomi', 'Suomessa', 'Finland', 'Finland'),
  home('CH', 'ch', 'Sveitsi', 'Sveitsissä', 'Schweiz', 'Switzerland'),
  home('DK', 'eu', 'Tanska', 'Tanskassa', 'Danmark', 'Denmark'),
  home('CZ', 'eu', 'Tšekki', 'Tšekissä', 'Tjeckien', 'Czechia'),
  home('HU', 'eu', 'Unkari', 'Unkarissa', 'Ungern', 'Hungary'),
  home('EE', 'eu', 'Viro', 'Virossa', 'Estland', 'Estonia'),
];

const BY_CODE = new Map(HOMES.map((entry) => [entry.code, entry]));

export const homeOf = (code: string | undefined): Home | undefined => (code ? BY_CODE.get(code) : undefined);

/** The group of a country, known or not: anything the list does not have is outside all of them. */
export const unionOf = (code: string | undefined): Union => homeOf(code)?.union ?? 'none';

/** EU and EEA together: the countries the EU's rule on prescriptions from another member state covers. */
export const inEea = (code: string | undefined): boolean => ['eu', 'eea'].includes(unionOf(code));

/** The list as a reader of `locale` picks from it: by name, in that language's own order. */
export function homesFor(locale: Locale): Home[] {
  return [...HOMES].sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale));
}
