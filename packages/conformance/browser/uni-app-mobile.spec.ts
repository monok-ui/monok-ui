import { expect, test, type Page } from '@playwright/test';

const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string): Promise<void> {
  await page.goto(`/#/pages/index/index?scene=${scene}&design=${design}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');

async function expectNoSpill(page: Page): Promise<void> {
  const spills = await page.evaluate((d) => {
    const found: string[] = [];
    for (const element of document.querySelectorAll(`[class*="mk-${d}-"]`)) {
      const box = element.getBoundingClientRect();
      const panel = element.closest(`.mk-${d}-popup__panel`)?.getBoundingClientRect();
      const right = panel ? panel.right : innerWidth;
      if (box.width > 0 && box.right > right + 1) found.push(element.className);
    }
    return found;
  }, design);
  expect(spills).toEqual([]);
}

test('NavigationBar shrinks large title and back button emits press', async ({ page }) => {
  await openScene(page, 'navigation-bar');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Home' }).tap();
  await page.getByRole('button', { name: 'Toggle scroll' }).tap();
  await expect(log(page)).toHaveText('back');
});

test('Toolbar runs item actions', async ({ page }) => {
  await openScene(page, 'toolbar');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Share' }).tap();
  await expect(log(page)).toHaveText('share');
});

test('TabBar switches tabs and reselects active tab', async ({ page }) => {
  await openScene(page, 'tab-bar');
  await expectNoSpill(page);
  await page.getByRole('tab', { name: 'Search' }).tap();
  await expect(page.getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Search' }).tap();
  await expect(log(page)).toHaveText('re:search');
});

test('SearchField enters text, clears, and cancels', async ({ page }) => {
  await openScene(page, 'search-field');
  await expectNoSpill(page);
  const input = page.locator('input').first();
  await input.fill('glass');
  await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear' }).tap();
  await expect(input).toHaveValue('');
  await input.fill('solid');
  await page.getByRole('button', { name: 'Cancel' }).tap();
  await expect(input).toHaveValue('');
  await expect(log(page)).toHaveText('cancel');
});

test('List and ListItem handle press and disabled state', async ({ page }) => {
  await openScene(page, 'list');
  await expectNoSpill(page);
  await page.getByRole('button', { name: /Account/ }).tap();
  await page.getByRole('button', { name: /Disabled/ }).tap({ force: true });
  await expect(log(page)).toHaveText('account');
});

test('Sidebar opens, selects an item, and closes', async ({ page }) => {
  await openScene(page, 'sidebar');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Open sidebar' }).tap();
  await page.getByRole('button', { name: 'Sent' }).tap();
  await expect(page.getByText('Main content: sent')).toBeVisible();
});

test('Chip toggles selection and removes', async ({ page }) => {
  await openScene(page, 'chip');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Filter', exact: true }).tap();
  await expect(page.getByRole('button', { name: 'Filter', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Remove Filter' }).tap();
  await expect(log(page)).toHaveText('removed');
});

test('SwipeActions reveals and triggers trailing action', async ({ page }) => {
  await openScene(page, 'swipe-actions');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Reveal trailing' }).tap();
  await page.getByRole('button', { name: 'Delete' }).tap();
  await expect(log(page)).toHaveText('trailing:delete');
});

test('ActionSheet selects item and closes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScene(page, 'action-sheet');
  await page.getByRole('button', { name: 'More' }).tap();
  await page.getByRole('menuitem', { name: 'Share' }).tap();
  await expect(log(page)).toHaveText('share');
});

test('PageControl steps pages on tap', async ({ page }) => {
  await openScene(page, 'page-control');
  await expectNoSpill(page);
  const slider = page.getByRole('slider', { name: 'Slides' });
  const box = (await slider.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width * 0.8, box.y + box.height / 2);
  await expect(page.getByText('Page 2')).toBeVisible();
});

test('PageControl goes back on the first tap on its left half', async ({ page }) => {
  await openScene(page, 'page-control');
  const control = page.getByRole('slider');
  const box = (await control.boundingBox())!;
  const y = box.height / 2;
  await control.tap({ position: { x: box.width - 8, y } });
  await expect(control).toHaveAttribute('aria-valuenow', '2');
  await page.reload();
  await expect(control).toHaveAttribute('aria-valuenow', '1');
  await control.tap({ position: { x: 8, y } });
  await expect(control).toHaveAttribute('aria-valuenow', '1');
});

test('PullToRefresh refreshes via button', async ({ page }) => {
  await openScene(page, 'pull-to-refresh');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Refresh' }).tap();
  await expect(page.getByText('Refreshed 1 times')).toBeVisible();
});

test('Notification opens, presses, and dismisses', async ({ page }) => {
  await openScene(page, 'notification');
  await page.getByRole('button', { name: 'Show notification' }).tap();
  await page.getByText('Build passed').tap();
  await expect(log(page)).toHaveText('notif-press');
  await page.getByRole('button', { name: 'Close' }).tap();
  await expect(page.getByText('Build passed')).toHaveCount(0);
});

for (const [scene, group] of [
  ['wheel-picker', 'Drink'],
  ['wheel-date-picker', 'Date picker'],
] as const) {
  test(`${scene} shows its columns`, async ({ page }) => {
    await openScene(page, scene);
    await expectNoSpill(page);
    await expect(page.getByRole('group', { name: group })).toBeVisible();
  });
}

test('MessageList and MessageBar send a message', async ({ page }) => {
  await openScene(page, 'chat');
  await expectNoSpill(page);
  await page.locator('textarea').fill('Hello world');
  await page.getByRole('button', { name: 'Send' }).tap();
  await expect(page.getByRole('log').getByText('Hello world')).toBeVisible();
  await expect(page.locator('textarea')).toHaveValue('');
});

test('ReorderList moves items by tap', async ({ page }) => {
  await openScene(page, 'reorder-list');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Move down' }).first().tap();
  await expect(log(page)).toHaveText('b,a,c');
});

test('ColorWell picks a swatch', async ({ page }) => {
  await openScene(page, 'color-well');
  await expectNoSpill(page);
  await page.getByRole('button', { name: /Choose color|Theme color/ }).tap();
  await page.getByRole('radio', { name: '#FF3B30' }).tap();
  await expect(log(page)).toHaveText('#FF3B30');
});

test('Fab opens menu and selects an item', async ({ page }) => {
  await openScene(page, 'fab');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Create' }).tap();
  await page.getByRole('menuitem', { name: 'New note' }).tap();
  await expect(log(page)).toHaveText('note');
});

test('Tip runs action and dismisses', async ({ page }) => {
  await openScene(page, 'tip');
  await expectNoSpill(page);
  await page.getByRole('button', { name: 'Got it' }).tap();
  await page.getByRole('button', { name: 'Close' }).tap();
  await expect(log(page)).toHaveText('got-it');
});

test('ListIndex selects letter on tap', async ({ page }) => {
  await openScene(page, 'list-index');
  await expectNoSpill(page);
  await page.getByText('C', { exact: true }).tap();
  await expect(page.getByText('Active: c')).toBeVisible();
});

test('Sheet opens with detents and cycles via grabber tap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScene(page, 'sheet');
  await page.getByRole('button', { name: 'Open sheet' }).tap();
  await expect(page.getByText('Detent 0')).toBeVisible();
  await page.getByRole('button', { name: 'Height of the panel' }).tap();
  await expect(page.getByText('Detent 1')).toBeVisible();
});

test('DropdownMenu opens submenu in place and selects item', async ({ page }) => {
  await openScene(page, 'submenu');
  await page.getByRole('button', { name: 'Menu' }).tap();
  await page.getByRole('menuitem', { name: 'Share' }).tap();
  await page.getByRole('menuitem', { name: 'Copy link' }).tap();
  await expect(log(page)).toHaveText('copy-link');
});

test('Slider takes the place of a quick first tap, and reports it once', async ({ page }) => {
  await openScene(page, 'controls-extra');
  const track = page.locator(`.mk-${design}-slider__track`);
  const box = (await track.boundingBox())!;
  await track.tap({ position: { x: box.width * 0.25, y: box.height / 2 } });
  await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '25');
  await expect(log(page)).toHaveText('volume:25');
});

test('Slider reports the new value when a touch ends at once', async ({ page }) => {
  await openScene(page, 'controls-extra');
  // Start and end arrive together, before the page has drawn or passed the new value down.
  await page.locator(`.mk-${design}-slider__track`).evaluate((track) => {
    const box = track.getBoundingClientRect();
    const touch = new Touch({ identifier: 1, target: track, clientX: box.left + box.width * 0.75, clientY: box.top + box.height / 2 });
    const options = { bubbles: true, cancelable: true, changedTouches: [touch] };
    track.dispatchEvent(new TouchEvent('touchstart', { ...options, touches: [touch] }));
    track.dispatchEvent(new TouchEvent('touchend', { ...options, touches: [] }));
  });
  await expect(page.getByRole('slider', { name: 'Volume' })).toHaveAttribute('aria-valuenow', '75');
  await expect(log(page)).toHaveText('volume:75');
});

test('PinInput replaces a full cell, and NumberInput keeps its number when emptied', async ({ page }) => {
  await openScene(page, 'controls-extra');
  const cells = page.getByRole('group', { name: 'Code' }).locator('input');
  await cells.nth(0).fill('1');
  await cells.nth(0).fill('12');
  await expect(cells.nth(0)).toHaveValue('2');
  await expect(cells.nth(1)).toHaveValue('');
  const quantity = page.locator(`.mk-${design}-number-input__control input`);
  const before = await quantity.inputValue();
  await quantity.fill('');
  await quantity.blur();
  await page.getByRole('button', { name: 'Increase' }).tap();
  await expect(quantity).toHaveValue(String(Number(before) + 1));
});

test('Extra form, display, and navigation controls work', async ({ page }) => {
  await openScene(page, 'controls-extra');
  await expectNoSpill(page);
  await page.getByRole('radio', { name: 'Small' }).tap();
  await page.getByRole('button', { name: 'Increase' }).tap();
  await page.getByRole('button', { name: 'First section' }).tap();
  await expect(page.getByText('First details')).toBeVisible();
  await page.getByRole('button', { name: 'Next page' }).tap();
  await expect(log(page)).toContainText('page:2');
});
