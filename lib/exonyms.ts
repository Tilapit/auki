import type { Locale } from './i18n';

/**
 * City names in the UI language. OpenStreetMap writes addr:city in the local language
 * ("Rīga", "København K"); the Finnish UI says "Riika", the Swedish and the English one "Riga".
 *
 * Only the larger cities of the covered countries (PLAN.md section 8) that have an
 * established name in Finnish or English, plus the two towns where a Finn most often meets
 * a Swedish name (Haparanda, Mariehamn). A language is left out where it uses the local name
 * ("Tallinn" in English, "Praha" in Finnish). Everything else keeps the OpenStreetMap spelling.
 * A city written in another alphabet ("София", "Λευκωσία") has its name in every language.
 * Swedish (2 Dec 2026, a draft) has the names Swedish uses for the same cities, and the Swedish
 * names of Finland's towns, which OpenStreetMap writes in Finnish.
 */
const EXONYMS: Record<string, Partial<Record<Locale, string>>> = {
  // Estonia
  Tallinn: { fi: 'Tallinna' },
  Tartu: { fi: 'Tartto' },
  // Latvia
  Rīga: { fi: 'Riika', sv: 'Riga', en: 'Riga' },
  // Lithuania
  Vilnius: { fi: 'Vilna' },
  // Poland
  Warszawa: { fi: 'Varsova', en: 'Warsaw' },
  Kraków: { fi: 'Krakova' },
  // Czechia
  Praha: { sv: 'Prag', en: 'Prague' },
  // Germany
  Berlin: { fi: 'Berliini' },
  Hamburg: { fi: 'Hampuri' },
  München: { en: 'Munich' },
  Köln: { en: 'Cologne' },
  Nürnberg: { en: 'Nuremberg' },
  Hannover: { en: 'Hanover' },
  Lübeck: { fi: 'Lyypekki' },
  // Denmark
  København: { fi: 'Kööpenhamina', sv: 'Köpenhamn', en: 'Copenhagen' },
  // Sweden
  Stockholm: { fi: 'Tukholma' },
  Göteborg: { en: 'Gothenburg' },
  Luleå: { fi: 'Luulaja' },
  Umeå: { fi: 'Uumaja' },
  Haparanda: { fi: 'Haaparanta' },
  // Portugal
  Lisboa: { fi: 'Lissabon', sv: 'Lissabon', en: 'Lisbon' },
  // Spain
  Sevilla: { en: 'Seville' },
  València: { fi: 'Valencia', sv: 'Valencia', en: 'Valencia' },
  // Finland
  Mariehamn: { fi: 'Maarianhamina' },
  // Finland's bilingual towns and the larger towns with a Swedish name: OpenStreetMap writes addr:city in Finnish there, and the Swedish UI says it in Swedish.
  Helsinki: { sv: 'Helsingfors' },
  Espoo: { sv: 'Esbo' },
  Vantaa: { sv: 'Vanda' },
  Kauniainen: { sv: 'Grankulla' },
  Turku: { sv: 'Åbo' },
  Tampere: { sv: 'Tammerfors' },
  Oulu: { sv: 'Uleåborg' },
  Pori: { sv: 'Björneborg' },
  Vaasa: { sv: 'Vasa' },
  Porvoo: { sv: 'Borgå' },
  Lahti: { sv: 'Lahtis' },
  Hämeenlinna: { sv: 'Tavastehus' },
  Lappeenranta: { sv: 'Villmanstrand' },
  Kokkola: { sv: 'Karleby' },
  Pietarsaari: { sv: 'Jakobstad' },
  Raasepori: { sv: 'Raseborg' },
  Tammisaari: { sv: 'Ekenäs' },
  Karjaa: { sv: 'Karis' },
  Hanko: { sv: 'Hangö' },
  Loviisa: { sv: 'Lovisa' },
  Kirkkonummi: { sv: 'Kyrkslätt' },
  Sipoo: { sv: 'Sibbo' },
  Parainen: { sv: 'Pargas' },
  Naantali: { sv: 'Nådendal' },
  Kaarina: { sv: 'S:t Karins' },
  Raisio: { sv: 'Reso' },
  Rauma: { sv: 'Raumo' },
  Uusikaupunki: { sv: 'Nystad' },
  Savonlinna: { sv: 'Nyslott' },
  Mikkeli: { sv: 'S:t Michel' },
  Kajaani: { sv: 'Kajana' },
  Tornio: { sv: 'Torneå' },
  Raahe: { sv: 'Brahestad' },
  Hamina: { sv: 'Fredrikshamn' },
  Lohja: { sv: 'Lojo' },
  Järvenpää: { sv: 'Träskända' },
  Kerava: { sv: 'Kervo' },
  Tuusula: { sv: 'Tusby' },
  Hyvinkää: { sv: 'Hyvinge' },
  Inkoo: { sv: 'Ingå' },
  Siuntio: { sv: 'Sjundeå' },
  Kristiinankaupunki: { sv: 'Kristinestad' },
  Uusikaarlepyy: { sv: 'Nykarleby' },
  Närpiö: { sv: 'Närpes' },
  Kaskinen: { sv: 'Kaskö' },
  Kemiönsaari: { sv: 'Kimitoön' },
  Iisalmi: { sv: 'Idensalmi' },
  // Belgium: Brussels is written in French, in Dutch or in both
  Bruxelles: { fi: 'Bryssel', sv: 'Bryssel', en: 'Brussels' },
  Brussel: { fi: 'Bryssel', sv: 'Bryssel', en: 'Brussels' },
  Antwerpen: { en: 'Antwerp' },
  Gent: { en: 'Ghent' },
  Brugge: { sv: 'Brygge', en: 'Bruges' },
  Oostende: { en: 'Ostend' },
  // Bulgaria
  София: { fi: 'Sofia', sv: 'Sofia', en: 'Sofia' },
  Пловдив: { fi: 'Plovdiv', sv: 'Plovdiv', en: 'Plovdiv' },
  Варна: { fi: 'Varna', sv: 'Varna', en: 'Varna' },
  Бургас: { fi: 'Burgas', sv: 'Burgas', en: 'Burgas' },
  // Cyprus
  Λευκωσία: { fi: 'Nikosia', sv: 'Nicosia', en: 'Nicosia' },
  Λεμεσός: { fi: 'Limassol', sv: 'Limassol', en: 'Limassol' },
  Λάρνακα: { fi: 'Larnaka', sv: 'Larnaca', en: 'Larnaca' },
  Πάφος: { fi: 'Pafos', sv: 'Pafos', en: 'Paphos' },
  // France
  Paris: { fi: 'Pariisi' },
  Nice: { fi: 'Nizza' },
  Dunkerque: { en: 'Dunkirk' },
  // Ireland, where an address is in Irish
  'Baile Átha Cliath': { fi: 'Dublin', sv: 'Dublin', en: 'Dublin' },
  Corcaigh: { fi: 'Cork', sv: 'Cork', en: 'Cork' },
  Luimneach: { fi: 'Limerick', sv: 'Limerick', en: 'Limerick' },
  Gaillimh: { fi: 'Galway', sv: 'Galway', en: 'Galway' },
  // Luxembourg
  Luxembourg: { fi: 'Luxemburg', sv: 'Luxemburg' },
  Lëtzebuerg: { fi: 'Luxemburg', sv: 'Luxemburg', en: 'Luxembourg' },
  // The Netherlands: The Hague has two names of its own
  'Den Haag': { fi: 'Haag', sv: 'Haag', en: 'The Hague' },
  "'s-Gravenhage": { fi: 'Haag', sv: 'Haag', en: 'The Hague' },
  // Romania
  București: { fi: 'Bukarest', sv: 'Bukarest', en: 'Bucharest' },
  // Iceland
  Reykjavík: { fi: 'Reykjavik', sv: 'Reykjavik', en: 'Reykjavik' },
};

/** Mappers also write "Riga" and "RĪGA": compare without case and combining marks. */
const fold = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

const TABLE = new Map(Object.entries(EXONYMS).map(([local, names]) => [fold(local), names]));

/** Danish addresses carry the postal district in addr:city: "København K", "København SV". */
const POSTAL_DISTRICT = /\s(?:[CKMNSVØ]|[NS][VØ])$/u;

/** The city in the UI language when it has an established name there, otherwise as OpenStreetMap writes it. */
export function cityName(city: string, locale: Locale): string {
  const names = TABLE.get(fold(city)) ?? TABLE.get(fold(city.replace(POSTAL_DISTRICT, '')));
  return names?.[locale] ?? city;
}
