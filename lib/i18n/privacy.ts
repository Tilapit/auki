import type { AppRequest } from '../requests';
import type { Locale } from './index';

/**
 * The texts of the "what the app sends" page (PLAN.md 7.6), Finnish first. In a file of their
 * own: a page's dictionary is part of the first window's JavaScript, and these are read on one page.
 *
 * A text per request of lib/requests.ts, by its id: the page shows the requests the list has,
 * so a text here is on the page only once its request is. Each sentence is a claim that
 * PLAN.md 7.6 makes and a test holds: say nothing here that is not there.
 *
 * The copy rules of fi.ts hold here too. "{host}" is filled with the third party's host, from the list.
 */
const fi = {
  title: 'Mitä sovellus lähettää',
  intro: [
    'Sijaintisi lähtee laitteeltasi yhdessä pyynnössä: siinä, jolla sovellus kysyy kävelyajat ja reitin. Sijaintia ei tallenneta palvelimelle.',
    'Selaimesi on yhteydessä kahteen osoitteeseen: tähän sivustoon ja karttapohjan palvelimeen. Sovelluksessa ei ole tiliä, evästeitä eikä kävijäseurantaa.',
  ],
  requestsTitle: 'Jokainen pyyntö',
  requestsIntro:
    'Sovellus tekee nämä pyynnöt eikä muita. Nimen alla on osoite, jolla pyyntö näkyy selaimen kehittäjätyökaluissa. Sovelluksen palvelin tarkoittaa tämän sivuston omaa palvelinta, joka on vuokrattu Vercel-yhtiöltä.',
  labels: { when: 'Milloin', carries: 'Mitä siinä kulkee', receiver: 'Kuka sen saa' },
  /** Under the one request whose `carries` in the list is the exact position. */
  onlyPosition: 'Ainoa pyyntö, jossa sijaintisi on.',
  requests: {
    page: {
      name: 'Sivu itse',
      when: 'Kun avaat sovelluksen.',
      carries: 'IP-osoitteesi ja selaimen tavalliset otsaketiedot, kuten jokaisessa verkkopyynnössä. Ei evästeitä. Kirjasimia ei haeta mistään: teksti piirretään laitteesi omalla kirjasimella.',
      receiver: 'Sovelluksen palvelin.',
    },
    tiles: {
      name: 'Apteekkitiedot',
      when: 'Jokaisella haulla, ja kun siirrät kartan alueelle, jonka tietoja laitteellasi ei vielä ole.',
      carries: 'Mitkä kartan ruudut tarvitaan: haun ympäriltä tai siltä alueelta, jolle siirsit kartan. Ruutu on 20–30 km leveä. Pyynnössä on ruutujen numerot, ei koordinaatteja.',
      receiver: 'Sovelluksen palvelin.',
    },
    geocode: {
      name: 'Paikan haku nimellä',
      when: 'Kun lähetät paikkahaun.',
      carries: 'Kirjoittamasi teksti ja sivun kieli.',
      receiver: 'Sovelluksen palvelin, joka kysyy paikan Nominatim-palvelulta. Nominatim näkee palvelimemme, ei sinua. Sama nimi antaa saman paikan, joten vastaus pidetään välimuistissa.',
    },
    // The wake-up of the walking function (PLAN.md 7.1, step 4): on the page once lib/requests.ts lists the request, and not before.
    wake: {
      name: 'Kävelyaikapalvelun herätys',
      when: 'Kun sovellus alkaa hakea sijaintia: kun painat ”Näytä apteekit lähelläni”, kun sijainti kysytään heti sivun avautuessa ja kun lähetät paikkahaun. Enintään kerran minuutissa.',
      carries: 'Ei mitään: ei sijaintia, ei mitään osoitteessa eikä rungossa. IP-osoite ja selaimen otsaketiedot kuten muissakin pyynnöissä. Pyyntö kertoo palvelimelle, että haku on alkanut, silloinkin kun sijaintia ei koskaan tule.',
      receiver: 'Sovelluksen palvelin, joka vastaa tyhjällä eikä kysy keneltäkään. Palvelu käynnistyy valmiiksi, jotta ensimmäiset kävelyajat eivät viivästy.',
    },
    walking: {
      name: 'Kävelyajat ja reitti',
      when: 'Kun lähimmät apteekit on löydetty. Uudelleen, kun olet kävellyt noin 300 m, enintään kerran kahdessa minuutissa, ja kun valitun apteekin reitti piirretään kartalle.',
      carries: 'Sijainti noin metrin tarkkuudella (laitteesi sijainti tai hakemasi paikka) ja enintään 20 apteekin sijainnit. Ne ovat pyynnön rungossa, eivät sen osoitteessa.',
      receiver: 'Sovelluksen palvelin, joka välittää sijainnit openrouteservice-palvelulle ja saa siltä kävelyajat. Se näkee palvelimemme, ei sinua: IP-osoitettasi ei välitetä. Palvelimemme ei tallenna sijaintia eikä kirjaa sitä lokiin.',
    },
    mapTiles: {
      name: 'Karttapohja',
      when: 'Kun kartta on näkyvissä.',
      carries: 'Mitkä kartan ruudut ovat näytöllä (lähimmillään 1–2 km leveitä) ja IP-osoitteesi.',
      receiver: 'Karttapohjan palvelin {host}. Se on ainoa ulkopuolinen palvelu, johon selaimesi on yhteydessä.',
    },
    reports: {
      name: 'Muiden kävijöiden ilmoitukset',
      when: 'Kun avaat ensimmäisen kerran jonkin maan apteekin tiedot tai otat listan suodattimen käyttöön. Kerran maata kohti niin kauan kuin sivu on auki.',
      carries: 'Apteekin maa kahden kirjaimen tunnuksena. Ei apteekkia, ei sijaintia.',
      receiver: 'Sovelluksen palvelin, joka lukee ilmoitukset tietokannastamme. Vastaus on kaikille sama.',
    },
    report: {
      name: 'Oma ilmoituksesi',
      when: 'Vain kun painat ilmoituksessa ”Lähetä”.',
      carries: 'Apteekin OpenStreetMap-tunnus, sen maa ja valintasi: enintään viisi vastausta, kukin kyllä tai ei. Reseptiä koskevan vastauksen mukana kulkee se, oliko resepti toisesta maasta, ei koskaan mistä maasta. Ei sijaintia, ei tekstiä, ei lääkettä.',
      receiver: 'Sovelluksen palvelin, joka tallentaa ilmoituksen tietokantaamme (Supabase) päivän tarkkuudella. IP-osoitetta tai muuta jälkeä laitteestasi ei tallenneta.',
    },
  } satisfies Record<AppRequest['id'] | 'wake', { name: string; when: string; carries: string; receiver: string }>,
  linksTitle: 'Linkit, jotka avaat itse',
  linksIntro: 'Nämä eivät ole sovelluksen pyyntöjä: mitään ei lähde ennen kuin napautat linkkiä. Sivut avautuvat omaan välilehteensä, eikä vastaanottaja saa tietää, miltä sivulta tulit.',
  opened: {
    links: {
      name: 'Reitti, puhelu ja muut sivustot',
      when: 'Kun napautat linkkiä: reitti Apple Kartoissa tai Google Mapsissa, puhelinnumero, apteekin sähköposti tai verkkosivu, OpenStreetMapin korjauslomake, viralliset sivut, joihin sovellus viittaa, ja kartan tekijätiedot.',
      carries: 'Apteekin sijainti tai ei mitään. Ei koskaan sinun sijaintiasi: karttasovellus käyttää omaa paikannustaan.',
      receiver: 'Se, jonka linkki nimeää.',
    },
    medicine: {
      name: 'Lääkkeen saatavuushaku',
      when: 'Kun avaat linkin ikkunasta ”Tarkista lääkkeen saatavuus”.',
      carries: 'Lääkkeen nimi sellaisena kuin kirjoitit sen, linkin osoitteessa, jos palvelu ottaa nimen vastaan. Muuten ei mitään. Ei sijaintia, ei apteekkia.',
      receiver: 'Maan oma palvelu, jonka linkki nimeää. Nimi ei kulje sovelluksen palvelimen kautta, eikä sovellus tallenna sitä.',
    },
  },
  keptTitle: 'Mitä laitteesi säilyttää',
  keptIntro: 'Evästeitä ei ole. Selaimesi säilyttää sovellusta varten alla olevat tiedot. Niitä ei lähetetä minnekään, eivätkä muut sivustot voi lukea niitä. Ne poistuvat, kun tyhjennät sivuston tiedot selaimesta.',
  stores: { session: 'Tässä välilehdessä, kunnes suljet sen', local: 'Tässä selaimessa, kunnes tyhjennät sivuston tiedot' },
  kept: {
    lastSearch: {
      name: 'Viimeisin haku',
      text: 'Sijainti, jolle haku tehtiin (laitteesi sijainti tai hakemasi paikka nimineen), hakuaika ja saadut kävelyajat. Niiden avulla tulokset palaavat, kun välilehti ladataan uudelleen, esimerkiksi kun palaat karttasovelluksesta. Tieto poistuu, kun palaat tuloksista alkuun tai teet uuden haun, eikä sitä käytetä puolen tunnin jälkeen.',
    },
    lastDetail: {
      // Not "auki ollut": in this app "auki" is what a pharmacy is.
      name: 'Katsottu apteekki',
      text: 'Sen apteekin OpenStreetMap-tunnus, jonka tiedot olivat esillä.',
    },
    locatedBefore: {
      name: 'Merkki aiemmasta käynnistä',
      text: '”Näytä apteekit lähelläni” on toiminut tässä selaimessa, joten seuraava käynti alkaa suoraan hausta. Yksi merkki: ei sijaintia, ei aikaa.',
    },
    reportsDone: {
      name: 'Tämän päivän ilmoitukset',
      text: 'Päivämäärä ja niiden apteekkien tunnukset, joiden kohdalla vastasit ilmoitukseen tai ohitit sen, jotta samasta käynnistä ei kysytä kahdesti. Vastauksia ei säilytetä. Lista tyhjenee, kun päivä vaihtuu.',
    },
    homeCountry: {
      name: 'Reseptisi maa',
      text: 'Kahden kirjaimen maatunnus, jos valitsit maan itse. Selaimen oma ehdotus lasketaan joka käynnillä uudelleen, eikä sitä säilytetä.',
    },
  },
  keptNote: 'Se, jolla on lukitsematon laitteesi käsissään, voi lukea nämä tiedot, kuten hän voi lukea kartankin näytöltä.',
  checkTitle: 'Miten tämä tarkistetaan',
  /** Followed by the policy's own line, from lib/requests.ts. */
  checkPolicy: 'Selain valvoo listaa. Sivun Content-Security-Policy sallii yhteydet vain tähän sivustoon ja karttapohjan palvelimeen, mitä tahansa sovelluksen koodi yrittääkin:',
  checkTest: 'Automaattinen testi käy koko haun läpi keksityllä sijainnilla ja lukee jokaisen pyynnön. Se epäonnistuu, jos sijainti on missään muualla kuin kävelyaikapyynnön rungossa tai jos jokin pyyntö menee muualle kuin näihin kahteen osoitteeseen. Testi ajetaan jokaisen muutoksen jälkeen.',
  checkList: 'Tämä sivu, selaimen sääntö ja testi rakennetaan samasta listasta, joten ne eivät voi erota toisistaan.',
};

export type PrivacyTexts = typeof fi;

const en: PrivacyTexts = {
  title: 'What the app sends',
  intro: [
    'Your location leaves your device in one request: the one that asks for the walking times and the route. It is not saved on a server.',
    'Your browser talks to two addresses: this site and the server of the map. The app has no accounts, no cookies and no visitor tracking.',
  ],
  requestsTitle: 'Every request',
  requestsIntro:
    'The app makes these requests and no others. Under each name is the address the request has in the browser’s developer tools. The app’s server means this site’s own server, which is rented from the company Vercel.',
  labels: { when: 'When', carries: 'What it carries', receiver: 'Who receives it' },
  onlyPosition: 'The only request that carries your location.',
  requests: {
    page: {
      name: 'The page itself',
      when: 'When you open the app.',
      carries: 'Your IP address and the browser’s usual headers, as in every request on the web. No cookies. No font is fetched from anywhere: the text is drawn in your device’s own typeface.',
      receiver: 'The app’s server.',
    },
    tiles: {
      name: 'The pharmacy data',
      when: 'At every search, and when you move the map to an area whose data is not on your device yet.',
      carries: 'Which squares of the map are needed: around the search, or under the part of the map you moved to. A square is 20 to 30\u00A0km across. The request has the squares’ numbers, never coordinates.',
      receiver: 'The app’s server.',
    },
    geocode: {
      name: 'Place search',
      when: 'When you submit a place search.',
      carries: 'The text you typed and the language of the page.',
      receiver: 'The app’s server, which asks the Nominatim service for the place. Nominatim sees our server, not you. The same name gives the same place, so the answer is cached.',
    },
    wake: {
      name: 'Waking the walking-time service',
      when: 'When the app starts looking for a location: when you press “Show pharmacies near me”, when the location is asked for as the page opens, and when you submit a place search. At most once a minute.',
      carries: 'Nothing: no location, nothing in the address and no body. An IP address and the browser’s headers, as in every other request. By being sent it tells the server that a search has begun, also when no location ever comes.',
      receiver: 'The app’s server, which answers with nothing and asks nobody. The service starts up ahead of time, so that the first walking times are not held up.',
    },
    walking: {
      name: 'Walking times and the route',
      when: 'Once the nearest pharmacies are known. Again when you have walked about 300\u00A0m, at most once in two minutes, and when the route to a selected pharmacy is drawn on the map.',
      carries: 'The location to about a metre (your device’s, or the place you searched for) and the locations of up to 20 pharmacies. They are in the body of the request, not in its address.',
      receiver: 'The app’s server, which passes the locations on to openrouteservice, a routing service, and gets the walking times back. That service sees our server, not you: your IP address is not passed on. Our server neither saves the location nor logs it.',
    },
    mapTiles: {
      name: 'The map',
      when: 'While the map is on screen.',
      carries: 'Which squares of the map are on screen (1 to 2\u00A0km across at the closest) and your IP address.',
      receiver: 'The map’s server, {host}. It is the only outside service your browser talks to.',
    },
    reports: {
      name: 'Other visitors’ reports',
      when: 'The first time you open the details of a pharmacy in a country, or turn on one of the list’s filters. Once per country for as long as the page is open.',
      carries: 'The pharmacy’s country, as its two-letter code. Not the pharmacy, not your location.',
      receiver: 'The app’s server, which reads the reports from our database. The answer is the same for everyone.',
    },
    report: {
      name: 'Your own report',
      when: 'Only when you press “Send” in the report.',
      carries: 'The pharmacy’s OpenStreetMap id, its country and your choices: up to five answers, each a yes or a no. An answer about a prescription also says whether the prescription was from another country, never which one. No location, no text, no medicine.',
      receiver: 'The app’s server, which stores the report in our database (Supabase) with the day. Neither your IP address nor any other trace of your device is stored.',
    },
  },
  linksTitle: 'Links you open yourself',
  linksIntro: 'These are not requests of the app’s: nothing leaves until you press a link. The pages open in a tab of their own, and whoever receives you is not told which page you came from.',
  opened: {
    links: {
      name: 'The route, a call and other sites',
      when: 'When you press a link: the route in Apple Maps or Google Maps, a phone number, a pharmacy’s email or website, OpenStreetMap’s form for corrections, the official pages the app points to, and the map’s credits.',
      carries: 'The pharmacy’s location, or nothing. Never your own location: the map app uses its own.',
      receiver: 'Whoever the link names.',
    },
    medicine: {
      name: 'A medicine’s stock search',
      when: "When you open the link in the “Check a medicine's availability” window.",
      carries: 'The medicine’s name as you typed it, in the link’s address, where the service takes one. Otherwise nothing. No location, no pharmacy.',
      receiver: 'The country’s own service, which the link names. The name does not pass through the app’s server, and the app does not save it.',
    },
  },
  keptTitle: 'What your device keeps',
  keptIntro: 'There are no cookies. Your browser keeps the things below for the app. They are never sent anywhere, and other sites can’t read them. Clearing the site’s data in the browser removes them.',
  stores: { session: 'In this tab, until you close it', local: 'In this browser, until you clear the site’s data' },
  kept: {
    lastSearch: {
      name: 'The last search',
      text: 'The location the search was made for (your device’s, or the place you searched for, with its name), the time, and the walking times that came. With them the results come back when the tab is loaded again, for instance when you return from a map app. It is removed when you go back from the results to the start or search again, and it is not used once it is half an hour old.',
    },
    lastDetail: {
      name: 'The pharmacy you were looking at',
      text: 'The OpenStreetMap id of the pharmacy whose details were on screen.',
    },
    locatedBefore: {
      name: 'A mark of an earlier visit',
      text: '“Show pharmacies near me” has worked in this browser, so the next visit starts with the search. One character: no location, no time.',
    },
    reportsDone: {
      name: 'Today’s reports',
      text: 'The date, and the ids of the pharmacies where you answered the report or passed it over, so that the same visit is not asked about twice. The answers are not kept. The list empties when the day changes.',
    },
    homeCountry: {
      name: 'The country of your prescription',
      text: 'A two-letter country code, if you picked the country yourself. The browser’s own suggestion is worked out again at every visit and is not kept.',
    },
  },
  keptNote: 'Someone holding your unlocked device can read these, as they can read the map on the screen.',
  checkTitle: 'How this is checked',
  checkPolicy: 'The browser enforces the list. The page’s Content-Security-Policy allows connections to this site and the map’s server only, whatever the app’s code tries:',
  checkTest: 'An automated test runs the whole search with an invented location and reads every request. It fails if the location is anywhere but in the body of the walking request, or if any request goes anywhere but to these two addresses. The test runs after every change.',
  checkList: 'This page, the browser’s rule and the test are built from the same list, so they can’t drift apart.',
};

/** Swedish as written in Finland: a draft from the Finnish, for Janne to review (DESIGN-LOG.md, 2 Dec 2026). Every sentence is a privacy claim. */
const sv: PrivacyTexts = {
  title: 'Vad appen skickar',
  intro: [
    'Din position lämnar din enhet i en enda begäran: den som appen frågar efter gångtiderna och rutten med. Positionen sparas inte på servern.',
    'Din webbläsare har kontakt med två adresser: den här webbplatsen och kartunderlagets server. Appen har inga konton, inga kakor och ingen besöksspårning.',
  ],
  requestsTitle: 'Varje begäran',
  requestsIntro:
    'Appen gör de här begärandena och inga andra. Under namnet står adressen som begäran syns med i webbläsarens utvecklarverktyg. Appens server betyder den här webbplatsens egen server, som hyrs av företaget Vercel.',
  labels: { when: 'När', carries: 'Vad den innehåller', receiver: 'Vem som får den' },
  onlyPosition: 'Den enda begäran som innehåller din position.',
  requests: {
    page: {
      name: 'Själva sidan',
      when: 'När du öppnar appen.',
      carries: 'Din IP-adress och webbläsarens vanliga rubrikuppgifter, som i varje begäran på webben. Inga kakor. Inga typsnitt hämtas någonstans ifrån: texten ritas med din enhets eget typsnitt.',
      receiver: 'Appens server.',
    },
    tiles: {
      name: 'Apoteksuppgifterna',
      when: 'Vid varje sökning, och när du flyttar kartan till ett område vars uppgifter ännu inte finns på din enhet.',
      carries: 'Vilka rutor av kartan som behövs: kring sökningen eller på det område dit du flyttade kartan. En ruta är 20–30 km bred. Begäran innehåller rutornas nummer, inga koordinater.',
      receiver: 'Appens server.',
    },
    geocode: {
      name: 'Platssökning med namn',
      when: 'När du skickar en platssökning.',
      carries: 'Texten du skrev och sidans språk.',
      receiver: 'Appens server, som frågar tjänsten Nominatim efter platsen. Nominatim ser vår server, inte dig. Samma namn ger samma plats, så svaret hålls i ett cacheminne.',
    },
    wake: {
      name: 'Väckning av gångtidstjänsten',
      when: 'När appen börjar söka positionen: när du trycker på ”Visa apotek nära mig”, när positionen efterfrågas genast då sidan öppnas och när du skickar en platssökning. Högst en gång i minuten.',
      carries: 'Ingenting: ingen position, ingenting i adressen och ingenting i innehållet. IP-adressen och webbläsarens rubrikuppgifter som i de andra begärandena. Begäran säger till servern att en sökning har börjat, också när ingen position någonsin kommer.',
      receiver: 'Appens server, som svarar med ett tomt svar och inte frågar någon. Tjänsten startar på förhand, så att de första gångtiderna inte fördröjs.',
    },
    walking: {
      name: 'Gångtider och rutt',
      when: 'När de närmaste apoteken har hittats. På nytt när du har gått ungefär 300 m, högst en gång på två minuter, och när rutten till det valda apoteket ritas på kartan.',
      carries: 'Positionen med ungefär en meters noggrannhet (din enhets position eller platsen du sökte) och positionerna för högst 20 apotek. De finns i begärans innehåll, inte i dess adress.',
      receiver: 'Appens server, som förmedlar positionerna till tjänsten openrouteservice och får gångtiderna av den. Den ser vår server, inte dig: din IP-adress förmedlas inte. Vår server sparar inte positionen och skriver den inte i någon logg.',
    },
    mapTiles: {
      name: 'Kartunderlaget',
      when: 'När kartan syns.',
      carries: 'Vilka rutor av kartan som finns på skärmen (som närmast 1–2 km breda) och din IP-adress.',
      receiver: 'Kartunderlagets server {host}. Den är den enda utomstående tjänst som din webbläsare har kontakt med.',
    },
    reports: {
      name: 'Andra besökares rapporter',
      when: 'När du första gången öppnar uppgifterna om ett apotek i något land eller tar i bruk ett av listans filter. En gång per land så länge sidan är öppen.',
      carries: 'Apotekets land som en kod på två bokstäver. Inte apoteket, inte positionen.',
      receiver: 'Appens server, som läser rapporterna i vår databas. Svaret är detsamma för alla.',
    },
    report: {
      name: 'Din egen rapport',
      when: 'Bara när du trycker på ”Skicka” i rapporten.',
      carries: 'Apotekets OpenStreetMap-id, dess land och dina val: högst fem svar, vart och ett ja eller nej. Med ett svar om receptet följer om receptet var från ett annat land, aldrig från vilket land. Ingen position, ingen text, inget läkemedel.',
      receiver: 'Appens server, som sparar rapporten i vår databas (Supabase) med en dags noggrannhet. IP-adressen eller något annat spår av din enhet sparas inte.',
    },
  },
  linksTitle: 'Länkar som du öppnar själv',
  linksIntro: 'De här är inte appens begäranden: ingenting skickas förrän du trycker på en länk. Sidorna öppnas i en egen flik, och mottagaren får inte veta från vilken sida du kom.',
  opened: {
    links: {
      name: 'Rutt, samtal och andra webbplatser',
      when: 'När du trycker på en länk: rutten i Apple Kartor eller Google Maps, ett telefonnummer, apotekets e-post eller webbplats, OpenStreetMaps formulär för rättelser, de officiella sidor som appen hänvisar till och kartans upphovsuppgifter.',
      carries: 'Apotekets läge eller ingenting. Aldrig din position: kartappen använder sin egen positionering.',
      receiver: 'Den som länken nämner.',
    },
    medicine: {
      name: 'Sökning efter läkemedlets lagerstatus',
      when: 'När du öppnar länken i fönstret ”Kontrollera läkemedlets lagerstatus”.',
      carries: 'Läkemedlets namn så som du skrev det, i länkens adress, om tjänsten tar emot ett namn. Annars ingenting. Ingen position, inget apotek.',
      receiver: 'Landets egen tjänst, som länken nämner. Namnet går inte via appens server, och appen sparar det inte.',
    },
  },
  keptTitle: 'Vad din enhet sparar',
  keptIntro: 'Det finns inga kakor. Din webbläsare sparar uppgifterna nedan för appen. De skickas ingenstans, och andra webbplatser kan inte läsa dem. De försvinner när du rensar webbplatsens data i webbläsaren.',
  stores: { session: 'I den här fliken, tills du stänger den', local: 'I den här webbläsaren, tills du rensar webbplatsens data' },
  kept: {
    lastSearch: {
      name: 'Den senaste sökningen',
      text: 'Positionen som sökningen gjordes för (din enhets position eller platsen du sökte, med dess namn), tiden för sökningen och gångtiderna som kom. Med dem kommer resultaten tillbaka när fliken laddas på nytt, till exempel när du återvänder från kartappen. Uppgiften försvinner när du går tillbaka från resultaten till början eller gör en ny sökning, och den används inte efter en halv timme.',
    },
    lastDetail: {
      name: 'Apoteket du tittade på',
      text: 'OpenStreetMap-id för det apotek vars uppgifter visades.',
    },
    locatedBefore: {
      name: 'Ett märke om ett tidigare besök',
      text: '”Visa apotek nära mig” har fungerat i den här webbläsaren, så nästa besök börjar direkt med sökningen. Ett enda tecken: ingen position, ingen tid.',
    },
    reportsDone: {
      name: 'Dagens rapporter',
      text: 'Datumet och id för de apotek där du svarade på rapporten eller hoppade över den, så att samma besök inte tas upp två gånger. Svaren sparas inte. Listan töms när dagen byts.',
    },
    homeCountry: {
      name: 'Ditt recepts land',
      text: 'En landskod på två bokstäver, om du valde landet själv. Webbläsarens eget förslag räknas ut på nytt vid varje besök och sparas inte.',
    },
  },
  keptNote: 'Den som har din olåsta enhet i händerna kan läsa de här uppgifterna, liksom hen kan läsa kartan på skärmen.',
  checkTitle: 'Hur det här kontrolleras',
  checkPolicy: 'Webbläsaren övervakar listan. Sidans Content-Security-Policy tillåter förbindelser bara till den här webbplatsen och kartunderlagets server, vad appens kod än försöker göra:',
  checkTest: 'Ett automatiskt test går igenom hela sökningen med en påhittad position och läser varje begäran. Det misslyckas om positionen finns någon annanstans än i innehållet i begäran om gångtider eller om någon begäran går någon annanstans än till de här två adresserna. Testet körs efter varje ändring.',
  checkList: 'Den här sidan, webbläsarens regel och testet byggs av samma lista, så de kan inte gå isär.',
};

export const privacyTexts: Record<Locale, PrivacyTexts> = { fi, sv, en };
