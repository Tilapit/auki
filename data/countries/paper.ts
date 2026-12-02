/**
 * Paper prescriptions across borders (PLAN.md section 8).
 *
 * The rule is the EU's: a prescription written in one EU or EEA country can be dispensed in
 * the others (Directive 2011/24/EU, Article 11, which the EEA Agreement has taken in), under
 * the dispensing country's own rules. Switzerland is outside it, in both directions. Finland
 * says more than the rule asks: it also takes paper prescriptions from Switzerland, and says in
 * so many words that it takes none from anywhere else. Sweden's medicines agency says that a
 * Swedish pharmacy may not dispense a prescription issued outside the EEA.
 *
 * On top of the rule, what each country one can be in says of it, where its own authorities
 * were read. Each note names its source (data/countries/sources.ts).
 */

import type { Locale } from '../../lib/i18n';
import type { Note } from './eprescription.ts';
import { inEea, unionOf } from './homes.ts';
import type { SourceId } from './sources.ts';

type Text = Record<Locale, string>;

/**
 * recognised: the EU's rule covers the pair. accepted: outside the rule, and the country one
 * is in says it takes it (Finland, of Swiss prescriptions). notObliged: outside the rule, the
 * pharmacy need not take it. refused: the country one is in says it does not take it.
 * unknown: outside the rule and no official statement was found.
 */
export type PaperStatus = 'recognised' | 'accepted' | 'notObliged' | 'refused' | 'unknown';

export interface Paper {
  status: PaperStatus;
  sources: SourceId[];
  notes: Note[];
}

/** What the prescription has to show to be recognised: Your Europe's list, which is the directive's annex in plain words. */
export const REQUIRED: Text[] = [
  { fi: 'potilaan sukunimi, etunimi ja syntymäaika', sv: 'patientens efternamn, förnamn och födelsedatum', en: 'the patient’s surname, first name and date of birth' },
  { fi: 'reseptin antamispäivä', sv: 'datum då receptet utfärdades', en: 'the date the prescription was issued' },
  {
    fi: 'lääkärin sukunimi ja etunimi, ammatillinen pätevyys, suorat yhteystiedot, työosoite maineen ja allekirjoitus',
    sv: 'läkarens efternamn och förnamn, yrkeskompetens, direkta kontaktuppgifter, arbetsadress med land samt underskrift',
    en: 'the doctor’s surname and first name, professional qualification, direct contact details, work address with the country, and signature',
  },
  {
    fi: 'lääkkeen yleisnimi (ei kauppanimeä, joka voi olla toisessa maassa eri), muoto, määrä, vahvuus ja annostus',
    sv: 'läkemedlets generiska namn (inte handelsnamnet, som kan vara ett annat i ett annat land), form, mängd, styrka och dosering',
    en: 'the medicine’s common name (not the brand name, which may differ in another country), form, quantity, strength and dosage',
  },
];

/** What holds for every pair the rule covers, from Your Europe. */
export const EVERYWHERE: Note[] = [
  {
    source: 'yourEurope',
    text: {
      fi: 'Apteekki noudattaa oman maansa sääntöjä, esimerkiksi aika- ja annosrajoja. Lääkettä ei välttämättä ole myynnissä siinä maassa, tai sillä voi olla eri nimi.',
      sv: 'Apoteket följer sitt eget lands regler, till exempel tids- och dosgränser. Läkemedlet säljs kanske inte i det landet, eller så kan det ha ett annat namn.',
      en: 'The pharmacy applies its own country’s rules, such as time or dosage limits. The medicine may not be on sale in that country, or may have another name.',
    },
  },
  {
    source: 'directive',
    text: {
      fi: 'Sääntö ei koske lääkkeitä, jotka edellyttävät erityistä lääkemääräystä (direktiivin 11 artiklan 6 kohta).',
      sv: 'Regeln gäller inte läkemedel som kräver ett särskilt recept (artikel 11.6 i direktivet).',
      en: 'The rule does not cover medicines that need a special medical prescription (Article 11(6) of the directive).',
    },
  },
  {
    // Directive 2001/83/EC, Articles 70(2) and 71(2), which Article 11(6) points to. No medicine is named there or here.
    source: 'medicinesDirective',
    text: {
      fi: 'Kukin maa päättää itse, mitkä lääkkeet edellyttävät erityistä lääkemääräystä. Lääkedirektiivin (2001/83/EY, 71 artiklan 2 kohta) mukaan maiden on otettava huomioon, sisältääkö lääke huumausaineeksi tai psykotrooppiseksi aineeksi luokiteltua ainetta ja aiheuttaako se väärin käytettynä todennäköisesti merkittävän väärinkäytön tai riippuvuuden vaaran.',
      sv: 'Varje land bestämmer själv vilka läkemedel som kräver ett särskilt recept. Enligt läkemedelsdirektivet (2001/83/EG, artikel 71.2) ska länderna beakta om läkemedlet innehåller ett ämne som klassas som narkotika eller psykotropt ämne och om det vid felaktig användning sannolikt medför en betydande risk för missbruk eller beroende.',
      en: 'Each country decides for itself which medicines need a special medical prescription. The medicines directive (2001/83/EC, Article 71(2)) tells them to take into account whether the medicine contains a substance classified as a narcotic or a psychotropic substance, and whether it is likely, if incorrectly used, to present a substantial risk of abuse or to lead to addiction.',
    },
  },
];

/** What the authorities of the country one is in add, for a prescription the rule covers. */
const HERE_NOTES: Record<string, Note> = {
  FI: {
    source: 'euHealthcareFi',
    text: {
      fi: 'Suomessa lääkkeellä on oltava myyntilupa. Huumausaineiksi luokiteltavia, tiettyjä keskushermostoon vaikuttavia ja säilytettävää lääkemääräystä vaativia lääkkeitä ei voi ostaa toisessa maassa kirjoitetulla reseptillä. Apteekki voi kieltäytyä, jos se epäilee reseptin aitoutta.',
      sv: 'I Finland ska läkemedlet ha försäljningstillstånd. Läkemedel som klassas som narkotika, vissa läkemedel som påverkar centrala nervsystemet och läkemedel vars recept apoteket ska behålla kan inte köpas med ett recept som skrivits i ett annat land. Apoteket kan vägra om det tvivlar på receptets äkthet.',
      en: 'In Finland the medicine has to be licensed for sale there. Medicines classified as narcotics, certain medicines that affect the central nervous system and medicines whose prescription the pharmacy has to keep cannot be bought with a prescription written in another country. A pharmacy may decline if it doubts that the prescription is genuine.',
    },
  },
  SE: {
    source: 'ehalsomyndigheten',
    text: {
      fi: 'Ruotsissa käy vain rajat ylittävää käyttöä varten kirjoitettu paperinen resepti. Sähköpostilla saatu ja itse tulostettu resepti ei kelpaa. Huumausaineiksi tai kielletyiksi aineiksi luokiteltuja lääkkeitä ei toimiteta toisen maan reseptillä.',
      sv: 'I Sverige gäller bara ett pappersrecept som skrivits för gränsöverskridande användning. Ett recept som man fått per e-post och själv skrivit ut duger inte. Läkemedel som klassas som narkotika eller förbjudna ämnen expedieras inte med ett recept från ett annat land.',
      en: 'In Sweden it has to be a paper prescription written for cross-border use. A prescription you received by email and printed yourself is not valid. Medicines classified as narcotics or banned substances are not dispensed on a prescription from another country.',
    },
  },
  NO: {
    source: 'helsedirektoratetEea',
    text: {
      fi: 'Norjassa toimitetaan Eta-maan reseptillä vain reseptiryhmän C lääkkeitä, joilla on myyntilupa Norjassa. Apteekki voi kieltäytyä, jos reseptin aitoutta, sisältöä tai ymmärrettävyyttä on perusteltua syytä epäillä.',
      sv: 'I Norge expedieras med ett recept från ett EES-land bara läkemedel i receptgrupp C som har försäljningstillstånd i Norge. Apoteket kan vägra om det finns grundad anledning att tvivla på receptets äkthet, innehåll eller begriplighet.',
      en: 'In Norway a prescription from an EEA country is dispensed only for medicines in prescription group C that are authorised in Norway. The pharmacy may refuse on justified doubt about the prescription’s authenticity, content or comprehensibility.',
    },
  },
  DK: {
    source: 'lifeInDenmark',
    text: {
      fi: 'Tanskan lääkeviraston mukaan toisen EU- tai Eta-maan lääkärin tai hammaslääkärin kirjoittama resepti voidaan toimittaa tanskalaisessa apteekissa.',
      sv: 'Enligt Danmarks läkemedelsverk kan ett recept som skrivits av en läkare eller tandläkare i ett annat EU- eller EES-land expedieras på ett danskt apotek.',
      en: 'The Danish Medicines Agency says a prescription issued by a doctor or dentist in another EU or EEA country can be dispensed by a Danish pharmacy.',
    },
  },
  DE: {
    source: 'euPatienten',
    text: {
      fi: 'Saksan kansallisen yhteyspisteen mukaan toisessa jäsenmaassa kirjoitetun reseptin lunastaminen Saksassa on periaatteessa mahdollista, mutta yhteyspiste ei toistaiseksi suosittele sitä: lääkettä ei aina ole Saksassa saatavana samassa muodossa tai samalla nimellä.',
      sv: 'Enligt Tysklands nationella kontaktpunkt är det i princip möjligt att i Tyskland hämta ut ett recept som skrivits i ett annat medlemsland, men kontaktpunkten rekommenderar det tills vidare inte: läkemedlet finns inte alltid i Tyskland i samma form eller under samma namn.',
      en: 'Germany’s national contact point says redeeming a prescription written in another member state is possible in principle in Germany, and that for the time being it advises against it: the medicine is not always available there in the same form or under the same name.',
    },
  },
};

const SWISS: Note = {
  source: 'swissPositionPaper',
  text: {
    fi: 'Sveitsin apteekkien ohjeen mukaan ulkomainen resepti ei periaatteessa kelpaa, ja lääkkeen antaminen sen perusteella on farmaseutin omalla vastuulla ja harkinnassa.',
    sv: 'Enligt anvisningen för apoteken i Schweiz gäller ett utländskt recept i princip inte, och att lämna ut ett läkemedel på grund av det sker på farmaceutens eget ansvar och enligt farmaceutens egen prövning.',
    en: 'By the Swiss guidance for pharmacies a foreign prescription is in principle not valid, and handing over a medicine on it is the pharmacist’s own decision and responsibility.',
  },
};

/** What the official pages say about a paper prescription written in `home` and taken to a pharmacy in `here`. */
export function paper(home: string, here: string): Paper {
  if (inEea(home) && inEea(here)) {
    const local = HERE_NOTES[here];
    // That the rule also holds in Iceland, Liechtenstein and Norway is said in words on Your Europe's page of questions.
    const beyondEu = unionOf(home) === 'eea' || unionOf(here) === 'eea';
    return { status: 'recognised', sources: ['yourEurope', ...(beyondEu ? (['yourEuropeFaq'] as const) : []), 'directive', ...(local ? [local.source] : [])], notes: [...(local ? [local] : []), ...EVERYWHERE] };
  }
  if (here === 'FI') {
    // Finland names the countries it takes paper prescriptions from: the EU, the EEA and Switzerland, and no other.
    if (unionOf(home) === 'ch') return { status: 'accepted', sources: ['kantaForeign', 'euHealthcareFi'], notes: [HERE_NOTES.FI] };
    return { status: 'refused', sources: ['euHealthcareFi'], notes: [] };
  }
  // Sweden's medicines agency: a Swedish pharmacy may not dispense a prescription issued in a country outside the EEA. Switzerland is outside it.
  if (here === 'SE') return { status: 'refused', sources: ['lakemedelsverketEea'], notes: [] };
  if (here === 'CH') return { status: 'notObliged', sources: ['yourEuropeFaq', 'swissPositionPaper'], notes: [SWISS] };
  if (unionOf(home) === 'ch') return { status: 'notObliged', sources: ['yourEuropeFaq'], notes: [] };
  return { status: 'unknown', sources: ['yourEurope'], notes: [] };
}
