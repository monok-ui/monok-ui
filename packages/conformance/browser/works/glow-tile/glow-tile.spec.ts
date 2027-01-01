import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const widget = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"].mk-glow-tile, [data-testid="${testId}"] > .mk-glow-tile`).first();

async function open(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()));
  await page.goto(query ? `?${query}` : '');
  await expect(widget(page, 'tile')).toBeVisible();
  return errors;
}

test('runs without a provider or data-mk-design and toggles independently', async ({ page }) => {
  const errors = await open(page, 'mode=light&tone=azure');
  expect(await page.evaluate(() => Boolean(document.querySelector('[data-mk-design],[data-scope],[data-part]')))).toBe(false);
  const first = widget(page, 'tile');
  const second = widget(page, 'tile-second');
  expect(await first.evaluate((el) => getComputedStyle(el).getPropertyValue('--mk-glow-tile-accent').trim())).toBe('#2F56D9');
  expect(await second.evaluate((el) => getComputedStyle(el).getPropertyValue('--mk-glow-tile-accent').trim())).toBe('#FFC46B');
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('focus ring has two colors and follows prefers-color-scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await open(page);
  const tile = widget(page, 'tile');
  expect(await tile.evaluate((el) => getComputedStyle(el).colorScheme)).toBe('light');
  await tile.focus();
  await expect(tile).toHaveCSS('outline-style', 'solid');
  await expect(tile).toHaveCSS('outline-width', '2px');
  await expect(tile).toHaveCSS('box-shadow', /0px 0px 0px 4px/);

  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  await expect(widget(page, 'tile')).toBeVisible();
  expect(await widget(page, 'tile').evaluate((el) => getComputedStyle(el).colorScheme)).toBe('dark');
});

test('computed styles stay the same next to hostile host.css', async ({ page }) => {
  const snap = async () =>
    widget(page, 'tile').evaluate((el) => {
      const cs = getComputedStyle(el);
      return [cs.width, cs.height, cs.letterSpacing, cs.borderTopWidth];
    });
  await open(page, 'mode=dark');
  const clean = await snap();
  await open(page, 'mode=dark&host');
  expect(await snap()).toEqual(clean);
});

for (const query of ['mode=dark&tone=azure', 'mode=light&tone=azure', 'mode=dark&tone=amber', 'mode=light&tone=jade']) {
  test(`is accessible in ${query}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, query);
    const { violations } = await new AxeBuilder({ page }).include('.content').analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([]);
  });
}
