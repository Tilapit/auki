import { describe, expect, it } from 'vitest';
import {
  EVERYWHERE,
  EXCHANGE,
  HERE,
  HOMES,
  NOT_ABROAD,
  NO_FOREIGN,
  OTHER,
  PHRASES,
  REQUIRED,
  SOURCES,
  cardFor,
  countryName,
  ePrescription,
  everyPair,
  guideFor,
  homeFromLanguages,
  homesFor,
  paper,
  type Guide,
  type Source,
  type SourceId,
} from '@/data/countries';
import { COUNTRY_CODES } from '@/lib/countries';
import { date } from '@/lib/format';
import { kamppi, resultOf, HERE as POSITION, MONDAY_EVENING } from '@/lib/fixtures/tiles';
import { suggestedHome } from '@/lib/home';
import { toScene } from '@/lib/live';

/**
 * The prescription guidance (data/countries/, PLAN.md section 8): what the "Resepti
 * kotimaasta?" banner and the counter card are made of, for a prescription from any country
 * at a pharmacy in any covered one. These hold the rules the data and the texts have to keep,
 * whoever edits them next.
 */

const pairs = everyPair();
const guides = pairs.map(({ home, here }) => ({ home, here, guide: guideFor(home, here)! }));
const key = (home: string, here: string) => `${home} to ${here}`;
const textsOf = (guide: Guide) => [guide.ePrescription.text, guide.paper.text, ...guide.ePrescription.notes.map((note) => note.text), ...guide.paper.notes.map((note) => note.text), ...(guide.field ? [guide.field] : [])];

describe('the countries', () => {
  it('one can be in every covered country, Finland among them', () => {
    expect(HERE.map((place) => place.code).sort()).toEqual([...COUNTRY_CODES].sort());
  });

  it('a prescription can be from any EU or EEA country, Switzerland or the United Kingdom, each once', () => {
    const codes = HOMES.map((home) => home.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(HOMES.filter((home) => home.union === 'eu')).toHaveLength(27);
    expect(HOMES.filter((home) => home.union === 'eea').map((home) => home.code).sort()).toEqual(['IS', 'LI', 'NO']);
    expect(HOMES.filter((home) => home.union === 'ch').map((home) => home.code)).toEqual(['CH']);
    expect(HOMES.filter((home) => home.union === 'none').map((home) => home.code)).toEqual(['GB']);
    // Every country one can be in is a country one can be from, and is named the same on both sides.
    for (const place of HERE) {
      expect(codes, place.code).toContain(place.code);
      expect(place.inCountry, place.code).toEqual(HOMES.find((home) => home.code === place.code)!.inCountry);
    }
  });

  it('names each as the browser’s own data does, in every language', () => {
    for (const home of HOMES) {
      expect(home.name.fi, home.code).toBe(countryName(home.code, 'fi'));
      // The Unicode consortium says "Czechia" and "United Kingdom" as the app does.
      expect(home.name.en, home.code).toBe(countryName(home.code, 'en'));
      expect(home.inCountry.en, home.code).toMatch(new RegExp(`^in (the )?${home.name.en}$`));
      // The Finnish inessive, or the adessive of the island states: it begins as the name does.
      expect(home.inCountry.fi, home.code).toMatch(/(ssa|ssä|lla|llä)$/);
      expect(home.inCountry.fi.slice(0, 3), home.code).toBe(home.name.fi.slice(0, 3));
      // Swedish: "i Tyskland", and "på" for the island states.
      expect(home.name.sv, home.code).toBe(countryName(home.code, 'sv'));
      expect(home.inCountry.sv, home.code).toBe(`${['CY', 'IE', 'IS', 'MT'].includes(home.code) ? 'på' : 'i'} ${home.name.sv}`);
    }
    expect(homesFor('fi').map((home) => home.name.fi).slice(0, 3)).toEqual(['Alankomaat', 'Belgia', 'Bulgaria']);
    expect(homesFor('en').map((home) => home.name.en).slice(0, 3)).toEqual(['Austria', 'Belgium', 'Bulgaria']);
    // Swedish sorts Ö last: Österrike closes the list.
    expect(homesFor('sv').map((home) => home.name.sv).slice(0, 3)).toEqual(['Belgien', 'Bulgarien', 'Cypern']);
    expect(homesFor('sv').at(-1)!.name.sv).toBe('Österrike');
  });
});

describe('the home country the browser suggests', () => {
  it.each([
    [['fi-FI', 'en-US'], 'FI'],
    [['de-AT', 'de', 'en'], 'AT'],
    [['sv'], 'SE'],
    [['fi'], 'FI'],
    [['nb-NO'], 'NO'],
    // Many who are not British read their phone in British English: another language decides.
    [['en-GB', 'fi-FI'], 'FI'],
    [['en-GB', 'et'], 'EE'],
    // English alone gives its region.
    [['en-GB'], 'GB'],
    [['en-IE', 'en'], 'IE'],
    // A region the list does not know is passed over, not guessed at.
    [['en-US', 'de-DE'], 'DE'],
    [['es-MX', 'es-ES'], 'ES'],
  ])('%j is %s', (languages, home) => {
    expect(homeFromLanguages(languages)).toBe(home);
  });

  it.each([[['en-US']], [['en']], [['ja-JP', 'en-US']], [['not a tag']], [[]]])('%j suggests none: the banner asks', (languages) => {
    expect(homeFromLanguages(languages)).toBeUndefined();
  });

  it('falls back on the page’s own language, which only Finnish names a country by', () => {
    expect(suggestedHome(['en-US'], 'fi')).toBe('FI');
    expect(suggestedHome(['en-US'], 'en')).toBeUndefined();
    expect(suggestedHome(undefined, 'en')).toBeUndefined();
    expect(suggestedHome(['de-DE'], 'fi')).toBe('DE');
  });
});

describe('electronic prescriptions, pair by pair', () => {
  it('every page lists countries the app knows, never itself, and names a source that was read', () => {
    const known = HOMES.map((home) => home.code);
    for (const [country, page] of Object.entries(EXCHANGE)) {
      expect(known, country).toContain(country);
      for (const partner of [...page.outbound, ...page.inbound]) {
        expect(known, `${country}: ${partner}`).toContain(partner);
        expect(partner, country).not.toBe(country);
      }
      expect(new Set(page.outbound).size, country).toBe(page.outbound.length);
      expect(new Set(page.inbound).size, country).toBe(page.inbound.length);
      expect(SOURCES[page.source], country).toBeDefined();
    }
  });

  it('Finland’s eight are Kanta’s, in both directions', () => {
    // Kanta, read on 26 Nov 2026: Croatia, Czechia, Estonia, Latvia, Lithuania, Poland, Portugal, Spain.
    const eight = ['CZ', 'EE', 'ES', 'HR', 'LT', 'LV', 'PL', 'PT'];
    expect([...EXCHANGE.FI.outbound].sort()).toEqual(eight);
    expect([...EXCHANGE.FI.inbound].sort()).toEqual(eight);
    for (const here of HERE.map((place) => place.code).filter((code) => code !== 'FI')) {
      expect(ePrescription('FI', here).status === 'works', here).toBe(eight.includes(here));
    }
    for (const home of eight) expect(guideFor(home, 'FI')!.ePrescription.sources, home).toContain('kantaForeign');
  });

  it('two countries’ current pages disagree today, about both directions between them, and the app says so', () => {
    // Austria's pages name Czechia and Spain alone, as where its e-prescriptions are dispensed (August 2026) and as whose its pharmacies retrieve (September 2026).
    // Latvia's page (its images replaced on 24 November 2026, read three times) has Austria both ways.
    // When another pair joins this list, this fails first, so that somebody reads both pages again.
    expect(guides.filter(({ guide }) => guide.ePrescription.status === 'disagree').map(({ home, here }) => key(home, here))).toEqual(['AT to LV', 'LV to AT']);
    expect(ePrescription('AT', 'LV').sources).toEqual(['gesundheitAt', 'eveseliba']);
    expect(ePrescription('LV', 'AT').sources).toEqual(['eveseliba', 'gesundheitAtProfessionals']);
    // Neither side's instructions are shown under an answer that says the pages disagree.
    expect(ePrescription('LV', 'AT').notes).toEqual([]);
  });

  it('Austria’s two lists are on two pages of its health portal, and both name Czechia and Spain alone', () => {
    expect(EXCHANGE.AT.outbound).toEqual(['CZ', 'ES']);
    expect(EXCHANGE.AT.inbound).toEqual(['CZ', 'ES']);
    expect(ePrescription('AT', 'CZ')).toMatchObject({ status: 'works', sources: ['gesundheitAt', 'epreskripce'] });
    expect(ePrescription('AT', 'CZ').notes[0].source).toBe('gesundheitAtSteps');
    // A country with no page of its own: Austria's list is the one it is missing from.
    expect(ePrescription('AT', 'HU')).toMatchObject({ status: 'notListed', sources: ['gesundheitAt'] });
    // To Austria: whose e-prescriptions its pharmacies retrieve is on the page for health professionals, and both countries' pages have the pair.
    expect(ePrescription('CZ', 'AT')).toMatchObject({ status: 'works', sources: ['epreskripce', 'gesundheitAtProfessionals'] });
    expect(ePrescription('ES', 'AT')).toMatchObject({ status: 'works', sources: ['sanidad', 'gesundheitAtProfessionals'] });
    // A country that list leaves out is missing from Austria's list: no longer "nothing found".
    expect(ePrescription('FR', 'AT')).toMatchObject({ status: 'notListed', sources: ['gesundheitAtProfessionals'] });
    expect(guideFor('FR', 'AT')!.ePrescription.text.fi).toBe(
      'Ranska ei ole niiden maiden luettelossa, joiden sähköiset reseptit käyvät Itävallassa. Luettelo: gesundheit.gv.at (Itävalta), päivitetty 21.9.2026. Paperinen resepti käy EU:n säännön nojalla.',
    );
    expect(guideFor('FR', 'AT')!.ePrescription.text.sv).toBe(
      `Frankrike finns inte i förteckningen över de länder vars elektroniska recept kan användas i Österrike. Förteckning: gesundheit.gv.at (Österrike), uppdaterad ${date('sv', '2026-09-21')}. Ett pappersrecept gäller enligt EU:s regel.`,
    );
    expect(ePrescription('FI', 'AT')).toMatchObject({ status: 'notListed', sources: ['kantaAbroad', 'gesundheitAtProfessionals'] });
    // Which pharmacies there: Austria's page for visitors lists those that offer the service, and names no country. The note says no more than that.
    for (const home of ['CZ', 'ES']) {
      const visitors = ePrescription(home, 'AT').notes.at(-1)!;
      expect(visitors.source, home).toBe('gesundheitAtVisitors');
      expect(visitors.text).toEqual({ fi: 'Itävallan terveysportaali gesundheit.gv.at luettelee apteekit, jotka tarjoavat palvelua. Niitä on 45.', sv: 'Österrikes hälsoportal gesundheit.gv.at förtecknar de apotek som erbjuder tjänsten. De är 45.', en: 'Austria’s health portal gesundheit.gv.at lists the pharmacies that offer the service. There are 45.' });
    }
  });

  it('Sweden’s own agency says its e-prescription cannot be used abroad, as Norway’s and Denmark’s do', () => {
    expect(Object.keys(NOT_ABROAD).sort()).toEqual(['DK', 'NO', 'SE']);
    // Läkemedelsverket's answer, updated 14.4.2026: electronic prescriptions cannot at present be used outside Sweden.
    for (const here of ['FI', 'EE', 'AT', 'HR', 'IT']) expect(ePrescription('SE', here), here).toMatchObject({ status: 'notAbroad', sources: ['lakemedelsverket'] });
    const answer = guideFor('SE', 'FI')!.ePrescription;
    expect(answer.text.fi).toBe('Ruotsissa kirjoitettu sähköinen resepti ei käy ulkomailla.');
    expect(answer.text.sv).toBe('Ett elektroniskt recept som skrivits i Sverige kan inte användas utomlands.');
    expect(answer.notes).toHaveLength(1);
    expect(answer.notes[0].text.fi).toContain('Apteekkia voi pyytää tulostamaan sen paperille ennen matkaa.');
    expect(answer.notes[0].text.sv).toContain('Man kan be apoteket skriva ut det på papper före resan.');
    // Where the country one is in takes none from abroad, that is still the answer.
    expect(ePrescription('SE', 'NO')).toMatchObject({ status: 'notHere', sources: ['helsedirektoratetMyHealth'] });
    // No list that was read has Sweden, Norway or Denmark on it. If one ever does, that pair is said to work, and the country's own page has to be read again.
    for (const [country, page] of Object.entries(EXCHANGE)) for (const home of Object.keys(NOT_ABROAD)) expect(page.inbound, `${country}: ${home}`).not.toContain(home);
  });

  it('the pairs that work one way only are one way only', () => {
    // Each as both countries' pages have it: Portugal's prescriptions are dispensed in Czechia, Latvia and Greece, and not theirs in Portugal.
    for (const other of ['CZ', 'LV', 'GR']) {
      expect(ePrescription('PT', other).status, `PT to ${other}`).toBe('works');
      expect(ePrescription(other, 'PT').status, `${other} to PT`).toBe('notListed');
    }
  });

  it('a page that shows an old date is not read for what it leaves out', () => {
    // Croatia's page with both lists shows 4.10.2024 as its date, though it has a service that began on 30.6.2025.
    expect(EXCHANGE.HR.dated).toBe(true);
    expect((SOURCES[EXCHANGE.HR.source] as Source).updated).toBe('2024-10-04');
    // What it names works: on its word, and on the other country's where that has a page too.
    for (const here of ['PL', 'LV', 'LT']) {
      const answer = ePrescription('HR', here);
      expect(answer.status, here).toBe('works');
      expect(answer.sources, here).toEqual(['hzzo', EXCHANGE[here].source]);
    }
    // Cyprus has no page of its own that was read: the pair rests on Croatia's word alone, each way.
    expect(ePrescription('HR', 'CY')).toMatchObject({ status: 'works', sources: ['hzzo'] });
    expect(ePrescription('CY', 'HR')).toMatchObject({ status: 'works', sources: ['hzzo'] });
    // What it asks of its own people is from its notice of 30.6.2025, not from the page with the lists.
    expect(ePrescription('HR', 'EE').notes[0].source).toBe('hzzoNotice');
    // Czechia says no in so many words: that stands. To Austria it is Austria's list alone that is read for what it leaves out.
    expect(ePrescription('HR', 'CZ')).toMatchObject({ status: 'notListed', sources: ['epreskripce'] });
    expect(ePrescription('HR', 'AT')).toMatchObject({ status: 'notListed', sources: ['gesundheitAtProfessionals'] });
    // And with no other page to go by, nothing is claimed.
    expect(ePrescription('HR', 'HU').status).toBe('unknown');
    expect(ePrescription('DE', 'HR').status).toBe('unknown');
  });

  it('where the country one is in takes none from abroad, that is the answer for everyone', () => {
    expect(Object.keys(NO_FOREIGN).sort()).toEqual(['CH', 'DE', 'DK', 'NO', 'SE']);
    for (const here of Object.keys(NO_FOREIGN)) {
      for (const home of [...HOMES.map((entry) => entry.code), OTHER].filter((code) => code !== here)) {
        expect(ePrescription(home, here), key(home, here)).toMatchObject({ status: 'notHere', sources: [NO_FOREIGN[here].source] });
      }
    }
  });

  it('a pair is said to work only where a page that was read names it', () => {
    for (const { home, here, guide } of guides) {
      const sent = EXCHANGE[home]?.outbound.includes(here) ?? false;
      const taken = EXCHANGE[here]?.inbound.includes(home) ?? false;
      if (guide.ePrescription.status === 'works') expect(sent || taken, key(home, here)).toBe(true);
      // And nothing is claimed either way where no page speaks: the answer is that nothing was found.
      if (!EXCHANGE[home] && !EXCHANGE[here] && !NO_FOREIGN[here] && !NOT_ABROAD[home]) expect(guide.ePrescription.status, key(home, here)).toBe('unknown');
    }
  });

  it('a pair that a list leaves out is never a flat no: it says whose list, its date, and points to paper where the EU’s rule holds', () => {
    const left = guides.filter(({ guide }) => guide.ePrescription.status === 'notListed');
    expect(left.length).toBeGreaterThan(0);
    for (const { home, here, guide } of left) {
      const { text, sources } = guide.ePrescription;
      // Nobody said it is refused, so the app does not say so either.
      expect(text.fi, key(home, here)).not.toMatch(/ei käy|ei kelpaa/);
      expect(text.en, key(home, here)).not.toMatch(/cannot be used|does not work|is not accepted/);
      expect(text.sv, key(home, here)).not.toMatch(/kan inte användas|gäller inte|godkänns inte/);
      // Whose list: every page the answer was read from, by its publisher, with the page's date or the day it was read.
      expect(text.fi, key(home, here)).toMatch(sources.length > 1 ? / Luettelot: / : / Luettelo: /);
      expect(text.sv, key(home, here)).toMatch(sources.length > 1 ? / Förteckningar: / : / Förteckning: /);
      for (const id of sources) {
        const source: Source = SOURCES[id];
        const dated = source.updated ? `päivitetty ${date('fi', source.updated)}` : `luettu ${date('fi', source.checked)}`;
        expect(text.fi, key(home, here)).toContain(`${source.label.fi.split(': ')[0]}, ${dated}`);
        expect(text.en, key(home, here)).toContain(`${source.label.en.split(': ')[0]}, ${source.updated ? 'updated' : 'read'} ${date('en', source.updated ?? source.checked)}`);
        expect(text.sv, key(home, here)).toContain(`${source.label.sv.split(': ')[0]}, ${source.updated ? 'uppdaterad' : 'läst'} ${date('sv', source.updated ?? source.checked)}`);
      }
      // The way that works, only where the EU's rule covers the pair.
      const covered = guide.paper.status === 'recognised';
      expect(text.fi.endsWith('Paperinen resepti käy EU:n säännön nojalla.'), key(home, here)).toBe(covered);
      expect(text.en.endsWith('A paper prescription works under the EU’s rule.'), key(home, here)).toBe(covered);
      expect(text.sv.endsWith('Ett pappersrecept gäller enligt EU:s regel.'), key(home, here)).toBe(covered);
      // The explanation is the answer itself now, not a note behind the button.
      expect(guide.ePrescription.notes, key(home, here)).toEqual([]);
    }
    // One of each kind, word for word.
    expect(guideFor('DE', 'LV')!.ePrescription.text.fi).toMatch(/^Saksa ei ole niiden maiden luettelossa, joiden sähköiset reseptit käyvät Latviassa\. Luettelo: eveseliba\.gov\.lv \(Latvia\), /);
    expect(guideFor('FI', 'IT')!.ePrescription.text.fi).toMatch(/^Italia ei ole niiden maiden luettelossa, joissa Suomessa kirjoitettu sähköinen resepti käy\. Luettelo: Kanta, /);
    // Both lists were read, and the sentence is about this direction alone: Portugal's prescriptions are dispensed in Czechia.
    expect(guideFor('CZ', 'PT')!.ePrescription.text.fi).toMatch(/^Kummankaan maan luettelossa ei mainita, että Tšekissä kirjoitettu sähköinen resepti kävisi Portugalissa\. Luettelot: /);
    expect(guideFor('PT', 'CZ')!.ePrescription.status).toBe('works');
    // The same three in Swedish, and the one that works.
    expect(guideFor('DE', 'LV')!.ePrescription.text.sv).toMatch(/^Tyskland finns inte i förteckningen över de länder vars elektroniska recept kan användas i Lettland\. Förteckning: eveseliba\.gov\.lv \(Lettland\), läst /);
    expect(guideFor('FI', 'IT')!.ePrescription.text.sv).toMatch(/^Italien finns inte i förteckningen över de länder där ett elektroniskt recept som skrivits i Finland kan användas\. Förteckning: Kanta, uppdaterad /);
    expect(guideFor('CZ', 'PT')!.ePrescription.text.sv).toMatch(/^Ingetdera landets förteckning nämner att ett elektroniskt recept som skrivits i Tjeckien skulle kunna användas i Portugal\. Förteckningar: /);
    expect(guideFor('PT', 'CZ')!.ePrescription.text.sv).toBe('Ett elektroniskt recept som skrivits i Portugal kan användas i Tjeckien.');
    expect(guideFor(OTHER, 'EE')!.ePrescription.text.sv).toMatch(/^Förteckningen över de länder vars elektroniska recept kan användas i Estland har inga länder utanför EU och EES\. Förteckning: TEHIK \(Estland\), /);
    expect(guideFor(OTHER, 'EE')!.ePrescription.text.en).toMatch(/^The list of countries whose e-prescriptions are dispensed in Estonia has none from outside the EU and the EEA\. List: TEHIK \(Estonia\), /);
  });

  it('every list a country can be missing from names its publisher before a colon, and has only EU and EEA countries on it', () => {
    for (const [country, page] of Object.entries(EXCHANGE)) {
      for (const locale of ['fi', 'sv', 'en'] as const) expect((SOURCES[page.source] as Source).label[locale], country).toMatch(/^[^:]+: \S/);
      for (const other of [...page.inbound, ...page.outbound]) expect(HOMES.find((entry) => entry.code === other)?.union, `${country}: ${other}`).toMatch(/^(eu|eea)$/);
    }
    // The two lists that are on a page of their own: Finland's and Austria's of whose e-prescriptions they dispense.
    for (const id of ['kantaForeign', 'gesundheitAtProfessionals'] as const) for (const locale of ['fi', 'sv', 'en'] as const) expect((SOURCES[id] as Source).label[locale], id).toMatch(/^[^:]+: \S/);
    // Austria has a list of its own and Poland has one: neither has the pair, and the sentence says "neither", with both lists named.
    const both = guideFor('AT', 'PL')!.ePrescription;
    expect(both.status).toBe('notListed');
    expect(both.text.fi).toMatch(/^Kummankaan maan luettelossa ei mainita, että Itävallassa kirjoitettu sähköinen resepti kävisi Puolassa\. Luettelot: gesundheit\.gv\.at \(Itävalta\), päivitetty 19\.8\.2026; pacjent\.gov\.pl \(Puola\), /);
    // Austria's list alone, where the other country publishes none.
    expect(guideFor('AT', 'HU')!.ePrescription.text.fi).toMatch(/^Unkari ei ole niiden maiden luettelossa, joissa Itävallassa kirjoitettu sähköinen resepti käy\. Luettelo: gesundheit\.gv\.at \(Itävalta\), päivitetty 19\.8\.2026\. Paperinen resepti käy EU:n säännön nojalla\.$/);
  });

  it('says of every pair what was found, in one of six ways', () => {
    const counts: Record<string, number> = {};
    for (const { guide } of guides) counts[guide.ePrescription.status] = (counts[guide.ePrescription.status] ?? 0) + 1;
    // 33 countries one can be from, 31 one can be in, less the 31 pairs at home.
    expect(pairs).toHaveLength(33 * 31 - 31);
    expect(counts).toEqual({ works: 103, disagree: 2, notListed: 347, notHere: 160, notAbroad: 78, unknown: 302 });
  });

  it('of the ten countries no page was read for, says only what another country’s own page already says', () => {
    const ten = ['BE', 'BG', 'CY', 'FR', 'IE', 'LU', 'NL', 'RO', 'IS', 'LI'];
    for (const here of ten) expect(EXCHANGE[here], here).toBeUndefined();
    const there = guides.filter(({ here }) => ten.includes(here));
    // Ten countries, each with the 32 others one can be from.
    expect(there).toHaveLength(10 * 32);
    const said = (status: string) => there.filter(({ guide }) => guide.ePrescription.status === status);
    // Works: only to Cyprus, from the nine countries whose own list of where their e-prescriptions are dispensed names it.
    expect(said('works').map(({ home, here }) => key(home, here)).sort()).toEqual(['CZ', 'EE', 'ES', 'GR', 'HR', 'LT', 'LV', 'PL', 'PT'].map((home) => key(home, 'CY')));
    for (const { home, guide } of said('works')) expect(guide.ePrescription.sources, home).toEqual([EXCHANGE[home].source]);
    // Sweden, Norway and Denmark say theirs cannot be used abroad: three homes, ten countries.
    expect(said('notAbroad')).toHaveLength(3 * 10);
    // Missing from the home country's own current list: ten such lists for nine countries, and Finland's and Austria's for Cyprus.
    expect(said('notListed')).toHaveLength(10 * 9 + 2);
    for (const { home, here, guide } of said('notListed')) expect(guide.ePrescription.sources, key(home, here)).toEqual([EXCHANGE[home].source]);
    // Everything else: nothing found.
    expect(said('unknown')).toHaveLength(320 - 9 - 30 - 92);
    expect(guideFor('FI', 'FR')!.ePrescription.text.fi).toMatch(/^Ranska ei ole niiden maiden luettelossa, joissa Suomessa kirjoitettu sähköinen resepti käy\. Luettelo: Kanta, .* Paperinen resepti käy EU:n säännön nojalla\.$/);
    // "Alankomaat" is a plural in Finnish.
    expect(guideFor('FI', 'NL')!.ePrescription.text.fi).toMatch(/^Alankomaat eivät ole niiden maiden luettelossa, joissa Suomessa kirjoitettu sähköinen resepti käy\. /);
    expect(guideFor('NL', 'LV')!.ePrescription.text.fi).toMatch(/^Alankomaat eivät ole niiden maiden luettelossa, joiden sähköiset reseptit käyvät Latviassa\. /);
    expect(guideFor('FI', 'NL')!.ePrescription.text.en).toMatch(/^The list of countries where an e-prescription written in Finland can be used does not include the Netherlands\. /);
    // Swedish has one verb for every country.
    expect(guideFor('FI', 'NL')!.ePrescription.text.sv).toMatch(/^Nederländerna finns inte i förteckningen över de länder där ett elektroniskt recept som skrivits i Finland kan användas\. /);
    expect(guideFor('NL', 'LV')!.ePrescription.text.sv).toMatch(/^Nederländerna finns inte i förteckningen över de länder vars elektroniska recept kan användas i Lettland\. /);
  });
});

describe('paper prescriptions', () => {
  it('the EU’s rule covers every pair of EU and EEA countries, and no other', () => {
    for (const { home, here, guide } of guides) {
      const covered = (code: string) => ['eu', 'eea'].includes(HOMES.find((entry) => entry.code === code)?.union ?? 'none');
      expect(guide.paper.status === 'recognised', key(home, here)).toBe(covered(home) && covered(here));
      if (guide.paper.status === 'recognised') {
        expect(guide.paper.sources, key(home, here)).toEqual(expect.arrayContaining(['yourEurope', 'directive']));
        expect(guide.paper.notes, key(home, here)).toEqual(expect.arrayContaining(EVERYWHERE));
      }
    }
  });

  it('Switzerland is outside it both ways, except that Finland says it takes Swiss paper prescriptions', () => {
    expect(paper('DE', 'CH')).toMatchObject({ status: 'notObliged', sources: ['yourEuropeFaq', 'swissPositionPaper'] });
    expect(paper('CH', 'DE')).toMatchObject({ status: 'notObliged', sources: ['yourEuropeFaq'] });
    expect(paper('CH', 'FI')).toMatchObject({ status: 'accepted', sources: ['kantaForeign', 'euHealthcareFi'] });
    // Sweden's agency speaks of the EEA, and Switzerland is outside it: there the answer is a no in the agency's words.
    expect(paper('CH', 'SE')).toMatchObject({ status: 'refused', sources: ['lakemedelsverketEea'] });
    expect(paper('SE', 'CH')).toMatchObject({ status: 'notObliged', sources: ['yourEuropeFaq', 'swissPositionPaper'] });
  });

  it('from outside the EU, the EEA and Switzerland: Finland and Sweden say no, and of the rest nothing was found', () => {
    for (const home of ['GB', OTHER]) {
      expect(paper(home, 'FI'), home).toMatchObject({ status: 'refused', sources: ['euHealthcareFi'] });
      // Läkemedelsverket, updated 27.12.2024: a Swedish pharmacy may not dispense a prescription issued in a country outside the EEA.
      expect(paper(home, 'SE'), home).toMatchObject({ status: 'refused', sources: ['lakemedelsverketEea'] });
      for (const here of ['LV', 'DE', 'ES', 'NO']) expect(paper(home, here).status, key(home, here)).toBe('unknown');
    }
    expect(guides.filter(({ guide }) => guide.paper.status === 'refused').map(({ home, here }) => key(home, here)).sort()).toEqual(['CH to SE', 'GB to FI', 'GB to SE', `${OTHER} to FI`, `${OTHER} to SE`].sort());
    expect(guideFor('GB', 'SE')!.paper.text).toEqual({ fi: 'EU- ja Eta-maiden ulkopuolella kirjoitettu resepti ei käy Ruotsissa.', sv: 'Ett recept som skrivits utanför EU- och EES-länderna kan inte användas i Sverige.', en: 'A prescription written outside the EU and the EEA is not accepted in Sweden.' });
    expect(guideFor('GB', 'FI')!.paper.text.fi).toBe('EU- ja Eta-maiden sekä Sveitsin ulkopuolella kirjoitettu resepti ei käy Suomessa.');
    expect(guideFor('GB', 'FI')!.paper.text.sv).toBe('Ett recept som skrivits utanför EU- och EES-länderna och Schweiz kan inte användas i Finland.');
    // And where the rule holds, in Swedish.
    expect(guideFor('FI', 'SE')!.paper.text.sv).toBe('Ett pappersrecept som skrivits i Finland gäller i Sverige när det har de uppgifter som krävs.');
    // Inside the EEA the EU's rule holds in Sweden as everywhere, with what Sweden's eHealth agency adds.
    expect(paper('NO', 'SE')).toMatchObject({ status: 'recognised' });
  });

  it('lists what the prescription has to show, as Your Europe does: four things', () => {
    expect(REQUIRED).toHaveLength(4);
  });
});

describe('the sources', () => {
  it('each has a publisher’s name in every language, an address, and the day it was read', () => {
    for (const [id, source] of Object.entries(SOURCES) as [string, Source][]) {
      expect(source.label.fi.length, id).toBeGreaterThan(8);
      expect(source.label.en.length, id).toBeGreaterThan(8);
      expect(source.label.sv.length, id).toBeGreaterThan(8);
      for (const url of Object.values(source.url)) expect(url, id).toMatch(/^https?:\/\/[a-z0-9.-]+\.[a-z]{2,}\//);
      expect(source.checked, id).toMatch(/^2026-\d\d-\d\d$/);
      if (source.updated !== undefined) {
        expect(source.updated, id).toMatch(/^20\d\d-\d\d-\d\d$/);
        // A page can't have been changed after it was read.
        expect(source.updated <= source.checked, id).toBe(true);
      }
    }
  });

  it('every answer names at least one, and every note its own', () => {
    for (const { home, here, guide } of guides) {
      expect(guide.ePrescription.sources.length, key(home, here)).toBeGreaterThan(0);
      expect(guide.paper.sources.length, key(home, here)).toBeGreaterThan(0);
      const named: SourceId[] = [...guide.ePrescription.sources, ...guide.paper.sources, ...guide.ePrescription.notes.map((note) => note.source), ...guide.paper.notes.map((note) => note.source)];
      for (const source of named) expect(SOURCES[source], `${key(home, here)}: ${source}`).toBeDefined();
    }
  });

  it('none is left unused', () => {
    const used = new Set<string>(guides.flatMap(({ guide }) => [...guide.ePrescription.sources, ...guide.paper.sources, ...guide.ePrescription.notes.map((note) => note.source), ...guide.paper.notes.map((note) => note.source)]));
    expect(Object.keys(SOURCES).filter((id) => !used.has(id))).toEqual([]);
  });
});

describe('the field results', () => {
  const tried = HERE.filter((place) => place.field);

  it('are there for every country the trip tried, with the month, a place and how many pharmacies', () => {
    // Sweden was not tried at a counter, and Finland is where the prescriptions were from. The trip did not go to the last ten.
    expect(HERE.filter((place) => !place.field).map((place) => place.code)).toEqual(['FI', 'SE', 'BE', 'BG', 'CY', 'FR', 'IE', 'LU', 'NL', 'RO', 'IS', 'LI']);
    for (const place of tried) {
      expect(place.field!.fi, place.code).toMatch(/^Kokeiltu \p{Lu}[^:]* 11\/2026[:,]/u);
      expect(place.field!.en, place.code).toMatch(/^Tried in \p{Lu}[^:]*, 11\/2026[:,]/u);
      expect(place.field!.sv, place.code).toMatch(/^Prövat (i|på) \p{Lu}[^:]* 11\/2026[:,]/u);
      // A count of pharmacies in both: "2/3 apteekista", "yksikään 6 apteekista", "2 of 3", "none of 6".
      expect(place.field!.fi, place.code).toMatch(/\d\/\d+ apteek|\d apteek/);
      expect(place.field!.en, place.code).toMatch(/\d of \d+|\d pharmacies/);
      expect(place.field!.sv, place.code).toMatch(/\d\/\d+ apotek|\d apotek/);
    }
  });

  it('say the same numbers in Finnish, in Swedish and in English', () => {
    for (const place of tried) {
      const fractions = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => `${match[1]}/${match[2]}`).sort();
      expect(fractions(place.field!.en, /(\d+) of (\d+)/g), place.code).toEqual(fractions(place.field!.fi, /(\d+)\/(\d+)(?!\d)(?!\/)/g).filter((fraction) => fraction !== '11/2026'));
      // Swedish writes them as Finnish does: every number of the line is the same, in the same order.
      expect(place.field!.sv.match(/\d+/g), place.code).toEqual(place.field!.fi.match(/\d+/g));
    }
  });

  it('go with the country one is in, whoever’s prescription it is: the banner labels them as Finnish', () => {
    expect(guideFor('DE', 'LV')!.field).toEqual(guideFor('FI', 'LV')!.field);
    expect(guideFor('EE', 'FI')!.field).toBeUndefined();
  });
});

describe('the wording rules', () => {
  it('never offers a medicine without its prescription, and gives no medical advice', () => {
    for (const { home, here, guide } of guides) {
      for (const text of textsOf(guide)) {
        expect(text.fi, key(home, here)).not.toMatch(/ilman reseptiä|käsikauppa|itsehoito/i);
        expect(text.en, key(home, here)).not.toMatch(/without a prescription|over the counter/i);
        expect(text.sv, key(home, here)).not.toMatch(/utan recept|receptfri|egenvård/i);
      }
    }
  });

  it('follows the copy rules: no exclamation marks or em dashes, Finnish quotation marks, a hard space before the per cent sign', () => {
    for (const { home, here, guide } of guides) {
      for (const text of textsOf(guide)) {
        for (const line of [text.fi, text.sv, text.en]) expect(line, key(home, here)).not.toMatch(/[!—]/);
        expect(text.fi, key(home, here)).not.toMatch(/["“]/);
        expect(text.fi, key(home, here)).not.toMatch(/\d %/);
        expect(text.fi, key(home, here)).toMatch(/\.$/);
        expect(text.en, key(home, here)).toMatch(/\.$/);
        // Swedish as written in Finland keeps the Finnish marks: ”…”, and a hard space before the per cent sign.
        expect(text.sv, key(home, here)).not.toMatch(/["“]/);
        expect(text.sv, key(home, here)).not.toMatch(/\d %/);
        expect(text.sv, key(home, here)).toMatch(/\.$/);
      }
    }
  });

  it('says plainly where nothing was found, and claims nothing with it', () => {
    const none = guideFor('FR', 'IT')!;
    expect(none.ePrescription.status).toBe('unknown');
    expect(none.ePrescription.text.fi).toBe('Virallista tietoa siitä, käykö Ranskassa kirjoitettu sähköinen resepti Italiassa, ei löytynyt. EU:n ohje on pyytää lääkäriltä myös paperinen resepti.');
    expect(none.ePrescription.text.en).toBe('No official statement was found on whether an e-prescription written in France can be used in Italy. The EU’s advice is to ask your doctor for a paper prescription as well.');
    expect(none.ePrescription.text.sv).toBe('Ingen officiell uppgift hittades om huruvida ett elektroniskt recept som skrivits i Frankrike kan användas i Italien. EU:s råd är att också be läkaren om ett pappersrecept.');
    expect(guideFor(OTHER, 'IT')!.paper.text.sv).toContain('Ingen officiell uppgift hittades om huruvida ett recept som skrivits utanför EU och EES kan användas i Italien.');
    expect(guideFor(OTHER, 'IT')!.paper.text.en).toContain('No official statement was found on whether a prescription written outside the EU and the EEA is accepted in Italy.');
  });

  it('never names the company whose research trip the field results are from', () => {
    for (const { home, here, guide } of guides) for (const text of textsOf(guide)) expect(`${text.fi} ${text.sv} ${text.en}`, key(home, here)).not.toMatch(/Treat/);
  });
});

describe('the counter card', () => {
  it('is in the language of the country one is in, with the English under it, and has a paper line wherever the paper answer is not a no', () => {
    for (const { home, here, guide } of guides) {
      const place = HERE.find((entry) => entry.code === here)!;
      // The paper line is there exactly where no authority says that a paper prescription from there is refused.
      expect(guide.card?.variants.paper !== undefined, key(home, here)).toBe(guide.paper.status !== 'refused');
      if (!guide.card) continue;
      expect(guide.card.lang, key(home, here)).toBe(PHRASES[place.language].lang);
      expect(Object.keys(guide.card.variants).length, key(home, here)).toBeGreaterThan(0);
      for (const lines of Object.values(guide.card.variants)) {
        expect(lines.local.length, key(home, here)).toBeGreaterThanOrEqual(2);
        expect(lines.english, key(home, here)).toMatch(/^Hello\. /);
      }
      expect(guide.card.pharmacist.local.length, key(home, here)).toBeGreaterThan(10);
    }
  });

  it('is not offered where the paper answer is a no and nothing else works: the card would ask for what the banner says is refused', () => {
    const refused = guides.filter(({ guide }) => guide.paper.status === 'refused');
    expect(refused.map(({ home, here }) => key(home, here)).sort()).toEqual(['CH to SE', 'GB to FI', 'GB to SE', `${OTHER} to FI`, `${OTHER} to SE`].sort());
    for (const { home, here, guide } of refused) {
      // None of these pairs has an e-prescription that works, and neither Finland nor Sweden takes a doctor's email.
      expect(guide.card, key(home, here)).toBeUndefined();
      // The banner still answers: the guide is there without its card.
      expect(guide.paper.text.fi, key(home, here)).toMatch(/ei käy/);
      expect(guide.paper.text.sv, key(home, here)).toMatch(/kan inte användas/);
    }
    // Every other pair has a card, and "not obliged" and "nothing found" keep the paper line: neither is a no.
    for (const { home, here, guide } of guides) if (guide.paper.status !== 'refused') expect(guide.card, key(home, here)).toBeDefined();
    expect(guideFor('DE', 'CH')!.card!.variants.paper).toBeDefined();
    expect(guideFor('GB', 'LV')!.card!.variants.paper).toBeDefined();
  });

  it('offers the e-prescription lines exactly where a page says the pair works, and has them in that language', () => {
    for (const { home, here, guide } of guides) {
      expect(guide.card?.variants.ePrescription !== undefined, key(home, here)).toBe(guide.ePrescription.status === 'works' || guide.ePrescription.status === 'disagree');
    }
  });

  it('names the prescription’s country in the pharmacy’s language, after a colon, and leaves it out when it is not known', () => {
    expect(guideFor('DE', 'LV')!.card!.variants.paper!.local).toEqual(['Labdien! Šī ir oriģināla recepte, ko izrakstījis ārsts citā Eiropas Savienības vai Eiropas Ekonomikas zonas valstī.', 'Valsts: Vācija. Vai varat izsniegt zāles pēc šīs receptes?']);
    expect(guideFor('DE', 'LV')!.card!.variants.paper!.english).toBe('Hello. This is an original prescription from a doctor in another EU or EEA country. Country: Germany. Can you dispense it?');
    expect(guideFor('EE', 'FI')!.card!.variants.ePrescription!.local).toEqual(['Hei! Minulla on toisessa EU-maassa kirjoitettu sähköinen resepti.', 'Voisitteko hakea sähköisen eurooppalaisen reseptini? Maa: Viro.', 'Tässä on passini tai henkilökorttini.']);
    // Outside the EU and the EEA the card does not claim the rule, and a country the list lacks is not named.
    expect(guideFor('GB', 'IT')!.card!.variants.paper!.english).toBe('Hello. This is an original prescription from a doctor in another country. Country: United Kingdom. Can you dispense it?');
    expect(guideFor(OTHER, 'IT')!.card!.variants.paper!.english).toBe('Hello. This is an original prescription from a doctor in another country. Can you dispense it?');
  });

  it('keeps the line about the Finnish identity code for a prescription from Finland only', () => {
    expect(guideFor('FI', 'LV')!.card!.variants.ePrescription!.local[2]).toBe(PHRASES.lv.finnishId);
    expect(guideFor('EE', 'LV')!.card!.variants.ePrescription!.local[2]).toBe(PHRASES.lv.ePrescription![2]);
  });

  it('offers "the doctor sends it" where the trip saw it accepted, as before', () => {
    expect(HERE.filter((place) => place.doctorSends).map((place) => place.code)).toEqual(['HR', 'DE', 'AT', 'CH', 'DK', 'NO', 'IT', 'SI', 'SK']);
    for (const place of HERE) expect(guideFor(place.code === 'EE' ? 'FI' : 'EE', place.code)!.card!.variants.doctorSends !== undefined, place.code).toBe(place.doctorSends === true);
  });

  it('says of every translation that it has not been checked: only the app’s own two languages count as reviewed', () => {
    expect(Object.entries(PHRASES).filter(([, language]) => language.reviewed).map(([code]) => code)).toEqual(['en', 'fi']);
    expect(cardFor('lv', ['paper'], { code: 'DE', eea: true })!.reviewed).toBe(false);
    expect(cardFor('xx', ['paper'], { code: 'DE', eea: true })).toBeUndefined();
  });

  it('has the ten countries the trip did not go to in one language each, three of them in French', () => {
    const language = (code: string) => HERE.find((place) => place.code === code)!.language;
    expect(['BE', 'BG', 'CY', 'FR', 'IE', 'LU', 'NL', 'RO', 'IS', 'LI'].map(language)).toEqual(['fr', 'bg', 'el', 'fr', 'en', 'fr', 'nl', 'ro', 'is', 'de']);
    // 24 languages, and none that no country uses.
    expect(Object.keys(PHRASES)).toHaveLength(24);
    expect([...new Set(HERE.map((place) => place.language))].sort()).toEqual(Object.keys(PHRASES).sort());
    // French sets a space before the colon and the question mark: a non-breaking one.
    expect(guideFor('FI', 'FR')!.card!.variants.paper!.local[1]).toBe('Pays\u00A0: Finlande. Pouvez-vous délivrer le médicament prescrit\u00A0?');
    expect(guideFor('DE', 'IS')!.card!.variants.paper!.local[1]).toBe('Land: Þýskaland. Getið þið afgreitt lyfseðilinn?');
    // None of the five new languages is the language of a pair that works, or of a country where the trip saw a doctor's email accepted.
    expect(Object.keys(guideFor('FI', 'NL')!.card!.variants)).toEqual(['paper']);
    // Greek has the e-prescription lines, and Cyprus is on Estonia's list.
    expect(Object.keys(guideFor('EE', 'CY')!.card!.variants)).toEqual(['ePrescription', 'paper']);
  });

  it('has a language for every country one can be in, and every language has its word for "country"', () => {
    for (const place of HERE) expect(PHRASES[place.language], place.code).toBeDefined();
    for (const [code, language] of Object.entries(PHRASES)) {
      expect(language.country.length, code).toBeGreaterThan(2);
      expect(language.pharmacist, code).toMatch(/[?;]$/);
      expect(countryName('FI', language.lang), code).toBeDefined();
      for (const line of [...(language.ePrescription ?? []), ...language.paper, ...(language.doctorSends ?? [])]) expect(line, code).not.toMatch(/\d{3}|\{|\}/);
    }
  });
});

describe('in the live results', () => {
  const sceneIn = (country: string) => toScene({ position: POSITION, result: resultOf(kamppi.map((pharmacy) => ({ ...pharmacy, country }))), now: MONDAY_EVENING, deviceZone: 'Europe/Helsinki' });

  it('the scene carries the country of the pharmacy the card leads with, and nothing about the user', () => {
    expect(sceneIn('FI').here).toBe('FI');
    expect(sceneIn('LV').here).toBe('LV');
    expect(sceneIn('LV').home).toBeUndefined();
  });

  it('there is guidance for any other country’s prescription there, and none at home', () => {
    expect(guideFor('FI', sceneIn('FI').here)).toBeUndefined();
    expect(guideFor('EE', sceneIn('FI').here)?.card?.lang).toBe('fi');
    expect(guideFor('FI', sceneIn('LV').here)?.card?.lang).toBe('lv');
    expect(guideFor(undefined, sceneIn('LV').here)).toBeUndefined();
    // The United Kingdom is a country one can be from, and not one the app covers.
    expect(guideFor('FI', 'GB')).toBeUndefined();
  });
});
