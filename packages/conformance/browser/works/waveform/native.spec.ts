import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const mode of ['light', 'dark'] as const) {
  test(`Waveform renders as adjustable slider and passes axe in ${mode} mode`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`?mode=${mode}&tone=azure`);
    await expect(page.getByTestId('wave')).toHaveAttribute('role', 'slider');
    const { violations } = await new AxeBuilder({ page })
      .include('[data-testid="content"]')
      .disableRules(['landmark-one-main', 'page-has-heading-one', 'region'])
      .analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
