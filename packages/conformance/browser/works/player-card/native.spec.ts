import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const mode of ['light', 'dark'] as const) {
  test(`PlayerCard toggles play/pause and passes axe in ${mode} mode`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`?mode=${mode}&tone=azure`);
    await page.getByRole('button', { name: 'Play' }).click();
    await expect(page.getByTestId('state')).toHaveText('playing');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-testid="content"]')
      .disableRules(['landmark-one-main', 'page-has-heading-one', 'region'])
      .analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('PlayerCard hides slider in compact overlay layout', async ({ page }) => {
  await page.goto('?mode=dark&width=220');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await expect(page.getByRole('slider')).toHaveCount(0);
});
