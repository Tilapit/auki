import type { Page } from '@playwright/test';
import { kamppi } from '@/lib/fixtures/tiles';
import { expect, test } from './fixtures';
import { start, world } from './helpers';

/**
 * "A doctor can email the prescription to this pharmacy" (PLAN.md section 5): one line in a
 * pharmacy's details, where the trip saw a prescription emailed to a pharmacy accepted in the
 * pharmacy's country, the prescription is from another country, and OpenStreetMap has the
 * pharmacy's email. Nowhere else: not in the card or the list, not at home, not in Denmark,
 * Norway or Sweden. The browser reads Finnish, so the home country is Finland unless a test
 * gives it other languages.
 *
 * The pharmacies are Kamppi's invented ones, as if the same doors stood in Germany: the first
 * has an email, the second has none. The copy button writes to the clipboard and sends nothing.
 */

const inCountry = (country: string) => kamppi.map((pharmacy) => ({ ...pharmacy, country }));
const inGermany = inCountry('DE');

/** The browser's languages, as a visitor's phone has them (as in abroad.spec.ts). */
async function reads(page: Page, languages: string[]) {
  await page.addInitScript((list) => {
    Object.defineProperty(Navigator.prototype, 'languages', { configurable: true, get: () => list });
    Object.defineProperty(Navigator.prototype, 'language', { configurable: true, get: () => list[0] });
  }, languages);
}

async function openKamppi(page: Page) {
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Lähin auki nyt' }) }).last();
  await card.getByRole('button', { name: 'Kampin apteekki', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Kampin apteekki' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'kamppi@apteekki.example' })).toBeVisible();
  return dialog;
}
const SENDS = 'Lääkäri voi lähettää reseptin tähän apteekkiin sähköpostilla, jos apteekki hyväksyy sen.';

test('in Germany a pharmacy with an email says so in its details, with the trip\'s line and the address to copy', async ({ page, context, browserName }) => {
  const seen: string[] = [];
  await start(page, world(inGermany));
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Lähin auki nyt' }) }).last();
  await expect(card.getByRole('heading', { level: 3 })).toHaveText('Kampin apteekki');

  // Not in the card, the list or anywhere outside the details.
  await expect(page.locator('[data-doctor-email]')).toHaveCount(0);
  await expect(page.getByText(SENDS)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Kopioi/ })).toHaveCount(0);

  await card.getByRole('button', { name: 'Kampin apteekki', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Kampin apteekki' })).toBeVisible();

  // The line arrives in a file of its own, and stands under the address in the email row.
  const line = dialog.locator('[data-doctor-email]');
  await expect(line).toBeVisible();
  await expect(line).toContainText(SENDS);
  await expect(line).toContainText('Suomalaisella reseptillä. Kokeiltu Münchenissä 11/2026: lääkärin sähköposti tai faksi kävi 5/5 apteekissa. Berliinissä sähköposti kävi 1/3 apteekissa.');
  await expect(dialog.getByRole('link', { name: 'kamppi@apteekki.example' })).toHaveAttribute('href', 'mailto:kamppi@apteekki.example');
  // The address is shown once.
  await expect(dialog.getByText('kamppi@apteekki.example')).toHaveCount(1);

  // The button's name starts with its word (WCAG 2.5.3).
  const copy = dialog.getByRole('button', { name: 'Kopioi sähköpostiosoite' });
  await expect(copy).toBeVisible();
  await expect(copy).toHaveText(/Kopioi/);
  const box = await copy.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);

  // WebKit gives a test no clipboard to read: there the button and its name are enough.
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    context.on('request', (request) => seen.push(request.url()));
    await copy.click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('kamppi@apteekki.example');
    // Said in a polite live region, and on the button, for a moment.
    await expect(dialog.getByRole('status').filter({ hasText: 'Kopioitu' })).toHaveCount(1);
    await expect(dialog.getByRole('button', { name: 'Kopioitu' })).toBeVisible();
    // A copy asks nothing of anyone (the map, drawing behind the details, asks its tile host for its squares).
    expect(seen.filter((url) => !url.startsWith('https://tiles.openfreemap.org/'))).toEqual([]);
    await page.clock.runFor(2100);
    await expect(dialog.getByRole('button', { name: 'Kopioi sähköpostiosoite' })).toBeVisible();
    await expect(dialog.getByRole('status').filter({ hasText: 'Kopioitu' })).toHaveCount(0);
  }

  // Its neighbour has no email: no line in its details.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Yliopiston apteekki', exact: true }).first().click();
  await expect(dialog.getByRole('heading', { name: 'Yliopiston apteekki' })).toBeVisible();
  await expect(dialog.locator('[data-doctor-email]')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /^Kopioi/ })).toHaveCount(0);
});

for (const [code, name] of [['FI', 'Finland'], ['DK', 'Denmark'], ['NO', 'Norway'], ['SE', 'Sweden']]) {
  test(`in ${name} the same pharmacy shows its email and nothing more`, async ({ page }) => {
    await start(page, world(code === 'FI' ? kamppi : inCountry(code)));
    const dialog = await openKamppi(page);
    // Where the line is shown its file arrives within a moment (the Portugal test): give it one.
    await page.waitForTimeout(1000);
    await expect(dialog.locator('[data-doctor-email]')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: /^Kopioi/ })).toHaveCount(0);
  });
}

test('in Germany, with a prescription from Germany, the pharmacy shows its email and nothing more', async ({ page }) => {
  await reads(page, ['de-DE', 'de', 'en']);
  await start(page, world(inGermany));
  const dialog = await openKamppi(page);
  await page.waitForTimeout(1000);
  await expect(dialog.locator('[data-doctor-email]')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: /^Kopioi/ })).toHaveCount(0);
});

test('in Portugal, with a prescription from Germany, the line is there with Lisbon\'s result', async ({ page }) => {
  await reads(page, ['de-DE', 'de', 'en']);
  await start(page, world(inCountry('PT')));
  const dialog = await openKamppi(page);
  await expect(dialog.locator('[data-doctor-email]')).toContainText('Kokeiltu Lissabonissa 11/2026, 6 apteekkia: apteekkiin sähköpostilla lähetetty PDF-resepti kävi.');
});
