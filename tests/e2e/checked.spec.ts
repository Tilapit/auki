import { MONDAY_EVENING, checkedHours } from '@/lib/fixtures/tiles';
import { expect, test } from './fixtures';
import { start, world } from './helpers';

/**
 * Old hours, said plainly (DESIGN-LOG.md 28 Nov 2026): where OpenStreetMap's check date of the
 * hours is more than a year before the moment of the status, the card and the details say when
 * in one line next to the status, with the call one tap away where there is a number. The
 * pharmacies are invented, from fixture tiles, and the page's clock is the test's: Monday
 * 23 November 2026 at 20:41 in Helsinki.
 */

test('hours checked over a year ago say so next to the status, with the call in the line', async ({ page }) => {
  await start(page, world(checkedHours), MONDAY_EVENING);
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Lähin auki nyt' }) }).last();
  await expect(card.getByRole('heading', { level: 3 })).toHaveText('Kuusikujan apteekki');
  // The status, the order and the rest stay as they were: the line is added under the status.
  await expect(card).toContainText('Sulkeutuu pian, klo 21');
  const line = card.locator('[data-checked]');
  await expect(line).toHaveText('Aukioloajat tarkistettu kesäkuussa 2024. Varmista soittamalla.');
  await expect(line.locator('time')).toHaveAttribute('datetime', '2024-06');
  // The link's name is its words (WCAG 2.5.3), and it calls the pharmacy.
  await expect(line.getByRole('link', { name: 'Varmista soittamalla.' })).toHaveAttribute('href', 'tel:+35891234511');

  // The same line in its details, right under the status.
  await card.getByRole('button', { name: 'Kuusikujan apteekki', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Kuusikujan apteekki' })).toBeVisible();
  await expect(dialog.locator('[data-checked]')).toHaveText('Aukioloajat tarkistettu kesäkuussa 2024. Varmista soittamalla.');
  await expect(dialog.locator('[data-checked]').getByRole('link')).toHaveAttribute('href', 'tel:+35891234511');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('a recent check, an old one without a number, and an old date on hours that are missing', async ({ page }) => {
  await start(page, world(checkedHours), MONDAY_EVENING);
  const dialog = page.getByRole('dialog');
  const details = async (name: string) => {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(dialog.getByRole('heading', { name })).toBeVisible();
  };
  const close = async () => {
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  };

  // Checked in March: no line, only the source's date at the foot, as before.
  await details('Sammalkadun apteekki');
  await expect(dialog).toContainText('Auki klo 24 asti');
  await expect(dialog.locator('[data-checked]')).toHaveCount(0);
  await expect(dialog).toContainText('12.3.2026');
  await close();

  // Checked in May 2023 and closed for the night, with no number: the line, without the call.
  await details('Lepokujan apteekki');
  await expect(dialog).toContainText('Kiinni, avautuu huomenna klo 9');
  await expect(dialog.locator('[data-checked]')).toHaveText('Aukioloajat tarkistettu toukokuussa 2023.');
  await expect(dialog.locator('[data-checked]').getByRole('link')).toHaveCount(0);
  await close();

  // An old date says nothing of hours that aren't there: their status already says so.
  await details('Pajupuiston apteekki');
  await expect(dialog).toContainText('Aukioloaikoja ei ole merkitty');
  await expect(dialog.locator('[data-checked]')).toHaveCount(0);
});

test('the call in the line only while the pharmacy is open: at 22 the same pharmacy says when, and no more', async ({ page }) => {
  // Monday 22.00: Kuusikujan apteekki closed at 21 and opens tomorrow at 8. It has a number.
  await start(page, world(checkedHours), MONDAY_EVENING + 79 * 60);
  await page.getByRole('button', { name: 'Kuusikujan apteekki', exact: true }).first().click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Kuusikujan apteekki' })).toBeVisible();
  await expect(dialog).toContainText('Kiinni, avautuu huomenna klo 8');
  await expect(dialog.locator('[data-checked]')).toHaveText('Aukioloajat tarkistettu kesäkuussa 2024.');
  await expect(dialog.locator('[data-checked]').getByRole('link')).toHaveCount(0);
});
