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

test('both styles render with identical computed styles as when loaded alone', async ({ page }) => {
  await page.goto('?only=glass');
  await expect(page.locator('.mk-glass-button')).toBeVisible();
  const glassAlone = {
    button: await readStyle(page, '.mk-glass-button'),
    tabsList: await readStyle(page, '.mk-glass-tabs-list'),
    selectTrigger: await readStyle(page, '.mk-glass-select-trigger'),
  };

  await page.goto('?only=solid');
  await expect(page.locator('.mk-solid-button')).toBeVisible();
  const solidAlone = {
    button: await readStyle(page, '.mk-solid-button'),
    tabsList: await readStyle(page, '.mk-solid-tabs-list'),
    selectTrigger: await readStyle(page, '.mk-solid-select-trigger'),
  };

  await page.goto('');
  await expect(page.locator('.mk-glass-button')).toBeVisible();
  await expect(page.locator('.mk-solid-button')).toBeVisible();

  expect(await readStyle(page, '.mk-glass-button')).toEqual(glassAlone.button);
  expect(await readStyle(page, '.mk-glass-tabs-list')).toEqual(glassAlone.tabsList);
  expect(await readStyle(page, '.mk-glass-select-trigger')).toEqual(glassAlone.selectTrigger);

  expect(await readStyle(page, '.mk-solid-button')).toEqual(solidAlone.button);
  expect(await readStyle(page, '.mk-solid-tabs-list')).toEqual(solidAlone.tabsList);
  expect(await readStyle(page, '.mk-solid-select-trigger')).toEqual(solidAlone.selectTrigger);
});

test('with both dialogs open, Escape closes only the top dialog', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Open Glass' }).click();
  await expect(page.locator('.mk-glass-dialog-content')).toBeVisible();

  // Open Sculpted Solid dialog on top of Liquid Glass dialog
  await page.getByRole('button', { name: 'Open Solid on top' }).click();
  await expect(page.locator('.mk-solid-dialog-content')).toBeVisible();
  await expect(page.locator('.mk-glass-dialog-content')).toBeVisible();

  // Both dialogs keep their own distinct styles when open together
  expect(await page.locator('.mk-glass-dialog-content').evaluate((el) => getComputedStyle(el).backdropFilter)).not.toBe('none');
  expect(await page.locator('.mk-solid-dialog-content').evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');

  // First Escape closes only Sculpted Solid (top)
  await page.keyboard.press('Escape');
  await expect(page.locator('.mk-solid-dialog-content')).toBeHidden();
  await expect(page.locator('.mk-glass-dialog-content')).toBeVisible();

  // Second Escape closes Liquid Glass
  await page.keyboard.press('Escape');
  await expect(page.locator('.mk-glass-dialog-content')).toBeHidden();
});
