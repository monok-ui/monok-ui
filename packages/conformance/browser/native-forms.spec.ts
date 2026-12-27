import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}&design=${design}${query}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');

test('Textarea, NumberInput and PinInput accept input and fire callbacks', async ({ page }) => {
  await openScene(page, 'forms-text');
  await page.getByRole('textbox', { name: 'Notes' }).fill('Hello');
  await page.getByRole('button', { name: 'Increase' }).click();
  await page.getByRole('textbox', { name: 'Code' }).fill('4821');
  await expect(log(page)).toContainText('text:Hello');
  await expect(log(page)).toContainText('num:3');
  await expect(log(page)).toContainText('pin:4821');
});

test('RadioGroup, ToggleGroup and SegmentedControl update selection', async ({ page }) => {
  await openScene(page, 'forms-choice');
  await page.getByRole('radio', { name: /Pro/ }).click();
  await page.getByRole('button', { name: 'Italic' }).click();
  await page.getByRole('radio', { name: 'Grid' }).click();
  await expect(log(page)).toContainText('radio:pro');
  await expect(log(page)).toContainText('toggle:bold,italic');
  await expect(log(page)).toContainText('seg:grid');
});

test('Slider updates value on track tap and drag', async ({ page }) => {
  await openScene(page, 'forms-slider');
  const slider = page.getByRole('slider', { name: 'Volume' });
  const box = (await slider.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(log(page)).toContainText('commit:');
});

test('DatePicker opens calendar, picks a day, and closes', async ({ page }) => {
  await openScene(page, 'forms-date');
  await page.getByRole('combobox', { name: 'Start date' }).click();
  await expect(page.getByRole('dialog', { name: 'Date picker' })).toBeVisible();
  await page.getByRole('gridcell', { name: 'Dec 15, 2026' }).click();
  await expect(page.getByRole('dialog', { name: 'Date picker' })).toHaveCount(0);
  await expect(log(page)).toHaveText('date:2026-12-15');
});

test('FileUpload picks, shows progress, and removes a file', async ({ page }) => {
  await openScene(page, 'forms-upload');
  await page.getByRole('button', { name: 'Choose files' }).click();
  await expect(page.getByText('report.pdf', { exact: true })).toBeVisible();
  await expect(log(page)).toContainText('files:report.pdf');
  await page.getByRole('button', { name: 'Remove report.pdf' }).click();
  await expect(page.getByText('report.pdf', { exact: true })).toHaveCount(0);
  await expect(log(page)).toContainText('files:empty');
});

test('display components render and dismiss actions work', async ({ page }) => {
  await openScene(page, 'display');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '64');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: 'Remove React Native' }).click();
  await page.getByRole('button', { name: 'New draft' }).click();
  await expect(log(page)).toContainText('alert-closed');
  await expect(log(page)).toContainText('tag-removed');
  await expect(log(page)).toContainText('empty-action');
});

test('AlertDialog, ContextMenu and CommandPalette open and run actions', async ({ page }) => {
  await openScene(page, 'commands');
  await page.getByRole('button', { name: 'Delete project' }).click();
  await expect(page.getByRole('alertdialog', { name: 'Delete this project?' })).toBeVisible();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(log(page)).toContainText('confirmed');

  const area = (await page.getByTestId('ctx-area').boundingBox())!;
  await page.mouse.move(area.x + 20, area.y + 20);
  await page.mouse.down();
  await expect(page.getByRole('menu', { name: 'Item actions' })).toBeVisible();
  await page.mouse.up();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  await expect(log(page)).toContainText('ctx:rename');

  await page.getByRole('button', { name: 'Open commands' }).click();
  await page.getByRole('textbox', { name: 'Commands' }).fill('dark');
  await page.getByRole('option', { name: /Toggle theme/ }).click();
  await expect(log(page)).toContainText('cmd:toggle-theme');
});

test('Pagination, Stepper, Table, Breadcrumb and Accordion work', async ({ page }) => {
  await openScene(page, 'data');
  await page.getByRole('button', { name: /Show 2 more items/ }).click();
  await page.getByRole('button', { name: 'Library' }).click();
  await page.getByRole('button', { name: 'Account, Completed' }).click();
  await page.getByRole('button', { name: 'Name' }).click();
  await page.getByRole('checkbox', { name: 'Select row 1' }).click();
  await page.getByRole('button', { name: 'Page 2' }).click();
  await page.getByRole('button', { name: 'Returns' }).click();
  await expect(log(page)).toContainText('bc:lib');
  await expect(log(page)).toContainText('step:0');
  await expect(log(page)).toContainText('sort:name:asc');
  await expect(log(page)).toContainText('sel:r1');
  await expect(log(page)).toContainText('page:2');
  await expect(log(page)).toContainText('acc:two');
});

test('scenes pass axe in light mode', async ({ page }) => {
  for (const scene of ['forms-text', 'forms-choice', 'forms-slider', 'forms-date', 'forms-upload', 'display', 'commands', 'data']) {
    await openScene(page, scene, '&mode=light');
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' ; ')}`), `axe violations in ${scene}`).toEqual([]);
  }
});

test('capture mobile screenshots in glass light mode', async ({ page }) => {
  test.skip(design !== 'glass', 'only capture in glass mode');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const scene of ['forms-text', 'forms-choice', 'forms-slider', 'forms-date', 'forms-upload', 'display', 'commands', 'data']) {
    await openScene(page, scene, '&mode=light');
    if (scene === 'forms-date') {
      await page.getByRole('combobox', { name: 'Start date' }).click();
      await expect(page.getByRole('dialog', { name: 'Date picker' })).toBeVisible();
      await page.waitForTimeout(400);
    }
    await page.screenshot({ path: `D:/Temp/pw-out-c/shots/${scene}.png`, fullPage: true });
  }
});
