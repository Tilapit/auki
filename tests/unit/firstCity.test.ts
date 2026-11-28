import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FIRST_CITIES, cityForZone } from '@/lib/firstCity';

/** The first window on the map (a proposal, DESIGN-LOG.md 28 Nov 2026). */
describe('the city of the time zone', () => {
  it('is the zone\'s own city where the list has the zone, and nothing elsewhere', () => {
    expect(cityForZone('Europe/Helsinki')?.name).toBe('Helsinki');
    expect(cityForZone('Europe/Riga')?.name).toBe('Riga');
    expect(cityForZone('Atlantic/Canary')?.name).toBe('Las Palmas');
    expect(cityForZone('America/New_York')).toBeUndefined();
    expect(cityForZone('Europe/London')).toBeUndefined();
    expect(cityForZone(undefined)).toBeUndefined();
  });

  it('names zones a browser knows, and places in Europe\'s covered part of the map', () => {
    for (const city of FIRST_CITIES) {
      expect(() => new Intl.DateTimeFormat('en', { timeZone: city.zone })).not.toThrow();
      expect(city.lat).toBeGreaterThan(27);
      expect(city.lat).toBeLessThan(72);
      expect(city.lon).toBeGreaterThan(-25);
      expect(city.lon).toBeLessThan(35);
    }
  });
});

describe('the map behind the first window stays a proposal', () => {
  // Live, it would send the time zone's city to the map tile host and to our tiles before any
  // press: a change to the privacy claims, which are Janne's. Until he decides, only /dev uses it.
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
    });
  const sources = ['app', 'components', 'hooks', 'lib'].flatMap(files);

  it('is imported only under /dev', () => {
    // MapScene too: given to the first window rather than imported by it, so the first load stays as it is.
    const users = sources.filter((path) => /from '(@\/components|\.)\/(FirstMap|MapScene)'|from '@\/lib\/firstCity'/.test(readFileSync(path, 'utf8')));
    expect(users.length).toBeGreaterThan(0);
    for (const path of users) expect(path).toMatch(/(^|\/)(dev)\/|^components\/FirstMap\.tsx$/);
  });

  it('is given to the first window only under /dev', () => {
    const givers = sources.filter((path) => /<FirstVisit\s[^>]*layout=/.test(readFileSync(path, 'utf8')));
    expect(givers.length).toBeGreaterThan(0);
    for (const path of givers) expect(path).toMatch(/(^|\/)dev\//);
  });
});
