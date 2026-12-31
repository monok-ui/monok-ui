import { expect, test, type Locator, type Page } from '@playwright/test';

/** The shapes of TabBar. What the capsule does is in components.spec.ts, and so are the axe checks. */
const design = process.env.MONOK_DESIGN ?? 'solid';
const variants = ['line', 'pill', 'swap', 'expand', 'curve', 'notch', 'bump'] as const;

async function open(page: Page, query = ''): Promise<void> {
  await page.goto(`?scene=tabbars&design=${design}${query}`);
  await expect(bar(page, 'bump')).toBeVisible();
}

const bar = (page: Page, name: string) => page.getByRole('navigation', { name, exact: true });
const log = (page: Page) => page.getByTestId('log');
const part = (within: Locator, name: string) => within.locator(`[data-part="${name}"]`);
const box = async (locator: Locator) => (await locator.boundingBox())!;
const middle = async (locator: Locator) => {
  const { x, width } = await box(locator);
  return x + width / 2;
};
/** Where something drawn as `::before` has its middle, with its own transform left out. */
const drawnAt = (locator: Locator) =>
  locator.evaluate((element) => {
    const { left } = element.getBoundingClientRect();
    const style = getComputedStyle(element, '::before');
    const moved = style.transform === 'none' ? 0 : new DOMMatrix(style.transform).m41;
    return left + parseFloat(style.left) + parseFloat(style.width) / 2 + moved;
  });

for (const variant of variants) {
  test(`${variant} moves to the pressed tab`, async ({ page }) => {
    await open(page);
    const nav = bar(page, variant);
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveAttribute('data-value', 'home');
    await nav.getByRole('button', { name: 'Search' }).click();
    await expect(current).toHaveAttribute('data-value', 'search');
    await nav.getByRole('button', { name: 'Search' }).click();
    await expect(log(page)).toHaveText(`${variant}:search|again:search`);
  });
}

test('the button in the middle is not a tab', async ({ page }) => {
  await open(page);
  for (const variant of ['notch', 'bump']) {
    const nav = bar(page, variant);
    await nav.getByRole('button', { name: 'Create', exact: true }).click();
    await expect(nav.locator('[aria-current="page"]')).toHaveAttribute('data-value', 'home');
    await expect(nav.getByRole('button').nth(2)).toHaveAccessibleName('Create');
  }
  await expect(log(page)).toHaveText('notch:create|bump:create');
  await expect(bar(page, 'line').getByRole('button', { name: 'Create' })).toHaveCount(0);
});

test('an action lies beside the bar, and a floating bar does not come in like a popup', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  for (const query of ['&beside', '&beside&floating']) {
    await open(page, query);
    for (const variant of ['line', 'pill', 'swap', 'expand', 'curve']) {
      const nav = bar(page, variant);
      const [tabs, action] = [await box(part(nav, 'bar')), await box(part(nav, 'action'))];
      expect(action.y, variant).toBe(tabs.y);
      expect(action.x, variant).toBeGreaterThanOrEqual(tabs.x + tabs.width);
      expect(await nav.evaluate((element) => getComputedStyle(element).animationName), variant).toBe('none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('badges have a name and a limit', async ({ page }) => {
  await open(page);
  const nav = bar(page, 'pill');
  await expect(nav.getByRole('button', { name: 'Inbox 120 unread' })).toContainText('99+');
  await expect(nav.getByRole('button', { name: 'Profile Updated' })).toBeVisible();
});

for (const dir of ['ltr', 'rtl']) {
  test(`the mark and the shape are at the chosen tab, ${dir}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const at of ['home', 'inbox', 'me']) {
      for (const floating of ['', '&floating']) {
        await open(page, `&dir=${dir}&at=${at}${floating}`);
        for (const variant of ['line', 'pill', 'curve']) {
          const nav = bar(page, variant);
          const icon = await middle(part(nav.locator('[aria-current="page"]'), 'icon'));
          expect(Math.abs((await drawnAt(part(nav, 'mark'))) - icon), `${variant} mark ${at}`).toBeLessThan(1);
          if (variant === 'curve') expect(Math.abs((await drawnAt(part(nav, 'surface'))) - icon), `dip ${at}`).toBeLessThan(1);
        }
      }
    }
    for (const variant of ['notch', 'bump']) {
      const nav = bar(page, variant);
      expect(Math.abs((await drawnAt(part(nav, 'surface'))) - (await middle(part(nav, 'disc')))), variant).toBeLessThan(1);
    }
  });
}

test('every shape fits a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const query of ['&at=inbox', '&at=inbox&floating']) {
    await open(page, query);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    for (const variant of variants) {
      for (const button of await bar(page, variant).getByRole('button').all()) {
        const { width, height } = await box(button);
        expect(Math.min(width, height), variant).toBeGreaterThanOrEqual(36);
      }
    }
    const wide = bar(page, 'expand').locator('[aria-current="page"]');
    const [badge, label] = [await box(part(wide, 'badge')), await box(part(wide, 'label'))];
    expect(label.x).toBeGreaterThanOrEqual(badge.x + badge.width);
    expect(await part(wide, 'label').evaluate((text) => text.scrollWidth <= text.clientWidth + 1)).toBe(true);
  }
});

test('shows where the focus is', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.keyboard.press('Tab');
  for (const variant of variants) {
    for (const button of await bar(page, variant).getByRole('button').all()) {
      await button.focus();
      const ringed = await button.evaluate((element) => {
        const inner = (name: string) => element.querySelector(`[data-part="${name}"]`);
        const drawn: Array<[Element | null, string?]> = [[element], [element, '::before'], [inner('disc')], [inner('icon'), '::before']];
        return drawn.some(([target, pseudo]) => {
          if (!target) return false;
          const { outlineStyle, outlineWidth, content } = getComputedStyle(target, pseudo);
          return outlineStyle === 'solid' && outlineWidth === '2px' && (!pseudo || content !== 'none');
        });
      });
      expect(ringed, `${variant} ${await button.textContent()}`).toBe(true);
    }
  }
});

test('a fixed bar lies at the edge, lets the page be pressed beside its button, and leaves while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const hit = (x: number, y: number) =>
    page.evaluate(([left, top]) => Boolean(document.elementFromPoint(left!, top!)?.closest('nav[aria-label="fixed"]')), [x, y]);
  for (const [query, gap] of [['&fixed', 0], ['&fixed&floating', 20]] as const) {
    await open(page, query);
    const nav = bar(page, 'fixed');
    const { x, y, width, height } = await box(nav);
    expect(Math.round(y + height)).toBe(700 - gap);
    expect(await hit(x + width / 2, y + 10)).toBe(true);
    expect(await hit(x + 60, y + height - 10)).toBe(true);
    expect(await hit(x + 60, y + 10)).toBe(false);
    // With the wheel, because WebKit does not always fire `scroll` after `scrollTo()`.
    await page.mouse.move(100, 200);
    await page.mouse.wheel(0, 300);
    await expect(nav).toHaveAttribute('data-minimized', '');
    if (gap === 0) await expect(nav).not.toBeInViewport();
    await page.mouse.wheel(0, -300);
    await expect(nav).toBeInViewport();
  }
});

test('forced colors keep the chosen tab visible', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colors.');
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await open(page);
  const found = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.cssText = 'forced-color-adjust: none; background: Highlight; color: HighlightText';
    const { backgroundColor, color } = getComputedStyle(probe);
    const style = (variant: string, name: string, pseudo?: string) =>
      getComputedStyle(document.querySelector(`nav[aria-label="${variant}"] [data-part="${name}"]${name === 'icon' ? '[data-active="true"]' : ''}`)!, pseudo);
    return [
      ...['line', 'pill', 'curve'].map((variant) => style(variant, 'mark', '::before').backgroundColor === backgroundColor),
      ...['pill', 'curve', 'expand'].map((variant) => style(variant, 'icon').color === color),
      ...['notch', 'bump'].map((variant) => style(variant, 'disc').backgroundColor === backgroundColor),
    ];
  });
  expect(found).toEqual(Array(8).fill(true));
});
