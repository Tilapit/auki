/**
 * Electronic prescriptions across borders, pair by pair (PLAN.md section 8): can an
 * e-prescription written in one country be dispensed in another?
 *
 * There is no European list to read this from. The Commission's page on the service
 * (MyHealth@EU) names no country, and Your Europe gives one example. So the pairs come from
 * each country's own official page, read on the date in data/countries/sources.ts: the
 * countries where its e-prescriptions are dispensed (`outbound`), and the countries whose
 * e-prescriptions its pharmacies dispense (`inbound`). A pair is said to work when a page says
 * so, to not work when a page that lists its partners leaves it out, and to be unknown when no
 * page was read for either side. The app never fills a gap from one pair to another.
 *
 * Every list below is quoted in docs/research/prescriptions-across-borders.md.
 */

import type { Locale } from '../../lib/i18n';
import type { SourceId } from './sources.ts';

type Text = Record<Locale, string>;

export interface Note {
  text: Text;
  source: SourceId;
}

export interface ExchangePage {
  source: SourceId;
  /** Where an e-prescription written in this country is dispensed. */
  outbound: string[];
  /** Whose e-prescriptions this country's pharmacies dispense. */
  inbound: string[];
  /**
   * The page is too old to say what is missing: a pair it leaves out is not taken as a "no".
   * Croatia's page with both lists shows October 2024 as its date.
   */
  dated?: boolean;
  /** What the page asks of its own people before they travel, when the pair works. */
  forOwn?: Text;
  /** Where `forOwn` is from, when it is another page than the one with the lists. */
  forOwnSource?: SourceId;
  /** What it says to visitors with an e-prescription from another country, when the pair works. */
  forVisitors?: Text;
  /** Where `forVisitors` is from, when it is another page than the one with the list of whose prescriptions are taken. */
  forVisitorsSource?: SourceId;
}

const EIGHT = ['HR', 'CZ', 'EE', 'LV', 'LT', 'PL', 'PT', 'ES'];

/** One entry per country that publishes its partners. Finland's is two Kanta pages with the same eight countries, Austria's two pages of its health portal with the same two. */
export const EXCHANGE: Record<string, ExchangePage> = {
  FI: {
    source: 'kantaAbroad',
    outbound: EIGHT,
    inbound: EIGHT,
    forOwn: {
      fi: 'Ota mukaan passi tai henkilökortti ja asioi itse. Resepti ei käy ulkomailla, jos lääke on määrätty ajalle (esimerkiksi ”2 vuoden annos”) eikä pakkauksina tai kokonaismääränä, tai jos reseptillä on luovutuskielto. Kaikkia lääkkeitä ei voi ostaa ulkomailta: ei esimerkiksi huumausaineita eikä useimpia pääasiassa keskushermostoon vaikuttavia lääkkeitä. Koko luettelo on Kannan sivulla.',
      sv: 'Ta med pass eller identitetskort och sköt ärendet själv. Receptet kan inte användas utomlands om läkemedlet har ordinerats för en viss tid (till exempel ”dos för 2 år”) och inte som förpackningar eller total mängd, eller om receptet har ett förbud mot utlämnande. Alla läkemedel kan inte köpas utomlands: till exempel inte narkotika och inte de flesta läkemedel som huvudsakligen påverkar centrala nervsystemet. Hela förteckningen finns på Kantas sida.',
      en: 'Bring your passport or identity card, and go yourself. The prescription does not work abroad if the medicine is prescribed for a period of time (“2-year dose”) and not as packages or a total amount, or if you have set a denial of consent on it. Not every medicine can be bought abroad: not narcotics, for example, nor most medicines that mainly affect the central nervous system. Kanta’s page has the whole list.',
    },
    forVisitors: {
      fi: 'Resepti käy jokaisessa Suomen apteekissa. Asioi itse ja ota mukaan passi tai kuvallinen henkilökortti. Jos kotimaasi vaatii suostumuksen reseptitietojen luovuttamiseen, anna se ennen apteekkiin menoa. Huumausaineita, tiettyjä pääasiassa keskushermostoon vaikuttavia lääkkeitä, apteekissa valmistettavia lääkkeitä ja useita valmisteita sisältäviä pakkauksia ei voi ostaa.',
      sv: 'Receptet kan användas på alla apotek i Finland. Sköt ärendet själv och ta med pass eller identitetskort med foto. Om ditt hemland kräver samtycke till att receptuppgifterna lämnas ut, ge det innan du går till apoteket. Narkotika, vissa läkemedel som huvudsakligen påverkar centrala nervsystemet, läkemedel som tillverkas på apoteket och förpackningar som innehåller flera preparat kan inte köpas.',
      en: 'Any pharmacy in Finland can dispense it. Go in person with your passport or a photo identity card. If your country asks for consent before prescription data is shared, give it before you go to the pharmacy. Narcotics, certain medicines that mainly affect the central nervous system, medicines prepared at the pharmacy and packages that hold several preparations cannot be bought.',
    },
  },
  EE: {
    source: 'tehik',
    outbound: ['ES', 'HR', 'GR', 'CY', 'LT', 'LV', 'PL', 'PT', 'FI', 'CZ'],
    inbound: ['ES', 'HR', 'GR', 'CY', 'LT', 'LV', 'PL', 'PT', 'FI', 'CZ'],
  },
  PL: {
    source: 'pacjent',
    outbound: ['HR', 'CY', 'CZ', 'EE', 'FI', 'GR', 'LT', 'LV', 'PT', 'ES'],
    inbound: ['PT', 'GR', 'EE', 'LT', 'LV', 'FI', 'CZ', 'HR', 'CY', 'ES'],
    forOwn: {
      fi: 'Anna ensin suostumus rajat ylittävään e-reseptiin Puolan potilastilillä (Internetowe Konto Pacjenta). Palvelu on täysi-ikäisille, ja apteekissa näytetään kuvallinen henkilötodistus.',
      sv: 'Ge först ditt samtycke till det gränsöverskridande e-receptet i Polens patientkonto (Internetowe Konto Pacjenta). Tjänsten är för myndiga, och på apoteket visar man ett identitetsbevis med foto.',
      en: 'First give your consent to the cross-border e-prescription in the Internet Patient Account (Internetowe Konto Pacjenta). The service is for adults, and the pharmacy asks for an identity document with a photo.',
    },
  },
  ES: {
    source: 'sanidad',
    // The ministry's list does not split the two directions. It says every region works as issuer and as receiver.
    outbound: ['AT', 'CZ', 'CY', 'HR', 'EE', 'FI', 'GR', 'LV', 'LT', 'PL', 'PT'],
    inbound: ['AT', 'CZ', 'CY', 'HR', 'EE', 'FI', 'GR', 'LV', 'LT', 'PL', 'PT'],
    forOwn: {
      fi: 'Ota mukaan oma terveyskorttisi (tarjeta sanitaria) ja, jos siinä ei ole kuvaa, kuvallinen henkilötodistus. Eurooppalainen sairaanhoitokortti ei käy tähän. Reseptin on oltava oman itsehallintoalueesi kirjoittama.',
      sv: 'Ta med ditt eget hälsokort (tarjeta sanitaria) och, om det inte har något foto, ett identitetsbevis med foto. Det europeiska sjukvårdskortet duger inte för detta. Receptet ska vara skrivet i din egen autonoma region.',
      en: 'Bring your own health card (tarjeta sanitaria) and, if it has no photo, an official photo document. The European Health Insurance Card is not valid for this. The prescription must have been written in your own autonomous community.',
    },
    forVisitors: {
      fi: 'Näytä kuvallinen henkilötodistus. Palvelu on käytössä kaikilla alueilla paitsi La Riojassa, jossa sitä vasta rakennetaan.',
      sv: 'Visa ett identitetsbevis med foto. Tjänsten är i bruk i alla regioner utom La Rioja, där den ännu håller på att byggas.',
      en: 'Show an identity document with a photo. The service runs in every region except La Rioja, where it is still being built.',
    },
  },
  PT: {
    source: 'sns24',
    outbound: ['HR', 'EE', 'FI', 'ES', 'PL', 'CZ', 'GR', 'LV', 'LT', 'CY'],
    inbound: ['FI', 'EE', 'HR', 'ES', 'PL', 'LT'],
    forOwn: {
      fi: 'Anna ensin lupa terveystietojesi jakamiseen SNS 24 -portaalin Autorizações-palvelussa. Apteekissa tarvitaan kansalaiskortti (Cartão de Cidadão) sekä reseptin tunnus ja PIN-koodi.',
      sv: 'Ge först tillstånd att dela dina hälsouppgifter i tjänsten Autorizações i portalen SNS 24. På apoteket behövs medborgarkortet (Cartão de Cidadão) samt receptets kod och PIN-kod.',
      en: 'First authorise the sharing of your health data in the Autorizações service of the SNS 24 portal. At the pharmacy you need your Citizen Card (Cartão de Cidadão) and the prescription’s ID and PIN.',
    },
    forVisitors: {
      fi: 'Vain palveluun liittyneissä apteekeissa: ne merkitään tarralla, joka kertoo, minkä maiden reseptit käyvät.',
      sv: 'Bara på apotek som har anslutit sig till tjänsten: de märks med en dekal som anger vilka länders recept som kan användas.',
      en: 'Only at pharmacies that have joined the service: they are to be marked with a sticker that names the countries whose prescriptions they take.',
    },
  },
  HR: {
    // The contact point's page, which shows 4.10.2024 as its date and has a service that began on 30.6.2025.
    source: 'hzzo',
    forOwnSource: 'hzzoNotice',
    dated: true,
    outbound: ['FI', 'EE', 'PT', 'ES', 'CY', 'PL', 'LV', 'LT'],
    inbound: ['FI', 'EE', 'PT', 'PL', 'CZ', 'ES', 'CY', 'LV', 'LT'],
    forOwn: {
      fi: 'Anna ensin suostumus Portal zdravlja -palvelussa. Palvelu koskee kertareseptejä.',
      sv: 'Ge först ditt samtycke i tjänsten Portal zdravlja. Tjänsten gäller engångsrecept.',
      en: 'First give your consent in Portal zdravlja. The service is for non-repeat prescriptions.',
    },
  },
  AT: {
    // Three pages of Austria's health portal. Where its own e-prescriptions are dispensed: the country overview (August 2026).
    // Whose its pharmacies retrieve: the page for health professionals (September 2026). Both name Czechia and Spain, and no other.
    // Which pharmacies: the page for patients travelling to Austria (October 2026), which lists those that offer the service and names no country.
    // The page gives no total and does not say "only": the note says what it does, with the count of its list on that day.
    source: 'gesundheitAt',
    forOwnSource: 'gesundheitAtSteps',
    forVisitorsSource: 'gesundheitAtVisitors',
    outbound: ['CZ', 'ES'],
    inbound: ['CZ', 'ES'],
    forOwn: {
      fi: 'Anna ensin kertaluonteinen suostumus (Opt-In) Itävallan terveysportaalissa ID Austrialla tai kirjallisesti. Apteekissa tunnistaudutaan Itävallan passilla tai henkilökortilla tai ID Austrialla luodulla kertakoodilla. Palvelu ei koske vapaana tekstinä kirjoitettuja reseptejä, apteekissa valmistettavia lääkkeitä eikä huumausaineiksi luokiteltuja lääkkeitä (Suchtmittel). Ulkomailla resepti käsitellään yksityisreseptinä: lääke maksetaan ensin itse.',
      sv: 'Ge först ett engångssamtycke (Opt-In) i Österrikes hälsoportal med ID Austria eller skriftligt. På apoteket identifierar man sig med österrikiskt pass eller identitetskort eller med en engångskod som skapats med ID Austria. Tjänsten gäller inte recept som skrivits som fri text, läkemedel som tillverkas på apoteket eller läkemedel som klassas som narkotika (Suchtmittel). Utomlands behandlas receptet som ett privatrecept: man betalar först läkemedlet själv.',
      en: 'First give your one-time consent (Opt-In) in Austria’s health portal with ID Austria, or in writing. At the pharmacy you identify yourself with an Austrian passport or identity card, or with a one-time code made with ID Austria. The service does not cover free-text prescriptions, medicines prepared at the pharmacy or addictive substances (Suchtmittel). Abroad the prescription is treated as a private one: you first pay for the medicine yourself.',
    },
    forVisitors: {
      fi: 'Itävallan terveysportaali gesundheit.gv.at luettelee apteekit, jotka tarjoavat palvelua. Niitä on 45.',
      sv: 'Österrikes hälsoportal gesundheit.gv.at förtecknar de apotek som erbjuder tjänsten. De är 45.',
      en: 'Austria’s health portal gesundheit.gv.at lists the pharmacies that offer the service. There are 45.',
    },
  },
  CZ: {
    source: 'epreskripce',
    outbound: ['EE', 'FI', 'HR', 'CY', 'LT', 'LV', 'PL', 'AT', 'GR', 'ES'],
    inbound: ['EE', 'FI', 'CY', 'LT', 'LV', 'PL', 'PT', 'AT', 'GR', 'ES'],
  },
  LV: {
    source: 'eveseliba',
    outbound: ['AT', 'CZ', 'EE', 'GR', 'HR', 'CY', 'LT', 'PL', 'FI', 'ES'],
    inbound: ['AT', 'CZ', 'EE', 'GR', 'HR', 'CY', 'LT', 'PL', 'PT', 'FI', 'ES'],
    forOwn: {
      fi: 'Näytä apteekissa passi tai eID-kortti. Vaikuttavalla aineella kirjoitettu e-resepti ei käy toisessa maassa.',
      sv: 'Visa pass eller eID-kort på apoteket. Ett e-recept som skrivits med den aktiva substansen kan inte användas i ett annat land.',
      en: 'Show your passport or eID card at the pharmacy. An e-prescription written by active substance cannot be used in another country.',
    },
  },
  LT: {
    source: 'esveikata',
    outbound: ['LV', 'PL', 'ES', 'GR', 'PT', 'EE', 'CZ', 'FI', 'HR', 'CY'],
    inbound: ['LV', 'PL', 'ES', 'GR', 'PT', 'EE', 'CZ', 'FI', 'HR', 'CY'],
    forOwn: {
      fi: 'Näytä apteekissa passi tai henkilökortti. Koko määrätty määrä on ostettava kerralla. Liettua ei 3.1.2027 asti välitä toiseen maahan reseptejä, joilla on määrätty inhaloitavia lääkkeitä, jauheita tai nestemäisiä ja puolikiinteitä lääkemuotoja.',
      sv: 'Visa pass eller identitetskort på apoteket. Hela den ordinerade mängden ska köpas på en gång. Fram till 3.1.2027 förmedlar Litauen inte recept på läkemedel som inhaleras, pulver eller flytande och halvfasta läkemedelsformer till ett annat land.',
      en: 'Show your passport or identity card at the pharmacy. The whole prescribed quantity has to be bought at once. Until 3 January 2027 Lithuania does not send prescriptions for inhaled medicines, powders, or liquid and semi-solid forms to another country.',
    },
  },
  GR: {
    source: 'ncpehealth',
    outbound: ['ES', 'PL', 'EE', 'LT', 'CZ', 'CY', 'LV'],
    inbound: ['ES', 'PL', 'EE', 'LT', 'CZ', 'CY', 'PT', 'LV'],
    forOwn: {
      fi: 'Kerro apteekissa AMKA-numerosi ja näytä henkilökortti tai passi. Kauppanimellä kirjoitettu resepti ei käy toisessa maassa.',
      sv: 'Uppge ditt AMKA-nummer på apoteket och visa identitetskort eller pass. Ett recept som skrivits med handelsnamnet kan inte användas i ett annat land.',
      en: 'Give your AMKA number at the pharmacy and show your identity card or passport. A prescription written by brand name cannot be used in another country.',
    },
    forVisitors: {
      fi: 'Resepti käy kaikissa Kreikan apteekeissa.',
      sv: 'Receptet kan användas på alla apotek i Grekland.',
      en: 'Every pharmacy in Greece can dispense it.',
    },
  },
};

/**
 * Where the list of whose e-prescriptions a country dispenses is on another page than its list
 * of where its own are dispensed: Finland's two Kanta pages, and Austria's page for health
 * professionals.
 */
const INBOUND_SOURCE: Partial<Record<string, SourceId>> = { FI: 'kantaForeign', AT: 'gesundheitAtProfessionals' };

/**
 * Countries whose own authorities say that pharmacies there take no e-prescription from
 * another country today, whoever wrote it.
 */
export const NO_FOREIGN: Record<string, Note> = {
  SE: {
    source: 'ehalsomyndigheten',
    text: {
      fi: 'Ruotsin apteekit eivät toistaiseksi pysty käsittelemään muiden maiden sähköisiä reseptejä.',
      sv: 'Apoteken i Sverige kan tills vidare inte hantera elektroniska recept från andra länder.',
      en: 'Swedish pharmacies cannot currently handle e-prescriptions from other countries.',
    },
  },
  DK: {
    source: 'lifeInDenmark',
    text: {
      fi: 'Tanskan lääkeviraston mukaan reseptejä ei toistaiseksi voi välittää sähköisesti jäsenmaasta toiseen.',
      sv: 'Enligt Danmarks läkemedelsverk kan recept tills vidare inte förmedlas elektroniskt från ett medlemsland till ett annat.',
      en: 'The Danish Medicines Agency says that for the time being prescriptions cannot be issued electronically across the member states.',
    },
  },
  NO: {
    source: 'helsedirektoratetMyHealth',
    text: {
      fi: 'Norjassa muiden maiden sähköisten reseptien vastaanotto on rakennettu, mutta sitä ei ole otettu käyttöön.',
      sv: 'I Norge har mottagningen av elektroniska recept från andra länder byggts, men den har inte tagits i bruk.',
      en: 'In Norway the receiving of e-prescriptions from other countries has been built but is not in use.',
    },
  },
  DE: {
    source: 'gematik',
    text: {
      fi: 'Saksan e-reseptipalvelusta vastaavan gematikin mukaan muiden EU-maiden sähköisiä reseptejä ei vielä voi lunastaa Saksassa.',
      sv: 'Enligt gematik, som ansvarar för Tysklands e-recepttjänst, kan elektroniska recept från andra EU-länder ännu inte hämtas ut i Tyskland.',
      en: 'gematik, which runs Germany’s e-prescription service, says e-prescriptions from other EU countries cannot yet be redeemed in Germany.',
    },
  },
  CH: {
    source: 'swissPositionPaper',
    text: {
      fi: 'Sveitsin apteekkien ohjeen mukaan ainoa hyväksytty sähköinen resepti on toistaiseksi Sveitsin oma.',
      sv: 'Enligt anvisningen för apoteken i Schweiz är det enda godkända elektroniska receptet tills vidare Schweiz eget.',
      en: 'By the Swiss guidance for pharmacies, the only recognised electronic prescription is at present Switzerland’s own.',
    },
  },
};

/** Countries whose own authorities say that their e-prescription cannot be used abroad today. */
export const NOT_ABROAD: Record<string, Note> = {
  NO: {
    source: 'helsenorge',
    text: {
      fi: 'Helsenorgen mukaan norjalaisen reseptin käyttöön ulkomailla tarvitaan paperinen resepti. E-reseptin tuloste ei riitä.',
      sv: 'Enligt Helsenorge behövs ett pappersrecept för att använda ett norskt recept utomlands. En utskrift av e-receptet räcker inte.',
      en: 'Helsenorge says that to use a Norwegian prescription abroad you need a paper prescription. A printout of an e-prescription is not enough.',
    },
  },
  DK: NO_FOREIGN.DK,
  SE: {
    // The Medical Products Agency's own answer in its forum of questions, updated 14.4.2026. Its page "Recept inom EES" asks for a paper form too.
    source: 'lakemedelsverket',
    text: {
      fi: 'Ruotsin lääkeviraston (Läkemedelsverket) mukaan sähköistä reseptiä ei toistaiseksi voi käyttää Ruotsin ulkopuolella. Apteekkia voi pyytää tulostamaan sen paperille ennen matkaa.',
      sv: 'Enligt Läkemedelsverket i Sverige kan ett elektroniskt recept tills vidare inte användas utanför Sverige. Man kan be apoteket skriva ut det på papper före resan.',
      en: 'The Swedish Medical Products Agency says electronic prescriptions cannot at present be used outside Sweden, and that you can ask a pharmacy to print yours on paper before you travel.',
    },
  },
};

/** Where only some pharmacies take part, by the statement of another country's ministry about the service as a whole. */
const SOME_PHARMACIES: Partial<Record<string, Note>> = {
  CZ: {
    source: 'sanidad',
    text: { fi: 'Tšekissä palvelu ei ole käytössä kaikissa apteekeissa.', sv: 'I Tjeckien är tjänsten inte i bruk på alla apotek.', en: 'In Czechia the service is not available in every pharmacy.' },
  },
  PT: {
    source: 'sanidad',
    text: { fi: 'Portugalissa palvelu ei ole käytössä kaikissa apteekeissa.', sv: 'I Portugal är tjänsten inte i bruk på alla apotek.', en: 'In Portugal the service is not available in every pharmacy.' },
  },
};

/** What one country's page says of one destination only. */
const PAIR_NOTES: Record<string, Note> = {
  'FI>PL': { source: 'kantaAbroad', text: { fi: 'Puolan apteekeista mukana on noin 90\u00A0%.', sv: 'Av apoteken i Polen är omkring 90\u00A0% med.', en: 'About 90% of pharmacies in Poland take part.' } },
  'FI>CZ': { source: 'kantaAbroad', text: { fi: 'Apteekit, joissa suomalainen resepti käy, voi tarkistaa Tšekin viranomaisen sivulta epreskripce.gov.cz.', sv: 'Vilka apotek som godkänner ett finländskt recept kan man kontrollera på den tjeckiska myndighetens sida epreskripce.gov.cz.', en: 'The pharmacies that accept a Finnish prescription are listed on the Czech authority’s site, epreskripce.gov.cz.' } },
  'FI>PT': { source: 'kantaAbroad', text: { fi: 'Apteekit, joissa suomalainen resepti käy, voi tarkistaa Portugalin viranomaisen sivulta spms.min-saude.pt.', sv: 'Vilka apotek som godkänner ett finländskt recept kan man kontrollera på den portugisiska myndighetens sida spms.min-saude.pt.', en: 'The pharmacies that accept a Finnish prescription are listed on the Portuguese authority’s site, spms.min-saude.pt.' } },
};

export type EPrescription =
  /** A page says the pair works. `sources`: the home country's page, the other country's, or both. */
  | { status: 'works'; sources: SourceId[]; notes: Note[] }
  /** Pharmacies of the country one is in take no e-prescription from abroad, by its own authorities. */
  | { status: 'notHere'; sources: SourceId[]; notes: Note[] }
  /** The home country's own authorities say its e-prescription can't be used abroad. */
  | { status: 'notAbroad'; sources: SourceId[]; notes: Note[] }
  /** A page that lists its partners was read, and this pair is not among them. */
  | { status: 'notListed'; sources: SourceId[]; notes: Note[] }
  /** One country's page says yes and the other's, as current, leaves the pair out. */
  | { status: 'disagree'; sources: SourceId[]; notes: Note[] }
  /** No official statement was found for either side. */
  | { status: 'unknown'; sources: SourceId[]; notes: Note[] };

const inboundSource = (country: string): SourceId => INBOUND_SOURCE[country] ?? EXCHANGE[country].source;

/** What the official pages say about an e-prescription written in `home` and taken to a pharmacy in `here`. */
export function ePrescription(home: string, here: string): EPrescription {
  const from = EXCHANGE[home];
  const to = EXCHANGE[here];
  const sent = from?.outbound.includes(here) ?? false;
  const taken = to?.inbound.includes(home) ?? false;

  if (NO_FOREIGN[here]) return { status: 'notHere', sources: [NO_FOREIGN[here].source], notes: [NO_FOREIGN[here]] };

  if (sent || taken) {
    // A page that is current and leaves the pair out, against one that has it: say so, don't pick a side.
    const denied = (sent && to && !to.dated && !taken) || (taken && from && !from.dated && !sent);
    if (denied) return { status: 'disagree', sources: [from!.source, inboundSource(here)], notes: [] };
    const sources = [...(sent ? [from!.source] : []), ...(taken ? [inboundSource(here)] : [])];
    const notes: Note[] = [];
    if (from?.forOwn) notes.push({ text: from.forOwn, source: from.forOwnSource ?? from.source });
    const pair = PAIR_NOTES[`${home}>${here}`];
    if (pair) notes.push(pair);
    else if (to?.forVisitors) notes.push({ text: to.forVisitors, source: to.forVisitorsSource ?? inboundSource(here) });
    else if (SOME_PHARMACIES[here]) notes.push(SOME_PHARMACIES[here]);
    return { status: 'works', sources: [...new Set(sources)], notes };
  }

  if (NOT_ABROAD[home]) return { status: 'notAbroad', sources: [NOT_ABROAD[home].source], notes: [NOT_ABROAD[home]] };

  // Pages that list their partners, and are current enough to be read for what they leave out.
  const silent = [...(from && !from.dated ? [from.source] : []), ...(to && !to.dated ? [inboundSource(here)] : [])];
  if (silent.length > 0) return { status: 'notListed', sources: silent, notes: [] };
  return { status: 'unknown', sources: ['yourEurope'], notes: [] };
}
