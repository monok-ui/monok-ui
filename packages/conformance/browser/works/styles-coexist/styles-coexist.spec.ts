import { expect, test, type Page } from '@playwright/test';

const SNAP_PROPS = [
  'color', 'backgroundColor', 'backgroundImage', 'borderRadius', 'height',
  'fontSize', 'fontWeight', 'boxShadow', 'backdropFilter',
];

async function readStyle(page: Page, selector: string) {
  return page.evaluate(({ sel, props }) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return Object.fromEntries(props.map((p) => [p, cs[p as keyof CSSStyleDeclaration]]));
  }, { sel: selector, props: SNAP_PROPS });
}

// Liquid Glass draws a first press ahead on a hidden copy of the button, so its class alone finds two.
test('both styles render with identical computed styles as when loaded alone', async ({ page }) => {
  await page.goto('?only=glass');
  await expect(page.getByTestId('glass-button')).toBeVisible();
  const glassAlone = {
    button: await readStyle(page, '.mk-glass-button'),
    tabsList: await readStyle(page, '.mk-glass-segmented'),
    selectTrigger: await readStyle(page, '.mk-glass-select'),
  };

  await page.goto('?only=solid');
  await expect(page.locator('.mk-solid-button')).toBeVisible();
  const solidAlone = {
    button: await readStyle(page, '.mk-solid-button'),
    tabsList: await readStyle(page, '.mk-solid-tabs-list'),
    selectTrigger: await readStyle(page, '.mk-solid-select-trigger'),
  };

  await page.goto('');
  await expect(page.getByTestId('glass-button')).toBeVisible();
  await expect(page.locator('.mk-solid-button')).toBeVisible();

  expect(await readStyle(page, '.mk-glass-button')).toEqual(glassAlone.button);
  expect(await readStyle(page, '.mk-glass-segmented')).toEqual(glassAlone.tabsList);
  expect(await readStyle(page, '.mk-glass-select')).toEqual(glassAlone.selectTrigger);

  expect(await readStyle(page, '.mk-solid-button')).toEqual(solidAlone.button);
  expect(await readStyle(page, '.mk-solid-tabs-list')).toEqual(solidAlone.tabsList);
  expect(await readStyle(page, '.mk-solid-select-trigger')).toEqual(solidAlone.selectTrigger);
});

test('with both dialogs open, Escape closes only the top dialog', async ({ page }) => {
  await page.goto('');
  // Only the open one: while the page is idle, Liquid Glass draws an empty dialog ahead that nobody sees.
  const glassCard = page.locator('.mk-glass-dialog[open] > .mk-glass-dialog-card');
  await page.getByRole('button', { name: 'Open Glass' }).click();
  await expect(glassCard).toBeVisible();

  // Open Sculpted Solid dialog on top of Liquid Glass dialog
  await page.getByRole('button', { name: 'Open Solid on top' }).click();
  await expect(page.locator('.mk-solid-dialog-content')).toBeVisible();
  await expect(glassCard).toBeVisible();

  // Both dialogs keep their own distinct styles when open together
  expect(await glassCard.evaluate((el) => getComputedStyle(el).backdropFilter)).not.toBe('none');
  expect(await page.locator('.mk-solid-dialog-content').evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');

  // First Escape closes only Sculpted Solid (top)
  await page.keyboard.press('Escape');
  await expect(page.locator('.mk-solid-dialog-content')).toBeHidden();
  await expect(glassCard).toBeVisible();

  // Second Escape closes Liquid Glass
  await page.keyboard.press('Escape');
  await expect(glassCard).toBeHidden();
});
