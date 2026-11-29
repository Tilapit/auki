/**
 * Every view and state shown in /dev/states. Plain data, so the Playwright
 * screenshot test can import it without touching any component.
 * Labels here are developer-facing, not UI copy.
 */
export type Size = 'phone' | 'desktop';
export type Theme = 'light' | 'dark';

export interface ViewInfo {
  id: string;
  title: string;
  note?: string;
  /** Defaults to both. */
  sizes?: Size[];
  /** Defaults to both. The sky scenes look the same in both themes, so they show one. */
  themes?: Theme[];
  /** A selector that must be visible before a screenshot is taken. */
  ready?: string;
  /** Review sheets are taller than one screen: capture the whole page. */
  fullPage?: boolean;
}

export interface ViewGroup {
  id: string;
  title: string;
  note?: string;
  views: ViewInfo[];
}

export const SIZES: Record<Size, { width: number; height: number }> = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
};

const SKY: Theme[] = ['light'];
const PHONE: Size[] = ['phone'];

export const groups: ViewGroup[] = [
  {
    id: 'sky',
    title: 'First visit: the sky follows the sun',
    note: 'Fixed moments in Helsinki. Night, twilight, golden hour and day are blended by sun altitude; windows follow the clock. The theme does not change these scenes.',
    views: [
      { id: 'sky-night', title: 'Night, Thu 19 Nov 20.41 (many windows)', themes: SKY },
      { id: 'sky-late', title: 'Night, Fri 20 Nov 02.30 (few windows)', themes: SKY },
      { id: 'sky-morning', title: 'Morning twilight, 19 Nov 08.10 (some windows)', themes: SKY },
      { id: 'sky-golden', title: 'Golden hour, 19 Nov 15.10', themes: SKY },
      { id: 'sky-twilight', title: 'Twilight, 19 Nov 16.10 (dark by four)', themes: SKY },
      { id: 'sky-day', title: 'Day, 21 Jun 13.20', themes: SKY },
      { id: 'sky-june-night', title: 'Midsummer, 21 Jun 23.00 (still light)', themes: SKY },
    ],
  },
  {
    id: 'start',
    title: 'Start, location and place search',
    note: 'Shown at twilight (19 Nov 16.10).',
    views: [
      { id: 'locating', title: 'Locating', themes: SKY },
      { id: 'waiting', title: 'Waiting for permission (after 8 s)', themes: SKY },
      { id: 'place-search', title: 'Place search', themes: SKY },
      { id: 'place-finding', title: 'Place search: looking the name up', themes: SKY, sizes: ['phone'] },
      { id: 'place-not-found', title: 'Place search: no place by that name', themes: SKY },
      { id: 'place-failed', title: 'Place search: the lookup failed', themes: SKY, sizes: ['phone'] },
      { id: 'place-offline', title: 'Place search: offline', themes: SKY, sizes: ['phone'] },
      { id: 'denied', title: 'Permission denied', themes: SKY },
      { id: 'denied-how', title: 'Permission denied, steps open', themes: SKY, sizes: ['phone'] },
      { id: 'unavailable', title: 'Position unavailable', themes: SKY },
      { id: 'timeout', title: 'Timeout', themes: SKY },
      { id: 'unsupported', title: 'Unsupported or not HTTPS', themes: SKY },
    ],
  },
  {
    id: 'results',
    title: 'Results',
    views: [
      { id: 'searching', title: 'Searching' },
      { id: 'searching-place', title: 'Searching: a searched place, named in the bar and the title' },
      { id: 'searching-approximate', title: 'Searching: approximate location, with the way to place search' },
      { id: 'helsinki-peek', title: 'Helsinki, Thu 20.41: sheet at its lowest, one row', note: 'Desktop has no sheet; it shows the panel.' },
      { id: 'helsinki-half', title: 'Helsinki, Thu 20.41: sheet at the card', sizes: PHONE },
      { id: 'helsinki', title: 'Helsinki, Thu 20.41: card with timeline, full list' },
      { id: 'riga-peek', title: 'Riga, Fri 23.40: sheet at its lowest' },
      { id: 'riga-half', title: 'Riga, Fri 23.40: sheet at the card, which is taller than the 60 % it may take', sizes: PHONE },
      { id: 'riga', title: 'Riga, Fri 23.40: one open, closed ones in one row, banner in the card, edge chip' },
      { id: 'riga-closed', title: 'Riga: "Kiinni nyt" opened (same names with streets)' },
      { id: 'far-open-peek', title: 'Nothing open nearby, a farther one is: sheet at its lowest' },
      { id: 'far-open-half', title: 'Nothing open nearby, a farther one is: sheet at the card', sizes: PHONE },
      {
        id: 'far-open',
        title: 'Nothing open nearby, a farther one is: it leads as "Lähin auki nyt", "Avautuu ensimmäisenä" below it',
        note: 'The 24-hour search within 30 km found one, 6.3 km away in the next town. No walking time, and the route names no way of travel.',
      },
      { id: 'nothing-open-peek', title: 'Nothing open within 30 km: sheet pulled down to its lowest, 112 is the row\'s button' },
      { id: 'nothing-open-half', title: 'Nothing open within 30 km: sheet at the card, where it starts', sizes: PHONE },
      { id: 'nothing-open', title: 'Nothing open within 30 km: the first to open, 112 kept prominent' },
      { id: 'searched', title: 'Searched place: the name from the search, however long' },
      { id: 'straight', title: 'Straight-line fallback (no walking times)' },
      { id: 'stress-peek', title: 'Stress data, Tue 13.15: sheet at its lowest' },
      { id: 'stress-half', title: 'Stress data, Tue 13.15: sheet at the card', sizes: PHONE },
      { id: 'stress', title: 'Stress data: ten results, long and repeated names, unclear hours, approximate location' },
    ],
  },
  {
    id: 'tiles',
    title: 'Results from tiles (M3)',
    note: 'Built from tile data at a fixed moment, Monday 23 Nov 2026 at 20.41, through the same code as the live app. Straight-line distances: what the app shows when walking times did not come within a second and a half.',
    views: [
      { id: 'tiles-peek', title: 'From tiles: sheet at its lowest, the place name is the way to another place' },
      { id: 'tiles-half', title: 'From tiles: sheet at the card', sizes: PHONE },
      { id: 'tiles', title: 'From tiles: one closing soon leads, the data date in the footer' },
      { id: 'tiles-far', title: 'From tiles: nothing nearby open, one 14 km away is' },
      { id: 'tiles-edge', title: 'From tiles: near the edge of the coverage, the note names what is missing' },
      { id: 'stale', title: 'Data older than seven days: a notice in place of the card, nothing reads open' },
    ],
  },
  {
    id: 'walking',
    title: 'Walking times and ehditkö from tiles (M5)',
    note: 'The same tile data with walking times, through the same code as the live app: each walk three tenths longer than the straight line, at 5 km/h. The route line is a layer of the real map and shows on /dev/map.',
    views: [
      { id: 'walking-peek', title: 'On foot: sheet at its lowest, the row leads with the minutes' },
      { id: 'walking-half', title: 'On foot: sheet at the card, with the timeline', sizes: PHONE },
      { id: 'walking', title: 'On foot, Mon 20.41: three minutes away and closing at 21, the timeline; the list by walking time' },
      { id: 'walking-order', title: 'The nearest by straight line is sixteen minutes on foot: it drops down the list, and the card leads with another' },
      { id: 'walking-no-route', title: 'One pharmacy has no walking route: last in the list, with its straight line', sizes: PHONE },
      { id: 'walking-late-peek', title: 'Mon 20.57, too late for the nearest open one: the row says so', sizes: PHONE },
      { id: 'walking-late', title: 'Too late: the warning, the call, and the next open one with its route' },
      { id: 'walking-late-far', title: 'Too late, and nothing else open nearby: the farther open one is the next, and its button promises no walk' },
      { id: 'walking-sheet', title: 'Pharmacy sheet from tiles: the week\'s hours with equal days grouped, website, email, and the link to correct the data', ready: 'dialog[open]' },
      { id: 'walking-sheet-unknown', title: 'Pharmacy sheet, hours missing: the link to correct them under the status', ready: 'dialog[open]', sizes: PHONE },
    ],
  },
  {
    id: 'checked',
    title: 'Old hours (provisional): checked more than a year ago, said next to the status',
    note: 'From tile data on Mon 23 Nov 2026 at 20.41, with invented pharmacies. Where OpenStreetMap\'s check date of the hours is more than a year old and the status rests on those hours, one line says when they were checked, and while the pharmacy is open, where there is a number, the call is one tap away. No check date, a recent one, or hours that are missing or unclear: no line. The status, the order and the timeline are as they were.',
    views: [
      { id: 'checked-card', title: 'Checked in June 2024, closing at 21: the line under the timeline, the call in it' },
      { id: 'checked-sheet', title: 'The same pharmacy\'s details: the line right under the status', ready: 'dialog[open]' },
      { id: 'checked-no-phone', title: 'Closed for the night, checked in May 2023, no number: the line without the call', ready: 'dialog[open]', sizes: PHONE },
      { id: 'checked-late', title: 'Mon 20.57, too late for it: the line under the warning\'s sentence, above its call button', sizes: PHONE },
      { id: 'checked-closed', title: 'Mon 22.00, the pharmacy of June 2024 closed for the night: the line without the call, though it has a number', ready: 'dialog[open]', sizes: PHONE },
    ],
  },
  {
    id: 'hours',
    title: 'Hours coverage (provisional): most nearby pharmacies have no listed hours',
    note: 'Málaga on Mon 23 Nov 2026, from tile data: in Spain 18 % of pharmacies have opening hours in OpenStreetMap. The main case is under "Proposals", current and proposed side by side.',
    views: [
      { id: 'hours-peek', title: 'Sheet at its lowest: the nearest pharmacy leads, and the call is the row\'s button', sizes: ['phone'] },
      { id: 'hours-half', title: 'Sheet at the card: the call comes first, the one known to be open is a line', sizes: ['phone'] },
      { id: 'hours-none', title: '22.30, no pharmacy known to be open: no claim that all are closed, 112 kept prominent' },
      { id: 'hours-no-phone', title: 'The nearest has no phone number either: the route leads, and the text says why', sizes: ['phone'] },
      { id: 'hours-near', title: 'The open one is 220 m past the nearest: it leads as before, and the card says what lies nearer', sizes: ['phone'] },
    ],
  },
  {
    id: 'duty',
    title: 'The duty pharmacy (provisional): where pharmacies take turns out of hours',
    note: 'Leipzig on Mon 23 Nov 2026 at 22.40, from tile data, with invented pharmacies: every one nearby has closed, and the one on duty is in none of these opening hours. The lookup, the number and the source are the real ones, as read on the day data/countries/duty.ts names. The main case is under "Proposals", current and proposed side by side. In Málaga (the views of "Hours coverage") the lookup is a row under the pharmacy known to be open. Athens, also with invented pharmacies, is a country without a lookup. Riga and Helsinki show nothing of this: no official page was found that says their pharmacies take turns.',
    views: [
      { id: 'duty-half', title: 'Nothing open nearby, a farther one is: the sheet starts at the card, where the lookup leads', sizes: PHONE },
      { id: 'duty-nothing-open', title: 'Nothing open within 30 km: the lookup leads, the first to open follows, 112 kept prominent' },
      { id: 'duty-nothing-open-half', title: 'Nothing open within 30 km: sheet at the card', sizes: PHONE },
      { id: 'duty-row', title: 'One open until midnight past six closed ones: our answer stays first, the lookup is one row under it' },
      { id: 'duty-note', title: 'Athens, hours unknown nearby: Greece has no lookup to hand over to, so one line says what a closed door shows' },
      { id: 'duty-door', title: 'Athens at night, all closed: the same in the lead, with the source and the day it was read', sizes: PHONE },
    ],
  },
  {
    id: 'doctor-email',
    title: 'A doctor can email the prescription here (provisional): one line in a pharmacy\'s details',
    note: 'Leipzig on Mon 23 Nov 2026 at 22.40, from tile data, with invented pharmacies and an invented address, for a visitor whose prescription is from Finland. Where the trip saw a prescription emailed to a pharmacy accepted in the pharmacy\'s country (CH, DE, SI, SK, PT, IT, HR, AT), the prescription is from another country and OpenStreetMap has the pharmacy\'s email, the email row says so, with the trip\'s email result under the banner\'s label and a button that copies the address. Nowhere else: not in the card, the list or the banner, not at home, not in DK, NO or SE. Helsinki\'s "sheet" has an email and no line: Finland is not such a country.',
    views: [
      { id: 'doctor-email', title: 'Germany, the pharmacy has an email: the address with "Kopioi", the sentence, Munich\'s and Berlin\'s email result', ready: 'dialog[open]' },
      { id: 'doctor-email-none', title: 'The same country, a pharmacy with a phone and no email: no line', ready: 'dialog[open]', sizes: PHONE },
    ],
  },
  {
    id: 'medicine',
    title: 'Medicine availability (provisional): where to check, never whether',
    note: 'The app hands the question to the country\'s own stock search. The line that opens the dialog is in the card and in every pharmacy sheet of a country that has such a service (see "Proposals" and the sheet views below); Riga has none, so its views are as they were. The dialogs of the other countries are shown over the Helsinki results: only the dialog differs. The last view is the seam for live stock, on invented figures: nothing of it is in the live app.',
    views: [
      { id: 'medicine-fi', title: 'Finland: the field, the link to apteekki.fi, what is sent and what is not', ready: 'dialog[open]' },
      { id: 'medicine-fi-typed', title: 'Finland, a name typed: the link now carries it', ready: 'dialog[open]', sizes: PHONE },
      { id: 'medicine-de', title: 'Germany: no national stock search; a reservation service that under half of the pharmacies have joined, and the dialog says so', ready: 'dialog[open]', sizes: PHONE },
      { id: 'medicine-at', title: 'Austria: the lookup is in an app, so there is no field: the link leads to the Chamber\'s page about the app', ready: 'dialog[open]', sizes: PHONE },
      { id: 'medicine-no', title: 'Norway: no national stock search; the pharmacy association\'s page on how to check each chain', ready: 'dialog[open]', sizes: PHONE },
      { id: 'medicine-se', title: 'Sweden, not in the live app: ready, and waiting for Lif\'s free linking agreement (Fass terms 4.5)', ready: 'dialog[open]', sizes: PHONE, themes: ['light'] },
      { id: 'medicine-stock', title: 'The seam: live stock from a provider, on example data, labelled as such', ready: '[data-stock-example]' },
    ],
  },
  {
    id: 'reports',
    title: 'Visitors\' reports (provisional): offered in a pharmacy\'s details, never asked',
    note: 'The last row of a pharmacy\'s details, with "Ohita" always in view; one screen of chips with no text field; what others told, as facts with the count and the days, from three reports on; and two filters over the list, off until pressed. Stored: the pharmacy, its country, the day, the chips, and with an answer about the prescription whether it was from another country. On example data here, labelled as invented where it is shown: no service is called.',
    views: [
      { id: 'report-row', title: 'No reports to show yet, said in so many words; and the offer, "Ohita" beside it', ready: '[data-report-shown]' },
      { id: 'report-summary', title: 'Five invented reports of this pharmacy as facts: what was said and by how many, prescriptions from another country with the way to the guidance, how many and when; then the offer', ready: '[data-report-shown]' },
      { id: 'report-open', title: 'One screen of chips, three pressed: at most one of a pair, none required; under the prescription\'s pair the one question it brings', ready: '[data-report-dialog][open]' },
      { id: 'report-failed', title: 'The sending failed: the chips stay as they were, and it can be tried again', ready: '[data-report-dialog][open]', sizes: PHONE, themes: ['light'] },
      { id: 'report-thanks', title: 'After sending: thanks in the row\'s place, and no second offer for the same visit', ready: '[data-report-shown]', sizes: PHONE },
      { id: 'report-filter', title: 'The list with "Englantia puhuttiin" on, on invented reports of three pharmacies: two pass, in their own order', ready: '[data-report-filters]' },
      { id: 'report-filter-none', title: 'The same filter with no reports yet, as in the live app today: the list\'s place says so', ready: '[data-report-filters]', sizes: PHONE },
    ],
  },
  {
    id: 'details',
    title: 'Pharmacy sheet and counter card',
    views: [
      { id: 'sheet', title: 'Pharmacy sheet, full data', ready: 'dialog[open]' },
      { id: 'sheet-sparse', title: 'Pharmacy sheet, sparse data', ready: 'dialog[open]' },
      { id: 'sheet-far', title: 'Pharmacy sheet, the farther open one: city in the address, route without walking', ready: 'dialog[open]' },
      { id: 'counter', title: 'Counter card, e-prescription', ready: 'dialog[open]' },
      { id: 'counter-paper', title: 'Counter card, paper (drafted, unreviewed)', ready: 'dialog[open]' },
      { id: 'counter-doctor', title: 'Counter card where a Finnish e-prescription can\'t be used: paper and "the doctor sends it" (Germany\'s card, on the Riga fixture), without the wake lock', ready: 'dialog[open]', sizes: PHONE },
      { id: 'counter-one', title: 'Counter card with one variant and English as the pharmacy\'s language (Malta\'s, on the Riga fixture): no switch, no second language', ready: 'dialog[open]', sizes: PHONE, themes: ['light'] },
      { id: 'counter-visitor', title: 'Counter card in Finnish, for a visitor with an e-prescription from Estonia (on the Helsinki fixture)', ready: 'dialog[open]', sizes: PHONE, themes: ['light'] },
      { id: 'abroad-visitor', title: 'The banner for a prescription from Germany in Latvia: not on Latvia\'s list, paper recognised, the trip\'s line labelled as Finnish', fullPage: true },
      { id: 'abroad-finland', title: 'The banner in Finland for a prescription from Estonia, details and sources open', fullPage: true },
      { id: 'abroad-ask', title: 'The banner when the device suggests no country: it asks', sizes: PHONE, themes: ['light'], fullPage: true },
      { id: 'abroad', title: 'Every country\'s banner and counter-card lines, for reading through: the 21 countries covered until 27 Nov 2026', sizes: PHONE, themes: ['light'], fullPage: true },
      { id: 'abroad-2', title: 'The same for the ten countries that joined on 27 Nov 2026', sizes: PHONE, themes: ['light'], fullPage: true },
      { id: 'abroad-pairs', title: 'A pair for each kind of answer, and the footer\'s line at home, for reading through', sizes: PHONE, themes: ['light'], fullPage: true },
      { id: 'handoff', title: 'The hand-off link (provisional): the banner with #rx=p, where the paper answer leads; without a link it is as in "riga". The card on paper is "counter-paper"', sizes: PHONE, fullPage: true },
    ],
  },
  {
    id: 'problems',
    title: 'Problems after the position is known',
    views: [
      { id: 'none', title: 'None found' },
      { id: 'offline', title: 'Offline' },
      { id: 'error', title: 'Service error' },
      { id: 'not-covered', title: 'Outside the covered countries, country known' },
      { id: 'not-covered-unknown', title: 'Outside the covered countries, country not known', sizes: ['phone'] },
    ],
  },
  {
    id: 'pages',
    title: 'Pages',
    views: [
      { id: 'data', title: 'The data page: the numbers of the last run, one country kept from an earlier run', fullPage: true },
      { id: 'data-failed', title: 'The data page: the numbers did not load', sizes: ['phone'], themes: ['light'] },
      { id: 'privacy', title: 'What the app sends: every request of lib/requests.ts, the links the user opens, what the device keeps, and how it is checked', fullPage: true },
    ],
  },
  {
    id: 'components',
    title: 'Components',
    views: [
      { id: 'components', title: 'Glyphs, status lines, buttons, markers', sizes: ['phone'], fullPage: true },
    ],
  },
  {
    id: 'card',
    title: 'Lähin auki nyt: the ehditkö cases',
    note: 'One case to a page: the card is a landmark with a name, and no page of the app has two of them.',
    views: [
      { id: 'card-timeline', title: '1. Closes within the hour: timeline', sizes: PHONE },
      { id: 'card-tight', title: '1b. Tight slack: under 5 min', sizes: PHONE },
      { id: 'card-tight-far', title: '1c. Tight slack: under a fifth of the walk (5 min after a 30 min walk)', sizes: PHONE },
      { id: 'card-late', title: '2. Arrival after closing: the closing one keeps Soita, the next open one has the main actions', sizes: PHONE },
      { id: 'card-later', title: '3. Closes later: status line only', sizes: PHONE },
      { id: 'card-abroad', title: '4. Open 24 hours, abroad, nearer ones closed, no phone number', sizes: PHONE, fullPage: true },
      { id: 'card-long', title: '5. Long name, three actions, no prescriptions', sizes: PHONE },
      { id: 'card-straight', title: '6. Straight-line fallback: metres lead, no timeline', sizes: PHONE },
    ],
  },
];

export interface Proposal {
  id: string;
  title: string;
  reason: string;
  current: ViewInfo;
  proposed: ViewInfo;
}

/** The duty-pharmacy lookup of M6 (PLAN.md section 5): it changes the card's layout, so it is shown here first. Provisional: waiting for Janne. */
const dutyLookup: Proposal = {
  id: 'duty',
  title: 'Where pharmacies take turns at night, the country\'s own duty lookup leads the card',
  reason:
    'In Germany and many other countries pharmacies take turns out of hours, and OpenStreetMap\'s opening hours do not show whose turn it is. Today the card says that nothing is open, or sends people to a 24-hour pharmacy kilometres away, while the one on duty may be round the corner. Proposed: when nothing nearby is open, the official lookup leads the card (a link, and the phone number where the official page gives one), with one line on why our list may miss it and the source with the day it was read. The farther open pharmacy and "Avautuu ensimmäisenä" stay under it. On the phone the sheet then starts at the card. Countries where the same pharmacies simply have long hours show nothing of this. Provisional: waiting for Janne.',
  current: { id: 'duty-current', title: 'Current: the farther 24-hour pharmacy leads, and nothing says that pharmacies take turns' },
  proposed: { id: 'duty-proposed', title: 'Proposed: "Päivystävä apteekki" leads, the farther open one and the first to open follow' },
};

/** Hours coverage, Janne's decision 1 of 23 Nov 2026 on the M3 report: built provisionally, waiting for a look. */
const hoursCoverage: Proposal = {
  id: 'hours',
  title: 'Where most nearby pharmacies have no listed hours, the card does not send people past them',
  reason:
    'In Southern Europe most pharmacies have no opening hours in OpenStreetMap (Greece 7 %, Spain 18 %). Today the card leads with the nearest pharmacy whose hours say it is open, here 1.9 km away past seven that may well be open. Proposed: when most of the nearer pharmacies have hours we can\'t read and the open one is more than 500 m farther than the nearest of them, the nearest leads. The card says how many there are, puts the call first, and keeps the one known to be open as a line. The heading stops counting open pharmacies. Provisional: waiting for Janne.',
  current: { id: 'hours-current', title: 'Current: the far one with known hours leads' },
  proposed: { id: 'hours-proposed', title: 'Proposed: the nearest leads, call first, the known open one as a line' },
};

/** The phone's sheet, from Janne's notes of 23 Nov 2026 after trying M4 on an iPhone: built provisionally, waiting for a look. */
const compactSheet: Proposal = {
  id: 'sheet',
  title: 'The phone\'s sheet rests on one row, and has three places',
  reason:
    'On an iPhone the collapsed "Lähin auki nyt" took a quarter of the screen, and the sheet could not go lower. Proposed: at its lowest the sheet is the handle and one row (the cross, the name, the distance and the status, and the route as the row\'s button), so the map has the screen. One pull up is the card, the next is the list, nearly full height. Provisional: waiting for Janne.',
  current: { id: 'sheet-current', title: 'Current: the collapsed sheet is the answer in three lines with two buttons', sizes: PHONE },
  proposed: { id: 'sheet-proposed', title: 'Proposed: one row; the card and the list are one and two pulls up', sizes: PHONE },
};

/** Medicine availability, Janne's note for the night of 24 Nov 2026: built provisionally, waiting for a look. */
const medicineLine: Proposal = {
  id: 'medicine',
  title: 'A way to check a medicine\'s stock: one line under the card and in the pharmacy sheet',
  reason:
    'Janne approved the scope change on 24 Nov 2026: where a country has its own stock search, the app hands over to it. Since 26 Nov 2026 a row of its own, "Tarkista lääkkeen saatavuus" with the service\'s address under it, as the card\'s last section and under "Ei varastossa?" in every pharmacy sheet (until then one quiet line there). It opens a dialog that names the service, takes the medicine\'s name where the service\'s address can carry one, and says what is sent and to whom. Nothing is asked before the line is pressed. Provisional: the placement, the wording, and the link opening in a tab of its own.',
  current: { id: 'medicine-current', title: 'Current: the card ends with "Ei varastossa? Seuraava auki"' },
  proposed: { id: 'medicine-proposed', title: 'Proposed: the line is the card\'s last section' },
};

/** The hierarchy of a pharmacy's details, Janne's brief of 27 Nov 2026: decided by him and built, shown here as before and after. */
const detailsHierarchy: Proposal = {
  id: 'details-hierarchy',
  title: 'A pharmacy\'s details: before and after',
  reason:
    'Janne on his iPhone, 27 Nov 2026: everything was the same small text on the same dark ground. Now the name, the status and the walking time are large at the top; the route, the call and the medicine search are one row of buttons; the hours and the contacts are an inset group on a lighter surface; everything else is a list of rows, each with an icon and a mark at its end; and the dark sheet is a step lighter than the map, with a lit top edge. The "before" is a frozen copy of the old component, kept for this comparison only.',
  current: { id: 'details-before', title: 'Before: facts, then four buttons one under the other, then sentences and rows', ready: 'dialog[open]' },
  proposed: { id: 'details-after', title: 'After: large head, a row of main actions, an inset group of facts, a list of rows', ready: 'dialog[open]' },
};

/** The same for the card. */
const cardHierarchy: Proposal = {
  id: 'card-hierarchy',
  title: 'The card: before and after',
  reason:
    'The card takes the same two forms as the details: the main actions as one row of equal buttons with the medicine search among them, and "Ei varastossa? Seuraava auki" and "Näytä apteekissa" as rows of a list. Shown with every part a card can have at once (a timeline, a next open pharmacy, the counter card, a stock search), which no one place has.',
  current: { id: 'card-before', title: 'Before: buttons in a line, a sentence with a link, the medicine row last' },
  proposed: { id: 'card-after', title: 'After: a row of main actions, then a list of rows' },
};

/** The first view on a phone, Janne's brief of 28 Nov 2026: decided by him and built, shown here as before and after. */
const firstView: Proposal = {
  id: 'first-view',
  title: 'The first view on a phone: the answer, and one way into its details',
  reason:
    'Janne, 28 Nov 2026: the card showed half way up with the list under it, and nothing said how to see all of the nearest pharmacy. Now the app opens at the card. Its whole head (the heading, the name, the walking time, the status or the timeline) is one press with a chevron, and opens the details in full; so does a pull up, by a grabber that can be seen. The others are one row under the card, with their heading and how many there are. The sheet rests under the last whole section of the card that fits in 60 % of the screen, with that row right under it.',
  current: { id: 'first-before', title: 'Before: the app opened at the row; the card was one press or pull up', sizes: PHONE },
  proposed: { id: 'first-after', title: 'After: the app opens at the card, which opens with a press anywhere on its head; the others are one row under it', sizes: PHONE },
};

/** The same, one step on. */
const firstViewOpen: Proposal = {
  id: 'first-view-open',
  title: 'One step on: the card, and the nearest pharmacy in full',
  reason:
    'Before, the card was one step up from the row: its name opened the details at the middle height, a pull up showed the list, and "Kaikki N apteekkia" was the way to the others. Now one press on the card, or a pull up, opens the details in full. "Reitti" and a row of the list still open them at the middle height, with the map and the route above.',
  current: { id: 'first-before-open', title: 'Before: the card, one step up from where the app opened', sizes: PHONE },
  proposed: { id: 'first-after-open', title: 'After: a press on the card or a pull up, and the nearest pharmacy is there in full', sizes: PHONE, ready: 'dialog[open]' },
};

/** Proposals and decided changes still worth a look, each shown as before and after side by side. Decided ones move to DESIGN-LOG.md. */
/** The first window on the city's map, Janne's brief of 28 Nov 2026: shown next to the current one, which stays the default. */
const firstMap: Proposal = {
  id: 'first-map',
  title: 'The first window on the map: the city of the device\'s time zone, dimmed, with its pharmacies lit',
  reason:
    'The first window says what the app does but shows nothing of it. Proposed: the window stands on the map of the city the device\'s time zone points to (read on the device), its streets dimmed and its pharmacies lit as they are now, from the tiles; the line and the two buttons in a panel where the results\' sheet will be. Location is still asked only from the button. Live, that map costs two requests before any press, to the map tile host and to our tiles, and both carry the city of the time zone: a change to the privacy claims, so it is in /dev only (/dev/first/here shows it live). Here, without services, the pharmacies of the Helsinki fixture on the ground colour. Provisional: waiting for Janne.',
  current: { id: 'first-map-current', title: 'Current: the dusk scene, the line and the two buttons' },
  proposed: { id: 'first-map-proposed', title: 'Proposed: the same line and buttons on the city\'s map, its pharmacies lit' },
};

export const proposals: Proposal[] = [firstMap, firstView, firstViewOpen, dutyLookup, detailsHierarchy, cardHierarchy, medicineLine, compactSheet, hoursCoverage];

export const allViews: ViewInfo[] = [...groups.flatMap((group) => group.views), ...proposals.flatMap((p) => [p.current, p.proposed])];
