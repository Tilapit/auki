/**
 * Every source the prescription guidance rests on (PLAN.md section 8), each with who publishes
 * it, its address, the date the page itself shows, and the day it was read for this app. What
 * each page says, word for word, is in docs/research/prescriptions-across-borders.md.
 *
 * `updated` is the page's own date: the one it shows to a reader, or the one in its metadata
 * where it shows none. Left out where the page gives no date at all.
 */

import type { Locale } from '../../lib/i18n';

type Text = Record<Locale, string>;

export interface Source {
  /** Who publishes the page, as the app names it. */
  label: Text;
  /** The page, in the reader's language where the publisher has one. */
  url: Text;
  updated?: string;
  /** The day the page was read for the claim it backs. */
  checked: string;
}

const READ = '2026-11-26';
const one = (url: string): Text => ({ fi: url, sv: url, en: url });

export const SOURCES = {
  // The European Union
  yourEurope: {
    label: { fi: 'Sinun Eurooppasi (EU): reseptilääkkeen ostaminen toisesta EU-maasta', sv: 'Ditt Europa (EU): köpa receptbelagda läkemedel i ett annat EU-land', en: 'Your Europe (EU): presenting a prescription in another EU country' },
    url: {
      fi: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/index_fi.htm',
      sv: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/index_sv.htm',
      en: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/index_en.htm',
    },
    updated: '2026-08-26',
    checked: READ,
  },
  yourEuropeFaq: {
    label: { fi: 'Sinun Eurooppasi (EU): kysymyksiä resepteistä toisessa EU-maassa', sv: 'Ditt Europa (EU): frågor om recept i ett annat EU-land', en: 'Your Europe (EU): questions on prescriptions in another EU country' },
    url: {
      fi: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/faq/index_fi.htm',
      sv: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/faq/index_sv.htm',
      en: 'https://europa.eu/youreurope/citizens/health/prescription-medicine-abroad/prescriptions/faq/index_en.htm',
    },
    updated: '2026-08-26',
    checked: READ,
  },
  directive: {
    label: { fi: 'Direktiivi 2011/24/EU, 11 artikla', sv: 'Direktiv 2011/24/EU, artikel 11', en: 'Directive 2011/24/EU, Article 11' },
    url: one('http://publications.europa.eu/resource/celex/32011L0024'),
    checked: READ,
  },

  medicinesDirective: {
    label: { fi: 'Direktiivi 2001/83/EY, 70 ja 71 artikla', sv: 'Direktiv 2001/83/EG, artiklarna 70 och 71', en: 'Directive 2001/83/EC, Articles 70 and 71' },
    url: one('http://publications.europa.eu/resource/celex/32001L0083'),
    checked: READ,
  },

  // Finland
  kantaAbroad: {
    label: { fi: 'Kanta: reseptilääkkeen ostaminen ulkomailta', sv: 'Kanta: köpa receptbelagda läkemedel utomlands', en: 'Kanta (Finland): purchasing prescription medicines abroad' },
    url: { fi: 'https://www.kanta.fi/reseptilaakkeen-ostaminen-ulkomailta', sv: 'https://www.kanta.fi/sv/kopa-receptbelagda-lakemedel-utomlands', en: 'https://www.kanta.fi/en/purchasing-prescription-medicines-abroad' },
    updated: '2026-03-06',
    checked: READ,
  },
  kantaForeign: {
    label: { fi: 'Kanta: lääkkeiden ostaminen ulkomaisella reseptillä', sv: 'Kanta: köpa läkemedel med utländskt recept', en: 'Kanta (Finland): purchasing medication with a foreign prescription' },
    url: { fi: 'https://www.kanta.fi/laakkeen-osto-ulkomaisella-reseptilla', sv: 'https://www.kanta.fi/sv/inkop-av-lakemedel-med-utlandskt-recept', en: 'https://www.kanta.fi/en/buying-medicines-with-an-overseas-prescription' },
    updated: '2026-02-03',
    checked: READ,
  },
  euHealthcareFi: {
    label: { fi: 'EU-terveydenhoito.fi: ulkomaisen lääkemääräyksen käyttäminen Suomessa', sv: 'EU-hälsovård.fi: användning av utländska recept i Finland', en: 'EU-healthcare.fi: using a foreign medical prescription in Finland' },
    url: {
      fi: 'https://www.eu-terveydenhoito.fi/laakkeet/ulkomaisten-laakemaaraysten-toimittaminen-suomessa/',
      sv: 'https://www.eu-halsovard.fi/lakemedel/expediering-av-utlandska-recept-i-finland/',
      en: 'https://www.eu-healthcare.fi/medicines/filling-foreign-medical-prescriptions-in-finland/',
    },
    updated: '2026-10-20',
    checked: READ,
  },

  // The countries' own pages on the cross-border e-prescription
  tehik: {
    label: { fi: 'TEHIK (Viro): rajat ylittävä tiedonvaihto', sv: 'TEHIK (Estland): gränsöverskridande datautbyte', en: 'TEHIK (Estonia): cross-border data exchange' },
    url: one('https://www.tehik.ee/piiriulene-andmevahetus'),
    checked: READ,
  },
  pacjent: {
    label: { fi: 'pacjent.gov.pl (Puola): rajat ylittävä e-resepti', sv: 'pacjent.gov.pl (Polen): det gränsöverskridande e-receptet', en: 'pacjent.gov.pl (Poland): the cross-border e-prescription' },
    url: one('https://pacjent.gov.pl/poznaj-e-recepte-transgraniczna'),
    updated: '2026-08-03',
    checked: READ,
  },
  sanidad: {
    label: { fi: 'Espanjan terveysministeriö: yhteentoimiva eurooppalainen e-resepti', sv: 'Spaniens hälsoministerium: det interoperabla europeiska e-receptet', en: 'Ministry of Health (Spain): the interoperable European e-prescription' },
    url: one('https://www.sanidad.gob.es/areas/saludDigital/recetaElectronicaUE/home.htm'),
    updated: '2026-08-01',
    checked: READ,
  },
  sns24: {
    label: { fi: 'SNS 24 (Portugali): reseptit ja lääkkeet Euroopassa', sv: 'SNS 24 (Portugal): recept och läkemedel i Europa', en: 'SNS 24 (Portugal): prescriptions and medicines in Europe' },
    url: one('https://www.sns24.gov.pt/pt/servico/receitas-e-medicamentos-na-europa/'),
    checked: READ,
  },
  hzzo: {
    label: { fi: 'HZZO (Kroatia): kansallinen yhteyspiste', sv: 'HZZO (Kroatien): den nationella kontaktpunkten', en: 'HZZO (Croatia): the National Contact Point' },
    url: one('https://hzzo.hr/nacionalna-kontaktna-tocka-ncp'),
    updated: '2024-10-04',
    checked: READ,
  },
  hzzoNotice: {
    label: { fi: 'HZZO (Kroatia): tiedote rajat ylittävästä e-reseptistä Kyproksen kanssa', sv: 'HZZO (Kroatien): meddelande om det gränsöverskridande e-receptet med Cypern', en: 'HZZO (Croatia): notice on the cross-border e-prescription with Cyprus' },
    url: one('https://hzzo.hr/novosti/obavijest-o-prekogranicnoj-usluzi-e-recepta-sa-ciprom'),
    updated: '2025-06-30',
    checked: READ,
  },
  gesundheitAt: {
    label: { fi: 'gesundheit.gv.at (Itävalta): MyHealth@EU-palvelujen maat', sv: 'gesundheit.gv.at (Österrike): länderna i MyHealth@EU-tjänsterna', en: 'gesundheit.gv.at (Austria): the countries of the MyHealth@EU services' },
    url: one('https://www.gesundheit.gv.at/service/my-health-eu/laenderuebersicht.html'),
    updated: '2026-08-19',
    checked: READ,
  },
  gesundheitAtSteps: {
    label: { fi: 'gesundheit.gv.at (Itävalta): EU-resepti vaihe vaiheelta', sv: 'gesundheit.gv.at (Österrike): EU-receptet steg för steg', en: 'gesundheit.gv.at (Austria): the EU prescription, step by step' },
    url: one('https://www.gesundheit.gv.at/service/my-health-eu/eu-rezept-nutzen.html'),
    updated: '2026-02-24',
    checked: READ,
  },
  gesundheitAtProfessionals: {
    label: { fi: 'gesundheit.gv.at (Itävalta): EU-resepti, tietoa terveydenhuollon ammattilaisille', sv: 'gesundheit.gv.at (Österrike): EU-receptet, information för yrkespersoner inom hälso- och sjukvården', en: 'gesundheit.gv.at (Austria): the EU prescription, information for health professionals' },
    url: one('https://www.gesundheit.gv.at/service/professional/my-health-eu/eu-rezept-gda.html'),
    updated: '2026-09-21',
    checked: READ,
  },
  gesundheitAtVisitors: {
    label: { fi: 'gesundheit.gv.at (Itävalta): tietoa Itävaltaan matkustaville potilaille', sv: 'gesundheit.gv.at (Österrike): information för patienter som reser till Österrike', en: 'gesundheit.gv.at (Austria): information for patients travelling to Austria' },
    url: one('https://www.gesundheit.gv.at/service/my-health-eu/information-for-patients-travelling-to-austria.html'),
    updated: '2026-10-29',
    checked: READ,
  },
  epreskripce: {
    label: { fi: 'epreskripce.gov.cz (Tšekki): rajat ylittävä e-resepti', sv: 'epreskripce.gov.cz (Tjeckien): det gränsöverskridande e-receptet', en: 'epreskripce.gov.cz (Czechia): the cross-border e-prescription' },
    url: one('https://epreskripce.gov.cz/o-ereceptu/preshranicni-erecept/'),
    updated: '2026-08-05',
    checked: READ,
  },
  eveseliba: {
    label: { fi: 'eveseliba.gov.lv (Latvia): rajat ylittävät e-terveyspalvelut', sv: 'eveseliba.gov.lv (Lettland): gränsöverskridande e-hälsotjänster', en: 'eveseliba.gov.lv (Latvia): cross-border e-health services' },
    url: one('https://eveseliba.gov.lv/sakums/p%C4%81rrobe%C5%BEu-e-vesel%C4%ABbas-pakalpojumi'),
    checked: READ,
  },
  esveikata: {
    label: { fi: 'esveikata.lt (Liettua): valtioiden välinen e-resepti', sv: 'esveikata.lt (Litauen): det mellanstatliga e-receptet', en: 'esveikata.lt (Lithuania): the cross-border e-prescription' },
    url: one('https://www.esveikata.lt/tarpvalstybinis-e-receptas'),
    checked: READ,
  },
  ncpehealth: {
    label: { fi: 'ncpehealth.gr (Kreikka): MyHealth@EU', sv: 'ncpehealth.gr (Grekland): MyHealth@EU', en: 'ncpehealth.gr (Greece): MyHealth@EU' },
    url: one('https://www.ncpehealth.gr/myhealthateu.html'),
    updated: '2026-08-26',
    checked: READ,
  },

  // Countries whose pharmacies take no e-prescription from abroad or whose own can't be used abroad, and what they say of paper ones
  ehalsomyndigheten: {
    label: { fi: 'E-hälsomyndigheten (Ruotsi): reseptit Ruotsissa', sv: 'E-hälsomyndigheten (Sverige): recept i Sverige', en: 'Swedish eHealth Agency: how prescriptions work in Sweden' },
    url: one('https://www.ehalsomyndigheten.se/sprak/english/eu/how-prescriptions-work-in-sweden/'),
    checked: READ,
  },
  lakemedelsverket: {
    label: {
      fi: 'Läkemedelsverket (Ruotsi): ruotsalaisen reseptin käyttö muissa maissa, kysymys ja vastaus',
      sv: 'Läkemedelsverket (Sverige): att använda ett svenskt recept i andra länder, fråga och svar',
      en: 'Swedish Medical Products Agency: using a Swedish prescription in other countries, question and answer',
    },
    url: one('https://fragor.lakemedelsverket.se/org/lakemedelsverket/d/kan-man-anvanda-sitt-svenska-recept-i-andra-lander/'),
    updated: '2026-04-14',
    checked: READ,
  },
  lakemedelsverketEea: {
    label: { fi: 'Läkemedelsverket (Ruotsi): reseptit Eta-alueella', sv: 'Läkemedelsverket (Sverige): recept inom EES', en: 'Swedish Medical Products Agency: prescriptions within the EEA' },
    // The Swedish page: the agency's English version of it shows 13.5.2022 as its date.
    url: one('https://www.lakemedelsverket.se/sv/handel-med-lakemedel/apotek/apotekskunder/recept-inom-ees'),
    updated: '2024-12-27',
    checked: READ,
  },
  lifeInDenmark: {
    label: { fi: 'Tanskan lääkevirasto (lifeindenmark.borger.dk): muissa EU- ja Eta-maissa kirjoitetut reseptit', sv: 'Danmarks läkemedelsverk (lifeindenmark.borger.dk): recept som skrivits i andra EU- och EES-länder', en: 'Danish Medicines Agency (lifeindenmark.borger.dk): prescriptions issued in other EU/EEA countries' },
    url: one('https://lifeindenmark.borger.dk/healthcare/prescriptions-issued-in-other-eu-eea-countries'),
    updated: '2026-06-12',
    checked: READ,
  },
  helsedirektoratetEea: {
    label: { fi: 'Helsedirektoratet (Norja): Eta-reseptien toimittaminen, 9-5 §', sv: 'Helsedirektoratet (Norge): expediering av EES-recept, § 9-5', en: 'Norwegian Directorate of Health: dispensing EEA prescriptions, § 9-5' },
    url: one('https://www.helsedirektoratet.no/veiledere/rekvirering-og-utlevering-av-legemidler-m.m/ekspedering-av-legemidler-etter-resept-og-rekvisisjon/-9-5.ekspedisjon-av-eos-resepter'),
    updated: '2023-10-31',
    checked: READ,
  },
  helsedirektoratetMyHealth: {
    label: { fi: 'Helsedirektoratet (Norja): MyHealth@EU', sv: 'Helsedirektoratet (Norge): MyHealth@EU', en: 'Norwegian Directorate of Health: MyHealth@EU' },
    url: one('https://www.helsedirektoratet.no/om-oss/internasjonalt-samarbeid/myhealth-eu-nasjonalt-kontaktpunkt-og-visning-av-helseopplysninger-om-europeiske-borgere'),
    updated: '2025-12-15',
    checked: READ,
  },
  helsenorge: {
    label: { fi: 'Helsenorge (Norja): lääkkeiden ostaminen EU- ja Eta-maista', sv: 'Helsenorge (Norge): köp av läkemedel i EU- och EES-länder', en: 'Helsenorge (Norway): purchases of medicines in the EU/EEA' },
    url: one('https://www.helsenorge.no/en/treatment-abroad/purchases-of-medicines-in-the-eueea/'),
    updated: '2026-03-03',
    checked: READ,
  },
  gematik: {
    label: { fi: 'gematik (Saksa): kysymyksiä e-reseptistä', sv: 'gematik (Tyskland): frågor om e-receptet', en: 'gematik (Germany): questions on the e-prescription' },
    url: one('https://www.gematik.de/anwendungen/e-rezept/faq-e-rezept'),
    updated: '2026-06-18',
    checked: READ,
  },
  euPatienten: {
    label: { fi: 'EU-PATIENTEN.DE, Saksan kansallinen yhteyspiste: reseptin lunastaminen', sv: 'EU-PATIENTEN.DE, Tysklands nationella kontaktpunkt: att hämta ut ett recept', en: 'EU-PATIENTEN.DE, Germany’s national contact point: redeeming a prescription' },
    url: one('https://www.eu-patienten.de/de/behandlung_ausland/verordnungen_einloesen_eu/verordnungen_einloesen_eu.jsp'),
    updated: '2026-07-23',
    checked: READ,
  },
  swissPositionPaper: {
    label: {
      fi: 'Sveitsin apteekkien ohje ”Ärztliche Verschreibungen” (kannanotto 0025, apteekkariliitto pharmaSuissen sivuilla)',
      sv: 'Anvisning för apoteken i Schweiz, ”Ärztliche Verschreibungen” (ställningstagande 0025, på apotekarförbundet pharmaSuisses webbplats)',
      en: 'Swiss guidance for pharmacies, “Ärztliche Verschreibungen” (position paper 0025, on the site of the pharmacists’ association pharmaSuisse)',
    },
    url: one('https://pharmasuisse.org/system/files/media/documents/2025-07/0025_Aerztliche_Verschreibungen_V02_d.pdf'),
    updated: '2025-05-22',
    checked: READ,
  },
} satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;
