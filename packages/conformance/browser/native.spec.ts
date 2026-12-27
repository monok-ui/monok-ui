import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** React Native components drawn by react-native-web. Covers logic and layout, not a device. */
/** `MONOK_DESIGN=glass` runs the suite in the Liquid Glass design. */
const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}&design=${design}${query}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');
const pressBack = (page: Page) =>
  page.evaluate(() => (window as unknown as { pressBack: () => void }).pressBack());

test('buttons, toggles and fields work and are named', async ({ page }) => {
  await openScene(page, 'controls');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.getByText('Accept terms').click();
  await expect(page.getByRole('checkbox', { name: 'Accept terms' })).toBeChecked();
  await page.getByRole('switch', { name: 'Alerts' }).click();
  await expect(page.getByRole('switch', { name: 'Alerts' })).not.toBeChecked();
  await page.getByRole('textbox', { name: 'Email' }).fill('a@b.co');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(log(page)).toHaveText('press|terms:true|alerts:false|a@b.co|empty');
  await expect(page.getByRole('alert')).toHaveText('Enter a name');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
});

test('Select picks, closes outside and on back, and is never clipped', async ({ page }) => {
  await openScene(page, 'select');
  const trigger = page.getByRole('combobox', { name: 'Fruit' });
  await trigger.click();
  await page.getByRole('option', { name: 'Banana' }).click();
  await expect(trigger).toContainText('Banana');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await trigger.click();
  await expect(page.getByRole('option', { name: 'Banana' })).toHaveAttribute('aria-selected', 'true');
  await page.mouse.click(900, 400);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await trigger.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await pressBack(page);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(log(page)).toHaveText('banana');

  await page.getByRole('combobox', { name: 'Clipped' }).click();
  await expect(page.getByRole('option', { name: 'Durian' })).toBeInViewport();
  const clip = (await page.getByTestId('clip').boundingBox())!;
  const list = (await page.getByRole('listbox').boundingBox())!;
  expect(list.y + list.height).toBeGreaterThan(clip.y + clip.height);
  await pressBack(page);

  const bottom = page.getByRole('combobox', { name: 'At the bottom' });
  await bottom.click();
  await expect(page.getByRole('option', { name: 'Durian' })).toBeInViewport();
  const flipped = (await page.getByRole('listbox').boundingBox())!;
  expect(flipped.y + flipped.height).toBeLessThanOrEqual((await bottom.boundingBox())!.y);
});

test('Combobox filters, selects and restores the last choice', async ({ page }) => {
  await openScene(page, 'combobox');
  const field = page.getByRole('combobox', { name: 'Fruit' });
  await field.fill('ap');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.getByRole('option', { name: 'Apricot' }).click();
  await expect(field).toHaveValue('Apricot');
  await expect(page.getByRole('option')).toHaveCount(0);
  await field.click();
  await expect(page.getByRole('option')).toHaveCount(5);
  await field.fill('zzz');
  await expect(page.getByText('No results')).toBeVisible();
  await page.mouse.click(900, 600);
  await expect(field).toHaveValue('Apricot');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(log(page)).toHaveText('apricot|empty');
});

test('DropdownMenu runs actions and closes', async ({ page }) => {
  await openScene(page, 'menu');
  await page.getByRole('button', { name: 'Actions' }).click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(log(page)).toHaveText('own|delete');
  await page.getByRole('button', { name: 'Actions' }).click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.mouse.click(900, 600);
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('Popover stays open for a Select inside it', async ({ page }) => {
  await openScene(page, 'popover');
  await page.getByRole('button', { name: 'Filters' }).click();
  const panel = page.getByRole('dialog', { name: 'Filters' });
  await page.getByRole('combobox', { name: 'Fruit' }).click();
  await page.getByRole('option', { name: 'Banana' }).click();
  await expect(panel).toBeVisible();
  await page.getByRole('combobox', { name: 'Fruit' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await pressBack(page);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(panel).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(panel).toHaveCount(0);
});

test('Tooltip shows on a long press and leaves by itself', async ({ page }) => {
  await openScene(page, 'tooltip');
  const box = (await page.getByRole('button', { name: 'Copy' }).boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await expect(page.getByRole('tooltip')).toHaveText('Copies the link');
  await page.mouse.up();
  await page.mouse.move(900, 600);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
});

test('Dialog closes in every way and hosts a Select', async ({ page }) => {
  await openScene(page, 'dialog');
  const trigger = page.getByRole('button', { name: 'Invite', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Invite a teammate' });
  await trigger.click();
  await page.getByRole('combobox', { name: 'Role' }).click();
  await page.getByRole('option', { name: 'Banana' }).click();
  await expect(page.getByRole('combobox', { name: 'Role' })).toContainText('Banana');
  await page.getByRole('combobox', { name: 'Role' }).click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await pressBack(page);
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await pressBack(page);
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(20, 650);
  await expect(dialog).toHaveCount(0);
  await trigger.click();
  await page.getByRole('button', { name: 'Send invite' }).click();
  await expect(log(page)).toHaveText(
    'true:|false:back-button|true:|false:backdrop|true:|false:close-trigger'
  );
});

test('Tabs switch panels', async ({ page }) => {
  await openScene(page, 'tabs');
  await expect(page.getByText('First panel')).toBeVisible();
  await page.getByRole('tab', { name: 'Three' }).click();
  await expect(page.getByText('Third panel')).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Three' })).toHaveAttribute('aria-selected', 'true');
});

test('Toast expires, runs its action, and speaks the chosen language', async ({ page }) => {
  await openScene(page, 'toast', '&locale=zh-CN');
  await page.getByRole('button', { name: 'Short' }).click();
  await expect(page.getByText('Saved')).toBeVisible();
  await expect(page.getByText('Saved')).toHaveCount(0);
  await page.getByRole('button', { name: 'With action' }).click();
  await expect(page.getByRole('button', { name: '关闭' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(log(page)).toHaveText('undo');
});

const openers: Record<string, string | null> = {
  controls: null,
  tabs: null,
  select: '[role="combobox"]',
  combobox: '[role="combobox"]',
  menu: '[role="button"], button',
  popover: '[role="button"], button',
  dialog: '[role="button"], button',
};

for (const [scene, opener] of Object.entries(openers)) {
  for (const mode of ['light', 'dark']) {
    test(`axe finds no violations: ${scene}, ${mode}`, async ({ page }) => {
      await openScene(page, scene, `&mode=${mode}`);
      if (opener) await page.locator(opener).first().click();
      await page.waitForTimeout(150);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' ; ')}`)).toEqual([]);
    });
  }
}

test('Liquid Glass is opaque without a blur library', async ({ page }) => {
  test.skip(design !== 'glass', 'only Liquid Glass blurs');
  await openScene(page, 'controls', '&blur=none');
  const face = await page.getByRole('button', { name: 'Save' }).evaluate((button) => {
    const faces = [button, ...button.querySelectorAll('*')].map((it) => getComputedStyle(it).backgroundColor);
    return faces.find((color) => color !== 'rgba(0, 0, 0, 0)');
  });
  expect(face).toMatch(/^rgb\(/);
});
