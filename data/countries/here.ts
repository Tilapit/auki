/**
 * The countries one can be in: the app's coverage (PLAN.md section 8), Finland among them.
 * For each: how the app names it, the language of its pharmacies, and what Treat's research
 * trip of 3 to 13 November 2026 met at its counters.
 *
 * `field` is the trip's result, from docs/research/pharmacy-field-findings.md and PLAN.md 8.2,
 * with its sample size, month and city. It was made with prescriptions from Finland, and the
 * app says so wherever it shows a line: it is what a few pharmacies did on one day, never a
 * rule, and never about a prescription from another country. Never a pharmacy's name, never a
 * person's. Samples are one to six pharmacies a city. A country the trip did not go to has no
 * `field`, and the app shows no such line there.
 *
 * `doctorSends`: on the trip a prescription sent straight to the pharmacy by email or fax was
 * accepted there at least once, so the counter card offers the question.
 *
 * `doctorEmail`: the trip's result for a prescription emailed to the pharmacy, with its city and
 * count, where it supports the line in a pharmacy's details that a doctor can email the
 * prescription there (lib/doctorEmail.ts; Janne, 29 Nov 2026). Not in Denmark or Norway, where
 * email was mostly refused (in Denmark fax is the legal remote route), and never in Sweden,
 * where it is not allowed.
 *
 * Wording rules (PLAN.md section 8): nothing here presents a medicine as sold without a
 * prescription.
 */

import type { Locale } from '../../lib/i18n';

type Text = Record<Locale, string>;

export interface Here {
  code: string;
  /** "Latviassa" / "i Lettland" / "in Latvia" */
  inCountry: Text;
  /** "latviaksi" / "på lettiska" / "in Latvian": the language of the counter card. */
  inLanguage: Text;
  /** The counter card's language: a key of PHRASES. */
  language: string;
  doctorSends?: boolean;
  field?: Text;
  doctorEmail?: Text;
}

export const HERE: Here[] = [
  {
    code: 'FI',
    inCountry: { fi: 'Suomessa', sv: 'i Finland', en: 'in Finland' },
    inLanguage: { fi: 'suomeksi', sv: 'på finska', en: 'in Finnish' },
    language: 'fi',
  },
  {
    code: 'EE',
    inCountry: { fi: 'Virossa', sv: 'i Estland', en: 'in Estonia' },
    inLanguage: { fi: 'viroksi', sv: 'på estniska', en: 'in Estonian' },
    language: 'et',
    field: {
      fi: 'Kokeiltu Tallinnassa 11/2026: e-resepti löytyi 0/3 apteekista, luultavasti reseptin ulkomaanostomerkinnän takia. Paperinen alkuperäisresepti kävi 2/3 apteekissa.',
      sv: 'Prövat i Tallinn 11/2026: e-receptet hittades på 0/3 apotek, troligen på grund av receptets anteckning om köp utomlands. Ett originalrecept på papper godkändes på 2/3 apotek.',
      en: 'Tried in Tallinn, 11/2026: the e-prescription was found at 0 of 3 pharmacies, most likely because it was marked for purchase abroad. A paper original was accepted at 2 of 3.',
    },
  },
  {
    code: 'LV',
    inCountry: { fi: 'Latviassa', sv: 'i Lettland', en: 'in Latvia' },
    inLanguage: { fi: 'latviaksi', sv: 'på lettiska', en: 'in Latvian' },
    language: 'lv',
    field: {
      fi: 'Kokeiltu Riiassa 11/2026: e-resepti löytyi 1/1 apteekista. Kun maan järjestelmä oli noin tunnin poissa käytöstä, e-reseptejä ei saatu mistään apteekista.',
      sv: 'Prövat i Riga 11/2026: e-receptet hittades på 1/1 apotek. När landets system var ur bruk i ungefär en timme kunde inget apotek hämta e-recept.',
      en: 'Tried in Riga, 11/2026: the e-prescription was found at 1 of 1 pharmacies. While the national system was down for about an hour, no pharmacy could fetch e-prescriptions.',
    },
  },
  {
    code: 'LT',
    inCountry: { fi: 'Liettuassa', sv: 'i Litauen', en: 'in Lithuania' },
    inLanguage: { fi: 'liettuaksi', sv: 'på litauiska', en: 'in Lithuanian' },
    language: 'lt',
    field: {
      fi: 'Kokeiltu Liettuassa 11/2026: e-resepti löytyi 2/2 apteekista pelkällä passilla.',
      sv: 'Prövat i Litauen 11/2026: e-receptet hittades på 2/2 apotek med enbart pass.',
      en: 'Tried in Lithuania, 11/2026: the e-prescription was found at 2 of 2 pharmacies with the passport alone.',
    },
  },
  {
    code: 'PL',
    inCountry: { fi: 'Puolassa', sv: 'i Polen', en: 'in Poland' },
    inLanguage: { fi: 'puolaksi', sv: 'på polska', en: 'in Polish' },
    language: 'pl',
    field: {
      fi: 'Kokeiltu Varsovassa 11/2026: e-resepti löytyi 2/3 apteekista, kerran vasta kun farmaseutti tuli avuksi.',
      sv: 'Prövat i Warszawa 11/2026: e-receptet hittades på 2/3 apotek, en gång först när farmaceuten kom till hjälp.',
      en: 'Tried in Warsaw, 11/2026: the e-prescription was found at 2 of 3 pharmacies, once only after the pharmacist took over.',
    },
  },
  {
    code: 'CZ',
    inCountry: { fi: 'Tšekissä', sv: 'i Tjeckien', en: 'in Czechia' },
    inLanguage: { fi: 'tšekiksi', sv: 'på tjeckiska', en: 'in Czech' },
    language: 'cs',
    field: {
      fi: 'Kokeiltu Prahassa 11/2026: e-resepti löytyi 0/3 apteekista. Paperinen alkuperäisresepti kävi 2/3 apteekissa.',
      sv: 'Prövat i Prag 11/2026: e-receptet hittades på 0/3 apotek. Ett originalrecept på papper godkändes på 2/3 apotek.',
      en: 'Tried in Prague, 11/2026: the e-prescription was found at 0 of 3 pharmacies. A paper original was accepted at 2 of 3.',
    },
  },
  {
    code: 'HR',
    inCountry: { fi: 'Kroatiassa', sv: 'i Kroatien', en: 'in Croatia' },
    inLanguage: { fi: 'kroatiaksi', sv: 'på kroatiska', en: 'in Croatian' },
    language: 'hr',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Zagrebissa 11/2026: e-resepti toimi pelkällä henkilötodistuksella 1/5 apteekissa. Kaksi halusi myös eurooppalaisen sairaanhoitokortin, ja kaksi ei löytänyt järjestelmää.',
      sv: 'Prövat i Zagreb 11/2026: e-receptet fungerade med enbart identitetsbevis på 1/5 apotek. Två ville också ha det europeiska sjukvårdskortet, och två hittade inte systemet.',
      en: 'Tried in Zagreb, 11/2026: the e-prescription worked with an ID alone at 1 of 5 pharmacies. Two also wanted the European Health Insurance Card, and two could not find the system.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Zagrebissa 11/2026, 5 apteekkia: varmin tapa oli, että lääkäri lähettää reseptin sähköpostilla ja apteekki tulostaa ja leimaa sen.',
      sv: 'Prövat i Zagreb 11/2026, 5 apotek: det säkraste sättet var att läkaren skickar receptet per e-post och apoteket skriver ut och stämplar det.',
      en: 'Tried in Zagreb, 11/2026, 5 pharmacies: the safest route was for the doctor to email the prescription, and for the pharmacy to print and stamp it.',
    },
  },
  {
    code: 'PT',
    inCountry: { fi: 'Portugalissa', sv: 'i Portugal', en: 'in Portugal' },
    inLanguage: { fi: 'portugaliksi', sv: 'på portugisiska', en: 'in Portuguese' },
    language: 'pt',
    field: {
      fi: 'Kokeiltu Lissabonissa 11/2026: yksikään 6 apteekista ei pystynyt hakemaan e-reseptiä. Paperinen resepti kävi 3/3 apteekissa.',
      sv: 'Prövat i Lissabon 11/2026: inget av 6 apotek kunde hämta e-receptet. Ett pappersrecept godkändes på 3/3 apotek.',
      en: 'Tried in Lisbon, 11/2026: none of 6 pharmacies had a way to look the e-prescription up. A paper prescription was accepted at 3 of 3.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Lissabonissa 11/2026, 6 apteekkia: apteekkiin sähköpostilla lähetetty PDF-resepti kävi.',
      sv: 'Prövat i Lissabon 11/2026, 6 apotek: ett recept som skickats till apoteket per e-post som PDF godkändes.',
      en: 'Tried in Lisbon, 11/2026, 6 pharmacies: a PDF of the prescription emailed to the pharmacy was accepted.',
    },
  },
  {
    code: 'ES',
    inCountry: { fi: 'Espanjassa', sv: 'i Spanien', en: 'in Spain' },
    inLanguage: { fi: 'espanjaksi', sv: 'på spanska', en: 'in Spanish' },
    language: 'es',
    field: {
      fi: 'Kokeiltu Barcelonassa, Málagassa ja Fuengirolassa 11/2026: e-resepti löytyi 1/8 apteekista, henkilötunnuksella.',
      sv: 'Prövat i Barcelona, Málaga och Fuengirola 11/2026: e-receptet hittades på 1/8 apotek, med personbeteckningen.',
      en: 'Tried in Barcelona, Málaga and Fuengirola, 11/2026: the e-prescription was found at 1 of 8 pharmacies, with the personal identity code.',
    },
  },
  {
    code: 'DE',
    inCountry: { fi: 'Saksassa', sv: 'i Tyskland', en: 'in Germany' },
    inLanguage: { fi: 'saksaksi', sv: 'på tyska', en: 'in German' },
    language: 'de',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Berliinissä, Frankfurtissa, Stuttgartissa ja Münchenissä 11/2026: lääkärin sähköposti kävi 8/11 apteekissa. Frankfurtissa 4/4 vaati alkuperäisen paperireseptin.',
      sv: 'Prövat i Berlin, Frankfurt, Stuttgart och München 11/2026: läkarens e-post godkändes på 8/11 apotek. I Frankfurt krävde 4/4 originalreceptet på papper.',
      en: 'Tried in Berlin, Frankfurt, Stuttgart and Munich, 11/2026: a doctor’s email was accepted at 8 of 11 pharmacies. In Frankfurt 4 of 4 required the paper original.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Münchenissä 11/2026: lääkärin sähköposti tai faksi kävi 5/5 apteekissa. Berliinissä sähköposti kävi 1/3 apteekissa.',
      sv: 'Prövat i München 11/2026: läkarens e-post eller fax godkändes på 5/5 apotek. I Berlin godkändes e-post på 1/3 apotek.',
      en: 'Tried in Munich, 11/2026: a doctor’s email or fax was accepted at 5 of 5 pharmacies. In Berlin email was accepted at 1 of 3.',
    },
  },
  {
    code: 'AT',
    inCountry: { fi: 'Itävallassa', sv: 'i Österrike', en: 'in Austria' },
    inLanguage: { fi: 'saksaksi', sv: 'på tyska', en: 'in German' },
    language: 'de',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Wienissä 11/2026: resepti puhelimen näytöltä, PDF:nä tai kuvana, kävi 4/4 apteekissa.',
      sv: 'Prövat i Wien 11/2026: receptet på telefonens skärm, som PDF eller bild, godkändes på 4/4 apotek.',
      en: 'Tried in Vienna, 11/2026: the prescription shown on a phone, as a PDF or a photo, was accepted at 4 of 4 pharmacies.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Wienissä 11/2026: 1/4 apteekista sanoi, että lääkärin sähköposti käy.',
      sv: 'Prövat i Wien 11/2026: 1/4 apotek sade att läkarens e-post går bra.',
      en: 'Tried in Vienna, 11/2026: 1 of 4 pharmacies said a doctor’s email works.',
    },
  },
  {
    code: 'CH',
    inCountry: { fi: 'Sveitsissä', sv: 'i Schweiz', en: 'in Switzerland' },
    inLanguage: { fi: 'saksaksi', sv: 'på tyska', en: 'in German' },
    language: 'de',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Zürichissä 11/2026: sähköpostilla lähetetty resepti kävi 3/3 apteekissa.',
      sv: 'Prövat i Zürich 11/2026: ett recept som skickats per e-post godkändes på 3/3 apotek.',
      en: 'Tried in Zürich, 11/2026: a prescription sent by email was accepted at 3 of 3 pharmacies.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Zürichissä 11/2026: sähköpostilla lähetetty resepti kävi 3/3 apteekissa.',
      sv: 'Prövat i Zürich 11/2026: ett recept som skickats per e-post godkändes på 3/3 apotek.',
      en: 'Tried in Zürich, 11/2026: a prescription sent by email was accepted at 3 of 3 pharmacies.',
    },
  },
  {
    code: 'DK',
    inCountry: { fi: 'Tanskassa', sv: 'i Danmark', en: 'in Denmark' },
    inLanguage: { fi: 'tanskaksi', sv: 'på danska', en: 'in Danish' },
    language: 'da',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Kööpenhaminassa 11/2026: lääkärin sähköposti kävi 1/3 apteekissa, ja faksilla lähetetty resepti toimitettiin kerran. Resepti puhelimen näytöltä ei käynyt (0/1).',
      sv: 'Prövat i Köpenhamn 11/2026: läkarens e-post godkändes på 1/3 apotek, och ett recept som skickats per fax expedierades en gång. Receptet på telefonens skärm godkändes inte (0/1).',
      en: 'Tried in Copenhagen, 11/2026: a doctor’s email was accepted at 1 of 3 pharmacies, and a prescription sent by fax was dispensed once. A prescription on a phone was refused (0 of 1).',
    },
  },
  {
    code: 'NO',
    inCountry: { fi: 'Norjassa', sv: 'i Norge', en: 'in Norway' },
    inLanguage: { fi: 'norjaksi', sv: 'på norska', en: 'in Norwegian' },
    language: 'nb',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Norjassa 11/2026: 2/3 apteekista sanoi, että vain alkuperäinen paperiresepti käy. Lääkärin sähköposti kävi 1/3 apteekissa.',
      sv: 'Prövat i Norge 11/2026: 2/3 apotek sade att bara originalreceptet på papper gäller. Läkarens e-post godkändes på 1/3 apotek.',
      en: 'Tried in Norway, 11/2026: 2 of 3 pharmacies said only the paper original works. A doctor’s email was accepted at 1 of 3.',
    },
  },
  {
    code: 'SE',
    inCountry: { fi: 'Ruotsissa', sv: 'i Sverige', en: 'in Sweden' },
    inLanguage: { fi: 'ruotsiksi', sv: 'på svenska', en: 'in Swedish' },
    language: 'sv',
  },
  {
    code: 'GR',
    inCountry: { fi: 'Kreikassa', sv: 'i Grekland', en: 'in Greece' },
    inLanguage: { fi: 'kreikaksi', sv: 'på grekiska', en: 'in Greek' },
    language: 'el',
    field: {
      fi: 'Kokeiltu Ateenassa 11/2026: antibioottia ei saanut ulkomaisella reseptillä yhdestäkään 4 apteekista.',
      sv: 'Prövat i Aten 11/2026: antibiotika gick inte att få med ett utländskt recept på något av 4 apotek.',
      en: 'Tried in Athens, 11/2026: none of 4 pharmacies dispensed an antibiotic on a foreign prescription.',
    },
  },
  {
    code: 'HU',
    inCountry: { fi: 'Unkarissa', sv: 'i Ungern', en: 'in Hungary' },
    inLanguage: { fi: 'unkariksi', sv: 'på ungerska', en: 'in Hungarian' },
    language: 'hu',
    field: {
      fi: 'Kokeiltu Budapestissa 11/2026: resepti puhelimen näytöltä tai tulosteena hylättiin 3/5 apteekissa.',
      sv: 'Prövat i Budapest 11/2026: receptet på telefonens skärm eller som utskrift avvisades på 3/5 apotek.',
      en: 'Tried in Budapest, 11/2026: a prescription on a phone or as a printout was refused at 3 of 5 pharmacies.',
    },
  },
  {
    code: 'IT',
    inCountry: { fi: 'Italiassa', sv: 'i Italien', en: 'in Italy' },
    inLanguage: { fi: 'italiaksi', sv: 'på italienska', en: 'in Italian' },
    language: 'it',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Milanossa ja Roomassa 11/2026: resepti puhelimen näytöltä kävi Milanossa 4/4 apteekissa, ja Roomassa 3/3 apteekkia olisi toimittanut lääkkeen.',
      sv: 'Prövat i Milano och Rom 11/2026: receptet på telefonens skärm godkändes på 4/4 apotek i Milano, och i Rom skulle 3/3 apotek ha expedierat läkemedlet.',
      en: 'Tried in Milan and Rome, 11/2026: a prescription on a phone was accepted at 4 of 4 pharmacies in Milan, and in Rome 3 of 3 would have dispensed.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Milanossa 11/2026, 4 apteekkia: sähköpostilla lähetetty resepti kävi.',
      sv: 'Prövat i Milano 11/2026, 4 apotek: ett recept som skickats per e-post godkändes.',
      en: 'Tried in Milan, 11/2026, 4 pharmacies: a prescription sent by email was accepted.',
    },
  },
  {
    code: 'MT',
    inCountry: { fi: 'Maltalla', sv: 'på Malta', en: 'in Malta' },
    inLanguage: { fi: 'englanniksi', sv: 'på engelska', en: 'in English' },
    language: 'en',
    field: {
      fi: 'Kokeiltu Maltalla 11/2026: resepti puhelimen näytöltä kävi 2/3 apteekissa. Kolmannessa farmaseutti ei ollut paikalla.',
      sv: 'Prövat på Malta 11/2026: receptet på telefonens skärm godkändes på 2/3 apotek. På det tredje var farmaceuten inte på plats.',
      en: 'Tried in Malta, 11/2026: a prescription on a phone was accepted at 2 of 3 pharmacies. At the third no pharmacist was on duty.',
    },
  },
  {
    code: 'SI',
    inCountry: { fi: 'Sloveniassa', sv: 'i Slovenien', en: 'in Slovenia' },
    inLanguage: { fi: 'sloveeniksi', sv: 'på slovenska', en: 'in Slovenian' },
    language: 'sl',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Ljubljanassa 11/2026: sähköpostilla lähetetty resepti kävi 2/3 apteekissa. Kolmas vaati alkuperäisen paperireseptin tai paikallisen reseptin.',
      sv: 'Prövat i Ljubljana 11/2026: ett recept som skickats per e-post godkändes på 2/3 apotek. Det tredje krävde originalreceptet på papper eller ett lokalt recept.',
      en: 'Tried in Ljubljana, 11/2026: a prescription sent by email was accepted at 2 of 3 pharmacies. The third required the paper original or a local prescription.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Ljubljanassa 11/2026: sähköpostilla lähetetty resepti kävi 2/3 apteekissa.',
      sv: 'Prövat i Ljubljana 11/2026: ett recept som skickats per e-post godkändes på 2/3 apotek.',
      en: 'Tried in Ljubljana, 11/2026: a prescription sent by email was accepted at 2 of 3 pharmacies.',
    },
  },
  {
    code: 'SK',
    inCountry: { fi: 'Slovakiassa', sv: 'i Slovakien', en: 'in Slovakia' },
    inLanguage: { fi: 'slovakiksi', sv: 'på slovakiska', en: 'in Slovak' },
    language: 'sk',
    doctorSends: true,
    field: {
      fi: 'Kokeiltu Bratislavassa 11/2026, 6 apteekkia: useampi hyväksyi sähköpostilla lähetetyn reseptin, ja osa vaati paperisen.',
      sv: 'Prövat i Bratislava 11/2026, 6 apotek: flera godkände ett recept som skickats per e-post, och en del krävde ett pappersrecept.',
      en: 'Tried in Bratislava, 11/2026, 6 pharmacies: several accepted a prescription sent by email, and some required the paper one.',
    },
    doctorEmail: {
      fi: 'Kokeiltu Bratislavassa 11/2026, 6 apteekkia: useampi hyväksyi lääkärin sähköpostilla lähettämän reseptin.',
      sv: 'Prövat i Bratislava 11/2026, 6 apotek: flera godkände ett recept som läkaren skickat per e-post.',
      en: 'Tried in Bratislava, 11/2026, 6 pharmacies: several accepted a prescription emailed by the doctor.',
    },
  },
  // The rest of the EU and the EEA. The trip did not go to these: no `field` and no `doctorSends`.
  // The names are those of homes.ts, and a unit test keeps them so.
  {
    code: 'BE',
    inCountry: { fi: 'Belgiassa', sv: 'i Belgien', en: 'in Belgium' },
    inLanguage: { fi: 'ranskaksi', sv: 'på franska', en: 'in French' },
    language: 'fr',
  },
  {
    code: 'BG',
    inCountry: { fi: 'Bulgariassa', sv: 'i Bulgarien', en: 'in Bulgaria' },
    inLanguage: { fi: 'bulgariaksi', sv: 'på bulgariska', en: 'in Bulgarian' },
    language: 'bg',
  },
  {
    code: 'CY',
    inCountry: { fi: 'Kyproksella', sv: 'på Cypern', en: 'in Cyprus' },
    inLanguage: { fi: 'kreikaksi', sv: 'på grekiska', en: 'in Greek' },
    language: 'el',
  },
  {
    code: 'FR',
    inCountry: { fi: 'Ranskassa', sv: 'i Frankrike', en: 'in France' },
    inLanguage: { fi: 'ranskaksi', sv: 'på franska', en: 'in French' },
    language: 'fr',
  },
  {
    code: 'IE',
    inCountry: { fi: 'Irlannissa', sv: 'på Irland', en: 'in Ireland' },
    inLanguage: { fi: 'englanniksi', sv: 'på engelska', en: 'in English' },
    language: 'en',
  },
  {
    code: 'LU',
    inCountry: { fi: 'Luxemburgissa', sv: 'i Luxemburg', en: 'in Luxembourg' },
    inLanguage: { fi: 'ranskaksi', sv: 'på franska', en: 'in French' },
    language: 'fr',
  },
  {
    code: 'NL',
    inCountry: { fi: 'Alankomaissa', sv: 'i Nederländerna', en: 'in the Netherlands' },
    inLanguage: { fi: 'hollanniksi', sv: 'på nederländska', en: 'in Dutch' },
    language: 'nl',
  },
  {
    code: 'RO',
    inCountry: { fi: 'Romaniassa', sv: 'i Rumänien', en: 'in Romania' },
    inLanguage: { fi: 'romaniaksi', sv: 'på rumänska', en: 'in Romanian' },
    language: 'ro',
  },
  {
    code: 'IS',
    inCountry: { fi: 'Islannissa', sv: 'på Island', en: 'in Iceland' },
    inLanguage: { fi: 'islanniksi', sv: 'på isländska', en: 'in Icelandic' },
    language: 'is',
  },
  {
    code: 'LI',
    inCountry: { fi: 'Liechtensteinissa', sv: 'i Liechtenstein', en: 'in Liechtenstein' },
    inLanguage: { fi: 'saksaksi', sv: 'på tyska', en: 'in German' },
    language: 'de',
  },
];

const BY_CODE = new Map(HERE.map((entry) => [entry.code, entry]));

export const hereOf = (code: string | undefined): Here | undefined => (code ? BY_CODE.get(code) : undefined);
