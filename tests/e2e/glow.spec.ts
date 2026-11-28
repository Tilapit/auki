import { MONDAY_EVENING, checkedHours } from '@/lib/fixtures/tiles';
import { expect, test } from './fixtures';
import { start, world } from './helpers';

/**
 * The answer glows (DESIGN-LOG.md 28 Nov 2026): a soft halo around the nearest open pharmacy's
 * marker, in both themes, and nothing else on the map but the walking route (its glow is a
 * layer of the map's style, tested in tests/unit/mapStyle.test.ts). One gentle pulse when the
 * results first appear; with reduced motion the halo is there, still. Monday 23 November 2026
 * at 20.41 in Helsinki: Kuusikujan apteekki closes at 21 and is the nearest open, Sammalkadun
 * apteekki is open until 24.
 */

const looks = (page: import('@playwright/test').Page) =>
  page.locator('[data-pin] button').evaluateAll((buttons) =>
    buttons.map((button) => {
      const halo = getComputedStyle(button, '::before');
      const sign = button.querySelector('[data-full]');
      return {
        name: button.getAttribute('aria-label')?.split(',')[0],
        halo: halo.content !== 'none' && halo.display !== 'none' ? halo.backgroundImage : undefined,
        animation: halo.animationName,
        // A glow of the sign itself would be a blurred shadow in the open green or the amber.
        signGlows: /rgba\((61, 219, 160|242, 181, 68)/.test(sign ? getComputedStyle(sign).boxShadow : ''),
      };
    }),
  );

for (const colorScheme of ['light', 'dark'] as const) {
  test(`only the nearest open pharmacy has a halo, in its own colour (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await start(page, world(checkedHours), MONDAY_EVENING);
    await expect(page.locator('[data-pin] button').first()).toBeVisible();
    const all = await looks(page);
    const nearest = all.find((marker) => marker.name === 'Kuusikujan apteekki');
    // Closing soon: the halo is amber, as its sign is.
    expect(nearest?.halo).toContain('rgba(242, 181, 68');
    expect(all.filter((marker) => marker.halo).map((marker) => marker.name)).toEqual(['Kuusikujan apteekki']);
    expect(all.filter((marker) => marker.signGlows)).toEqual([]);
    // One pulse when the results appear.
    expect(nearest?.animation).toMatch(/pulse$/);
  });
}

test('with reduced motion the halo is there, still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await start(page, world(checkedHours), MONDAY_EVENING);
  await expect(page.locator('[data-pin] button').first()).toBeVisible();
  const nearest = (await looks(page)).find((marker) => marker.name === 'Kuusikujan apteekki');
  expect(nearest?.halo).toContain('rgba(242, 181, 68');
  expect(nearest?.animation).toBe('none');
});
