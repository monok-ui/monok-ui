import { expect, test, type Locator, type Page } from '@playwright/test';

const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`/#/pages/index/index?scene=${scene}&design=${design}${query}`);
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

/* The shapes of TabBar. The same checks for the web are in tab-bars.spec.ts. */

const tabBarShapes = ['line', 'swap', 'expand', 'curve', 'pill', 'notch', 'bump'];
const tabBar = (page: Page, name: string) => page.getByRole('navigation', { name, exact: true });
const tabBarPart = (within: Locator, name: string) => within.locator(`.mk-${design}-tab-bar__${name}`);
const boxOf = async (locator: Locator) => (await locator.boundingBox())!;
/** How far the middle of what is drawn as `::before` is from the middle of another part. */
async function gapBetween(drawn: Locator, target: Locator): Promise<number> {
  const at = await drawn.evaluate((element) => {
    const style = getComputedStyle(element, '::before');
    const moved = style.transform === 'none' ? 0 : new DOMMatrix(style.transform).m41;
    return element.getBoundingClientRect().left + parseFloat(style.left) + parseFloat(style.width) / 2 + moved;
  });
  const { x, width } = await boxOf(target);
  return Math.abs(at - x - width / 2);
}

test('TabBar moves to the pressed tab in every shape, and its middle button is not a tab', async ({ page }) => {
  await openScene(page, 'tab-bars');
  await expectNoSpill(page);
  for (const shape of tabBarShapes) {
    const tab = tabBar(page, shape).getByRole('tab', { name: 'Search' });
    await tab.tap();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await tab.tap();
  }
  for (const shape of ['notch', 'bump']) {
    await tabBar(page, shape).getByRole('button', { name: 'Create' }).tap();
    await expect(tabBar(page, shape).getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
    await expect(tabBarPart(tabBar(page, shape), 'bar').locator('[role]')).toHaveText(['Home', 'Search', 'Create', /Inbox/, '99+', /Profile/, '']);
  }
  await expect(tabBar(page, 'pill').getByRole('button')).toHaveCount(0);
  await expect(log(page)).toHaveText([...tabBarShapes.map((shape) => `${shape}:search|again:search`), 'notch:create', 'bump:create'].join('|'));
});

for (const dir of ['ltr', 'rtl']) {
  test(`TabBar has its mark and its shape at the chosen tab, ${dir}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'tab-bars', `&dir=${dir}`);
    for (const floating of [false, true]) {
      if (floating) await page.getByRole('button', { name: 'Float' }).tap();
      for (const name of ['Home', 'Profile']) {
        for (const shape of ['line', 'pill', 'curve']) {
          const tab = tabBar(page, shape).getByRole('tab', { name });
          await tab.tap();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          for (const part of shape === 'curve' ? ['mark', 'surface'] : ['mark']) {
            expect(await gapBetween(tabBarPart(tabBar(page, shape), part), tabBarPart(tab, 'icon')), `${shape} ${part} ${name}`).toBeLessThan(1);
          }
        }
      }
      for (const shape of ['notch', 'bump']) {
        expect(await gapBetween(tabBarPart(tabBar(page, shape), 'surface'), tabBarPart(tabBar(page, shape), 'disc')), shape).toBeLessThan(1);
      }
    }
  });
}

test('TabBar badges have a name and a limit', async ({ page }) => {
  await openScene(page, 'tab-bars');
  const inbox = tabBar(page, 'pill').getByRole('tab', { name: 'Inbox 120 unread' });
  await expect(tabBarPart(inbox, 'badge')).toHaveText('99+');
  await expect(tabBar(page, 'pill').getByRole('tab', { name: 'Profile Updated' })).toBeVisible();
});

test('the badge of a text-only TabBar sits beside its label', async ({ page }) => {
  await openScene(page, 'tab-bar');
  const alerts = page.getByRole('tab', { name: 'Alerts' });
  const [tab, label, badge] = [
    await boxOf(alerts),
    await boxOf(tabBarPart(alerts, 'label')),
    await boxOf(tabBarPart(alerts, 'badge')),
  ];
  expect(badge.y).toBeGreaterThanOrEqual(tab.y);
  expect(badge.y + badge.height).toBeLessThanOrEqual(tab.y + tab.height);
  expect(badge.x).toBeGreaterThanOrEqual(label.x + label.width);
});

test('the badge of an iconed TabBar lies at the top of its tab', async ({ page }) => {
  await openScene(page, 'tab-bar-fixed');
  const inbox = page.getByRole('tab', { name: 'Inbox 120 unread' });
  const [iconTab, iconBadge] = [await boxOf(inbox), await boxOf(tabBarPart(inbox, 'badge'))];
  expect(iconBadge.y).toBeGreaterThanOrEqual(iconTab.y);
  expect(iconBadge.y + iconBadge.height).toBeLessThan(iconTab.y + iconTab.height / 2);
});

test('TabBar fits a narrow phone, with its action beside it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScene(page, 'tab-bars');
  for (const floating of [false, true]) {
    if (floating) await page.getByRole('button', { name: 'Float' }).tap();
    await expectNoSpill(page);
    for (const shape of tabBarShapes) {
      for (const tab of await tabBar(page, shape).getByRole('tab').all()) {
        const { width, height } = await boxOf(tab);
        expect(Math.min(width, height), shape).toBeGreaterThanOrEqual(36);
      }
    }
    const [bar, action] = [await boxOf(tabBarPart(tabBar(page, 'pill'), 'bar')), await boxOf(tabBarPart(tabBar(page, 'pill'), 'action'))];
    expect(action.y).toBe(bar.y);
    expect(action.x).toBeGreaterThanOrEqual(bar.x + bar.width);
  }
});

for (const [scene, gap] of [['tab-bar-fixed', 20], ['tab-bar-fixed-notch', 0], ['tab-bar-fixed-floating', 20]] as const) {
  test(`a fixed TabBar can be pressed at the bottom of the screen: ${scene}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, scene);
    const nav = tabBar(page, 'Primary');
    const { x, y, height } = await boxOf(nav);
    expect(Math.round(y + height)).toBe(page.viewportSize()!.height - gap);
    await nav.getByRole('tab', { name: 'Search' }).tap();
    await expect(nav.getByRole('tab', { name: 'Search' })).toHaveAttribute('aria-selected', 'true');
    if (scene !== 'tab-bar-fixed') {
      await nav.getByRole('button', { name: 'Create' }).tap();
      await expect(log(page)).toHaveText('create');
      // Beside the button, a press goes to the page.
      const label = await page.evaluate(([left, top]) => document.elementFromPoint(left!, top!)?.closest('[role="navigation"]')?.ariaLabel, [x + 60, y + 10]);
      expect(label).toBeUndefined();
    }
    await page.getByRole('button', { name: 'Scroll' }).tap();
    await expect(nav).toHaveClass(/mk-minimized/);
    if (gap === 0) await expect(nav).not.toBeInViewport();
    else await expect(nav).toBeInViewport();
  });
}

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
  await expect(page.getByTestId('changes')).toHaveText('1');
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

test('AlertDialog keeps the question open until its action works', async ({ page }) => {
  await openScene(page, 'alert-dialog');
  const dialog = page.getByRole('alertdialog', { name: 'Delete this project?' });
  await page.getByRole('button', { name: 'Delete project' }).tap();
  await expect(dialog).toBeVisible();
  await expectNoSpill(page);
  await page.touchscreen.tap(200, 20);
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel' }).tap();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: 'Delete project' }).tap();
  await dialog.getByRole('button', { name: 'Delete' }).tap();
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toHaveAttribute('aria-disabled', 'true');
  await expect(log(page)).toContainText('failed');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Delete' }).tap();
  await expect(dialog).toHaveCount(0);
  await expect(log(page)).toHaveText('true:|false:close-trigger|true:|confirm|failed|confirm|false:programmatic');
});

async function hold(page: Page, text: string, x = 60): Promise<void> {
  const box = (await page.getByText(text).boundingBox())!;
  const client = await page.context().newCDPSession(page);
  const touchPoints = [{ x: box.x + x, y: box.y + box.height / 2 }];
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await page.waitForTimeout(500);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test('ContextMenu opens on a long press, and not on a tap', async ({ page }) => {
  await openScene(page, 'context-menu');
  await page.getByText('Hold report.pdf').tap();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await hold(page, 'Hold nothing');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await hold(page, 'Hold report.pdf');
  await expect(page.getByRole('menu')).toBeVisible();
  await expectNoSpill(page);
  await page.getByRole('menuitem', { name: 'Share' }).tap();
  await page.getByRole('menuitem', { name: 'Copy link' }).tap();
  await expect(page.getByRole('menu')).toHaveCount(0);
  // It opens at the finger, also the second time.
  await hold(page, 'Hold report.pdf', 20);
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
  const place = async () => (await page.locator(`.mk-${design}-popup__panel`).boundingBox())!.x;
  const text = (await page.getByText('Hold report.pdf').boundingBox())!;
  await expect.poll(async () => Math.abs((await place()) - text.x - 20)).toBeLessThan(2);
  await page.touchscreen.tap(200, 500);
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(log(page)).toHaveText('tap|open:true|copy-link|open:false|open:true|open:false');
});

test('DatePicker picks a day, and leaves closed days alone', async ({ page }) => {
  // A forced tap does not wait for the sheet to slide in.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openScene(page, 'date-picker');
  await expect(page.getByRole('alert')).toHaveText('Choose a day');
  await page.getByRole('button', { name: /^End/ }).tap({ force: true });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const field = page.getByRole('button', { name: /^Start/ });
  await expect(field).toContainText('Jun 15, 2026');
  await field.tap();
  const calendar = page.getByRole('dialog', { name: 'Start' });
  await expect(calendar.getByText('June 2026')).toBeVisible();
  await expectNoSpill(page);
  await expect(calendar.getByRole('button', { name: 'Monday, June 15, 2026' })).toHaveAttribute('aria-pressed', 'true');
  for (const closed of ['Wednesday, June 17, 2026', 'Tuesday, June 9, 2026', 'Previous month']) {
    await calendar.getByRole('button', { name: closed }).tap({ force: true });
  }
  await expect(calendar.getByText('June 2026')).toBeVisible();
  await calendar.getByRole('button', { name: 'Next month' }).tap();
  await expect(calendar.getByText('July 2026')).toBeVisible();
  await calendar.getByRole('button', { name: 'Thursday, July 2, 2026' }).tap();
  await expect(calendar).toHaveCount(0);
  await expect(field).toContainText('Jul 2, 2026');
  await expect(log(page)).toHaveText('2026-07-02');
});

test('FileUpload adds, turns away and removes files', async ({ page }) => {
  await openScene(page, 'file-upload');
  const file = (name: string, size = 10) => ({ name, mimeType: 'text/plain', buffer: Buffer.alloc(size) });
  const pick = async (files: ReturnType<typeof file>[]) => {
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByRole('button', { name: 'Files, Choose files' }).tap(),
    ]);
    await chooser.setFiles(files);
  };
  await pick([file('a.txt'), file('big.txt', 2000)]);
  await expect(page.getByText('big.txt is too large')).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expectNoSpill(page);
  await pick([file('b.txt')]);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Files, Choose files' })).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', { name: 'Remove a.txt' }).tap();
  await expect(page.getByRole('listitem')).toHaveCount(1);
  await expect(log(page)).toHaveText('files:a.txt|no:size|files:a.txt+b.txt|files:b.txt');
});

test('Table sorts, selects, and shows when it is empty or loading', async ({ page }) => {
  await openScene(page, 'table');
  await expectNoSpill(page);
  const table = page.getByRole('table', { name: 'Team' });
  const names = table.locator(`.mk-${design}-table__body .mk-${design}-table__row`);
  await expect(names).toHaveText([/Cleo/, /Ada/, /Ben/]);
  await table.getByRole('button', { name: 'Name' }).tap();
  await expect(names).toHaveText([/Ada/, /Ben/, /Cleo/]);
  await expect(table.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
  await table.getByRole('checkbox', { name: 'Select row 2' }).tap();
  await expect(table.getByRole('checkbox', { name: 'Select all' })).toHaveAttribute('aria-checked', 'mixed');
  await table.getByRole('checkbox', { name: 'Select all' }).tap();
  await expect(names.locator('[aria-checked="true"]')).toHaveCount(3);
  await expect(log(page)).toHaveText('name:asc|keys:Ben|keys:Ada+Ben+Cleo');
  await expect(page.getByText('Nobody yet')).toBeVisible();
  await expect(page.getByText('Loading...')).toBeVisible();
});

test('Breadcrumb, EmptyState and Separator', async ({ page }) => {
  await openScene(page, 'structure');
  await expectNoSpill(page);
  await expect(page.getByRole('link')).toHaveText(['Home']);
  await page.getByRole('button', { name: 'Show 3 more items' }).tap();
  await expect(page.getByRole('link')).toHaveText(['Home', 'Teams', 'Design', 'Files']);
  await page.getByRole('link', { name: 'Design' }).tap();
  await expect(page.locator('[aria-current="page"]')).toHaveText('Report');
  await expect(page.getByRole('heading', { name: 'No projects' })).toBeVisible();
  await page.getByRole('button', { name: 'New project' }).tap();
  await expect(page.getByRole('separator')).toHaveCount(1);
  await expect(log(page)).toHaveText('2:Design|create');
});
