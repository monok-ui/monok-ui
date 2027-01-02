import AxeBuilder from '@axe-core/playwright';
import { expect as within3s, test, type Page } from '@playwright/test';

/** A machine without a graphics card, as in CI, draws a few frames a second in WebKit. What takes 1 s elsewhere takes 5 s there. */
const expect = within3s.configure({ timeout: 10_000 });

/** What only a browser can tell: scrolling, focus, input methods, the clipboard and the size of things. */
for (const style of ['glass', 'island'] as const) {
  test.describe(style, () => {
    // The first page after the server starts compiles everything, and a whole answer is written in some tests.
    test.describe.configure({ timeout: 60_000 });
    const problems: string[] = [];
    const field = (page: Page) => page.getByRole('textbox', { name: 'Message', exact: true });
    const log = (page: Page) => page.getByRole('log');
    const left = (page: Page) => log(page).evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop));
    const open = async (page: Page, query = '') => {
      await page.goto(`react.html?style=${style}${query}`);
      await expect(field(page)).toBeVisible({ timeout: 25_000 });
      // Playwright's WebKit on Windows draws the first frame of a new window after about 3 s. Until then no transition runs.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    };

    test.beforeEach(({ page }) => {
      problems.length = 0;
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
      });
    });
    test.afterEach(() => expect(problems).toEqual([]));

    test('follows a growing answer, lets go and comes back', async ({ page }) => {
      await page.setViewportSize({ width: 900, height: 520 });
      await open(page, '&pace=0.4');
      await field(page).fill('Why are there two high tides a day?');
      await field(page).press('Enter');
      const stop = page.getByRole('button', { name: 'Stop' });
      await expect(stop).toBeVisible();
      // The answer gets to its code after about 2 s in Chrome and 3 s in WebKit.
      await expect(page.getByRole('group', { name: 'ts' })).toBeVisible({ timeout: 15_000 });
      await expect.poll(() => left(page)).toBeLessThan(40);

      await log(page).hover();
      await page.mouse.wheel(0, -150);
      const back = page.getByRole('button', { name: 'Go to the latest message' });
      await expect(back).toBeVisible();
      await page.waitForTimeout(200);
      const top = await log(page).evaluate((el) => el.scrollTop);
      await page.waitForTimeout(400);
      expect(await log(page).evaluate((el) => el.scrollTop)).toBe(top);

      await back.click();
      await expect(stop).toBeHidden({ timeout: 20_000 });
      await expect.poll(() => left(page)).toBeLessThan(2);
      await expect(back).toBeHidden();
    });

    test('runs an agent with the keyboard alone', async ({ page }) => {
      await open(page, '&pace=0.1');
      await page.getByRole('button', { name: 'Plan a walk on the beach for Saturday' }).press('Enter');
      const allow = page.getByRole('button', { name: 'Allow', exact: true });
      await expect(allow).toBeVisible();
      await expect(page.getByText('"North Beach"')).toBeVisible();
      await allow.focus();
      await page.keyboard.press('Enter');
      const call = page.getByRole('button', { name: /Look up the tides/ });
      await expect(call).toBeFocused();
      await expect(call).toContainText('Done');
      await page.keyboard.press('Enter');
      await expect(page.getByText('"16:42"')).toBeVisible();
      await page.keyboard.press('Enter');
      await expect(page.getByText('"16:42"')).toBeHidden();

      const reasoning = page.getByRole('button', { name: /^Thought/ });
      await expect(reasoning).toHaveAttribute('aria-expanded', 'false', { timeout: 10_000 });
      // What is folded away is out of reach for Tab.
      await expect(page.getByRole('button', { name: /sources/ })).toBeVisible({ timeout: 20_000 });
      await reasoning.focus();
      await page.keyboard.press('Tab');
      await expect(call).toBeFocused();
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement!.closest('[role="group"]')?.getAttribute('aria-label') ?? document.activeElement!.textContent)).not.toBe('json');
    });

    test('goes on, writes again and steps through the answers', async ({ page }) => {
      await open(page, '&scene=long&pace=0.05');
      await expect(page.getByText('Answer 1 of 2')).toHaveCount(1);
      const first = page.getByRole('article', { name: 'Assistant' }).first();
      await first.hover();
      // With the keyboard: Safari does not focus a button that is clicked.
      await first.getByRole('button', { name: 'Next answer' }).press('Enter');
      await expect(first.getByText('Saturday, 15:00.')).toBeVisible();
      await expect(first.getByRole('button', { name: 'Next answer' })).toBeFocused();
      await first.getByRole('button', { name: 'Write it again' }).click();
      await expect(first.getByText('Answer 3 of 3')).toHaveCount(1);
    });

    test('leaves Enter to an input method', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'Only Chromium lets a test compose text.');
      await open(page);
      await field(page).focus();
      const session = await page.context().newCDPSession(page);
      await session.send('Input.imeSetComposition', { text: 'ni hao', selectionStart: 6, selectionEnd: 6 });
      await session.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 229 });
      await expect(field(page)).toHaveValue('ni hao');
      await expect(page.getByRole('article')).toHaveCount(0);
      await session.send('Input.insertText', { text: '你好' });
      await expect(field(page)).toHaveValue('你好');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('article', { name: 'You' })).toContainText('你好');
    });

    test('takes a picture from the clipboard and a file that is dropped', async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium', 'Only Chromium lets a test fill the clipboard.');
      await open(page);
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.evaluate(async () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 40, height: 40 });
        canvas.getContext('2d')!.fillRect(0, 0, 40, 40);
        const blob = await new Promise<Blob>((resolve) => canvas.toBlob((made) => resolve(made!)));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      });
      await field(page).focus();
      await page.keyboard.press('ControlOrMeta+V');
      const files = page.getByRole('list', { name: 'Attached files' });
      await expect(files.getByRole('listitem')).toHaveCount(1);
      await expect.poll(() => files.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(40);

      const data = await page.evaluateHandle(() => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(['x'], 'a-very-long-name-that-does-not-fit-into-the-chip.pdf', { type: 'application/pdf' }));
        return transfer;
      });
      await field(page).dispatchEvent('dragenter', { dataTransfer: data });
      await expect(page.getByText('Drop files here')).toBeVisible();
      await field(page).dispatchEvent('drop', { dataTransfer: data });
      await expect(files.getByRole('listitem')).toHaveCount(2);
      await expect(page.getByText('Drop files here')).toBeHidden();
    });

    test('grows with the text and then scrolls', async ({ page }) => {
      await open(page);
      const height = () => field(page).evaluate((el) => el.clientHeight);
      const one = await height();
      await field(page).fill('a\nb\nc');
      expect(await height()).toBeGreaterThan(one + 30);
      await field(page).fill('a\n'.repeat(40));
      const most = await height();
      expect(most).toBeLessThan(260);
      expect(await field(page).evaluate((el) => el.scrollHeight)).toBeGreaterThan(most);
      await field(page).fill('');
      expect(await height()).toBe(one);
    });

    for (const dir of ['ltr', 'rtl']) {
      test(`fits a narrow screen, ${dir}`, async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await open(page, `&scene=long&dir=${dir}`);
        for (const button of await page.getByRole('button', { name: /sources|^Thought|Look up/ }).all()) await button.click();
        await page.waitForTimeout(400);
        const wide = await page.evaluate(() => {
          const room = document.documentElement.clientWidth;
          const scrolls = (el: Element) => {
            for (let at = el.parentElement; at; at = at.parentElement) if (at.getAttribute('role') !== 'log' && /auto|scroll|hidden|clip/.test(getComputedStyle(at).overflowX)) return true;
            return false;
          };
          return [...document.querySelectorAll('[role="log"] *')]
            .filter((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !scrolls(el))
            .filter((el) => el.getBoundingClientRect().right > room + 1 || el.getBoundingClientRect().left < -1)
            .map((el) => el.outerHTML.slice(0, 120));
        });
        expect(wide).toEqual([]);
      });
    }

    test('scrolls the messages and never the page', async ({ page }) => {
      await open(page, '&scene=long');
      const extra = () => page.evaluate(() => document.scrollingElement!.scrollHeight - document.scrollingElement!.clientHeight);
      expect(await log(page).evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(200);
      expect(await extra()).toBe(0);
      for (const button of await page.getByRole('button', { name: /sources|^Thought|Look up/ }).all()) await button.click();
      await page.waitForTimeout(400);
      expect(await extra()).toBe(0);
    });

    test('keeps numbers and English text in order from right to left', async ({ page }) => {
      await open(page, '&scene=long&dir=rtl');
      // Where the first and the last character are drawn, not how the text is stored.
      const inOrder = (part: string) =>
        page.locator(`.mk-${style}-${part}`).first().evaluate((el) => {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          const texts: Text[] = [];
          while (walker.nextNode()) if (walker.currentNode.textContent!.trim()) texts.push(walker.currentNode as Text);
          const left = (node: Text, at: number) => {
            const range = document.createRange();
            range.setStart(node, at);
            range.setEnd(node, at + 1);
            return range.getBoundingClientRect().left;
          };
          const last = texts.at(-1)!;
          return left(texts[0]!, 0) < left(last, last.length - 1);
        });
      expect(await inOrder('message-actions-count')).toBe(true);
      expect(await inOrder('sources-label')).toBe(true);
    });

    for (const mode of ['light', 'dark']) {
      test(`has no accessibility errors, ${mode}`, async ({ page }) => {
        await open(page, `&scene=long&mode=${mode}`);
        for (const button of await page.getByRole('button', { name: /sources|^Thought|Look up/ }).all()) await button.click();
        await page.waitForTimeout(500);
        // Colors stay those of the style, see AGENTS.md.
        const { violations } = await new AxeBuilder({ page }).disableRules(['color-contrast', 'page-has-heading-one', 'landmark-one-main', 'region']).analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html.slice(0, 160)).join(' | ')}`)).toEqual([]);
      });
    }

    test('keeps still when less motion is asked for', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, '&pace=0.3');
      await field(page).fill('Plan a walk');
      await field(page).press('Enter');
      await expect(page.getByRole('button', { name: 'Thinking' })).toBeVisible();
      const moving = await page.evaluate(() =>
        document.getAnimations().filter((one) => one.playState === 'running' && (one.effect as KeyframeEffect).getKeyframes().some((frame) => 'transform' in frame || 'translate' in frame || 'rotate' in frame || 'scale' in frame)).map((one) => (one as CSSAnimation).animationName)
      );
      expect(moving).toEqual([]);
    });
  });
}
