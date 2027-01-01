import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const widget = (page: Page, testId: string) =>
  page.locator(`[data-testid="${testId}"].mk-waveform, [data-testid="${testId}"] > .mk-waveform`).first();
const position = (page: Page) => page.getByRole('slider', { name: 'Position', exact: true });
const log = (page: Page) => page.getByTestId('log');
const box = async (locator: Locator) => (await locator.boundingBox())!;

async function open(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()));
  await page.goto(query ? `?${query}` : '');
  await expect(widget(page, 'wave')).toBeVisible();
  return errors;
}

test('seeks with the mouse and keyboard and has no provider', async ({ page }) => {
  const errors = await open(page, 'mode=dark');
  expect(await page.evaluate(() => Boolean(document.querySelector('[data-mk-design],[data-scope],[data-part]')))).toBe(false);
  const wave = await box(widget(page, 'wave'));
  const y = wave.y + wave.height / 2;
  await page.mouse.click(wave.x + wave.width / 2, y);
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:50 of 1:40');
  await expect(log(page)).toHaveText('seek|click');
  await page.keyboard.press('ArrowRight');
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:55 of 1:40');
  await page.keyboard.press('PageDown');
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:25 of 1:40');
  await page.mouse.move(wave.x + wave.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(wave.x + wave.width + 12, y + 90, { steps: 4 });
  await page.mouse.up();
  await expect(position(page)).toHaveAttribute('aria-valuetext', '1:40 of 1:40');
  await page.keyboard.press('Home');
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:00 of 1:40');
  expect(errors).toEqual([]);
});

test('focus ring shows for keyboard only and drag ends when blocked', async ({ page }) => {
  await open(page, 'mode=dark');
  const ring = widget(page, 'wave').locator('.mk-waveform-ring');
  await widget(page, 'wave').click();
  await expect(position(page)).toBeFocused();
  await expect(ring).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('ArrowRight');
  await expect(ring).toHaveCSS('outline-style', 'solid');
  await expect(ring).toHaveCSS('outline-width', '2px');

  const wave = await box(widget(page, 'wave'));
  const y = wave.y + wave.height / 2;
  await page.mouse.move(wave.x + wave.width / 2, y);
  await page.mouse.down();
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:50 of 1:40');
  await page.getByRole('checkbox', { name: 'Block' }).evaluate((input: HTMLInputElement) => input.click());
  await expect(position(page)).toBeDisabled();
  await page.mouse.move(wave.x + wave.width * 0.9, y, { steps: 3 });
  await page.mouse.up();
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:50 of 1:40');
});

test('the app can handle what is pressed on Waveform itself', async ({ page }) => {
  await open(page, 'mode=dark&stop');
  await widget(page, 'wave').click();
  await expect(log(page)).toHaveText('pointerdown|click');
  await position(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(log(page)).toHaveText('pointerdown|click|keydown');
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:20 of 1:40');
});

test('leaves a slanted swipe to the page and undoes a cancelled one', async ({ page }) => {
  await open(page, 'mode=dark');
  const wave = widget(page, 'wave');
  const { x, y, width, height } = await box(wave);
  const finger = (type: string, dx = 0, dy = 0) =>
    wave.dispatchEvent(type, { pointerId: 9, pointerType: 'touch', isPrimary: true, buttons: 1, clientX: x + width * 0.7 + dx, clientY: y + height / 2 + dy });
  await finger('pointerdown');
  await finger('pointermove', -12, -20);
  await finger('pointermove', -60, -40);
  await finger('pointerup', -60, -40);
  await finger('pointerdown');
  await finger('pointermove', -60, -20);
  await expect(position(page)).not.toHaveAttribute('aria-valuetext', '0:20 of 1:40');
  await finger('pointercancel', -60, -20);
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:20 of 1:40');
  await expect(log(page)).toHaveText('seek|seek');
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });
  test('a tap seeks', async ({ page }) => {
    await open(page, 'mode=dark');
    const wave = await box(widget(page, 'wave'));
    await page.touchscreen.tap(wave.x + wave.width * 0.75, wave.y + wave.height / 2);
    await expect(position(page)).toHaveAttribute('aria-valuetext', /^1:1[45] of 1:40$/);
  });
  test('vertical scroll does not seek, sideways does', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be sent a real swipe.');
    await open(page, 'mode=dark');
    const wave = await box(widget(page, 'wave'));
    const x = Math.round(wave.x + wave.width * 0.7);
    const y = Math.round(wave.y + wave.height / 2);
    const session = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let step = 1; step <= 8; step++) {
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (dx * step) / 8, y: y + (dy * step) / 8 }] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await swipe(-80, 0);
    await expect(log(page)).toContainText('seek');
    const reached = await position(page).getAttribute('aria-valuetext');
    const seeks = await log(page).textContent();
    await swipe(0, -Math.min(y - 5, 200));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(position(page)).toHaveAttribute('aria-valuetext', reached!);
    expect(await log(page).textContent()).toBe(seeks);
  });
});

test('two instances isolate tones and resist hostile host.css', async ({ page }) => {
  await open(page, 'mode=light&tone=azure');
  const firstStroke = await widget(page, 'wave').locator('.mk-waveform-bars[data-kind="played"]').evaluate((el) => getComputedStyle(el).stroke);
  const secondStroke = await widget(page, 'wave-second').locator('.mk-waveform-bars[data-kind="played"]').evaluate((el) => getComputedStyle(el).stroke);
  expect(firstStroke).not.toBe(secondStroke);

  const snap = () => widget(page, 'wave').locator('.mk-waveform-input').evaluate((el) => {
    const cs = getComputedStyle(el);
    return [cs.marginTop, cs.opacity, cs.minWidth];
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
