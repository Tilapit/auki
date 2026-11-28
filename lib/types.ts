import type { Locale } from './i18n';
import type { WeekLine } from './week.ts';

/** The four shapes of the status glyph (PLAN.md section 6). */
export type GlyphState = 'open' | 'soon' | 'closed' | 'unknown';

export type Weekday = 'mo' | 'tu' | 'we' | 'th' | 'fr' | 'sa' | 'su';

/**
 * Status as the client sees it once hours and the current time are combined (M3).
 * Times are local wall-clock strings, "HH:mm"; "24:00" means midnight at the end of the day.
 */
export type OpenStatus =
  /** local: the time is on the pharmacy's clock, which is not the device's. The line then says so. */
  | { kind: 'open'; closes: string; local?: boolean }
  | { kind: 'soon'; closes: string; local?: boolean }
  | { kind: 'open24' }
  | { kind: 'closed'; opens?: { day: 'today' | 'tomorrow' | Weekday; time: string }; local?: boolean }
  | { kind: 'missing' }
  | { kind: 'unparseable'; raw: string }
  | { kind: 'uncertain'; raw: string }
  /** The data is more than seven days old: nothing is read from it (PLAN.md 7.4). */
  | { kind: 'stale' };

export interface Pharmacy {
  id: string;
  /** null when OpenStreetMap has no name, brand or operator: the UI shows "Apteekki" / "Pharmacy". */
  name: string | null;
  street?: string;
  /** addr:city as written in OpenStreetMap, not translated. */
  city?: string;
  lat: number;
  lon: number;
  /** ISO code of the country the pharmacy is in, from its tile. It decides which country's own services the sheet offers. */
  country?: string;
  status: OpenStatus;
  /** The coming seven days, equal days grouped (lib/week.ts). Left out where the hours aren't known as times. */
  hours?: WeekLine[];
  /** Whole minutes on foot, rounded up, and the length of that walk. Left out where no walking time is known. */
  walkMin?: number;
  walkMeters?: number;
  straightMeters: number;
  /** Open now, but a walk from here would end at closing time or after it. */
  tooLate?: boolean;
  phone?: string;
  /** As OpenStreetMap has them: `email` or `contact:email`, `website` or `contact:website`. */
  email?: string;
  website?: string;
  wheelchair?: 'yes' | 'limited' | 'no';
  /** Free text from OpenStreetMap, in whatever language the mapper wrote it. */
  wheelchairNote?: string;
  /** false when OpenStreetMap says dispensing=no. */
  dispensing?: boolean;
  /** check_date of the opening hours, ISO date. */
  checkDate?: string;
  /**
   * The hours were last checked more than a year before the moment the status is for, and the
   * status rests on them (`checkedLongAgo` in lib/status.ts): the card and the details say when.
   */
  checkedLongAgo?: boolean;
}

export type Ehditko =
  | { kind: 'timeline'; arrive: string; closes: string; slackMin: number }
  | { kind: 'tooLate'; arrive: string; closes: string }
  | { kind: 'none' };

export interface MapViewSpec {
  center: [number, number];
  zoom: number;
}

/** The country a pharmacy is in, as the buttons that open the counter card name its language. */
export interface CountryInfo {
  code: string;
  /** "latviaksi" / "in Latvian" */
  inLanguage: Record<Locale, string>;
}

/** What the card is shown for: a Finnish e-prescription, a paper original, or a prescription the doctor sends to the pharmacy. */
export type CardVariant = 'ePrescription' | 'paper' | 'doctorSends';

export interface CardPhrases {
  /** BCP 47 tag of the local language. */
  lang: string;
  reviewed: boolean;
  /** Only the variants that make sense in the country: no e-prescription lines where it can't be bought with one. */
  variants: Partial<Record<CardVariant, { local: string[]; english: string }>>;
  pharmacist: { local: string; english: string };
}

/** One fixed moment in one place: everything a results view needs. */
export interface Scene {
  id: string;
  /** The place name from the search. Left out when the user was located: then the city comes from the results. */
  searched?: string;
  /** Local wall-clock time of the search, "HH:mm". */
  updated: string;
  user: { lat: number; lon: number; approximate?: boolean };
  distance: 'walking' | 'straight';
  /** Sorted, at most ten. */
  pharmacies: Pharmacy[];
  /** An open pharmacy outside the list, from the 24-hour query. */
  farOpen?: Pharmacy;
  ehditko: Ehditko;
  /** When the nearest ones are closed: when most of them open again. */
  closedOpens?: { from: string; to: string };
  /** Every pharmacy's data is too old to read: a notice takes the card's place. */
  stale?: boolean;
  /** When the oldest data shown was fetched from OpenStreetMap, epoch seconds. */
  dataFrom?: number;
  /** Countries next to the position that are not covered, as ISO codes: the results say what is missing. */
  missing?: string[];
  /** The country of the nearest pharmacy, and the share of its pharmacies that have opening hours in OpenStreetMap (index.json). */
  hoursListed?: { country: string; share: number };
  /**
   * ISO code of the country the card's pharmacy is in. With the home country, which only the
   * device knows, it decides what the prescription banner and the counter card say (PLAN.md section 8).
   */
  here?: string;
  /** Fixtures only: the home country the view is shown for. The live app takes it from the device (lib/home.ts). */
  home?: string | null;
  views: { phone: MapViewSpec; desktop: MapViewSpec };
}
