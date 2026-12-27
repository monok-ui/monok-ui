import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}&design=${design}${query}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');
const pressBack = (page: Page) =>
  page.evaluate(() => (window as unknown as { pressBack: () => void }).pressBack());

test('WheelPicker selects a row on tap', async ({ page }) => {
  await openScene(page, 'wheel');
  const column = page.getByRole('spinbutton', { name: 'Period' });
  await expect(column).toHaveAttribute('aria-valuetext', 'AM');
  await page.getByRole('option', { name: 'PM' }).click();
  await expect(column).toHaveAttribute('aria-valuetext', 'PM');
  await expect(log(page)).toHaveText('9:pm');
});

test('WheelDatePicker renders locale date columns and updates ISO value', async ({ page }) => {
  await openScene(page, 'wheel-date');
  await expect(page.getByRole('group', { name: 'Date picker' })).toBeVisible();
  await page.getByRole('option', { name: '16', exact: true }).click();
  await expect(log(page)).toHaveText('2026-06-16');
});

test('MessageList groups messages and MessageBar sends draft text', async ({ page }) => {
  await openScene(page, 'chat');
  await expect(page.getByRole('log', { name: 'Messages' })).toBeVisible();
  await expect(page.getByText('Maya')).toHaveCount(1);
  await expect(page.getByRole('status', { name: 'Typing' })).toBeVisible();
  const input = page.getByRole('textbox', { name: 'Message' });
  await input.fill('On my way!');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('log', { name: 'Messages' }).getByText('On my way!')).toBeVisible();
  await expect(input).toHaveValue('');
  await expect(log(page)).toHaveText('On my way!');
});

test('ReorderList drags a row by its grip and reports the new order', async ({ page }) => {
  await openScene(page, 'reorder');
  const grip = page.getByRole('button', { name: 'Drag to reorder Inbox' });
  const box = (await grip.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 120, { steps: 10 });
  await page.mouse.up();
  await expect(log(page)).not.toHaveText('');
  const result = await log(page).textContent();
  expect(result?.startsWith('b,')).toBe(true);
});

test('ColorWell picks swatches and accepts a custom hex value', async ({ page }) => {
  await openScene(page, 'color-well');
  await page.getByRole('button', { name: 'Accent color' }).click();
  await page.getByRole('radio', { name: '#FF3B30' }).click();
  await expect(log(page)).toHaveText('#FF3B30');
  const hexInput = page.getByRole('textbox', { name: 'Custom color' });
  await hexInput.fill('#11AA22');
  await expect(log(page)).toHaveText('#FF3B30|#11AA22');
});

test('Fab opens items above it and runs the chosen action', async ({ page }) => {
  await openScene(page, 'fab');
  await page.getByRole('button', { name: 'New' }).click();
  await page.getByRole('menuitem', { name: 'Photo' }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(log(page)).toHaveText('photo');
});

test('Tip works inline and floating with close and actions', async ({ page }) => {
  await openScene(page, 'tip');
  await page.getByRole('button', { name: 'Got it' }).click();
  await expect(log(page)).toHaveText('inline-action');
  await page.getByRole('button', { name: 'Show tip' }).click();
  await expect(page.getByText('Pin favorites')).toBeVisible();
  await page.getByRole('button', { name: 'OK' }).click();
  await expect(log(page)).toHaveText('inline-action|float:true|float-action');
});

test('ListIndex slides across letters and selects the target', async ({ page }) => {
  await openScene(page, 'list-index');
  const rail = page.getByRole('slider', { name: 'Contacts index' });
  const box = (await rail.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 8, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByTestId('active-letter')).toHaveText('Z');
});

test('EditMenu opens on long press, navigates overflow, and runs actions', async ({ page }) => {
  await openScene(page, 'edit-menu');
  const target = page.getByText('Long press this note');
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down();
  await expect(page.getByRole('toolbar', { name: 'Edit actions' })).toBeVisible();
  await page.mouse.up();
  await page.getByRole('button', { name: 'More actions' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('toolbar', { name: 'Edit actions' })).toHaveCount(0);
  await expect(log(page)).toHaveText('delete');
});

test('Sheet supports detents and closes on drag past threshold', async ({ page }) => {
  await openScene(page, 'sheet');
  await page.getByRole('button', { name: 'Open sheet' }).click();
  await expect(page.getByText('Filter options')).toBeVisible();
  await page.waitForTimeout(450);
  const handle = page.getByRole('slider', { name: 'Height of the panel' });
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 220, { steps: 10 });
  await page.mouse.up();
  await expect(log(page)).toContainText('detent:1');
  const box2 = (await handle.boundingBox())!;
  await page.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2);
  await page.mouse.down();
  await page.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2 + 480, { steps: 10 });
  await page.mouse.up();
  await expect(log(page)).toContainText('false:gesture');
});

test('Dialog size="full" covers the viewport and closes on back', async ({ page }) => {
  await openScene(page, 'dialog-full');
  await page.getByRole('button', { name: 'Open full' }).click();
  const dialog = page.getByRole('dialog', { name: 'Full screen editor' });
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(990);
  expect(box.height).toBeGreaterThanOrEqual(690);
  await pressBack(page);
  await expect(dialog).toHaveCount(0);
  await expect(log(page)).toHaveText('true:|false:back-button');
});

test('DropdownMenu submenu replaces panel with back row and selects item', async ({ page }) => {
  await openScene(page, 'submenu');
  await page.getByRole('button', { name: 'Options' }).click();
  await page.getByRole('menuitem', { name: 'Share' }).click();
  await expect(page.getByRole('menuitem', { name: 'Back' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeVisible();
  await pressBack(page);
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Share' }).click();
  await page.getByRole('menuitem', { name: 'Copy link' }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(log(page)).toHaveText('copy-link');
});

const scenes = [
  { name: 'wheel', opener: null },
  { name: 'wheel-date', opener: null },
  { name: 'chat', opener: null },
  { name: 'reorder', opener: null },
  { name: 'color-well', opener: 'Accent color' },
  { name: 'fab', opener: 'New' },
  { name: 'tip', opener: null },
  { name: 'list-index', opener: null },
  { name: 'edit-menu', opener: null },
  { name: 'sheet', opener: 'Open sheet' },
  { name: 'dialog-full', opener: 'Open full' },
  { name: 'submenu', opener: 'Options' },
];

for (const { name, opener } of scenes) {
  test(`axe light mode: ${name}`, async ({ page }) => {
    await openScene(page, name, '&mode=light');
    if (opener) await page.getByRole('button', { name: opener }).click();
    await page.waitForTimeout(150);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' ; ')}`)).toEqual([]);
  });
}
