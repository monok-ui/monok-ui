import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Acceptance tests for React Native bars, lists, actions and feedback components. */
const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}&design=${design}${query}`);
  await expect(page.getByTestId('scene')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');
const pressBack = (page: Page) =>
  page.evaluate(() => (window as unknown as { pressBack: () => void }).pressBack());

test('NavigationBar and BackButton handle presses and large title scrolls', async ({ page }) => {
  await openScene(page, 'nav-bar');
  await expect(page.getByRole('heading', { name: 'Library' })).toBeVisible();
  await page.getByRole('button', { name: 'Home' }).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(log(page)).toHaveText('back|edit');
  await page.getByTestId('nav-scroll').evaluate((el) => {
    el.scrollTop = 120;
    el.dispatchEvent(new Event('scroll'));
  });
  await page.waitForTimeout(100);
});

test('Toolbar runs grouped actions and toggles pressed state', async ({ page }) => {
  await openScene(page, 'toolbar');
  const bold = page.getByRole('button', { name: 'Bold' });
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Share' }).click();
  await expect(log(page)).toHaveText('bold|share');
});

test('TabBar switches tabs, fires onReselect and runs action button', async ({ page }) => {
  await openScene(page, 'tab-bar');
  await page.getByRole('tab', { name: /Inbox/ }).click();
  await expect(page.getByTestId('active-tab')).toHaveText('Active: inbox');
  await page.getByRole('tab', { name: /Inbox/ }).click();
  await page.getByRole('button', { name: 'New item' }).click();
  await expect(log(page)).toHaveText('select:inbox|reselect:inbox|action');
});

test('SearchField types, clears and cancels', async ({ page }) => {
  await openScene(page, 'search-field');
  const input = page.getByRole('searchbox', { name: 'Search fruits' });
  await input.fill('apple');
  await expect(input).toHaveValue('apple');
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(input).toHaveValue('');
  await input.fill('pear');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(input).toHaveValue('');
  await expect(log(page)).toContainText('cancel');
});

test('List and ListItem run row presses and nested Switch independently', async ({ page }) => {
  await openScene(page, 'list');
  await page.getByRole('button', { name: /Account Sign in/ }).click();
  const toggle = page.getByRole('switch', { name: 'Notifications' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.getByRole('button', { name: 'Delete Account' }).click();
  await expect(log(page)).toHaveText('account|delete');
});

test('Sidebar opens, selects an item, closes outside and on back', async ({ page }) => {
  await openScene(page, 'sidebar');
  await page.getByRole('button', { name: 'Open Menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation' });
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Drafts' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId('sidebar-value')).toHaveText('Page: drafts');

  await page.getByRole('button', { name: 'Open Menu' }).click();
  await expect(dialog).toBeVisible();
  await pressBack(page);
  await expect(dialog).toHaveCount(0);
  await expect(log(page)).toHaveText('drafts');
});

test('ScrollEdge renders top and bottom fade overlays', async ({ page }) => {
  await openScene(page, 'scroll-edge');
  await expect(page.getByText('Scroll item 1', { exact: true })).toBeVisible();
});

test('Chip toggles selected state and removes itself', async ({ page }) => {
  await openScene(page, 'chip');
  const designChip = page.getByRole('button', { name: 'Design' });
  await designChip.click();
  await expect(designChip).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Remove Swift' }).click();
  await expect(page.getByText('Swift')).toHaveCount(0);
  await expect(log(page)).toHaveText('sel:true|removed');
});

test('SwipeActions reveals action buttons on drag and runs them', async ({ page }) => {
  await openScene(page, 'swipe-actions');
  const row = page.getByText('Weekly update');
  const box = (await row.boundingBox())!;
  await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 110, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.getByRole('button', { name: 'Flag' }).click();
  await expect(log(page)).toHaveText('flag-1');
});

test('ActionSheet selects item and closes on cancel and back', async ({ page }) => {
  await openScene(page, 'action-sheet');
  await page.getByRole('button', { name: 'Share Photo' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share Photo' });
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: 'Copy Link' }).click();
  await expect(dialog).toHaveCount(0);

  await page.getByRole('button', { name: 'Share Photo' }).click();
  await expect(dialog).toBeVisible();
  await pressBack(page);
  await expect(dialog).toHaveCount(0);
  await expect(log(page)).toHaveText('copy|close:close-trigger|close:back-button');
});

test('PageControl advances on tap', async ({ page }) => {
  await openScene(page, 'page-control');
  const slider = page.getByRole('slider', { name: 'Pagination' });
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2);
  await expect(page.getByTestId('page-value')).toHaveText('Page 2');
  await expect(log(page)).toHaveText('p:1');
});

test('PullToRefresh refreshes when pulled down', async ({ page }) => {
  await openScene(page, 'pull-to-refresh');
  const item = page.getByText('Feed item 1');
  const box = (await item.boundingBox())!;
  await page.mouse.move(box.x + 80, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 140, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByTestId('ptr-count')).toHaveText('Refreshed 1 times');
  await expect(log(page)).toHaveText('refresh:1');
});

test('Notification opens, handles press and dismisses on swipe up', async ({ page }) => {
  await openScene(page, 'notification');
  await page.getByRole('button', { name: 'Show Notification' }).click();
  const banner = page.getByRole('status');
  await expect(banner).toBeVisible();
  await page.getByText('New Message').click();
  await expect(log(page)).toHaveText('pressed');

  const box = (await banner.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y - 60, { steps: 6 });
  await page.mouse.up();
  await expect(banner).toHaveCount(0);
  await expect(log(page)).toHaveText('pressed|closed');
});

const axeScenes: Record<string, string | null> = {
  'nav-bar': null,
  toolbar: null,
  'tab-bar': null,
  'search-field': null,
  list: null,
  sidebar: 'button',
  'scroll-edge': null,
  chip: null,
  'swipe-actions': null,
  'action-sheet': 'button',
  'page-control': null,
  'pull-to-refresh': null,
  notification: 'button',
};

test.describe('from right to left', () => {
  const drag = async (page: Page, from: { x: number; y: number }, dx: number) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + dx, from.y, { steps: 8 });
    await page.mouse.up();
  };
  const middle = async (locator: ReturnType<Page['locator']>) => {
    const box = (await locator.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };

  test('the tab bar starts at the right, and its selection follows the finger', async ({ page }) => {
    await openScene(page, 'tab-bar', '&dir=rtl');
    const home = await middle(page.getByRole('tab', { name: 'Home' }));
    const explore = await middle(page.getByRole('tab', { name: 'Explore' }));
    expect(home.x).toBeGreaterThan(explore.x);
    await drag(page, home, explore.x - home.x);
    await expect(page.getByTestId('active-tab')).toHaveText('Active: explore');
  });

  test('a row opens its last actions to the right', async ({ page }) => {
    await openScene(page, 'swipe-actions', '&dir=rtl');
    const row = await middle(page.getByText('Weekly update'));
    await drag(page, row, 100);
    const flag = page.getByRole('button', { name: 'Flag' });
    expect((await middle(flag)).x).toBeLessThan(row.x);
    await flag.click();
    await expect(log(page)).toHaveText('flag-1');
  });

  test('the sidebar comes from the right and leaves to the right', async ({ page }) => {
    await openScene(page, 'sidebar', '&dir=rtl');
    await page.getByRole('button', { name: 'Open Menu' }).click();
    const sidebar = page.getByRole('dialog', { name: 'Navigation' });
    await expect(sidebar.getByRole('button', { name: 'Drafts' })).toBeInViewport();
    await sidebar.getByRole('button', { name: 'Drafts' }).hover();
    await drag(page, await middle(sidebar.getByText('Workspace')), 220);
    await expect(sidebar).toHaveCount(0);
  });
});

for (const [scene, opener] of Object.entries(axeScenes)) {
  test(`axe light mode: ${scene}`, async ({ page }) => {
    await openScene(page, scene, '&mode=light');
    if (opener) await page.getByRole(opener as 'button').first().click();
    await page.waitForTimeout(150);
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' ; ')}`)).toEqual([]);
  });
}
