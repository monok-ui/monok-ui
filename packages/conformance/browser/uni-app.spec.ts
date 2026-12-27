import { expect, test, type Page } from '@playwright/test';

/** The uni-app components in a real uni-app build for H5, on a phone-sized touch screen. */
const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`/#/pages/index/index?scene=${scene}&design=${design}${query}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');
const option = (page: Page, name: string) => page.getByRole('option', { name });

/** Nothing may stick out of the screen or out of the panel around it. */
async function expectNoSpill(page: Page): Promise<void> {
  const spills = await page.evaluate((design) => {
    const found: string[] = [];
    for (const element of document.querySelectorAll(`[class*="mk-${design}-"]`)) {
      const box = element.getBoundingClientRect();
      const panel = element.closest(`.mk-${design}-popup__panel`)?.getBoundingClientRect();
      const right = panel ? panel.right : innerWidth;
      if (box.width > 0 && box.right > right + 1) found.push(element.className);
    }
    return found;
  }, design);
  expect(spills).toEqual([]);
}

test('buttons, toggles and fields work', async ({ page }) => {
  await openScene(page, 'controls');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Send' }).tap();
  await page.getByRole('checkbox', { name: 'Accept terms' }).tap();
  await expect(page.getByRole('checkbox', { name: 'Accept terms' })).toBeChecked();
  await page.getByRole('switch', { name: 'Alerts' }).tap();
  await expect(page.getByRole('switch', { name: 'Alerts' })).not.toBeChecked();
  await expect(log(page)).toHaveText('press|terms:true|alerts:false');
  await page.getByRole('button', { name: 'Save' }).tap();
  await expect(page.getByText('Saved')).toBeVisible();
  await expect(page.getByText('Save', { exact: true })).toBeVisible();
  const email = page.locator('input').first();
  await email.fill('a@b.co');
  await page.getByRole('button', { name: 'Clear' }).tap();
  await expect(email).toHaveValue('');
  await expect(page.getByRole('alert')).toHaveText('Enter a name');
});

test('Select opens a sheet, picks, and closes on the mask', async ({ page }) => {
  // A forced tap does not wait for the sheet to slide in.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScene(page, 'select');
  const trigger = page.getByRole('combobox', { name: 'Fruit' });
  await trigger.tap();
  await option(page, 'Cherry').tap({ force: true });
  await expect(option(page, 'Cherry')).toBeVisible();
  await option(page, 'Banana').tap();
  await expect(trigger).toContainText('Banana');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await trigger.tap();
  await expect(option(page, 'Banana')).toHaveAttribute('aria-selected', 'true');
  await page.touchscreen.tap(200, 40);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(log(page)).toHaveText('banana');
});

test('Combobox filters and selects', async ({ page }) => {
  await openScene(page, 'combobox');
  await page.getByRole('combobox', { name: 'Fruit' }).tap();
  await page.locator('input').fill('ap');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.locator('input').fill('zzz');
  await expect(page.getByText('No results')).toBeVisible();
  await page.locator('input').fill('apr');
  await option(page, 'Apricot').tap();
  await expect(page.getByRole('combobox', { name: 'Fruit' })).toContainText('Apricot');
  await expect(log(page)).toHaveText('apricot');
});

test('DropdownMenu runs an action and can be cancelled', async ({ page }) => {
  await openScene(page, 'menu');
  await page.getByRole('button', { name: 'Actions' }).tap();
  await page.getByRole('menuitem', { name: 'Delete' }).tap();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await page.getByRole('button', { name: 'Actions' }).tap();
  await page.getByRole('button', { name: 'Cancel' }).tap();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(log(page)).toHaveText('delete');
});

test('Popover sits below its button and hosts a Select', async ({ page }) => {
  await openScene(page, 'popover');
  const trigger = page.getByRole('button', { name: 'Filters' });
  await trigger.tap();
  const panel = page.getByRole('dialog', { name: 'Filters' });
  await expect(panel).toHaveCSS('opacity', '1');
  await expectNoSpill(page);
  const button = (await trigger.boundingBox())!;
  const box = (await panel.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(button.y + button.height);
  expect(box.y).toBeLessThan(button.y + button.height + 24);
  await panel.getByRole('combobox', { name: 'Fruit' }).tap();
  await option(page, 'Banana').tap();
  await expect(panel.getByRole('combobox')).toContainText('Banana');
  await page.touchscreen.tap(200, 600);
  await expect(panel).toHaveCount(0);
});

test('Tooltip shows on a long press and leaves by itself', async ({ page }) => {
  await openScene(page, 'tooltip');
  const box = (await page.getByRole('button', { name: 'Copy' }).boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  const client = await page.context().newCDPSession(page);
  const touchPoints = [{ x: box.x + 10, y: box.y + 10 }];
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await expect(page.getByRole('tooltip')).toContainText('Copies the link');
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test('Dialog closes in every way and hosts a Select', async ({ page }) => {
  await openScene(page, 'dialog');
  const trigger = page.getByRole('button', { name: 'Invite', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Invite a teammate' });
  await trigger.tap();
  await expect(dialog).toBeVisible();
  await expectNoSpill(page);
  await dialog.getByRole('combobox', { name: 'Role' }).tap();
  await option(page, 'Banana').tap();
  await expect(dialog.getByRole('combobox')).toContainText('Banana');
  await dialog.getByRole('button', { name: 'Close' }).tap();
  await expect(dialog).toHaveCount(0);
  await trigger.tap();
  await expect(dialog).toBeVisible();
  await page.touchscreen.tap(200, 20);
  await expect(dialog).toHaveCount(0);
  await expect(log(page)).toHaveText('true:|false:close-trigger|true:|false:backdrop');
});

test('Tabs switch panels', async ({ page }) => {
  await openScene(page, 'tabs');
  await expect(page.getByText('First panel')).toBeVisible();
  await page.getByRole('tab', { name: 'Two' }).tap({ force: true });
  await expect(page.getByText('First panel')).toBeVisible();
  await page.getByRole('tab', { name: 'Three' }).tap();
  await expect(page.getByText('Third panel')).toBeVisible();
});

test('Toast expires, runs its action, and speaks the chosen language', async ({ page }) => {
  await openScene(page, 'toast', '&locale=zh-CN');
  await page.getByRole('button', { name: 'Short' }).tap();
  await expect(page.getByText('Saved')).toBeVisible();
  await expect(page.getByText('Saved')).toHaveCount(0);
  await page.getByRole('button', { name: 'With action' }).tap();
  await expect(page.getByRole('button', { name: '关闭' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).tap();
  await expect(log(page)).toHaveText('undo');
});

test('Liquid Glass reaches the surface button', async ({ page }) => {
  test.skip(design !== 'glass', 'only Liquid Glass blurs');
  await openScene(page, 'controls');
  const button = page.locator('.mk-glass-button__root.mk-variant-surface').first();
  await expect(button).toHaveCSS('backdrop-filter', /blur/);
  await expect(button).not.toHaveCSS('box-shadow', 'none');
});
