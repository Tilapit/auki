import type { Response } from '@playwright/test';
import { expect, test } from './fixtures';
import { kamppi } from '@/lib/fixtures/tiles';
import { hasWebGL, languageLink, locateButton, settle, start, world } from './helpers';

/**
 * Behaviour that isn't a screenshot or a flow: language routing, the sky picked before first
 * paint, the device theme, and that opening the pages talks to no one but our own origin.
 * Time is always set with page.clock; no test reads the real clock.
 */

test('"/" redirects by Accept-Language', async ({ request }) => {
  const fi = await request.get('/', { headers: { 'accept-language': 'fi-FI,fi;q=0.9,en;q=0.8' }, maxRedirects: 0 });
  expect(fi.status()).toBe(307);
  expect(fi.headers().location).toMatch(/\/fi$/);
  const de = await request.get('/', { headers: { 'accept-language': 'de-DE,de;q=0.9' }, maxRedirects: 0 });
  expect(de.headers().location).toMatch(/\/en$/);
  // Swedish for a browser that ranks it first, in Finland or in Sweden.
  const sv = await request.get('/', { headers: { 'accept-language': 'sv-FI,sv;q=0.9,fi;q=0.8,en;q=0.7' }, maxRedirects: 0 });
  expect(sv.status()).toBe(307);
  expect(sv.headers().location).toMatch(/\/sv$/);
  expect(sv.headers().vary).toContain('Accept-Language');
  expect((await request.get('/de')).status()).toBe(404);
});

test('first visit has one h1, the two actions and the footer line, in every language', async ({ page }) => {
  await page.goto('/fi');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fi');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Löydä lähin auki oleva apteekki');
  await expect(page.getByRole('button', { name: 'Näytä apteekit lähelläni' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Ei Treat Healthin palvelu.');
  await (await languageLink(page, 'en')).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the nearest open pharmacy');
  await expect(page.getByRole('contentinfo')).toContainText('Not affiliated with Treat Health.');
  await (await languageLink(page, 'sv')).click();
  await expect(page).toHaveURL(/\/sv$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'sv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hitta närmaste öppna apotek');
  await expect(page.getByRole('button', { name: 'Visa apotek nära mig' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toContainText('Inte en tjänst från Treat Health.');
});

test('the language picker: three languages, each in its own name, opened and closed by keyboard or by a press elsewhere', async ({ page }) => {
  await page.goto('/sv');
  const button = page.locator('[data-language]:visible summary');
  // The button's name starts with what it shows (WCAG 2.5.3).
  await expect(button).toHaveText('Svenska');
  await expect(button).toHaveAccessibleName('Svenska: byt språk');
  const links = page.locator('[data-language]:visible a');
  await expect(links.first()).toBeHidden();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(links).toHaveText(['Suomi', 'Svenska', 'English']);
  await expect(links.first()).toBeVisible();
  expect(await links.evaluateAll((all) => all.map((link) => [link.getAttribute('lang'), link.getAttribute('hreflang'), link.getAttribute('href'), link.getAttribute('aria-current')]))).toEqual([
    ['fi', 'fi', '/fi', null],
    ['sv', 'sv', '/sv', 'true'],
    ['en', 'en', '/en', null],
  ]);
  // Escape closes the list and the focus is back on the button.
  await links.first().focus();
  await page.keyboard.press('Escape');
  await expect(links.first()).toBeHidden();
  await expect(button).toBeFocused();
  // A press anywhere else closes it too.
  await button.click();
  await expect(links.first()).toBeVisible();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(links.first()).toBeHidden();
});

test('the first window has the words of its own language in its JavaScript and of no other', async ({ page }) => {
  // PLAN.md section 12: three dictionaries in the first load would be over its budget.
  const HEADLINES = { fi: 'Löydä lähin auki oleva apteekki', sv: 'Hitta närmaste öppna apotek', en: 'Find the nearest open pharmacy' };
  for (const locale of ['fi', 'sv', 'en'] as const) {
    const scripts: Promise<string>[] = [];
    const listen = (response: Response) => {
      if (response.request().resourceType() === 'script') scripts.push(response.text().catch(() => ''));
    };
    page.on('response', listen);
    await page.goto(`/${locale}`, { waitUntil: 'networkidle' });
    page.off('response', listen);
    const code = (await Promise.all(scripts)).join('\n');
    for (const [other, headline] of Object.entries(HEADLINES)) expect(code.includes(headline), `${other} in the scripts of /${locale}`).toBe(other === locale);
  }
});

for (const [name, time, top] of [
  ['night on a November evening', '2026-11-19T18:41:00Z', '#040b1c'],
  ['day at midsummer noon', '2026-06-21T10:20:00Z', '#1b4f9e'],
] as const) {
  test(`the sky is picked before first paint: ${name}`, async ({ page }) => {
    await page.clock.install({ time: new Date(time) });
    // Stop before hydration, so only the inline script in <head> can have set the sky.
    await page.route('**/_next/static/**/*.js', (route) => route.abort());
    await page.goto('/fi', { waitUntil: 'commit' });
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--sky-1'))).toBe(top);
  });
}

test('results follow the device theme when nothing overrides it', async ({ browser }) => {
  for (const [scheme, paper] of [
    ['light', 'rgb(244, 248, 252)'],
    ['dark', 'rgb(7, 20, 39)'],
  ] as const) {
    const context = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto('/fi/dev/states/helsinki');
    await expect(page.locator('body')).toHaveCSS('background-color', paper);
    await context.close();
  }
});

test('opening the pages calls nothing outside our own origin', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    if (hostname !== 'localhost') outside.push(request.url());
  });
  for (const path of ['/fi', '/fi/dev/states/helsinki', '/fi/dev/states/riga', '/fi/dev/states/place-search']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(outside).toEqual([]);
});

// Janne's iPhone, 25 Nov 2026: dark bands above and below the first window. The strips behind
// the status bar and behind Safari's own bar are Safari's to colour: from what lies fixed at
// that edge of the page when it is at least 6 px tall, otherwise from the body's background
// (measured in the iOS 27.2 Simulator; before iOS 26 the upper one came from theme-color).
// What a test can hold is that the page offers the scene's own two end colours there.
test.describe('on a phone the scene reaches the edges of the screen', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const edges = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const colour = (value: string) => {
        const probe = document.createElement('span');
        probe.style.color = value;
        document.body.append(probe);
        const resolved = getComputedStyle(probe).color;
        probe.remove();
        return resolved;
      };
      /** The fixed things that lie on an edge of the screen, tall enough for Safari to take their colour. */
      const fixedAt = (edge: 'top' | 'bottom') =>
        [...document.querySelectorAll<HTMLElement>('body *')]
          .filter((element) => {
            const style = getComputedStyle(element);
            const box = element.getBoundingClientRect();
            const onEdge = edge === 'top' ? box.top === 0 : Math.round(box.bottom) === window.innerHeight;
            return style.position === 'fixed' && style.display !== 'none' && onEdge && box.width === window.innerWidth && box.height >= 6 && box.height <= 12;
          })
          .map((element) => getComputedStyle(element).backgroundColor);
      const root = getComputedStyle(document.documentElement);
      return {
        top: fixedAt('top'),
        bottom: fixedAt('bottom'),
        body: getComputedStyle(document.body).backgroundColor,
        themes: [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((meta) => colour(meta.content)),
        sky: colour(root.getPropertyValue('--sky-1')),
        street: colour(root.getPropertyValue('--navy')),
        sheet: colour(root.getPropertyValue('--sheet')),
        overscroll: root.overscrollBehaviorY,
      };
    });

  test('the first window: the sky’s upper colour at the top, the street’s at the bottom and behind the page', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-06-21T10:20:00Z') });
    await page.goto('/fi');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Löydä lähin auki oleva apteekki');
    const at = await edges(page);
    expect(at.top).toEqual([at.sky]);
    expect(at.bottom).toEqual([at.street]);
    expect(at.body).toBe(at.street);
    // By day the sky is not the street's colour: the two ends really are two colours.
    expect(at.sky).not.toBe(at.street);
    // Where the browser still goes by theme-color, it gets the sky's upper colour too, once the page runs.
    await expect.poll(async () => (await edges(page)).themes).toEqual([at.sky, at.sky]);
    // Above the sky there is no more sky: the page is not pulled past its ends.
    expect(at.overscroll).toBe('none');
  });

  // Found and read in one step: a map that is giving way to the next view's has no colour a moment later.
  const groundOf = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const map = document.querySelector('[data-map]');
      return map ? getComputedStyle(map).backgroundColor : '';
    });

  for (const theme of ['light', 'dark'] as const) {
    test(`a map view, ${theme}: the map’s ground at the top and as theme-color, the sheet’s colour behind the page`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto('/fi/dev/states/helsinki-peek');
      await expect(page.locator('[data-map="ready"]')).toBeVisible();
      const ground = await groundOf(page);
      const at = await edges(page);
      expect(at.top).toEqual([ground]);
      expect(at.body).toBe(at.sheet);
      expect(at.overscroll).toBe('none');
      // Where the browser goes by theme-color: the map's ground too, whichever of the two it reads.
      await expect.poll(async () => (await edges(page)).themes).toEqual([ground, ground]);
    });
  }

  // Janne, 1 Dec 2026: the strip stayed the night's colour over the lighter map. Safari takes the colour of the pinned
  // element when it first sees it and keeps it, whatever the element turns into (iOS 27.2): a new ground is a new element.
  test('a map whose ground changes has a new element at its edge, and the theme-color of the new ground', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript(() => {
      // Every element that has lain at the upper edge, with the colour it had when it came.
      const seen: string[] = [];
      Object.assign(window, { edgesSeen: seen });
      const marked = new WeakSet<Element>();
      const look = () => {
        for (const element of document.querySelectorAll<HTMLElement>('[data-map] > span')) {
          const style = getComputedStyle(element);
          if (style.position !== 'fixed' || marked.has(element)) continue;
          marked.add(element);
          seen.push(style.backgroundColor);
        }
      };
      new MutationObserver(look).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/fi/dev/map/riga-dusk');
    test.skip(!(await hasWebGL(page)), 'this browser draws no map here');
    await expect(page.locator('[data-map][data-basemap="live"]')).toBeVisible();
    // Dusk's ground, which is not the dark theme's own: that one is the night's.
    await expect.poll(() => groundOf(page)).toBe('rgb(60, 85, 124)');
    const seen = () => page.evaluate(() => (window as unknown as { edgesSeen: string[] }).edgesSeen);
    await expect.poll(async () => (await seen()).at(-1)).toBe('rgb(60, 85, 124)');
    await expect.poll(async () => (await edges(page)).themes).toEqual(['rgb(60, 85, 124)', 'rgb(60, 85, 124)']);
    expect((await edges(page)).top).toEqual(['rgb(60, 85, 124)']);

    // And the phone changes its theme with the map open.
    await page.emulateMedia({ colorScheme: 'light' });
    await expect.poll(() => groundOf(page)).toBe('rgb(238, 242, 246)');
    await expect.poll(async () => (await seen()).at(-1)).toBe('rgb(238, 242, 246)');
    await expect.poll(async () => (await edges(page)).themes).toEqual(['rgb(238, 242, 246)', 'rgb(238, 242, 246)']);
  });

  // The counter card is light in either theme and covers the screen: it is what the strip lies over.
  test('a dialog that covers the screen: its own ground at the top while it is open, and the map’s again after', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/fi/dev/states/medicine-fi');
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    const ground = await dialog.evaluate((element) => getComputedStyle(element).backgroundColor);
    const map = await groundOf(page);
    expect(ground).not.toBe(map);
    await expect.poll(async () => (await edges(page)).themes).toEqual([ground, ground]);
    expect((await edges(page)).top).toEqual([map, ground]);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect.poll(async () => (await edges(page)).themes).toEqual([map, map]);
    expect((await edges(page)).top).toEqual([map]);

    await page.goto('/fi/dev/states/counter');
    await expect(dialog).toBeVisible();
    await expect.poll(async () => (await edges(page)).themes).toEqual(['rgb(255, 255, 255)', 'rgb(255, 255, 255)']);
    expect((await edges(page)).top).toContain('rgb(255, 255, 255)');
  });

  test('the way through: the sky’s colour, the map’s once the results are there, the sky’s again over the place search, and the map’s again', async ({ page }) => {
    await start(page, world(kamppi));
    // The list is what the results have and the searching view before them has not.
    const list = page.locator('ol > li').first();
    await expect(list).toBeAttached();
    const themes = async () => (await edges(page)).themes;
    const ground = await groundOf(page);
    expect(ground).toMatch(/^rgb\(/);
    await expect.poll(themes).toEqual([ground, ground]);
    await page.locator('header button').first().click();
    await settle(page);
    const { sky } = await edges(page);
    expect(sky).not.toBe(ground);
    await expect.poll(themes).toEqual([sky, sky]);
    expect((await edges(page)).top).toEqual([sky]);
    // Back is the first window, whose scene takes over from the search's; and from there the results again.
    await page.getByRole('link', { name: 'Takaisin', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Löydä lähin auki oleva apteekki');
    await expect.poll(themes).toEqual([sky, sky]);
    await locateButton(page).click();
    await settle(page);
    await expect(list).toBeAttached();
    await expect.poll(themes).toEqual([ground, ground]);
    await expect.poll(async () => (await edges(page)).top).toEqual([ground]);
  });

  test('on a desktop nothing is pinned and theme-color is the page’s own', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/fi/dev/states/helsinki?theme=light');
    await expect(page.locator('[data-map="ready"]')).toBeVisible();
    const at = await edges(page);
    expect(at.top).toEqual([]);
    expect(at.themes).toEqual(['rgb(244, 248, 252)', 'rgb(7, 20, 39)']);
  });
});
