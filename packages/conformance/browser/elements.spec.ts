import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}${query}`);
  await expect(page.locator('section')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');

test('controls work with mouse and keyboard', async ({ page }) => {
  await openScene(page, 'controls');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(log(page)).toHaveText('press|submit');
  const terms = page.getByRole('checkbox', { name: 'Accept terms' });
  await terms.click();
  await expect(terms).toBeChecked();
  await terms.press('Space');
  await expect(terms).not.toBeChecked();
  const alerts = page.getByRole('switch', { name: 'Alerts' });
  await expect(alerts).toBeChecked();
  await alerts.press('Space');
  await expect(alerts).not.toBeChecked();
  expect((await terms.boundingBox())!.width).toBeGreaterThanOrEqual(18);
  expect((await alerts.boundingBox())!.width).toBeGreaterThanOrEqual(36);
});

test('tabs follow the arrow keys', async ({ page }) => {
  await openScene(page, 'tabs');
  await page.getByRole('tab', { name: 'One' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Three' })).toBeFocused();
  await expect(page.getByText('Third panel')).toBeVisible();
  await expect(page.getByText('First panel')).toBeHidden();
});

test('dialog traps focus, locks the page and restores both', async ({ page }) => {
  await openScene(page, 'dialog');
  const trigger = page.getByRole('button', { name: 'Invite' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Invite a teammate' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await trigger.click();
  await page.mouse.click(20, 650);
  await expect(dialog).toBeHidden();
});

test('tooltip escapes clipping, describes its button and hides on Escape', async ({ page }) => {
  await openScene(page, 'tooltip');
  const copy = page.getByRole('button', { name: 'Copy' });
  await copy.hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  await expect(copy).toHaveAccessibleDescription('Copies the link');
  const box = (await tip.boundingBox())!;
  const seen = await page.evaluate(
    ([x, y]) => {
      const element = document.querySelector('[role="tooltip"]') as HTMLElement;
      element.style.pointerEvents = 'auto';
      return document.elementFromPoint(x!, y!) === element;
    },
    [box.x + box.width / 2, box.y + box.height / 2]
  );
  expect(seen).toBe(true);
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
});

for (const scene of ['controls', 'tabs', 'dialog', 'tooltip']) {
  for (const mode of ['light', 'dark']) {
    test(`axe finds no violations: ${scene}, ${mode}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openScene(page, scene, `&mode=${mode}`);
      if (scene === 'dialog') await page.locator('#open').click();
      if (scene === 'tooltip') await page.locator('button').first().hover();
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }
}
