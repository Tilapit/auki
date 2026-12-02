# Design files

From the Claude Design canvas "Auki: nettisivujen design", 22 Nov 2026. This is the approved direction for v1, not a pixel spec: `CLAUDE.md` says what can be refined. Reference only; the app never imports anything from this folder.

- `png/`: the v1 boards rendered from the source files at 2x, one per board, named after the board file (`Main.png`). The closest thing to the target look.
- `canvas/`: the v1 boards as Claude Design source files. Inline styles carry exact sizes, colours and copy. Don't copy the markup: `<x-dc>`, `{{...}}`, `sc-for` and `sc-if` belong to the canvas runtime, and image URLs starting with `/_blob/` only load on the canvas. The map images on the boards were rendered from OpenStreetMap data for the mockups; the app draws its map with MapLibre (PLAN.md section 6). `canvas.json` has the board order and sizes, plus the notes written on the canvas (in Finnish).
- `later/`: concepts for after v1. Don't build them.
- `skyline.svg`: the first-visit illustration. The app draws the same geometry as an inline SVG (`components/Skyline.tsx`), so its colours can follow the sky.

## v1 boards (`canvas/`)

| File | Board | Shows |
|---|---|---|
| `Start.dc.html` | Aloitus, desktop | First visit: dusk scene, headline, location button, place search |
| `Welcome.dc.html` | Ensimmäinen käynti, phone | The same on a phone, actions in the dark band at the bottom |
| `PlaceSearch.dc.html` | Haku ilman sijaintia, phone | Place search, with the note shown when location is blocked |
| `MapFirst.dc.html` | Kartta ensin, phone | Full-screen map with the collapsed "Lähin auki nyt" peek |
| `Main.dc.html` | Helsinki, to 20.41, desktop, light | List panel and map, card with the ehditkö timeline |
| `MobileHelsinki.dc.html` | Helsinki, to 20.41, phone | The card with the timeline, and the list |
| `Riga.dc.html` | Riika, pe 23.40, desktop, dark | Night: one 24 h pharmacy lit, closed ones collapsed, "Resepti Suomesta?", edge chip |
| `MobileRiga.dc.html` | Riika, pe 23.40, phone, dark | The same on a phone |
| `PharmacyMenu.dc.html` | Apteekin valikko, phone | Pharmacy sheet with the Google Maps and Apple Maps hand-off |
| `Counter.dc.html` | Apteekkikortti, phone | Counter card in Latvian with English below, marked as an unreviewed translation |

`PharmacyMenu` also shows a link to reviews and photos in Google Maps. That link is planned for later, not v1.

## Later (`later/`)

| File | Board | Shows |
|---|---|---|
| `PharmacyAbroad.dc.html` | Apteekki ulkomailla | Per-pharmacy "Does a Finnish e-prescription work here?" |
| `Rate.dc.html` | Kerro käynnistä | Visit report with "Ohita" always visible |
| `GuideDE.dc.html` | Maaopas: Saksa | Country guide with the doctor's-email message |

Sample data: OpenStreetMap, fetched 19 Nov 2026. Times are simulated (Helsinki on a Thursday at 20:41, Riga on a Friday at 23:40). Pharmacy names are examples only.

## The phone, 24 Nov 2026 (`phone/`)

Screenshots for the pull request "The map and the sheet on the phone": the sheet's three places against the old collapsed sheet (`sheet.jpg`, `sheet-cases.jpg`, from `/dev/states`), and the real app in Helsinki with every pharmacy on the map (`map.jpg`, `desktop.jpg`: real map tiles, OpenStreetMap's pharmacies of 23 Nov, the clock set to Tuesday at 14.00 and at 20.41).

## M5, 24 Nov 2026 (`m5/`)

Screenshots for the pull request "M5: walking times, ehditkö and the route line". From `/dev/states`, built from tile data with walking times through the live code: the row, the card with the timeline, the list in walking order, too late with the next open one (`walking.jpg`), the same in dark and the pharmacy sheet with its links (`dark-and-sheet.jpg`), and two desktop cases (`desktop.jpg`). From `/dev/map`, on real map tiles: the route line by day, at dusk and at night (`route-desktop.jpg`, `route-phone.jpg`). The route in these is invented, two corners between the dot and the marker: there was no openrouteservice key on the day.

## M7, the accessibility pass, 25 Nov 2026 (`m7/`)

Screenshots for the pull request "M7". From `/dev/states`, in Chromium. The phone's bar at 320 px wide, before and after its two lines were allowed to wrap, in three views and both themes (`bar-320.jpg`; "before" is the old rule put back by a style sheet on the same build). The keyboard on the map at the desktop size: Tab to a marker beyond the map's edge, where Chromium used to scroll the whole map out of place, and the same press now; and a marker in focus drawn in front of those that lie on it (`keyboard-desktop.jpg`). On the phone, a marker that was under the sheet when Tab came to it (`keyboard-phone.jpg`). The review sheets with their heading, and two of the eight card cases, one to a page (`review-sheets.jpg`).

Added on 26 Nov: the map's markers before and after a marker became a button only where a finger has room for it, in four phone views, light and dark (`markers.jpg`, `markers-dark.jpg`). These are CI's own baseline images at 1×, before and after, cut to the map. The two keyboard images are of 25 Nov: since the 26th a marker beyond the map's edge or under the sheet is not drawn and takes no focus, so the upper half of `keyboard-desktop.jpg` and all of `keyboard-phone.jpg` show a state that is no longer reached. The lower half of `keyboard-desktop.jpg`, the marker in focus in front of those that lie on it, still holds.

## Medicine availability, 25 Nov 2026 (`medicine/`)

Screenshots for the pull request "Medicine availability: a hand-off to each country's own stock search". All from `/dev/states`: the card without and with the line, the pharmacy sheet with it, and the line under the out-of-date notice (`line.jpg`); Finland's dialog empty, with an invented name typed, and in dark, with the card in dark (`dialog.jpg`); Germany, Austria, Norway and Sweden, the last of which is not in the live app (`countries.jpg`); the dialog on the desktop in both themes (`desktop.jpg`); and the seam for live stock on example data, labelled as such (`stock.jpg`). No medicine is named: "Esimerkkivalmiste" is an invented name.

## The iOS app, I1, 25 Nov 2026 (`ios-i1/`)

Screenshots for the pull request "I1: the iOS app". From the iOS Simulator (iPhone 17, iOS 27.2), with a position set in Kamppi, Helsinki, and the real pharmacies of the data host as fetched from OpenStreetMap on 24 Nov. The app's clock was set with its debug launch argument: Wednesday 25 Nov at 20.41, and the night after at 2.30. The first window, the results, a pharmacy picked with the sheet at its lowest place, and the list (`light.jpg`); the same in the dark, with the night when nothing nearby is open (`dark.jpg`); that night by day, English, location denied, and the largest text size (`states.jpg`); and the system's location question with the app's sentence in it (`question.jpg`). The map under the markers is Apple's. The app has lived in its own repository, [Tilapit/auki-ios](https://github.com/Tilapit/auki-ios), since 28 Nov 2026, and its later figures are there.

## The iPhone findings, 25 Nov 2026 (`iphone/`)

Screenshots for the pull request "The iPhone findings of 25 Nov". The pharmacy's details in the phone's sheet at their middle height and fully up, from `/dev/states`, and once in Safari itself (`sheet.jpg`). The live flow at an invented position in Kamppi with the real pharmacies of the data host, zoomed out step by step, production before and this branch after; the last one is the fixture at country zoom (`markers.jpg`). From the iOS 27.2 Simulator's Safari (iPhone 18 Pro): the first window with the strips behind the status bar and behind Safari's own bar, production before and this branch after at four skies (`edges.jpg`), and the same for a map view on real map tiles (`edges-map.jpg`).

## The iOS app's basics, 25 Nov 2026 (`ios-basics/`)

Screenshots for the pull request "The iOS app's basics: a pharmacy's sheet with its hours, the call and the route". From the iOS Simulator (iPhone 17, iOS 27.2), with a position set in Kamppi, Helsinki, the real pharmacies of the data host as fetched from OpenStreetMap on 25 Nov, and the app's clock set to Wednesday 25 Nov at 20.41. The results with the card's new buttons, a pharmacy's sheet at half the screen with its marker above it, the same sheet fully up, and a pharmacy without a name, hours or a phone number (`light.jpg`); the same in the dark, with a closed pharmacy last (`dark.jpg`); English at half the screen and fully up, and the largest text size at both heights (`states.jpg`). What the sheets say of each pharmacy is OpenStreetMap's, as it is written there: the note on the ramp is a mapper's own words. The map under the markers is Apple's. These figures were made while the app was built here, before it moved to Tilapit/auki-ios.

## The pharmacy sheet's rows and figures, 26 Nov 2026 (`sheet-rows/`)

Screenshots for the pull request "The pharmacy sheet: the medicine search as a row of its own, and the typeface's ordinary figures". From `/dev/states`: the card with the medicine row as its last section (`card.jpg`); a pharmacy's details on the desktop (`sheet-desktop.jpg`) and on the phone in both themes (`sheet-phone.jpg`, `sheet-phone-dark.jpg`), with the row under "Ei varastossa?" and the hours, the phone number and the distance in the typeface's proportional figures. `figures.png` is the typeface's two sets of figures side by side, set from the font file the app serves: the zero has its slash in both.

## M6, cut down, 25 Nov 2026 (`m6/`)

Screenshots for the pull request "M6, cut down: the abroad banner with the field result, and the counter card". From `/dev/states`: the Riga results with the banner in the card, and the counter card in Latvian (e-prescription and paper), in German where a Finnish e-prescription can't be used, and in English for Malta (`cards.jpg`); and every country's banner with its counter card's lines as text, the review page in three columns (`abroad.jpg`).

## Prescriptions for any pair of countries, 26 Nov 2026 (`prescriptions/`)

Screenshots for the pull request "Prescription from home?: for anyone, in any covered country". The banner as the phone's card shows it, from `/dev/states`: a prescription from Finland in Latvia (`fi-lv.jpg`); one from Germany in Latvia, where the electronic prescription is on no list and the trip's line is labelled as Finnish (`de-lv.jpg`); one from Estonia in Finland with "Lisätiedot ja lähteet" open, cut where the phone's sheet ends (`ee-fi.jpg`); a phone that suggests no country, in English and in the dark (`ask-en.jpg`). The counter card in Finnish for a visitor with an e-prescription from Estonia (`card-fi.jpg`).

## The system typeface, 27 Nov 2026 (`system-font/`)

Before and after for the pull request "The typeface is the device's own", from `/dev/states` in Chromium on a Mac, where the system's typeface is SF Pro as on an iPhone: a pharmacy's details (`sheet.jpg`), the card (`card.jpg`), the desktop in both themes (`desktop-light.jpg`, `desktop-dark.jpg`), the first window and the counter card (`first-and-counter.jpg`), and the map's street names on real tiles (`map.jpg`, from `/dev/map`).

## The sheet's and the card's hierarchy, 27 Nov 2026 (`sheet-hierarchy/`)

Before and after for the pull request "A clearer pharmacy sheet and card", in Chromium on a Mac: a pharmacy's details as they open on the phone (`details-middle.jpg`) and fully up (`details-full.jpg`, from the comparison views of `/dev/states`), the card (`card.jpg`), the details in the desktop's panel (`desktop-light.jpg`, `desktop-dark.jpg`), and the dark sheet against the real map at night and at dusk (`surface.jpg`, from `/dev/map`).

## The reports in use, 27 Nov 2026 (`reports-use/`)

For the pull request "The reports are used", from `/dev/states` in Chromium on a Mac, on invented reports that say so on their face: the facts in a pharmacy's details against the counts they replace (`facts.jpg`), the list's two filters and the two states without reports (`filters.jpg`), the report's new question (`question.jpg`), and the desktop (`desktop.jpg`).

## All of the EU and the EEA, 27 Nov 2026 (`eu-eea/`)

For the pull request that adds ten countries, from `/dev/states` in Chromium on a Mac: the view for a place outside the coverage, which is London now that Paris is covered (`outside.jpg`), and the data page with 31 countries (`data-desktop.jpg`).

## The frame in between, 27 Nov 2026 (`sheet-far-steady/`)

For the pull request "Reduced motion means no transition": a corner of `sheet-far` at desktop size in the dark, five times enlarged, from Chromium in CI's Linux image run on a Mac (`cross-late.png`). Left, a frame that was drawn in about half of the loads: the small signs without their crosses. Right, the frames after it. Not a design figure: it shows the fault that was removed.

## The route button and the device's own map app, 27 Nov 2026 (`route-own-maps/`)

For the pull request "Reitti opens the device's own map app", from `/dev/states` in Chromium on a Mac, each context naming itself as the device in the caption: a pharmacy's details on a phone, fully open, as an iPhone and as an Android phone get them (`phone.jpg`), and on a desktop screen as a Mac and as a Windows computer get them (`desktop.jpg`).


## The duty pharmacy, 28 Nov 2026 (`duty/`)

For the pull request "The duty pharmacy", from `/dev/states` in Chromium on a Mac, on invented pharmacies in Leipzig and Athens and the fixture of Málaga; the lookups, the number and the sources are the real ones. Nothing open nearby, before and after, and the same when nothing is open within 30 km (`lead.jpg`); where our own answer stays first and where a country has no lookup (`row.jpg`); the desktop in both themes (`desktop.jpg`).


## What the app sends, 28 Nov 2026 (`privacy/`)

For the pull request that adds the page of every request, from Chromium on a Mac: the page on a phone in four parts, two in light and two in dark (`phone.jpg`); at desktop size, in Finnish in light and in English in dark (`desktop.jpg`); and the results footer with the link that leads to the page, on the desktop panel and the phone's sheet (`footer.jpg`).


## The hand-off link, 28 Nov 2026 (`handoff/`)

For the pull request "The hand-off link", from `/dev/states` in Chromium on a Mac (`link.jpg`): the banner for a prescription from Finland in Latvia without a link and with `rx=p`, where the paper answer leads; the counter card open on paper; and the banner again in the dark. The two banners on one page were the view while it was being built. The committed view (`handoff`) has the second alone: a page may not have two landmarks by one name.


## The medicine dialog's steps, 28 Nov 2026 (`medicine-steps/`)

For the pull request that gives Lääkehaku's steps in the medicine dialog, from `/dev/states` (`medicine-fi`) in Chromium on a Mac: on a phone, main's dialog, then the new one in Finnish, in English in the dark and in Finnish in the dark (`phone.jpg`); on a desktop, main's and the new one in English (`desktop.jpg`).

The steps' wording from apteekki.fi as it shows on a phone, 28 Nov 2026 (`wording.jpg`): `medicine-fi` on a phone in Finnish, in English, and in Finnish in the dark.


## Old hours, said plainly, 28 Nov 2026 (`old-hours/`)

For the pull request "Old hours, said plainly", from `/dev/states` in Chromium on a Mac, on invented pharmacies on Mon 23 Nov 2026: on a phone, the card in light and dark with the line under the timeline, the card in English, a pharmacy's details in the dark with the line under the status, the too-late card with the line under the warning, and a pharmacy without a number, whose line has no call (`phone.jpg`); and the same at desktop size (`desktop.jpg`).

## The first view on a phone, 28 Nov 2026 (`first-view/`)

For the pull request "The first view on a phone", from a production build's `/dev/states` in Chromium on a Mac: before and after at 390 × 844, the first view and one step on, in light (`light.jpg`) and in dark (`dark.jpg`); where the sheet rests at the card on a 390 × 664 screen, about Safari's visible area on an iPhone, in Helsinki, in Riga and where nothing is open, and the first view in English (`fold.jpg`); and the desktop panel with the card's chevron (`desktop.jpg`).

## The old-hours call only while open, 28 Nov 2026 (`call-while-open/`)

For the pull request that keeps the old-hours line's call to open pharmacies, from `/dev/states` in Chromium on a Mac, on invented pharmacies on Mon 23 Nov 2026: the same pharmacy's details at 20.41, open until 21, with the call in the line, and at 22.00, closed for the night, without it; in light and in dark (`phone.jpg`).

## The answer glows, 28 Nov 2026 (`glow/`)

For the pull request that gives the nearest open pharmacy a halo and the walking route a glow, from `/dev/map` on production builds with and without the change, in Chromium on a Mac, on OpenFreeMap's tiles and the fixture pharmacies of 19 Nov 2026: Helsinki, where the nearest open one is closing soon, and Riga, where it is open, before and after, at noon in light (`light.jpg`) and at night in dark (`dark.jpg`).

## The first window on the map, a proposal, 28 Nov 2026 (`first-map/`)

For the pull request that proposes the first window on the map of the time zone's city, in Chromium on a Mac: the current window from `/dev/states`, then the proposal live from `/dev/first/<city>` on OpenFreeMap's tiles and the published pharmacy tiles, as they were on Saturday 28 Nov 2026 at about 22.25 (Helsinki in light and dark, Riga in light) (`phone.jpg`); and at desktop size, the current window and the proposal in dark (`desktop.jpg`).

## A doctor can email the prescription here, 28 Nov 2026 (`doctor-email/`)

For the pull request "A doctor can email the prescription here", from the dev server's `/dev/states` in Chromium on a Mac, on invented pharmacies in Leipzig on Mon 23 Nov 2026: a German pharmacy's details on a phone, with the address and "Kopioi", the sentence and the trip's line, in Finnish light and dark and in English; and its neighbour without an email, which has no line (`phone.jpg`).

## The map's colours, 30 Nov 2026 (`map-colours/`)

For the pull request "The map's colours", in Chromium on a Mac, on OpenFreeMap's tiles: before, after and the iOS app's map (Apple's, in the iPhone 17 Simulator) at the same place, in the dark (`places-dark-1.jpg`, `places-dark-2.jpg`) and in the light (`places-light-1.jpg`, `places-light-2.jpg`). Helsinki and Riga are `/dev/map` on the fixture pharmacies; Stockholm and Suomenlinna the live app on the published tiles, with the walking times left out. The zooms are each app's own, not the same to the decimal. From afar, close up and at dusk, before and after, in the dark (`zooms.jpg`); the desktop (`desktop.jpg`).

## The strip behind the status bar, 1 Dec 2026 (`status-strip/`)

For the pull request "The strip behind the status bar follows the map", in Safari in the iOS 27.2 Simulator (iPhone 18 Pro), the top 620 of 2622 px (`safari.jpg`): the live app's own way from the first window in the dark theme by day, before and after, on the published tiles in Barcelona with the walking times replayed; `/dev/map` at night in the dark; the same Barcelona map after the phone changed to light with it open; and the counter card and the medicine dialog in the dark theme, before and after, from `/dev/states`.

## The route's casing, 1 Dec 2026 (`route-casing/`)

For the pull request "The walking route has a dark casing in the dark theme", in Chromium on a Mac, on OpenFreeMap's tiles in Barcelona's Eixample, before and after, at night and at dusk (which is also the dark theme's day); the light theme is as it was and is not shown: the app itself on production builds, with the published pharmacy tiles and openrouteservice's walking answers of 1 Dec 2026 replayed, at desktop size (`app-desktop.jpg`, where a pharmacist's name is left out of the pharmacy's) and on a phone (`app-phone.jpg`); and the map style alone with the same 412 m route at zooms 15.3 and 16.4 (`grid.jpg`).

## Swedish and the language picker, 2 Dec 2026 (`swedish/`)

For the pull request "Swedish as a third language", in Chromium on a Mac, from `/dev/states`: the picker on a phone before and after, closed and open, and the round one over the map (`picker-phone.jpg`); the first window on a desktop before and after (`picker-desktop.jpg`); Swedish on a phone in the light and in the dark (`swedish-phone.jpg`) and on a desktop (`swedish-desktop.jpg`).
