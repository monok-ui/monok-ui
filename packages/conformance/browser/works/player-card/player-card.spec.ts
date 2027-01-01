import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const widget = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"].mk-player-card, [data-testid="${testId}"] > .mk-player-card`).first();
const log = (page: Page) => page.getByTestId('log');
const box = async (locator: Locator) => (await locator.boundingBox())!;

async function open(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()));
  await page.goto(query ? `?${query}` : '');
  await expect(widget(page, 'player')).toBeVisible();
  return errors;
}

test('plays, pauses, skips, seeks and has no provider', async ({ page }) => {
  const errors = await open(page, 'mode=dark');
  expect(await page.evaluate(() => Boolean(document.querySelector('[data-mk-design],[data-scope],[data-part]')))).toBe(false);
  const card = widget(page, 'player');
  await card.getByRole('button', { name: 'Play' }).click();
  await expect(card.getByRole('button', { name: 'Pause' })).toBeVisible();
  await card.getByRole('button', { name: 'Next track' }).click();
  await card.getByRole('button', { name: 'Pause' }).click();
  await expect(log(page)).toHaveText('play|next|pause');

  const slider = card.getByRole('slider', { name: 'Seek' });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '0:25 of 1:40');
  expect(errors).toEqual([]);
});

test('adapts layout to container width (beside, below, overlay, narrow column)', async ({ page }) => {
  await open(page, 'mode=dark&width=560');
  const card = widget(page, 'player');
  // Angular wraps the inner element in a host element with display: contents; set the box outside it.
  const setBoxWidth = (width: number) =>
    card.evaluate((el, w) => {
      let cur: HTMLElement | null = el.parentElement;
      while (cur && getComputedStyle(cur).display === 'contents') cur = cur.parentElement;
      if (cur) cur.style.width = `${w}px`;
    }, width);

  let cover = await box(card.locator('.mk-player-card-cover'));
  let body = await box(card.locator('.mk-player-card-body'));
  expect(body.x).toBeGreaterThan(cover.x + cover.width - 2);

  await setBoxWidth(360);
  await expect.poll(async () => {
    const c = await box(card.locator('.mk-player-card-cover'));
    const b = await box(card.locator('.mk-player-card-body'));
    return b.y > c.y + c.height - 2;
  }).toBe(true);

  await setBoxWidth(220);
  await expect(card.locator('.mk-player-card-seek')).toBeHidden();
  cover = await box(card.locator('.mk-player-card-cover'));
  body = await box(card.locator('.mk-player-card-body'));
  expect(body.y + body.height).toBeLessThanOrEqual(cover.y + cover.height + 2);

  await setBoxWidth(180);
  expect((await box(card)).width).toBeLessThanOrEqual(200);
});

test('shrinks cleanly to 320px viewport without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, 'mode=dark&width=560');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('custom labels and formatValueText override built-in English text', async ({ page }) => {
  await open(page, 'mode=dark&labels');
  const card = widget(page, 'player');
  await expect(card.locator('.mk-player-card-eyebrow')).toContainText('Wiedergabe');
  await expect(card.getByRole('button', { name: 'Abspielen' })).toBeVisible();
  await expect(card.getByRole('button', { name: 'Weiter' })).toBeVisible();
  await expect(card.getByRole('slider', { name: 'Position wählen' })).toHaveAttribute('aria-valuetext', '20 von 100 s');
});

test('two instances isolate tones and keyboard focus ring shows', async ({ page, browserName }) => {
  await open(page, 'mode=light&tone=azure');
  const firstPlay = widget(page, 'player').locator('.mk-player-card-play');
  const secondPlay = widget(page, 'player-second').locator('.mk-player-card-play');
  await expect(secondPlay).toHaveAttribute('aria-label', 'Pause');
  await expect(firstPlay).toHaveAttribute('aria-label', 'Play');

  const firstBg = await firstPlay.evaluate((el) => getComputedStyle(el).backgroundImage);
  const secondBg = await secondPlay.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(firstBg).not.toBe(secondBg);

  await firstPlay.click();
  if (browserName !== 'webkit') {
    await expect(firstPlay).toBeFocused();
  }
  await expect(firstPlay).toHaveCSS('outline-style', 'none');
  if (browserName !== 'webkit') {
    await page.keyboard.press('Tab');
    const nextBtn = widget(page, 'player').getByRole('button', { name: 'Next track' });
    await expect(nextBtn).toBeFocused();
    await expect(nextBtn).toHaveCSS('outline-style', 'solid');
  }
});

test('resists hostile host.css', async ({ page }) => {
  const snap = () => widget(page, 'player').locator('.mk-player-card-play').evaluate((el) => {
    const cs = getComputedStyle(el);
    return [cs.textTransform, cs.borderTopColor, cs.letterSpacing];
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
