import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

/** Media components (Waveform, PlayerCard, TrackList, GlowTile) styled by Monok Design Packs. */
async function open(page: Page, query = ''): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && errors.push(message.text()));
  await page.goto(`?${query}`);
  await expect(page.getByTestId('player')).toBeVisible();
  return errors;
}

const position = (page: Page) => page.getByRole('slider', { name: 'Position' });
const log = (page: Page) => page.getByTestId('log');
const box = async (locator: Locator) => (await locator.boundingBox())!;

test('Waveform seeks with the mouse and the keyboard', async ({ page }) => {
  const errors = await open(page);
  const wave = await box(page.getByTestId('wave'));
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

test('Waveform shows its focus ring for the keyboard only', async ({ page }) => {
  await open(page);
  const ring = page.getByTestId('wave').locator('[data-part="ring"]');
  await page.getByTestId('wave').click();
  await expect(position(page)).toBeFocused();
  await expect(ring).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('ArrowRight');
  await expect(ring).toHaveCSS('outline-style', 'solid');
  await expect(ring).toHaveCSS('outline-width', '2px');
});

test('a drag on Waveform ends when it is blocked', async ({ page }) => {
  await open(page);
  const wave = await box(page.getByTestId('wave'));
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
  await open(page, 'stop');
  await page.getByTestId('wave').click();
  await expect(log(page)).toHaveText('pointerdown|click');
  await position(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(log(page)).toHaveText('pointerdown|click|keydown');
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:20 of 1:40');
});

test('Waveform leaves a slanted swipe to the page and undoes a cancelled one', async ({ page }) => {
  await open(page);
  const wave = page.getByTestId('wave');
  const { x, y, width, height } = await box(wave);
  const finger = (type: string, dx = 0, dy = 0) =>
    wave.dispatchEvent(type, {
      pointerId: 9,
      pointerType: 'touch',
      isPrimary: true,
      buttons: 1,
      clientX: x + width * 0.7 + dx,
      clientY: y + height / 2 + dy,
    });
  await finger('pointerdown');
  await finger('pointermove', -12, -20);
  await finger('pointermove', -60, -40);
  await finger('pointerup', -60, -40);
  await finger('pointerdown');
  await finger('pointermove', -60, -20);
  await expect(position(page)).not.toHaveAttribute('aria-valuetext', '0:20 of 1:40');
  await finger('pointercancel', -60, -20);
  await expect(position(page)).toHaveAttribute('aria-valuetext', '0:20 of 1:40');
  // Both are from the second swipe: one for the move and one for the way back.
  await expect(log(page)).toHaveText('seek|seek');
});

test('every focus ring has two colors', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const row = page.getByRole('list', { name: 'Queue' }).getByRole('button').first();
  const tile = page.getByRole('button', { name: 'Record' });
  // Here the button lies on the cover, which can have any color.
  const play = page.getByTestId('column').getByRole('button', { name: 'Play' });
  const rings: Array<[control: Locator, ring: Locator]> = [
    [position(page), page.getByTestId('wave').locator('[data-part="ring"]')],
    [row, row],
    [tile, tile],
    [play, play],
  ];
  for (const [control, ring] of rings) {
    await control.focus();
    await expect(ring).toHaveCSS('outline-style', 'solid');
    await expect(ring).toHaveCSS('outline-width', '2px');
    await expect(ring).toHaveCSS('box-shadow', /0px 0px 0px [46]px/);
  }
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });

  test('a tap on Waveform seeks', async ({ page }) => {
    await open(page);
    const wave = await box(page.getByTestId('wave'));
    await page.touchscreen.tap(wave.x + wave.width * 0.75, wave.y + wave.height / 2);
    await expect(position(page)).toHaveAttribute('aria-valuetext', /^1:1[45] of 1:40$/);
  });

  test('scrolling the page from Waveform does not seek, moving sideways does', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be sent a real swipe.');
    await open(page);
    const wave = await box(page.getByTestId('wave'));
    const x = Math.round(wave.x + wave.width * 0.7);
    const y = Math.round(wave.y + wave.height / 2);
    const session = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let step = 1; step <= 8; step++) {
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + (dx * step) / 8, y: y + (dy * step) / 8 }],
        });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await swipe(-80, 0);
    await expect(log(page)).toContainText('seek');
    const reached = await position(page).getAttribute('aria-valuetext');
    expect(reached).not.toBe('0:20 of 1:40');
    const seeks = await log(page).textContent();
    // Down first, because the page starts at its top.
    await swipe(0, -Math.min(y - 5, 200));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await expect(position(page)).toHaveAttribute('aria-valuetext', reached!);
    expect(await log(page).textContent()).toBe(seeks);
  });
});

test('PlayerCard and TrackList show the state they get', async ({ page }) => {
  await open(page);
  const player = page.getByTestId('player');
  await expect(player.getByRole('slider', { name: 'Suchen' })).toHaveAttribute('aria-valuetext', '20 von 100');
  await player.getByRole('button', { name: 'Play' }).click();
  await expect(player.getByRole('button', { name: 'Pause' })).toBeVisible();
  const list = page.getByRole('list', { name: 'Queue' });
  await expect(list.getByRole('button', { name: /^Pause First Song/ })).toHaveAttribute('aria-current', 'true');
  await list.getByRole('button', { name: /^Play Second Song/ }).click();
  await expect(player).toContainText('Second Song');
  await player.getByRole('button', { name: 'Next track' }).click();
  await expect(log(page)).toHaveText('next');
  const tile = page.getByRole('button', { name: 'Record' });
  await tile.click();
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
});

test('PlayerCard fits the width it gets across designs', async ({ page }) => {
  for (const design of ['nocturne', 'solid', 'glass']) {
    const layout = async (width: number) => {
      await page.setViewportSize({ width, height: 700 });
      const player = page.getByTestId('player');
      const [cover, body] = [
        await box(player.locator('[data-part="cover"]')),
        await box(player.locator('[data-part="body"]')),
      ];
      return body.x >= cover.x + cover.width ? 'beside' : body.y >= cover.y + cover.height ? 'below' : 'on the cover';
    };
    await open(page, `design=${design}&mode=dark`);
    expect(await layout(900), design).toBe('beside');
    expect(await layout(400), design).toBe('below');
    expect(await layout(270), design).toBe('on the cover');
    expect((await box(page.getByTestId('shrink'))).width, design).toBeCloseTo(320, 0);
    expect((await box(page.getByTestId('column'))).width, design).toBeLessThanOrEqual(200);
  }
});

for (const query of [
  'design=nocturne&mode=dark',
  'design=nocturne&mode=light',
  'design=nocturne&mode=dark&preset=amber',
  'design=nocturne&mode=light&preset=jade',
  'design=solid&mode=light',
  'design=solid&mode=dark',
  'design=glass&mode=light',
  'design=glass&mode=dark',
]) {
  test(`is accessible in ${query}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, query);
    const { violations } = await new AxeBuilder({ page }).include('.content').analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([]);
  });
}
