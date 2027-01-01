import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const widget = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"].mk-track-list, [data-testid="${testId}"] > .mk-track-list`).first();
const log = (page: Page) => page.getByTestId('log');

async function open(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()));
  await page.goto(query ? `?${query}` : '');
  await expect(widget(page, 'list')).toBeVisible();
  return errors;
}

test('switches tracks, toggles playback and has no provider', async ({ page }) => {
  const errors = await open(page, 'mode=dark');
  expect(await page.evaluate(() => Boolean(document.querySelector('[data-mk-design],[data-scope],[data-part]')))).toBe(false);
  const first = widget(page, 'list').locator('.mk-track-list-row').nth(0);
  const second = widget(page, 'list').locator('.mk-track-list-row').nth(1);
  await expect(first).toHaveAttribute('aria-current', 'true');
  await expect(first).toContainText('Pause');
  await expect(first.locator('.mk-track-list-mark')).toHaveAttribute('data-moving', '');
  await expect(second).not.toHaveAttribute('aria-current');

  await first.click();
  await expect(first).toContainText('Play');
  await expect(first.locator('.mk-track-list-mark')).not.toHaveAttribute('data-moving');
  await second.click();
  await expect(second).toHaveAttribute('aria-current', 'true');
  await expect(second.locator('.mk-track-list-mark')).toHaveAttribute('data-moving', '');
  await expect(first).not.toHaveAttribute('aria-current');
  await expect(log(page)).toHaveText('1|2');
  expect(errors).toEqual([]);
});

test('two instances isolate state and tones', async ({ page }) => {
  await open(page, 'mode=light&tone=azure');
  const firstCurrent = widget(page, 'list').locator('.mk-track-list-row[aria-current="true"]');
  const secondCurrent = widget(page, 'list-second').locator('.mk-track-list-row[aria-current="true"]');
  await expect(firstCurrent).toContainText('Midnight');
  await expect(secondCurrent).toContainText('Harbor');

  const firstBarColor = await firstCurrent.locator('.mk-track-list-bars').evaluate((el) => getComputedStyle(el).stroke);
  const secondBarColor = await secondCurrent.locator('.mk-track-list-bars').evaluate((el) => getComputedStyle(el).stroke);
  expect(firstBarColor).not.toBe(secondBarColor);

  await widget(page, 'list').locator('.mk-track-list-row').nth(2).click();
  await expect(widget(page, 'list').locator('.mk-track-list-row[aria-current="true"]')).toContainText('Drift');
  await expect(secondCurrent).toContainText('Harbor');
});

test('focus ring shows on keyboard focus and resists hostile host.css', async ({ page, browserName }) => {
  await open(page, 'mode=dark');
  const first = widget(page, 'list').locator('.mk-track-list-row').nth(0);
  await first.click();
  await expect(first).toHaveCSS('outline-style', 'none');
  if (browserName !== 'webkit') {
    await expect(first).toBeFocused();
    await page.keyboard.press('Tab');
    const second = widget(page, 'list').locator('.mk-track-list-row').nth(1);
    await expect(second).toBeFocused();
    await expect(second).toHaveCSS('outline-style', 'solid');
    await expect(second).toHaveCSS('outline-width', '2px');
  }

  const snap = () => widget(page, 'list').locator('.mk-track-list-row').nth(0).evaluate((el) => {
    const cs = getComputedStyle(el);
    return [cs.textTransform, cs.borderTopColor, cs.letterSpacing];
  });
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
