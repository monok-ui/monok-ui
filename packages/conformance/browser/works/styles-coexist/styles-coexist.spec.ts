import { expect, test, type Page } from '@playwright/test';

const SNAP_PROPS = [
  'color', 'backgroundColor', 'backgroundImage', 'borderRadius', 'height',
  'fontSize', 'fontWeight', 'boxShadow', 'backdropFilter',
];

/** Liquid Glass adds its lens once the page is idle, at most 500 ms later, so a style counts only when it has stopped changing. */
async function readStyle(page: Page, selector: string) {
  return page.evaluate(async ({ sel, props }) => {
    const read = () => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return Object.fromEntries(props.map((p) => [p, cs[p as keyof CSSStyleDeclaration]]));
    };
    let last = read();
    for (let still = 0; still < 7; ) {
      await new Promise((done) => setTimeout(done, 100));
      const next = read();
      still = JSON.stringify(next) === JSON.stringify(last) ? still + 1 : 0;
      last = next;
    }
    return last;
  }, { sel: selector, props: SNAP_PROPS });
}

// The first page after the server starts compiles everything, and WebKit draws its first frame late.
test.describe.configure({ timeout: 60_000 });

// Liquid Glass draws a first press ahead on a hidden copy of the button, so its class alone finds two.
test('both styles render with identical computed styles as when loaded alone', async ({ page }) => {
  await page.goto('?only=glass');
  await expect(page.getByTestId('glass-button')).toBeVisible({ timeout: 25_000 });
  const glassAlone = {
    button: await readStyle(page, '.mk-glass-button'),
    tabsList: await readStyle(page, '.mk-glass-segmented'),
    selectTrigger: await readStyle(page, '.mk-glass-select'),
  };

  await page.goto('?only=island');
  await expect(page.getByTestId('island-button')).toBeVisible({ timeout: 10_000 });
  const islandAlone = {
    button: await readStyle(page, '.mk-island-button'),
    tabsList: await readStyle(page, '.mk-island-tabs'),
    selectTrigger: await readStyle(page, '.mk-island-select-trigger'),
  };

  await page.goto('');
  await expect(page.getByTestId('glass-button')).toBeVisible({ timeout: 10_000 });
  await expect(page.getByTestId('island-button')).toBeVisible();

  expect(await readStyle(page, '.mk-glass-button')).toEqual(glassAlone.button);
  expect(await readStyle(page, '.mk-glass-segmented')).toEqual(glassAlone.tabsList);
  expect(await readStyle(page, '.mk-glass-select')).toEqual(glassAlone.selectTrigger);

  expect(await readStyle(page, '.mk-island-button')).toEqual(islandAlone.button);
  expect(await readStyle(page, '.mk-island-tabs')).toEqual(islandAlone.tabsList);
  expect(await readStyle(page, '.mk-island-select-trigger')).toEqual(islandAlone.selectTrigger);
});

test('with both dialogs open, Escape closes only the top dialog', async ({ page }) => {
  await page.goto('');
  // Only the open one: while the page is idle, Liquid Glass draws an empty dialog ahead that nobody sees.
  const glassCard = page.locator('.mk-glass-dialog[open] > .mk-glass-dialog-card');
  await page.getByRole('button', { name: 'Open Glass' }).click();
  await expect(glassCard).toBeVisible();

  // Open Cozy Island dialog on top of Liquid Glass dialog
  await page.getByRole('button', { name: 'Open Island on top' }).click();
  await expect(page.locator('.mk-island-modal')).toBeVisible();
  await expect(glassCard).toBeVisible();

  // Both dialogs keep their own distinct styles when open together
  expect(await glassCard.evaluate((el) => getComputedStyle(el).backdropFilter)).not.toBe('none');
  expect(await page.locator('.mk-island-modal').evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');

  // First Escape closes only Cozy Island (top)
  await page.keyboard.press('Escape');
  await expect(page.locator('.mk-island-modal')).toHaveCount(0);
  await expect(glassCard).toBeVisible();

  // Second Escape closes Liquid Glass
  await page.keyboard.press('Escape');
  await expect(glassCard).toBeHidden();
});
