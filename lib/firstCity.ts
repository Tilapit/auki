/**
 * The first window on the map (a proposal, DESIGN-LOG.md 28 Nov 2026): the city the device's
 * time zone points to, read on the device from `Intl` and never sent anywhere by this file.
 * One city per zone of the covered countries, its centre as the map's middle. A zone that is
 * not here (outside the coverage, or one this list leaves out) gives no city, and the first
 * window is the scene it is today.
 */

export interface FirstCity {
  /** The IANA zone, as the browser names it. */
  zone: string;
  /** For tests and /dev: the city's English name. The window itself doesn't name it. */
  name: string;
  lat: number;
  lon: number;
}

/** [zone, city, latitude, longitude]: each country's capital, or the zone's own city where a country has several zones. */
const CITIES: [string, string, number, number][] = [
  ['Europe/Helsinki', 'Helsinki', 60.1699, 24.9384],
  ['Europe/Mariehamn', 'Mariehamn', 60.0973, 19.9348],
  ['Europe/Tallinn', 'Tallinn', 59.437, 24.7536],
  ['Europe/Riga', 'Riga', 56.9496, 24.1052],
  ['Europe/Vilnius', 'Vilnius', 54.6872, 25.2797],
  ['Europe/Stockholm', 'Stockholm', 59.3326, 18.0649],
  ['Europe/Oslo', 'Oslo', 59.9139, 10.7522],
  ['Europe/Copenhagen', 'Copenhagen', 55.6761, 12.5683],
  ['Atlantic/Reykjavik', 'Reykjavík', 64.1466, -21.9426],
  ['Europe/Dublin', 'Dublin', 53.3498, -6.2603],
  ['Europe/Amsterdam', 'Amsterdam', 52.3676, 4.9041],
  ['Europe/Brussels', 'Brussels', 50.8503, 4.3517],
  ['Europe/Luxembourg', 'Luxembourg', 49.6116, 6.1319],
  ['Europe/Paris', 'Paris', 48.8566, 2.3522],
  ['Europe/Berlin', 'Berlin', 52.52, 13.405],
  ['Europe/Busingen', 'Büsingen', 47.6973, 8.6897],
  ['Europe/Vaduz', 'Vaduz', 47.141, 9.5209],
  ['Europe/Vienna', 'Vienna', 48.2082, 16.3738],
  ['Europe/Prague', 'Prague', 50.0875, 14.4213],
  ['Europe/Bratislava', 'Bratislava', 48.1486, 17.1077],
  ['Europe/Warsaw', 'Warsaw', 52.2297, 21.0122],
  ['Europe/Budapest', 'Budapest', 47.4979, 19.0402],
  ['Europe/Ljubljana', 'Ljubljana', 46.0569, 14.5058],
  ['Europe/Zagreb', 'Zagreb', 45.815, 15.9819],
  ['Europe/Rome', 'Rome', 41.9028, 12.4964],
  ['Europe/Malta', 'Valletta', 35.8989, 14.5146],
  ['Europe/Madrid', 'Madrid', 40.4168, -3.7038],
  ['Atlantic/Canary', 'Las Palmas', 28.1235, -15.4363],
  ['Europe/Lisbon', 'Lisbon', 38.7223, -9.1393],
  ['Atlantic/Madeira', 'Funchal', 32.6669, -16.9241],
  ['Europe/Athens', 'Athens', 37.9838, 23.7275],
  ['Asia/Nicosia', 'Nicosia', 35.1856, 33.3823],
  ['Europe/Nicosia', 'Nicosia', 35.1856, 33.3823],
  ['Europe/Bucharest', 'Bucharest', 44.4268, 26.1025],
  ['Europe/Sofia', 'Sofia', 42.6977, 23.3219],
];

const BY_ZONE = new Map(CITIES.map(([zone, name, lat, lon]) => [zone, { zone, name, lat, lon }]));

export function cityForZone(zone: string | undefined): FirstCity | undefined {
  return zone ? BY_ZONE.get(zone) : undefined;
}

/** The device's own zone. Read on the device; nothing here leaves it. */
export function deviceZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

/** Every city of the list, once: for /dev, to show one without its zone. */
export const FIRST_CITIES: FirstCity[] = [...new Map([...BY_ZONE.values()].map((city) => [city.name, city])).values()];
