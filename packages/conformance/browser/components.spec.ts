import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** `MONOK_DESIGN=glass` runs the suite in the Liquid Glass design. */
const design = process.env.MONOK_DESIGN ?? 'solid';

async function openScene(page: Page, scene: string, query = ''): Promise<void> {
  await page.goto(`?scene=${scene}&design=${design}${query}`);
  await expect(page.locator('section')).toBeVisible();
}

const log = (page: Page) => page.getByTestId('log');

test.describe('Button', () => {
  test('forwards ref, type, aria-label and onClick', async ({ page }) => {
    await openScene(page, 'button');
    await page.getByRole('button', { name: 'Send form' }).click();
    await expect(log(page)).toHaveText('click|submit');
    await page.getByRole('button', { name: 'Read ref' }).click();
    await expect(log(page)).toHaveText('click|submit|BUTTON');
    await expect(page.getByRole('button', { name: 'Off' })).toBeDisabled();
  });

  test('shows progress without losing focus or width', async ({ page }) => {
    await openScene(page, 'button');
    const save = page.getByRole('button', { name: 'Save' });
    const before = await save.boundingBox();
    // Safari does not focus a clicked button, so start from the keyboard.
    await save.focus();
    await page.keyboard.press('Enter');
    const busy = page.locator('button[aria-busy="true"]');
    await expect(busy).toBeFocused();
    expect((await busy.boundingBox())!.width).toBeCloseTo(before!.width, 0);
    // "Saved" shows only briefly, so the page reads everything at once. White text needs the green
    // behind it, whatever the variant. Designs paint it as a color or a gradient.
    await page.waitForFunction(
      () => {
        const saved = document.querySelector('[data-scope="button"][data-state="completed"]');
        if (!saved?.textContent?.includes('Saved')) return false;
        const { backgroundColor, backgroundImage, color } = getComputedStyle(saved);
        return color === 'rgb(255, 255, 255)' && (backgroundImage !== 'none' || backgroundColor !== 'rgba(0, 0, 0, 0)');
      },
      undefined,
      // By time, because WebKit without a window draws few frames.
      { polling: 50 }
    );
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
  });
});

test.describe('Input', () => {
  test('works uncontrolled through ref and native events', async ({ page }) => {
    await openScene(page, 'input');
    const email = page.getByLabel('Email');
    await email.fill('a@b.co');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(email).toHaveValue('');
    await expect(email).toBeFocused();
    await page.getByRole('button', { name: 'Set through ref' }).click();
    await expect(email).toHaveValue('set@by.ref');
    await expect(log(page)).toHaveText('change:a@b.co|blur|change:|blur');
  });

  test('keeps controlled values and links error text', async ({ page }) => {
    await openScene(page, 'input');
    await page.getByLabel('Code').press('End');
    await page.getByLabel('Code').pressSequentially('d');
    await expect(page.getByLabel('Code')).toHaveValue('ABCD');
    await expect(page.getByLabel('Broken')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByLabel('Broken')).toHaveAccessibleDescription('Enter a name');
  });
});

test.describe('Checkbox and Switch', () => {
  test('submit, validate and reset with the form', async ({ page }) => {
    await openScene(page, 'toggles');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(log(page)).toHaveText('');
    await page.getByText('Accept terms').click();
    await expect(page.getByRole('checkbox', { name: 'Accept terms' })).toBeChecked();
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(log(page)).toHaveText('terms=on&alerts=on');
    await page.getByRole('switch', { name: 'Alerts' }).press('Space');
    await expect(page.getByRole('switch', { name: 'Alerts' })).not.toBeChecked();
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(page.getByRole('switch', { name: 'Alerts' })).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Accept terms' })).not.toBeChecked();
    // The real inputs behind the controls must agree, or the next submit sends old values.
    await expect(page.locator('input[name="alerts"]')).toBeChecked();
    await expect(page.locator('input[name="terms"]')).not.toBeChecked();
  });
});

test.describe('Textarea', () => {
  test('grows with its text, counts it, and links its texts', async ({ page }) => {
    await openScene(page, 'fields');
    const note = page.getByRole('textbox', { name: 'Note' });
    await expect(note).toHaveAccessibleDescription('For the kitchen 2 / 60');
    const height = async () => (await note.boundingBox())!.height;
    // Three lines of 21px and the padding, even with a single word in it.
    await expect.poll(height).toBeGreaterThan(75);
    const before = await height();
    await note.fill('one\ntwo\nthree\nfour\nfive\nsix');
    await expect(page.getByText('27 / 60')).toBeVisible();
    expect(await height()).toBeGreaterThan(before + 30);
    const reply = page.getByRole('textbox', { name: 'Reply' });
    await expect(reply).toHaveAttribute('aria-invalid', 'true');
    await expect(reply).toHaveAccessibleDescription('Write something');
  });

  test('fits its text again when it gets narrower', async ({ page }) => {
    await openScene(page, 'fields');
    const note = page.getByRole('textbox', { name: 'Note' });
    const height = async () => (await note.boundingBox())!.height;
    await note.fill('word word word word word word word word word word word word');
    const wide = await height();
    await page.setViewportSize({ width: 130, height: 700 });
    await expect.poll(height).toBeGreaterThan(wide + 20);
  });
});

test.describe('RadioGroup', () => {
  test('selects by row and by arrow key, and skips disabled options', async ({ page }) => {
    await openScene(page, 'fields');
    const plan = page.getByRole('radiogroup', { name: 'Plan' });
    await expect(plan.getByRole('radio', { checked: true })).toHaveCount(0);
    await plan.getByText('Free').click();
    await expect(plan.getByRole('radio', { name: 'Free' })).toBeChecked();
    await plan.getByRole('radio', { name: 'Free' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(plan.getByRole('radio', { name: 'Team' })).toBeChecked();
    await expect(plan.getByRole('radio', { name: 'Team' })).toHaveAccessibleDescription('Up to ten people');
    await page.keyboard.press('ArrowDown');
    await expect(plan.getByRole('radio', { name: 'Free' })).toBeChecked();
    await expect(log(page)).toHaveText('free|team|free');
  });

  test('stays on the value the app keeps', async ({ page }) => {
    await openScene(page, 'fields');
    const fixed = page.getByRole('radiogroup', { name: 'Fixed' });
    await fixed.getByText('Team').click();
    await expect(log(page)).toHaveText('fixed:team');
    await expect(fixed.getByRole('radio', { name: 'Free' })).toBeChecked();
    await expect(fixed.getByRole('radio', { name: 'Team' })).not.toBeChecked();
  });
});

test.describe('Slider', () => {
  test('moves by key and by press, and reports the end of a change', async ({ page }) => {
    await openScene(page, 'fields');
    const volume = page.getByRole('slider', { name: 'Volume' });
    await expect(volume).toHaveAttribute('aria-valuetext', '40%');
    await volume.focus();
    await page.keyboard.press('ArrowRight');
    await expect(volume).toHaveValue('45');
    await expect(page.getByText('45%')).toBeVisible();
    const box = (await volume.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, { steps: 5 });
    await expect(volume).toHaveValue('100');
    await expect(log(page)).not.toContainText('commit:100');
    await page.mouse.up();
    await expect(log(page)).toContainText('commit:100');
  });
});

test.describe('NumberInput', () => {
  test('steps, stops at its limits, and corrects what was typed', async ({ page }) => {
    await openScene(page, 'fields');
    const guests = page.getByRole('spinbutton', { name: 'Guests' });
    const group = guests.locator('..');
    await group.getByRole('button', { name: 'Increase' }).click();
    await expect(guests).toHaveValue('3');
    await expect(page.getByTestId('guests')).toHaveText('3');
    await guests.fill('99');
    await expect(page.getByTestId('guests')).toHaveText('3');
    await guests.blur();
    await expect(guests).toHaveValue('12');
    await expect(group.getByRole('button', { name: 'Increase' })).toBeDisabled();
    await guests.fill('abc');
    await guests.blur();
    await expect(guests).toHaveValue('12');
    await guests.press('Home');
    await expect(page.getByTestId('guests')).toHaveText('1');
  });

  test('corrects text that is typed and left before the next render', async ({ page }) => {
    await openScene(page, 'fields');
    const guests = page.getByRole('spinbutton', { name: 'Guests' });
    await expect(guests).toHaveValue('2');
    await guests.focus();
    await guests.evaluate((input: HTMLInputElement) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'abc');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.blur();
    });
    await expect(guests).toHaveValue('2');
  });

  test('has no rounding errors and submits a plain number', async ({ page }) => {
    await openScene(page, 'fields');
    const price = page.getByRole('spinbutton', { name: 'Price' });
    await expect(price).toHaveValue('0,1');
    await price.press('ArrowUp');
    await price.press('ArrowUp');
    await expect(price).toHaveValue('0,3');
    await page.getByText('Team').first().click();
    await price.fill('2,5');
    await price.press('Enter');
    await expect(log(page)).toHaveText('team|note=Hi&plan=team&volume=40&guests=2&price=2.5');
  });
});

test('fields validate and reset with the form', async ({ page }) => {
  await openScene(page, 'fields');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(log(page)).toHaveText('');
  await page.getByText('Team').first().click();
  await page.getByRole('textbox', { name: 'Note' }).fill('changed');
  await page.getByRole('slider', { name: 'Volume' }).press('End');
  await page.getByRole('spinbutton', { name: 'Price' }).press('ArrowUp');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByRole('textbox', { name: 'Note' })).toHaveValue('Hi');
  await expect(page.getByText('2 / 60')).toBeVisible();
  await expect(page.getByRole('radiogroup', { name: 'Plan' }).getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(page.getByRole('slider', { name: 'Volume' })).toHaveValue('40');
  await expect(page.getByText('40%')).toBeVisible();
  await expect(page.getByRole('spinbutton', { name: 'Price' })).toHaveValue('0,1');
  // Everything still follows the controls after a reset.
  await page.getByRole('slider', { name: 'Volume' }).press('End');
  await expect(page.getByText('100%')).toBeVisible();
});

test.describe('PinInput', () => {
  test('takes typing, pasting and deleting like one field', async ({ page }) => {
    await openScene(page, 'pickers');
    const code = page.getByRole('textbox', { name: 'Code' });
    await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(log(page)).toHaveText('');
    await code.pressSequentially('1a2');
    await expect(code).toHaveValue('12');
    const cells = page.locator('[data-scope="pin-input"][data-part="cell"]');
    await expect(cells).toHaveText(['1', '2', '', '']);
    await expect(cells.nth(2)).toHaveAttribute('data-active', 'true');
    await page.keyboard.press('Backspace');
    await expect(cells).toHaveText(['1', '', '', '']);
    await code.fill('98 76 54');
    await expect(code).toHaveValue('9876');
    await expect(log(page)).toHaveText('done:9876');
  });
});

test.describe('ToggleGroup', () => {
  test('presses several, keeps one when required, and moves by arrow key', async ({ page }) => {
    await openScene(page, 'pickers');
    const style = page.getByRole('group', { name: 'Style' });
    await style.getByRole('button', { name: 'Bold' }).click();
    await style.getByRole('button', { name: 'Italic' }).click();
    await style.getByRole('button', { name: 'Bold' }).click();
    await expect(log(page)).toHaveText('style:bold|style:bold+italic|style:italic');
    await expect(style.getByRole('button', { name: 'Italic', pressed: true })).toBeVisible();
    await expect(style.getByRole('button', { name: 'Strike' })).toBeDisabled();
    const align = page.getByRole('group', { name: 'Align' });
    await align.getByRole('button', { name: 'Left' }).focus();
    await page.keyboard.press('Space');
    await expect(align.getByRole('button', { name: 'Left', pressed: true })).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(align.getByRole('button', { name: 'Right' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(align.getByRole('button', { name: 'Right', pressed: true })).toBeVisible();
    await expect(align.getByRole('button', { name: 'Left', pressed: false })).toBeVisible();
  });
});

test.describe('DatePicker', () => {
  const day = (page: Page, date: string) => page.locator(`[data-date="${date}"]`);

  test('opens on the chosen day and is driven by the keyboard', async ({ page }) => {
    await openScene(page, 'pickers');
    const trigger = page.getByRole('button', { name: 'Day Dec 24, 2026' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const calendar = page.getByRole('dialog', { name: 'December 2026' });
    await expect(calendar).toBeVisible();
    await expect(day(page, '2026-12-24')).toBeFocused();
    await expect(day(page, '2026-12-24')).toHaveAttribute('aria-pressed', 'true');
    await expect(calendar.getByRole('columnheader').first()).toHaveText('M');
    await page.keyboard.press('ArrowRight');
    await expect(day(page, '2026-12-25')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(calendar).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await expect(day(page, '2027-01-01')).toBeFocused();
    await expect(page.getByRole('dialog', { name: 'January 2027' })).toBeVisible();
    await page.keyboard.press('Home');
    await expect(day(page, '2026-12-28')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(calendar).toBeHidden();
    await expect(page.getByRole('button', { name: 'Day Dec 28, 2026' })).toBeFocused();
    await expect(log(page)).toHaveText('day:2026-12-28');
  });

  test('changes months by button, stops at its limits, and closes on Escape', async ({ page }) => {
    await openScene(page, 'pickers');
    await page.getByRole('button', { name: 'Day Dec 24, 2026' }).click();
    const previous = page.getByRole('button', { name: 'Previous month' });
    const next = page.getByRole('button', { name: 'Next month' });
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(day(page, '2026-12-09')).toHaveAttribute('aria-disabled', 'true');
    // Safari does not focus a clicked button, so use the keyboard.
    await next.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'February 2027' })).toBeVisible();
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await day(page, '2027-02-21').click({ force: true });
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Day Dec 24, 2026' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Empty Choose a date' })).toHaveAccessibleDescription('Any day');
  });
});

test.describe('FileUpload', () => {
  const file = (name: string, size = 10) => ({ name, mimeType: name.endsWith('.png') ? 'image/png' : 'text/plain', buffer: Buffer.alloc(size) });

  test('adds, turns away and removes files, and submits what it shows', async ({ page }) => {
    await openScene(page, 'pickers');
    const input = page.getByLabel('Files');
    await input.setInputFiles([file('a.txt')]);
    await input.setInputFiles([file('b.png')]);
    await expect(log(page)).toHaveText('files:a.txt|files:a.txt+b.png');
    const items = page.locator('[data-scope="file-upload"][data-part="item"]');
    await expect(items).toHaveCount(2);
    await expect(input).toBeDisabled();
    await page.getByRole('button', { name: 'Remove a.txt' }).click();
    await expect(items).toHaveCount(1);
    await input.setInputFiles([file('big.txt', 2000)]);
    await expect(page.getByText('big.txt is too large')).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await input.setInputFiles([file('notes.pdf')]);
    await expect(page.getByText('notes.pdf is not an accepted type')).toBeVisible();
    await expect(items).toHaveCount(1);
    expect(await input.evaluate((element: HTMLInputElement) => [...element.files!].map(({ name }) => name))).toEqual(['b.png']);
    await input.setInputFiles([file('c.txt'), file('big.txt', 2000)]);
    await expect(items).toHaveCount(2);
    await expect(page.getByText('big.txt is too large')).toBeVisible();
  });

  test('takes dropped files', async ({ page }) => {
    await openScene(page, 'pickers');
    const zone = page.locator('[data-scope="file-upload"][data-part="dropzone"]');
    const transfer = await page.evaluateHandle(() => {
      const data = new DataTransfer();
      data.items.add(new File(['x'], 'dropped.txt', { type: 'text/plain' }));
      return data;
    });
    await zone.dispatchEvent('dragenter', { dataTransfer: transfer });
    await expect(zone).toHaveAttribute('data-dragging', 'true');
    await zone.dispatchEvent('drop', { dataTransfer: transfer });
    await expect(zone).not.toHaveAttribute('data-dragging', 'true');
    await expect(log(page)).toHaveText('files:dropped.txt');
  });
});

test('pickers submit and reset with the form', async ({ page }) => {
  await openScene(page, 'pickers');
  await page.getByRole('textbox', { name: 'Code' }).fill('1234');
  await page.getByLabel('Files').setInputFiles([{ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') }]);
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(log(page)).toContainText('code=1234&day=2026-12-24&files=');
  await page.getByRole('button', { name: 'Day Dec 24, 2026' }).click();
  await page.locator('[data-date="2026-12-30"]').click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByRole('textbox', { name: 'Code' })).toHaveValue('');
  await expect(page.locator('[data-scope="pin-input"][data-part="cell"]')).toHaveText(['', '', '', '']);
  await expect(page.getByRole('button', { name: 'Day Dec 24, 2026' })).toBeVisible();
  await expect(page.locator('[data-scope="file-upload"][data-part="item"]')).toHaveCount(0);
});

test.describe('Select', () => {
  test('picks with the mouse and closes on an outside press', async ({ page }) => {
    await openScene(page, 'select');
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.click();
    await page.getByRole('option', { name: 'Banana' }).click();
    await expect(trigger).toHaveText('Banana');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await trigger.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.mouse.click(900, 300);
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(log(page)).toHaveText('banana');
  });

  test('opens a long list at the chosen option', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 250 });
    await openScene(page, 'select');
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.focus();
    const last = page.getByRole('option', { name: 'Durian' });
    await page.keyboard.press('ArrowDown');
    await expect(last).toBeAttached();
    await page.keyboard.press('End');
    await expect(last).toHaveAttribute('data-highlighted', 'true');
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('Durian');
    await expect(last).toHaveCount(0);
    await page.keyboard.press('ArrowDown');
    await expect(last).toBeInViewport({ ratio: 0.9 });
    expect(await page.getByRole('listbox').evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  });

  test('works from the keyboard', async ({ page }) => {
    await openScene(page, 'select');
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const expectActive = (label: string) =>
      expect
        .poll(() =>
          trigger.evaluate(
            (el) => document.getElementById(el.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim()
          )
        )
        .toBe(label);
    await expectActive('Apple');
    await page.keyboard.type('apr');
    await expectActive('Apricot');
    await page.keyboard.press('End');
    await expectActive('Durian');
    await page.keyboard.press('ArrowUp');
    await expectActive('Banana');
    await page.keyboard.press('Space');
    await expect(trigger).toHaveText('Banana');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  });

  test('takes keys after a mouse click', async ({ page }) => {
    await openScene(page, 'select');
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await expect(trigger).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveText('Durian');
  });

  test('is never clipped and flips when space runs out', async ({ page }) => {
    await openScene(page, 'select');
    await page.getByRole('combobox', { name: 'Clipped' }).click();
    const clip = (await page.getByTestId('clip').boundingBox())!;
    const list = (await page.getByRole('listbox').boundingBox())!;
    expect(list.y + list.height).toBeGreaterThan(clip.y + clip.height);
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x!, y!)?.closest('[role="listbox"]') !== null,
      [list.x + 20, list.y + list.height - 12]
    );
    expect(hit).toBe(true);
    await page.keyboard.press('Escape');

    const bottom = page.getByRole('combobox', { name: 'At the bottom' });
    await bottom.click();
    const flipped = (await page.getByRole('listbox').boundingBox())!;
    expect(flipped.y + flipped.height).toBeLessThanOrEqual((await bottom.boundingBox())!.y);
  });

  test('submits and resets with the form', async ({ page }) => {
    await openScene(page, 'select');
    const trigger = page.getByRole('combobox', { name: 'Fruit' });
    await trigger.click();
    await page.getByRole('option', { name: 'Durian' }).click();
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(log(page)).toHaveText('durian|fruit=durian');
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(trigger).toHaveText('Select an option');
  });
});

test.describe('Combobox', () => {
  test('filters, selects, and lists everything on reopen', async ({ page }) => {
    await openScene(page, 'combobox');
    const field = page.getByRole('combobox', { name: 'Fruit' });
    await field.fill('ap');
    await expect(page.getByRole('option')).toHaveText(['Apple', 'Apricot']);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(field).toHaveValue('Apricot');
    await field.click();
    await expect(page.getByRole('option')).toHaveCount(5);
    await field.fill('zzz');
    await expect(page.getByRole('status').filter({ hasText: 'No results' })).toBeVisible();
    await page.mouse.click(900, 600);
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(field).toHaveValue('Apricot');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(field).toHaveValue('');
    await expect(log(page)).toHaveText('apricot|empty');
  });
});

test.describe('DropdownMenu', () => {
  test('moves focus through items and back to the trigger', async ({ page }) => {
    await openScene(page, 'menu');
    const trigger = page.getByRole('button', { name: 'Actions' });
    await expect(page.locator('button button, [role="button"] button')).toHaveCount(0);
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(log(page)).toHaveText('own|delete');
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
    await trigger.click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.mouse.click(900, 600);
    await expect(page.getByRole('menu')).toHaveCount(0);
  });

  test('opens submenus in place with the pointer, keeps width and focus, and resets on close', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'menu');
    const trigger = page.getByRole('button', { name: 'More options' });
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'More options' });
    await expect(menu).toBeVisible();
    const rootWidth = (await menu.boundingBox())!.width;

    // Watch for focus ever leaving the menu panel while switching levels.
    await menu.evaluate((el) => {
      (window as unknown as { __leftMenu: boolean }).__leftMenu = false;
      el.addEventListener('focusout', (event) => {
        if (!el.contains(event.relatedTarget as Node | null)) {
          (window as unknown as { __leftMenu: boolean }).__leftMenu = true;
        }
      });
    });

    const share = page.getByRole('menuitem', { name: 'Share' });
    await expect(share).toHaveAttribute('aria-haspopup', 'menu');
    await expect(share).toHaveAttribute('aria-expanded', 'false');
    await expect(share.locator('[data-part="chevron"] svg')).toHaveCount(1);

    // Disabled submenu ignores clicks and stays on the root level.
    const restricted = page.getByRole('menuitem', { name: 'Restricted' });
    await expect(restricted).toHaveAttribute('aria-disabled', 'true');
    await restricted.click({ force: true });
    await expect(page.getByRole('menu', { name: 'More options' })).toBeVisible();

    await share.click();
    const sub = page.getByRole('menu', { name: 'Share' });
    await expect(sub).toBeVisible();
    await expect(sub).toBeFocused();
    // With reduced motion, no height animation starts on level change.
    expect(
      await sub.evaluate((el) => el.getAnimations().some((a) => a.effect?.getComputedTiming().duration === 400))
    ).toBe(false);
    expect((await sub.boundingBox())!.width).toBeCloseTo(rootWidth, 0);
    // Opened with a pointer: no item is highlighted.
    await expect(sub.locator('[data-part="item"][data-highlighted="true"]')).toHaveCount(0);
    const title = sub.locator('[data-part="submenu-title"]');
    await expect(title).toHaveText('Share');
    await expect(title).toHaveCSS('font-weight', '600');
    await expect(title.locator('[data-part="chevron"] svg')).toHaveCount(1);
    await expect(sub.getByRole('separator')).toHaveCount(1);

    // Clicking the title row goes back with the highlight on Share.
    await title.click();
    await expect(page.getByRole('menu', { name: 'More options' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toHaveAttribute('data-highlighted', 'true');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();

    // Open two levels deep, pick a leaf item, and verify reopening starts at root.
    await page.getByRole('menuitem', { name: 'Share' }).click();
    await page.getByRole('menuitem', { name: 'Export' }).click();
    const deep = page.getByRole('menu', { name: 'Export' });
    await expect(deep).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __leftMenu: boolean }).__leftMenu)).toBe(false);
    await deep.getByRole('menuitem', { name: 'CSV' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(log(page)).toHaveText('csv');

    await trigger.click();
    await expect(page.getByRole('menu', { name: 'More options' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
  });

  test('navigates nested submenus with keyboard, typeahead, and per-level Escape', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'menu');
    const trigger = page.getByRole('button', { name: 'More options' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();

    // Open with ArrowRight: first action is highlighted.
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();

    // Typeahead matches only items of the shown level.
    await page.keyboard.type('ex');
    await expect(page.getByRole('menuitem', { name: 'Export' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu', { name: 'Export' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'PDF' })).toBeFocused();

    // Escape goes back one level at a time with highlight on the row it came from.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Export' })).toBeFocused();

    // Re-enter with Space, go back with ArrowLeft.
    await page.keyboard.press('Space');
    await expect(page.getByRole('menu', { name: 'Export' })).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Export' })).toBeFocused();

    // Escape again returns to root, then closes menu and restores focus to trigger.
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu', { name: 'More options' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('reverses submenu arrow keys in RTL', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'menu', '&dir=rtl');
    const trigger = page.getByRole('button', { name: 'More options' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menu', { name: 'More options' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
  });

  test('animates submenu height and clears trigger styles after closing from a submenu', async ({ page }) => {
    await openScene(page, 'menu');
    const trigger = page.getByRole('button', { name: 'More options' });
    await trigger.click();
    const menu = page.getByRole('menu', { name: 'More options' });
    await expect(menu).toBeVisible();
    const share = page.getByRole('menuitem', { name: 'Share' });
    await share.click();
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    // Wait until any opening morph or height animation settles, then select from the deeper level.
    await page.getByRole('menuitem', { name: 'Export' }).click();
    const deep = page.getByRole('menu', { name: 'Export' });
    await expect(deep).toBeVisible();
    // Height transition runs with a 400ms duration when motion is allowed.
    const animated = await deep.evaluate((el) =>
      el.getAnimations().some((a) => a.effect?.getComputedTiming().duration === 400)
    );
    expect(animated).toBe(true);
    await deep.getByRole('menuitem', { name: 'PDF' }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);
    // The button fades back in while the menu goes into it. A slow machine draws that late.
    await expect(trigger).toHaveCSS('opacity', '1', { timeout: 8_000 });
    await expect(log(page)).toHaveText('pdf');
  });

  test('passes axe checks with a submenu open in light and dark mode', async ({ page }) => {
    for (const mode of ['light', 'dark']) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openScene(page, 'menu', `&mode=${mode}`);
      await page.getByRole('button', { name: 'More options' }).click();
      await page.getByRole('menuitem', { name: 'Share' }).click();
      await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
      if (design === 'glass') await page.addStyleTag({ content: hardestGlass });
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    }
  });
});

test.describe('Popover', () => {
  test('stays open for popups inside it and closes on an outside press', async ({ page }) => {
    await openScene(page, 'popover');
    const trigger = page.getByRole('button', { name: 'Filters' });
    await trigger.click();
    const panel = page.getByRole('dialog', { name: 'Filters' });
    const select = page.getByRole('combobox', { name: 'Fruit' });
    await expect(select).toBeFocused();
    await select.click();
    await page.getByRole('option', { name: 'Banana' }).click();
    await expect(panel).toBeVisible();
    await select.click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(panel).toBeVisible();
    await page.mouse.click(900, 600);
    await expect(panel).toHaveCount(0);
    await trigger.click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(trigger).toBeFocused();
    await page.getByRole('button', { name: 'Plain text trigger' }).click();
    await expect(page.getByText('Text only')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('Text only')).toHaveCount(0);
  });
});

test.describe('Tooltip', () => {
  test('shows on hover and focus, hides on Escape, and escapes clipping', async ({ page }) => {
    await openScene(page, 'tooltip');
    const copy = page.getByRole('button', { name: 'Copy' });
    await copy.hover();
    const tip = page.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expect(copy).toHaveAccessibleDescription('Copies the link');
    await page.keyboard.press('Escape');
    await expect(tip).toHaveCount(0);
    await page.mouse.move(900, 600);
    await page.keyboard.press('Tab');
    await expect(copy).toBeFocused();
    await expect(tip).toBeVisible();
  });
});

test.describe('Dialog', () => {
  test('traps focus, layers popups, and restores the page', async ({ page }) => {
    await openScene(page, 'dialog');
    const trigger = page.getByRole('button', { name: 'Invite' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Invite a teammate' });
    await expect(dialog.getByLabel('Email')).toBeFocused();
    await expect(dialog).toHaveAccessibleDescription('They get an email.');
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    for (let i = 0; i < 7; i += 1) await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

    await dialog.getByRole('combobox', { name: 'Role' }).click();
    await page.getByRole('option', { name: 'Banana' }).click();
    await expect(dialog.getByRole('combobox', { name: 'Role' })).toHaveText('Banana');
    await dialog.getByRole('combobox', { name: 'Role' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(dialog).toBeVisible();

    await dialog.getByRole('combobox', { name: 'Role' }).click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.mouse.click(20, 650);
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');

    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(20, 650);
    await expect(dialog).toHaveCount(0);
    await trigger.click();
    await page.getByRole('button', { name: 'Send invite' }).click();
    await expect(log(page)).toHaveText(
      'true:|false:escape|true:|false:backdrop|true:|false:close-trigger'
    );
  });

  test('stays open and locked when the app refuses to close it', async ({ page }) => {
    await openScene(page, 'locked');
    const dialog = page.getByRole('dialog', { name: 'Unsaved changes' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await page.mouse.click(20, 650);
    await expect(log(page)).toHaveText('escape|backdrop');
    await expect(dialog).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  });

  test('answers Escape from the moment it appears', async ({ page }) => {
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return;
        observer.disconnect();
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await openScene(page, 'locked');
    await expect(log(page)).toHaveText('escape');
  });

  test('keeps toasts usable while it is open', async ({ page }) => {
    await openScene(page, 'dialog');
    await page.getByRole('button', { name: 'Invite' }).click();
    await page.getByRole('button', { name: 'Copy link' }).click();
    await page.getByRole('button', { name: 'Dismiss' }).click();
    await expect(page.getByText('Link copied')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toBeVisible();
  });
});

test.describe('Tabs', () => {
  test('follows arrow keys and respects manual activation', async ({ page }) => {
    await openScene(page, 'tabs');
    await page.getByRole('tab', { name: 'One' }).click();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Three' })).toBeFocused();
    await expect(page.getByText('Third panel')).toBeVisible();
    await expect(page.getByText('First panel')).toBeHidden();
    await page.getByRole('tab', { name: 'A', exact: true }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('Panel A')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Panel B')).toBeVisible();
  });
});

test.describe('Toast', () => {
  test('expires, pauses on hover, runs its action and follows promises', async ({ page }) => {
    // This toast is so short that the spring would take most of its time.
    if (design === 'glass') await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'toast');
    await page.getByRole('button', { name: 'Short' }).click();
    const saved = page.getByText('Saved');
    await saved.hover();
    await page.waitForTimeout(900);
    await expect(saved).toBeVisible();
    await page.mouse.move(400, 300);
    await expect(saved).toHaveCount(0);
    await page.getByRole('button', { name: 'With action' }).click();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByText('Archived')).toHaveCount(0);
    await page.getByRole('button', { name: 'Promise' }).click();
    await expect(page.getByText('Uploading')).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Upload failed');
    await expect(log(page)).toHaveText('undo|rejected');
  });
});

test.describe('Display components', () => {
  test('Avatar shows initials, loads valid images, and falls back after a broken image', async ({ page }) => {
    await openScene(page, 'display');
    await expect(page.getByRole('img', { name: 'Ada Lovelace' })).toHaveCount(1);
    await expect(page.getByRole('img', { name: 'Ada Lovelace' })).toContainText('AL');

    await expect(page.getByRole('img', { name: 'Grace Hopper' })).toHaveCount(1);
    await expect(page.locator('[data-scope="avatar"][data-state="loaded"] img')).toHaveAttribute('alt', 'Grace Hopper');

    const broken = page.getByRole('img', { name: 'Alan Turing' });
    await expect(broken).toHaveCount(1);
    await expect(broken).toHaveAttribute('data-state', 'fallback');
    await expect(broken).toContainText('AT');
    await expect(broken.locator('img')).toHaveCount(0);
  });

  test('Alert uses alert role only for danger, includes icons, and dismisses', async ({ page }) => {
    await openScene(page, 'display');
    const statuses = page.locator('[data-scope="alert"][data-part="root"][role="status"]');
    await expect(statuses).toHaveCount(3);
    for (let i = 0; i < 3; i += 1) {
      await expect(statuses.nth(i).locator('[data-part="icon"] svg')).toHaveCount(1);
    }
    const danger = page.getByRole('alert').filter({ hasText: 'Payment failed' });
    await expect(danger).toHaveCount(1);
    await expect(danger.locator('[data-part="icon"] svg')).toHaveCount(1);
    await danger.getByRole('button', { name: 'Retry' }).click();
    await expect(log(page)).toHaveText('retry');
    await danger.getByRole('button', { name: 'Close' }).click();
    await expect(danger).toHaveCount(0);
    await expect(log(page)).toHaveText('retry|closed');
  });

  test('Progress exposes determinate values and the indeterminate state', async ({ page }) => {
    await openScene(page, 'display');
    const upload = page.getByRole('progressbar', { name: 'Upload' });
    await expect(upload).toHaveAttribute('aria-valuemin', '0');
    await expect(upload).toHaveAttribute('aria-valuemax', '100');
    await expect(upload).toHaveAttribute('aria-valuenow', '64');
    await expect(upload).toHaveAttribute('aria-valuetext', '64%');

    const syncing = page.getByRole('progressbar', { name: 'Syncing' });
    await expect(syncing).toHaveAttribute('aria-valuemin', '0');
    await expect(syncing).toHaveAttribute('aria-valuemax', '100');
    await expect(syncing).not.toHaveAttribute('aria-valuenow');
    await expect(syncing).toHaveAttribute('data-indeterminate', 'true');
  });

  test('Card, Spinner, Skeleton, EmptyState and Separator keep expected semantics', async ({ page }) => {
    await openScene(page, 'display');
    await expect(page.getByRole('heading', { level: 2, name: 'Release notes' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: 'No projects' })).toBeVisible();
    await expect(page.getByRole('status', { name: 'Loading...' })).toBeVisible();

    const skeletons = page.locator('[data-scope="skeleton"][data-part="root"]');
    await expect(skeletons).toHaveCount(3);
    for (let i = 0; i < 3; i += 1) {
      await expect(skeletons.nth(i)).toHaveAttribute('aria-hidden', 'true');
    }
    await expect(page.locator('[data-scope="skeleton"][data-part="line"]')).toHaveCount(3);

    const separators = page.getByRole('separator');
    await expect(separators).toHaveCount(2);
    await expect(separators.nth(0)).toHaveAttribute('aria-orientation', 'horizontal');
    await expect(separators.nth(1)).toHaveAttribute('aria-orientation', 'vertical');
    await expect(page.locator('[data-scope="separator"][role="none"]')).toHaveCount(2);
    await expect(page.locator('[data-scope="separator"][data-labeled="true"]')).toContainText('Or');
  });
});

test.describe('Accordion', () => {
  test('renders headings, regions, and moves focus between enabled triggers', async ({ page }) => {
    await openScene(page, 'navigation');
    const shippingHeading = page.getByRole('heading', { level: 2, name: 'Shipping' });
    const shippingBtn = shippingHeading.getByRole('button', { name: 'Shipping' });
    await expect(shippingBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#faq').getByRole('button', { name: 'Shipping' })).toHaveAttribute('aria-controls', 'faq-panel-0');
    const region = page.getByRole('region', { name: 'Shipping' });
    await expect(region).toBeVisible();
    await expect(region).toContainText('Orders ship within two days.');

    const returnsBtn = page.getByRole('button', { name: 'Returns' });
    await expect(returnsBtn).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('Returns are free for 30 days.')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Unavailable' })).toBeDisabled();

    await shippingBtn.focus();
    await page.keyboard.press('ArrowDown');
    await expect(returnsBtn).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(returnsBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(shippingBtn).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('Returns are free for 30 days.')).toBeVisible();
    await page.keyboard.press('Home');
    await expect(shippingBtn).toBeFocused();
    await page.keyboard.press('End');
    await expect(returnsBtn).toBeFocused();
  });

  test('supports controlled multiple expanded sections', async ({ page }) => {
    await openScene(page, 'navigation');
    const first = page.getByRole('button', { name: 'First multi' });
    const second = page.getByRole('button', { name: 'Second multi' });
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'false');
    await second.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(log(page)).toContainText('multi:m1+m2|multi:m2');
    await expect(page.getByRole('region', { name: 'Second multi' }).getByRole('link', { name: 'Read more' })).toBeVisible();
  });
});

test.describe('Breadcrumb', () => {
  test('expands hidden items in place, moves focus, and uses custom links', async ({ page }) => {
    await openScene(page, 'navigation');
    const nav = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(nav.locator('ol')).toHaveCount(1);
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Breadcrumb');
    const home = nav.getByRole('link', { name: 'Home' });
    await expect(home).toHaveAttribute('href', '#home');
    await expect(home).toHaveAttribute('data-custom-link', 'true');
    await home.click();
    await expect(log(page)).toHaveText('home');
    const separators = nav.locator('[data-scope="breadcrumb"][data-part="separator"]');
    await expect(separators.first()).toHaveAttribute('aria-hidden', 'true');

    const expand = nav.getByRole('button', { name: 'Show 3 more items' });
    await expand.click();
    await expect(expand).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'Docs' })).toBeFocused();
    await expect(nav.getByRole('link', { name: 'Components' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Navigation' })).toBeVisible();
  });

  test('mirrors separators in right-to-left layout', async ({ page }) => {
    await openScene(page, 'navigation', '&dir=rtl');
    const svg = page.locator('[data-scope="breadcrumb"][data-part="separator"] svg').first();
    const transform = await svg.evaluate((el) => getComputedStyle(el).transform);
    expect(transform).toContain('-1');
  });
});

test.describe('Pagination', () => {
  test('keeps focus when reaching boundaries and supports real links', async ({ page }) => {
    await openScene(page, 'navigation');
    const nav = page.getByRole('navigation', { name: 'Pagination', exact: true });
    await expect(nav.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');

    const prev = nav.getByRole('button', { name: 'Previous page' });
    await prev.focus();
    await page.keyboard.press('Enter');
    await expect(nav.getByRole('button', { name: 'Page 1', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(prev).toBeFocused();
    await expect(prev).toHaveAttribute('aria-disabled', 'true');
    await expect(prev).not.toHaveAttribute('disabled');

    await nav.getByRole('button', { name: 'Page 12', exact: true }).click();
    await nav.getByRole('button', { name: 'Page 11', exact: true }).click();
    await expect(nav.getByRole('button', { name: 'Page 11', exact: true })).toHaveAttribute('aria-current', 'page');
    const next = nav.getByRole('button', { name: 'Next page' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(nav.getByRole('button', { name: 'Page 12', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(next).toBeFocused();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).not.toHaveAttribute('disabled');

    const linked = page.getByRole('navigation', { name: 'Linked pagination' });
    const page4 = linked.getByRole('link', { name: 'Page 4' });
    await expect(page4).toHaveAttribute('href', '#page-4');
    // Ctrl or Command opens a new tab, so the page the user is on stays.
    await page4.dispatchEvent('click', { bubbles: true, cancelable: true, ctrlKey: true });
    await expect(linked.getByRole('link', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    await page4.click();
    await expect(page4).toHaveAttribute('aria-current', 'page');
    await expect(log(page)).toContainText('linked:4');
  });

  test('mirrors navigation arrows in RTL and fits a 320px container', async ({ page }) => {
    await openScene(page, 'navigation', '&dir=rtl');
    const prevSvg = page.locator('[data-scope="pagination"][data-part="prev"] svg').first();
    expect(await prevSvg.evaluate((el) => getComputedStyle(el).transform)).toContain('-1');

    await page.setViewportSize({ width: 320, height: 700 });
    await openScene(page, 'navigation');
    const nav = page.getByRole('navigation', { name: 'Pagination', exact: true });
    await nav.getByRole('button', { name: 'Page 5' }).click();
    const overflow = await nav.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    expect(overflow).toBe(false);
  });
});

test.describe('Stepper', () => {
  test('exposes current step, hidden status text, clickable completed steps, and vertical layout', async ({ page }) => {
    await openScene(page, 'navigation');
    const horizontal = page.locator('ol[data-scope="stepper"][data-orientation="horizontal"]');
    await expect(horizontal.locator('li[aria-current="step"]')).toContainText('Billing');
    await expect(horizontal.locator('li').nth(0)).toContainText('Completed');
    await expect(horizontal.locator('li').nth(1)).toContainText('Current');
    await expect(horizontal.locator('li').nth(2)).toContainText('Upcoming');

    const accountBtn = horizontal.getByRole('button', { name: /Account/ });
    await accountBtn.click();
    await expect(log(page)).toHaveText('step:0:account');
    await expect(horizontal.getByRole('button', { name: /Billing/ })).toHaveCount(0);
    await expect(horizontal.getByRole('button', { name: /Review/ })).toHaveCount(0);

    const vertical = page.getByRole('list', { name: 'Vertical progress' });
    await expect(vertical).toHaveAttribute('data-orientation', 'vertical');
    await expect(vertical.locator('li[aria-current="step"]')).toContainText('Review');
    await expect(vertical.getByRole('button')).toHaveCount(0);
  });
});

test.describe('Table', () => {
  test('sorts text and numbers with aria-sort only on sortable headers', async ({ page }) => {
    await openScene(page, 'table');
    const inventory = page.getByRole('region', { name: 'Inventory', exact: true });
    const table = inventory.getByRole('table', { name: 'Inventory', exact: true });
    await expect(table.locator('caption')).toHaveText('Inventory');

    const itemTh = table.locator('th', { hasText: 'Item' });
    const qtyTh = table.locator('th', { hasText: 'Quantity' });
    const statusTh = table.locator('th', { hasText: 'Status' });
    await expect(itemTh).toHaveAttribute('scope', 'col');
    await expect(itemTh).toHaveAttribute('aria-sort', 'none');
    await expect(qtyTh).toHaveAttribute('aria-sort', 'none');
    await expect(statusTh).not.toHaveAttribute('aria-sort');

    const qtyBtn = qtyTh.getByRole('button', { name: 'Quantity' });
    await qtyBtn.click();
    await expect(qtyTh).toHaveAttribute('aria-sort', 'ascending');
    await expect(table.locator('tbody tr').first()).toContainText('Eraser');
    await expect(table.locator('tbody tr').nth(1)).toContainText('Pencil');
    await expect(table.locator('tbody tr').nth(2)).toContainText('Notebook');

    await qtyBtn.click();
    await expect(qtyTh).toHaveAttribute('aria-sort', 'descending');
    await expect(table.locator('tbody tr').first()).toContainText('Notebook');

    await qtyBtn.click();
    await expect(qtyTh).toHaveAttribute('aria-sort', 'none');

    await itemTh.getByRole('button', { name: 'Item' }).click();
    await expect(itemTh).toHaveAttribute('aria-sort', 'ascending');
    await expect(table.locator('tbody tr').first()).toContainText('Eraser');
  });

  test('manages select-all mixed state and individual row checkboxes', async ({ page }) => {
    await openScene(page, 'table');
    const inventory = page.getByRole('region', { name: 'Inventory', exact: true });
    const selectAll = inventory.getByRole('checkbox', { name: 'Select all' });
    await expect(selectAll).toHaveAttribute('aria-checked', 'mixed');

    await selectAll.click();
    await expect(selectAll).toHaveAttribute('aria-checked', 'true');
    await expect(inventory.getByRole('checkbox', { name: 'Select row 2' })).toBeChecked();
    await expect(inventory.getByRole('checkbox', { name: 'Select row 3' })).toBeChecked();

    await selectAll.click();
    await expect(selectAll).toHaveAttribute('aria-checked', 'false');
    await expect(inventory.getByRole('checkbox', { name: 'Select row 1' })).not.toBeChecked();

    await inventory.getByRole('checkbox', { name: 'Select row 2' }).click();
    await expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
  });

  test('scrolls horizontally in a named focusable container and keeps sticky headers visible', async ({ page }) => {
    await openScene(page, 'table');
    const metrics = page.getByRole('region', { name: 'Metrics' });
    await expect(metrics).toHaveAttribute('tabindex', '0');
    const overflowX = await metrics.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(overflowX).toBe(true);

    const overflowY = await metrics.evaluate((el) => el.scrollHeight > el.clientHeight);
    expect(overflowY).toBe(true);

    const th = metrics.locator('thead th').first();
    const containerTop = (await metrics.boundingBox())!.y;
    await metrics.evaluate((el) => {
      el.scrollTop = 120;
    });
    const thTopAfter = (await th.boundingBox())!.y;
    expect(thTopAfter).toBeGreaterThanOrEqual(containerTop - 1);
    expect(thTopAfter).toBeLessThan(containerTop + 8);
  });

  test('keeps its name and id without a caption, and the selection with its row while sorting', async ({ page }) => {
    await openScene(page, 'table');
    const table = page.getByRole('region', { name: 'By position' });
    await expect(table).toHaveAttribute('id', 'by-position');
    const notebook = table.getByRole('row', { name: /Notebook/ }).getByRole('checkbox');
    await expect(notebook).toBeChecked();
    await table.getByRole('button', { name: 'Quantity' }).click();
    await expect(table.locator('tbody tr').last()).toContainText('Notebook');
    await expect(notebook).toBeChecked();
    await expect(table.getByRole('row', { name: /Eraser/ }).getByRole('checkbox')).not.toBeChecked();
  });

  test('offers checkboxes when the app only listens for the selection', async ({ page }) => {
    await openScene(page, 'table');
    const metrics = page.getByRole('region', { name: 'Metrics' });
    await metrics.getByRole('checkbox', { name: 'Select row 1' }).click();
    await expect(metrics.getByRole('checkbox', { name: 'Select row 1' })).toBeChecked();
    await expect(log(page)).toContainText('metrics:');
  });

  test('shows empty and loading states properly', async ({ page }) => {
    await openScene(page, 'table');
    const empty = page.getByRole('region', { name: 'Empty inventory' });
    await expect(empty.getByText('Nothing in stock')).toBeVisible();

    const loading = page.getByRole('region', { name: 'Loading inventory' });
    await expect(loading.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    await expect(loading.getByRole('status', { name: 'Loading...' })).toBeVisible();
  });
});

test.describe('AlertDialog', () => {
  test('starts on the safe answer and stays open until the action worked', async ({ page }) => {
    await openScene(page, 'alertdialog');
    const trigger = page.getByRole('button', { name: 'Delete project' });
    await trigger.click();
    const question = page.getByRole('alertdialog', { name: 'Delete this project?' });
    await expect(question).toHaveAccessibleDescription('Its files are removed for good.');
    const cancel = question.getByRole('button', { name: 'Cancel' });
    const confirm = question.getByRole('button', { name: 'Delete' });
    await expect(cancel).toBeFocused();
    await expect(question.getByRole('button', { name: 'Close' })).toHaveCount(0);
    await page.mouse.click(20, 650);
    await expect(question).toBeVisible();

    await confirm.click();
    await expect(confirm).toHaveAttribute('aria-busy', 'true');
    await expect(cancel).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(log(page)).toHaveText('true:|offline');
    await expect(question).toBeVisible();

    await confirm.click();
    await expect(question).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(log(page)).toHaveText('true:|offline|false:programmatic');

    await trigger.click();
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(question).toHaveCount(0);
    await trigger.click();
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(question).toHaveCount(0);
    await expect(log(page)).toHaveText(
      'true:|offline|false:programmatic|true:|false:close-trigger|true:|false:escape'
    );
  });
});

test.describe('Sheet', () => {
  test('attaches to its edge, also from right to left', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'sheet');
    for (const dir of ['ltr', 'rtl']) {
      await page.evaluate((value) => (document.documentElement.dir = value), dir);
      for (const side of ['start', 'end', 'top', 'bottom']) {
        await page.getByRole('button', { name: `Open ${side}` }).click();
        const sheet = page.getByRole('dialog', { name: `Filters ${side}` });
        const edge = { start: dir === 'ltr' ? 'left' : 'right', end: dir === 'ltr' ? 'right' : 'left' }[side] ?? side;
        await expect
          .poll(() =>
            sheet.evaluate((el, name) => {
              const box = el.getBoundingClientRect();
              const { clientWidth, clientHeight } = document.documentElement;
              return { left: box.left, right: clientWidth - box.right, top: box.top, bottom: clientHeight - box.bottom }[name];
            }, edge)
          )
          // A glass sheet floats next to the edge.
          .toBeCloseTo(design === 'glass' ? 8 : 0, 0);
        await page.keyboard.press('Escape');
        await expect(sheet).toHaveCount(0);
      }
    }
  });

  test('slides out before it is removed, and keeps its actions in reach', async ({ page }) => {
    await openScene(page, 'sheet');
    const trigger = page.getByRole('button', { name: 'Open end' });
    await trigger.click();
    const sheet = page.getByRole('dialog', { name: 'Filters end' });
    await expect(sheet.getByLabel('Name')).toBeFocused();
    await expect(sheet.getByRole('button', { name: 'Apply' })).toBeInViewport({ ratio: 1 });
    await sheet.getByRole('button', { name: 'Apply' }).click();
    const panel = page.locator('[data-scope="dialog"][data-part="content"]');
    await expect(panel).toHaveAttribute('data-phase', 'exiting');
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await expect(log(page)).toHaveText('true:|false:close-trigger');
  });

  test('closes without an animation when motion is reduced', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'sheet');
    await page.getByRole('button', { name: 'Open start' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-scope="dialog"]')).toHaveCount(0);
  });
});

test.describe('ContextMenu', () => {
  test('opens where the user points, moves there again, and returns focus', async ({ page }) => {
    await openScene(page, 'contextmenu');
    const link = page.getByRole('link', { name: 'report.pdf' });
    const menu = page.getByRole('menu', { name: 'Actions' });
    await expect(link).toBeVisible();
    await page.mouse.click(200, 120, { button: 'right' });
    await expect(menu).toBeFocused();
    const first = (await menu.boundingBox())!;
    expect(first.x).toBeCloseTo(200, -1);
    expect(first.y).toBeCloseTo(120, -1);
    await page.mouse.click(60, 160, { button: 'right' });
    await expect(menu).toHaveCount(1);
    await expect.poll(async () => (await menu.boundingBox())!.x).toBeLessThan(80);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Remove' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(menu).toHaveCount(0);
    await expect(log(page)).toHaveText('remove');

    await link.focus();
    await page.keyboard.press('Shift+F10');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(link).toBeFocused();

    await page.mouse.click(200, 120, { button: 'right' });
    await expect(menu).toBeVisible();
    await page.mouse.click(900, 600);
    await expect(menu).toHaveCount(0);
  });

  test('opens on a long press without following the link under the finger', async ({ page }) => {
    await openScene(page, 'contextmenu');
    const link = page.getByRole('link', { name: 'report.pdf' });
    const menu = page.getByRole('menu', { name: 'Actions' });
    const touch = (type: string, clientX = 60, clientY = 60) =>
      link.dispatchEvent(type, { pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX, clientY });
    await touch('pointerdown');
    await touch('pointermove', 60, 90);
    await page.waitForTimeout(600);
    await expect(menu).toHaveCount(0);
    await touch('pointerup');

    await touch('pointerdown');
    await expect(menu).toBeVisible();
    await touch('pointerup');
    await link.dispatchEvent('click', { bubbles: true, cancelable: true });
    expect(new URL(page.url()).hash).toBe('');
    await expect(menu).toBeVisible();
  });

  test('opens submenus in place and returns focus per level', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'contextmenu');
    const area = page.getByTestId('submenu-area');
    const folder = area.getByRole('button', { name: 'folder.zip' });
    const menu = page.getByRole('menu', { name: 'File options' });

    const box = (await area.boundingBox())!;
    await page.mouse.click(box.x + 80, box.y + 40, { button: 'right' });
    await expect(menu).toBeFocused();
    await page.getByRole('menuitem', { name: 'Share' }).click();
    const sub = page.getByRole('menu', { name: 'Share' });
    await expect(sub).toBeVisible();
    await expect(sub).toBeFocused();
    await expect(sub.locator('[data-part="item"][data-highlighted="true"]')).toHaveCount(0);
    await sub.locator('[data-part="submenu-title"]').click();
    await expect(menu).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);

    await folder.focus();
    await page.keyboard.press('Shift+F10');
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menu', { name: 'Share' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Copy link' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Share' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(folder).toBeFocused();
  });
});

test.describe('HoverCard', () => {
  test('waits, lets the pointer reach the card, and never takes focus', async ({ page }) => {
    await openScene(page, 'hovercard');
    const link = page.getByRole('link', { name: 'Ada Lovelace' });
    const card = page.getByText('Wrote the first program.');
    await link.hover();
    await expect(card).toBeVisible();
    const more = page.getByRole('link', { name: 'Read more' });
    await more.hover();
    // The card is still growing when it becomes visible.
    await page.evaluate(() => Promise.all(document.getAnimations().map((it) => it.finished.catch(() => undefined))));
    const place = (await more.boundingBox())!;
    await page.waitForTimeout(300);
    await expect(card).toBeVisible();
    const now = (await more.boundingBox())!;
    expect(now.x).toBeCloseTo(place.x, 1);
    expect(now.y).toBeCloseTo(place.y, 1);
    await page.mouse.move(900, 600);
    await expect(card).toHaveCount(0);
    // Safari skips links on Tab, so the key only tells the browser that the keyboard is in use.
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toHaveCount(0);
    await expect(link).toBeFocused();
  });
});

test.describe('CommandPalette', () => {
  test('opens from anywhere, ranks what matches, and runs it', async ({ page }) => {
    await openScene(page, 'command');
    const title = page.getByLabel('Title');
    await title.focus();
    await page.keyboard.press('ControlOrMeta+k');
    const palette = page.getByRole('dialog', { name: 'Commands' });
    const search = palette.getByRole('combobox');
    const highlighted = palette.getByRole('option', { selected: true });
    await expect(search).toBeFocused();
    await expect(palette.getByRole('group', { name: 'Files' }).getByRole('option')).toHaveCount(3);
    await expect(highlighted).toHaveText('New fileN');
    await page.keyboard.press('ArrowDown');
    await expect(highlighted).toHaveText('Open file');
    await page.keyboard.press('ArrowDown');
    await expect(highlighted).toHaveText('Dark theme');
    await expect(search).toHaveAttribute('aria-activedescendant', (await highlighted.getAttribute('id'))!);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(highlighted).toHaveText('Recent 12');
    await expect(highlighted).toBeInViewport({ ratio: 1 });

    await search.fill('night');
    await expect(palette.getByRole('option')).toHaveText(['Dark theme']);
    await search.fill('zoom');
    await page.keyboard.press('Enter');
    await expect(palette).toHaveCount(0);
    await expect(title).toBeFocused();
    await expect(log(page)).toHaveText('zoom');

    await page.keyboard.press('ControlOrMeta+k');
    await expect(search).toHaveValue('');
    await search.fill('nothing like it');
    await expect(palette.getByRole('status')).toHaveText('No results');
    await page.keyboard.press('Enter');
    await expect(palette).toBeVisible();
    await page.keyboard.press('ControlOrMeta+k');
    await expect(palette).toHaveCount(0);
    await page.getByRole('button', { name: 'Find a command' }).click();
    await palette.getByRole('option', { name: 'Open file' }).click();
    await expect(log(page)).toHaveText('zoom|open');
    await page.getByRole('button', { name: 'Find a command' }).click();
    await expect(search).toBeFocused();
    await page.mouse.click(20, 650);
    await expect(palette).toHaveCount(0);
  });
});

test.describe('Bars', () => {
  test('the navigation bar names the page once and shrinks its title while scrolling', async ({ page }) => {
    await openScene(page, 'bars');
    await expect(page.getByRole('heading', { name: 'Library' })).toHaveCount(1);
    const small = page.locator('[data-scope="navigation-bar"][data-part="title"]');
    await expect(small).toHaveCSS('opacity', '0');
    // A real wheel: WebKit draws nothing, and reports no scrolling, while nobody touches the page.
    await page.getByTestId('scroller').hover();
    await page.mouse.wheel(0, 120);
    await expect(small).toHaveCSS('opacity', '1');
    await expect(page.getByRole('button', { name: 'Home' }).first()).toBeInViewport();
    await page.getByRole('button', { name: 'Home' }).first().click();
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(log(page)).toHaveText('back|add');
  });

  test('the toolbar moves with arrow keys and skips what is off', async ({ page }) => {
    await openScene(page, 'bars');
    const bar = page.getByRole('toolbar', { name: 'Editing' });
    await expect(bar.getByRole('button', { name: 'Redo' })).toBeDisabled();
    await expect(bar.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    await bar.getByRole('button', { name: 'Undo' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(bar.getByRole('button', { name: 'Bold' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(bar.getByRole('button', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(log(page)).toHaveText('done');
  });

  test('the toolbar mirrors its arrow keys from right to left', async ({ page }) => {
    await openScene(page, 'bars', '&dir=rtl');
    const bar = page.getByRole('toolbar', { name: 'Editing' });
    await bar.getByRole('button', { name: 'Undo' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(bar.getByRole('button', { name: 'Bold' })).toBeFocused();
  });

  test('the tab bar chooses, reports a second press and has a button of its own', async ({ page }) => {
    await openScene(page, 'bars');
    const bar = page.getByRole('navigation', { name: 'Main' });
    const tab = (name: string) => bar.getByRole('button', { name });
    await expect(tab('Home')).toHaveAttribute('aria-current', 'page');
    await tab('New').click();
    await expect(tab('New')).toHaveAttribute('aria-current', 'page');
    await expect(tab('Home')).not.toHaveAttribute('aria-current', 'page');
    await tab('New').click();
    await expect(tab('Off')).toBeDisabled();
    await bar.getByRole('button', { name: 'Search all' }).click();
    await expect(log(page)).toHaveText('new|again:new|search');
  });

  test('the search field submits, clears and cancels', async ({ page }) => {
    await openScene(page, 'bars');
    const field = page.getByRole('searchbox', { name: 'Search' });
    await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
    await field.fill('jazz');
    await field.press('Enter');
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await field.fill('rock');
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await field.fill('pop');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(field).toHaveValue('');
    await expect(field).not.toBeFocused();
    await expect(page.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
    await expect(log(page)).toHaveText('find:jazz|cancel');
  });
});

test.describe('List', () => {
  test('rows are a named list of links, buttons and controls', async ({ page }) => {
    await openScene(page, 'bars');
    const list = page.getByRole('list', { name: 'Recent' });
    await expect(list.getByRole('listitem')).toHaveCount(5);
    await list.getByRole('button', { name: /^Wi-Fi/ }).click();
    await expect(list.getByRole('link', { name: /Manual/ })).toHaveAttribute('href', '#manual');
    await expect(list.getByRole('button', { name: 'Off', exact: true })).toBeDisabled();
    const airplane = list.getByRole('switch', { name: 'Airplane mode' });
    await airplane.click();
    await expect(airplane).toBeChecked();
    await expect(log(page)).toHaveText('wifi');
  });
});

test.describe('Sidebar', () => {
  test('chooses, folds groups and moves with arrow keys', async ({ page }) => {
    await openScene(page, 'sidebar');
    const bar = page.getByRole('navigation', { name: 'Sections' });
    const row = (name: string | RegExp) => bar.getByRole('button', { name, exact: true });
    await expect(row(/^All notes/)).toHaveAttribute('aria-current', 'page');
    await expect(row('Red')).toHaveCount(0);
    await row('Tags').click();
    await expect(row('Red')).toBeVisible();
    await row('Work').focus();
    await page.keyboard.press('ArrowDown');
    await expect(row('Home')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(row('Home')).toHaveAttribute('aria-current', 'page');
    await expect(log(page)).toHaveText('home');
    await page.getByRole('button', { name: 'Toggle sidebar' }).click();
    await expect(bar).toBeHidden();
  });

  test('lies over the page on a small screen, and closes on Escape, outside and on a choice', async ({ page }) => {
    await page.setViewportSize({ width: 500, height: 600 });
    await openScene(page, 'sidebar');
    const bar = page.getByRole('navigation', { name: 'Sections' });
    const toggle = page.getByRole('button', { name: 'Toggle sidebar' });
    await expect(bar).toBeHidden();
    await toggle.click();
    await expect(bar).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(bar).toBeHidden();
    await toggle.click();
    await expect(bar).toBeInViewport();
    await page.mouse.click(480, 300);
    await expect(bar).toBeHidden();
    await toggle.click();
    await expect(bar).toBeInViewport();
    await bar.getByRole('button', { name: 'Shared' }).click();
    await expect(bar).toBeHidden();
    await expect(log(page)).toHaveText('shared');
  });
});

/** Only Liquid Glass moves with the finger. */
test.describe('Glass motion', () => {
  test.skip(design !== 'glass');
  const middle = async (locator: ReturnType<Page['locator']>) => {
    const box = (await locator.boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };

  test('a switch turns when its thumb is dragged, and only once', async ({ page }) => {
    await openScene(page, 'toggles');
    const alerts = page.getByRole('switch', { name: 'Alerts' });
    await alerts.scrollIntoViewIfNeeded();
    const [x, y] = await middle(alerts);
    await page.mouse.move(x + 10, y);
    await page.mouse.down();
    await page.mouse.move(x, y, { steps: 3 });
    await page.mouse.move(x - 30, y, { steps: 5 });
    await expect(alerts).not.toBeChecked();
    await page.mouse.up();
    await expect(alerts).not.toHaveAttribute('data-mk-driven');
    await expect(alerts).not.toBeChecked();
    await page.mouse.click(x, y);
    await expect(alerts).toBeChecked();
  });

  test('tabs are chosen by dragging the selection', async ({ page }) => {
    await openScene(page, 'tabs');
    const tabs = page.getByRole('tablist', { name: 'Account' }).getByRole('tab');
    const [from, y] = await middle(tabs.first());
    const [to] = await middle(tabs.last());
    await page.mouse.move(from, y);
    await page.mouse.down();
    await page.mouse.move(to, y, { steps: 8 });
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await page.mouse.up();
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  });

  test('a menu leaves nothing behind when it goes back into its button', async ({ page }) => {
    await openScene(page, 'menu');
    const button = page.getByRole('button', { name: 'Actions' });
    await button.click();
    await page.getByRole('menuitem', { name: 'Edit' }).click();
    await expect(page.locator('[data-scope="menu"][data-part="content"]')).toHaveCount(0);
    await expect(button).toHaveCSS('opacity', '1');
    await expect(log(page)).toHaveText('edit');
  });
});
test.describe('WheelPicker and WheelDatePicker', () => {
  test('supports keyboard navigation, skips disabled items, typeahead, and external controlled value', async ({ page }) => {
    await openScene(page, 'wheel');
    const grocery = page.getByRole('group', { name: 'Grocery wheel' });
    const amount = grocery.getByRole('listbox', { name: 'Amount' });
    const fruit = grocery.getByRole('listbox', { name: 'Fruit' });

    await amount.focus();
    await page.keyboard.press('ArrowDown');
    await expect(amount.getByRole('option', { selected: true })).toHaveText('2');
    // Item 3 is disabled, so ArrowDown skips straight to 4.
    await page.keyboard.press('ArrowDown');
    await expect(amount.getByRole('option', { selected: true })).toHaveText('4');
    await page.keyboard.press('PageDown');
    await expect(amount.getByRole('option', { selected: true })).toHaveText('9');
    await page.keyboard.press('End');
    await expect(amount.getByRole('option', { selected: true })).toHaveText('10');
    await page.keyboard.press('Home');
    await expect(amount.getByRole('option', { selected: true })).toHaveText('1');

    // Typeahead skips disabled Cherry and lands on Date.
    await fruit.focus();
    await page.keyboard.type('ba');
    await expect(fruit.getByRole('option', { selected: true })).toHaveText('Banana');
    await page.keyboard.press('ArrowDown');
    await expect(fruit.getByRole('option', { selected: true })).toHaveText('Date');

    // External controlled change scrolls the column to 8.
    const controlled = page.getByRole('group', { name: 'Controlled wheel' }).getByRole('listbox', { name: 'Level' });
    await page.getByRole('button', { name: 'Set to 8' }).click();
    await expect(controlled.getByRole('option', { selected: true })).toHaveText('8');
    await expect.poll(() => controlled.evaluate((el) => Math.round(el.scrollTop / 36))).toBe(7);

    // Date picker clamps Jan 31 to Feb 28 when month changes.
    const datePicker = page.getByRole('group', { name: 'Event date' });
    const monthList = datePicker.getByRole('listbox', { name: 'Month' });
    const dayList = datePicker.getByRole('listbox', { name: 'Day' });
    await monthList.focus();
    await page.keyboard.press('ArrowDown');
    await expect(dayList.getByRole('option', { selected: true })).toHaveText('28');
    await expect(log(page)).toContainText('d:2026-02-28');

    // 24h vs 12h columns follow locale.
    const time24 = page.getByRole('group', { name: 'Event time 24h' });
    await expect(time24.getByRole('listbox')).toHaveCount(2);
    const time12 = page.getByRole('group', { name: 'Event time 12h' });
    await expect(time12.getByRole('listbox')).toHaveCount(3);
  });

  test('snaps off disabled item when scrolled onto it', async ({ page }) => {
    await openScene(page, 'wheel');
    const amount = page.getByRole('group', { name: 'Grocery wheel' }).getByRole('listbox', { name: 'Amount' });
    await amount.evaluate((el) => {
      el.scrollTop = 2 * 36;
      el.dispatchEvent(new Event('scroll'));
    });
    await expect(amount.getByRole('option', { selected: true })).not.toHaveText('3');
  });
});

test.describe('MessageList, Message and MessageBar', () => {
  test('groups bubbles, shows typing text alternative, and pins scroll only when at end', async ({ page }) => {
    await openScene(page, 'chat');
    const list = page.getByRole('log', { name: 'Team chat' });
    await expect(list).toBeVisible();

    const messages = list.locator('[data-scope="message"][data-part="root"]');
    await expect(messages.nth(0)).toHaveAttribute('data-from', 'other');
    await expect(messages.nth(0)).not.toHaveAttribute('data-group-last', 'true');
    await expect(messages.nth(1)).toHaveAttribute('data-group-last', 'true');
    await expect(messages.nth(2)).toHaveAttribute('data-from', 'me');
    await expect(messages.nth(3)).toHaveAttribute('data-group-last', 'true');
    await expect(messages.nth(3)).toContainText('Read');

    // Consecutive gap 2px vs different sender gap 8px.
    const gapSame = await messages.nth(1).evaluate((el) => getComputedStyle(el).marginTop);
    const gapOther = await messages.nth(2).evaluate((el) => getComputedStyle(el).marginTop);
    expect(gapSame).toBe('2px');
    expect(gapOther).toBe('8px');

    // Typing bubble has text alternative.
    await page.getByRole('button', { name: 'Toggle typing' }).click();
    await expect(list.locator('[data-part="typing-text"]')).toHaveText('Typing');

    // Adding a message while at the bottom keeps scrolled to the end.
    await page.getByRole('button', { name: 'Add message' }).click();
    await expect.poll(() =>
      list.evaluate((el) => el.scrollHeight - el.scrollTop - el.clientHeight)
    ).toBeLessThanOrEqual(24);

    // Scrolling up keeps position when a new message arrives.
    await list.evaluate((el) => {
      el.scrollTop = 0;
      el.dispatchEvent(new Event('scroll'));
    });
    await page.waitForTimeout(50);
    await page.getByRole('button', { name: 'Add message' }).click();
    await page.waitForTimeout(50);
    expect(await list.evaluate((el) => el.scrollTop)).toBeLessThanOrEqual(24);
  });

  test('MessageBar grows, shows send button with text, skips IME Enter, sends and refocuses', async ({ page }) => {
    await openScene(page, 'chat');
    const input = page.getByRole('textbox', { name: 'Write a message' });
    const sendBtn = page.getByRole('button', { name: 'Send' }).first();

    await expect(sendBtn).toBeHidden();
    await input.fill('Hello');
    await expect(sendBtn).toBeVisible();

    // Shift+Enter inserts newline instead of sending.
    await input.press('Shift+Enter');
    await expect(log(page)).toHaveText('');

    // IME composing Enter does not send.
    await input.dispatchEvent('compositionstart');
    await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
    await input.dispatchEvent('compositionend');
    await expect(log(page)).toHaveText('');

    // Regular Enter sends, clears uncontrolled input, and keeps focus.
    await input.press('Enter');
    await expect(log(page)).toContainText('send:Hello');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(sendBtn).toBeHidden();

    // Controlled MessageBar works too.
    const controlled = page.getByRole('textbox', { name: 'Controlled message' });
    await controlled.fill('Hi team');
    await controlled.press('Enter');
    await expect(log(page)).toContainText('csend:Hi team');
    await expect(controlled).toHaveValue('');
  });
});

test.describe('ReorderList and ColorWell', () => {
  test('ReorderList supports keyboard lift/move/drop/cancel and pointer drag', async ({ page }) => {
    await openScene(page, 'lists');
    const list = page.getByRole('list', { name: 'Priority tasks' });
    const firstGrip = list.getByRole('button', { name: 'Drag to reorder Alpha' });

    // Keyboard reorder: pick up, move down, drop.
    await firstGrip.focus();
    await page.keyboard.press('Space');
    await expect(firstGrip).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await expect(log(page)).toContainText('order:beta,alpha,gamma,delta');

    // Keyboard cancel restores original position.
    await firstGrip.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(list.locator('[data-part="item"]').nth(1)).toHaveAttribute('data-id', 'alpha');

    // Pointer drag from grip moves beta below gamma.
    const betaGrip = list.getByRole('button', { name: 'Drag to reorder Beta' });
    const betaBox = (await betaGrip.boundingBox())!;
    const gammaBox = (await list.locator('[data-part="item"][data-id="gamma"]').boundingBox())!;
    await page.mouse.move(betaBox.x + betaBox.width / 2, betaBox.y + betaBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(betaBox.x + betaBox.width / 2, gammaBox.y + gammaBox.height / 2 + 8, { steps: 6 });
    await page.mouse.up();
    await expect(list.locator('[data-part="item"]').nth(2)).toHaveAttribute('data-id', 'beta');
  });

  test('ReorderList moves rows with buttons and keeps the focus', async ({ page }) => {
    await openScene(page, 'lists');
    const list = page.getByRole('list', { name: 'Priority tasks' });
    const rows = list.locator('[data-part="item"]');
    await list.getByRole('button', { name: 'Move down: Alpha' }).click();
    await expect(log(page)).toContainText('order:beta,alpha,gamma,delta');

    const up = list.getByRole('button', { name: 'Move up: Gamma' });
    await up.focus();
    await page.keyboard.press('Enter');
    await expect(rows.nth(1)).toHaveAttribute('data-id', 'gamma');
    await expect(up).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(rows.nth(0)).toHaveAttribute('data-id', 'gamma');
    await expect(up).toBeFocused();
    await expect(up).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await expect(rows.nth(0)).toHaveAttribute('data-id', 'gamma');

    // The grip keeps the focus too, while the row moves with the arrow keys.
    const grip = list.getByRole('button', { name: 'Drag to reorder Delta' });
    await grip.focus();
    await page.keyboard.press('Space');
    await expect(grip).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(rows.nth(1)).toHaveAttribute('data-id', 'delta');
    await expect(grip).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(rows.nth(3)).toHaveAttribute('data-id', 'delta');
    await expect(grip).toBeFocused();
  });

  test('ColorWell opens popover, supports 2D arrow keys in LTR/RTL, custom input, and controlled value', async ({ page }) => {
    await openScene(page, 'lists');
    const trigger = page.getByRole('button', { name: /Accent color/ });
    await trigger.click();
    const grid = page.getByRole('radiogroup', { name: 'Accent color' });
    await expect(grid).toBeVisible();

    const firstSwatch = grid.getByRole('radio').nth(0);
    await firstSwatch.focus();
    await page.keyboard.press('ArrowRight');
    await expect(grid.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(grid.getByRole('radio').nth(6)).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(grid.getByRole('radio').nth(5)).toHaveAttribute('aria-checked', 'true');

    // Native custom color input updates value.
    const customInput = page.locator('[data-scope="color-well"][data-part="custom-input"]');
    await customInput.fill('#123456');
    await expect(log(page)).toContainText('col:#123456');
    await page.keyboard.press('Escape');

    // Controlled ColorWell responds to external state.
    await page.getByRole('button', { name: 'Set red' }).click();
    await expect(page.getByRole('button', { name: /Border color: #FF3B30/ })).toBeVisible();

    // Disabled ColorWell does not open.
    await expect(page.getByRole('button', { name: /Locked color/ })).toBeDisabled();

    // RTL flips left/right arrows.
    await openScene(page, 'lists', '&dir=rtl');
    await page.getByRole('button', { name: /Accent color/ }).click();
    const rtlGrid = page.getByRole('radiogroup', { name: 'Accent color' });
    await rtlGrid.getByRole('radio').nth(0).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(rtlGrid.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');
  });
});

const openers: Record<string, string | null> = {
  bars: null,
  tabbars: null,
  sidebar: null,
  button: null,
  input: null,
  toggles: null,
  fields: null,
  pickers: '[data-scope="date-picker"][data-part="trigger"]',
  display: null,
  navigation: null,
  table: null,
  actions: null,
  feedback: null,
  wheel: null,
  chat: null,
  lists: '[data-scope="color-well"][data-part="trigger"]',
  extras: null,
  tabs: null,
  select: '[role="combobox"]',
  combobox: '[role="combobox"]',
  menu: 'button',
  popover: 'button',
  dialog: 'button',
  alertdialog: 'button',
  sheet: 'button',
  command: 'button',
  hovercard: null,
  contextmenu: null,
};

/**
 * Axe does not see `backdrop-filter`. This paints glass with the tone that leaves its text the least
 * contrast: what its filter makes of black in light mode, and of white or cyan in dark mode.
 */
const hardestGlass = `
  [data-mk-design="glass"], .mk-glass { --mk-glass-glass-face: rgb(133 133 133); }
  [data-mk-design="glass"][data-mk-mode="dark"], .mk-glass[data-mode="dark"] { --mk-glass-glass-face: rgb(107 107 107); }
  [data-mk-design="glass"] :is([data-floating], [data-scope="dialog"], [data-scope="command-palette"], [data-scope="toast"], [data-scope="sidebar"][data-part="panel"], [data-scope="tab-bar"], [data-scope="search-field"]),
  .mk-glass :is([data-floating], .mk-glass-dialog-content, .mk-glass-alert-dialog-content, .mk-glass-command-palette-content, .mk-glass-toast-item, .mk-glass-sidebar-panel, .mk-glass-tab-bar-bar, .mk-glass-tab-bar-action, .mk-glass-search-field-field, .mk-glass-search-field-cancel) { --mk-glass-glass-face: rgb(209 209 209); }
  [data-mk-design="glass"][data-mk-mode="dark"] :is([data-floating], [data-scope="dialog"], [data-scope="command-palette"], [data-scope="toast"], [data-scope="sidebar"][data-part="panel"], [data-scope="tab-bar"], [data-scope="search-field"]),
  .mk-glass[data-mode="dark"] :is([data-floating], .mk-glass-dialog-content, .mk-glass-alert-dialog-content, .mk-glass-command-palette-content, .mk-glass-toast-item, .mk-glass-sidebar-panel, .mk-glass-tab-bar-bar, .mk-glass-tab-bar-action, .mk-glass-search-field-field, .mk-glass-search-field-cancel) { --mk-glass-glass-face: rgb(0 70 70); }
  [data-mk-design="glass"] :is([data-floating], [data-scope="dialog"], [data-scope="command-palette"], [data-scope="toast"], [data-scope="notification"][data-part="root"], [data-scope="tip"][data-part="panel"]:not([data-inline]), [data-scope="edit-menu"][data-part="bar"]),
  .mk-glass :is([data-floating], .mk-glass-dialog-content, .mk-glass-alert-dialog-content, .mk-glass-command-palette-content, .mk-glass-toast-item, .mk-glass-notification, .mk-glass-tip-panel:not([data-inline]), .mk-glass-edit-menu-bar) { --mk-glass-glass-face: rgb(209 209 209); }
  [data-mk-design="glass"][data-mk-mode="dark"] :is([data-floating], [data-scope="dialog"], [data-scope="command-palette"], [data-scope="toast"], [data-scope="notification"][data-part="root"], [data-scope="tip"][data-part="panel"]:not([data-inline]), [data-scope="edit-menu"][data-part="bar"]),
  .mk-glass[data-mode="dark"] :is([data-floating], .mk-glass-dialog-content, .mk-glass-alert-dialog-content, .mk-glass-command-palette-content, .mk-glass-toast-item, .mk-glass-notification, .mk-glass-tip-panel:not([data-inline]), .mk-glass-edit-menu-bar) { --mk-glass-glass-face: rgb(0 70 70); }
`;

test('Liquid Glass follows the nearest text direction', async ({ page }) => {
  test.skip(design !== 'glass', 'only this design replaces :dir()');
  await openScene(page, 'button');
  const wrong = await page.evaluate(() => {
    const cases: Array<[outside: string, scope: string, around: string, itself: string, expected: string]> = [
      ['', '', '', '', 'ltr'],
      ['rtl', '', '', '', 'rtl'],
      ['', 'rtl', '', '', 'rtl'],
      ['', '', 'rtl', '', 'rtl'],
      ['', '', '', 'rtl', 'rtl'],
      ['rtl', 'ltr', '', '', 'ltr'],
      ['rtl', '', 'ltr', '', 'ltr'],
      ['', 'rtl', '', 'ltr', 'ltr'],
      ['ltr', 'rtl', '', '', 'rtl'],
      ['rtl', 'ltr', 'rtl', '', 'rtl'],
    ];
    const add = (parent: Element, dir: string, data: Record<string, string> = {}) => {
      const element = parent.appendChild(document.createElement('div'));
      if (dir) element.dir = dir;
      Object.assign(element.dataset, data);
      return element;
    };
    return cases.filter(([outside, scope, around, itself, expected]) => {
      const root = add(document.body, outside);
      const sheet = add(add(add(root, scope, { mkDesign: 'glass' }), around), itself, { scope: 'dialog', part: 'content', side: 'start' });
      sheet.className = 'mk-glass mk-glass-dialog-content';
      const start = getComputedStyle(sheet).getPropertyValue('--mk-glass-sheet-x').includes('-100%') ? 'ltr' : 'rtl';
      root.remove();
      return start !== expected;
    });
  });
  expect(wrong).toEqual([]);
});

test('Liquid Glass has a curve for browsers without linear(), and never needs :dir()', async ({ page }) => {
  test.skip(design !== 'glass', 'only Liquid Glass has springs');
  await openScene(page, 'button');
  const { curves, withDir } = await page.evaluate(() => {
    const rules: CSSStyleRule[] = [];
    const collect = (list: CSSRuleList, inSupports: boolean) => {
      for (const rule of Array.from(list)) {
        if (rule instanceof CSSStyleRule && !inSupports) rules.push(rule);
        else if ('cssRules' in rule) collect((rule as CSSGroupingRule).cssRules, inSupports || rule instanceof CSSSupportsRule);
      }
    };
    for (const sheet of Array.from(document.styleSheets)) collect(sheet.cssRules, false);
    return {
      curves: rules.map((rule) => rule.style.getPropertyValue('--mk-glass-spring-press').trim()).filter(Boolean),
      withDir: rules.filter((rule) => rule.selectorText.includes(':dir(')).map((rule) => rule.selectorText),
    };
  });
  expect(curves.length).toBeGreaterThan(0);
  expect(curves.every((curve) => curve.startsWith('cubic-bezier'))).toBe(true);
  expect(withDir).toEqual([]);
});

for (const [scene, opener] of Object.entries(openers)) {
  for (const mode of ['light', 'dark']) {
    test(`axe finds no violations: ${scene}, ${mode}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openScene(page, scene, `&mode=${mode}`);
      if (opener) await page.locator(opener).first().click();
      if (design === 'glass') await page.addStyleTag({ content: hardestGlass });
      // Text that is still fading in has less contrast.
      await page.evaluate(() =>
        Promise.all(
          document
            .getAnimations()
            .filter((it) => it.effect?.getComputedTiming().endTime !== Infinity)
            .map((it) => it.finished.catch(() => undefined))
        )
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }
}

test.describe('Extras', () => {
  test('Fab opens menu items, supports arrows, Escape, outside press, extended and controlled', async ({ page }) => {
    await openScene(page, 'extras');
    await page.getByRole('button', { name: 'Compose' }).click();
    await page.getByRole('button', { name: 'New note' }).click();
    await expect(log(page)).toHaveText('fab:compose|fab:extended');

    const trigger = page.getByRole('button', { name: 'Quick actions' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    const box = (await trigger.boundingBox())!;
    expect(Math.round(box.height)).toBe(56);
    expect(Math.round(box.width)).toBe(56);

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const menu = page.getByRole('menu', { name: 'Quick actions' });
    await expect(menu.getByRole('menuitem')).toHaveCount(3);
    const iconSize = await menu.locator('[data-part="item-icon"]').first().evaluate((el) => ({
      width: (el as HTMLElement).offsetWidth,
      height: (el as HTMLElement).offsetHeight,
    }));
    expect(iconSize.height).toBe(44);
    expect(iconSize.width).toBe(44);

    // Icon rotates 45deg while open.
    await expect(trigger.locator('[data-part="icon"]')).toHaveCSS('rotate', '45deg');

    // Keyboard arrow navigation & selection.
    await trigger.focus();
    await page.keyboard.press('ArrowUp');
    await expect(menu.getByRole('menuitem', { name: 'Photo' })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(menu.getByRole('menuitem', { name: 'Note' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(log(page)).toContainText('fab:note');

    // Escape closes.
    await trigger.focus();
    await page.keyboard.press('ArrowUp');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // Outside press closes.
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.getByRole('button', { name: 'Page button' }).click();
    await expect(menu).toHaveCount(0);
    await expect(log(page)).toContainText('page:clicked');

    // Controlled toggle works.
    await page.getByRole('button', { name: 'Toggle FAB' }).click();
    await expect(menu).toBeVisible();
  });

  test('Tip shows seamless arrowed glass, does not take focus or block page, and renders inline card', async ({ page }) => {
    await openScene(page, 'extras');
    // Inline card is visible without an arrow.
    const inlineTip = page.getByRole('region', { name: 'Sync enabled' });
    await expect(inlineTip).toBeVisible();
    await expect(inlineTip.locator('svg[data-part="frame"]')).toHaveCount(0);
    await inlineTip.getByRole('button', { name: 'Settings' }).click();
    await expect(log(page)).toContainText('tip:settings');

    // Floating tip opens without stealing focus and uses a single-element SVG mask arrow.
    const showBtn = page.getByRole('button', { name: 'Show tip' });
    await showBtn.focus();
    await page.keyboard.press('Enter');
    const floatingTip = page.getByRole('region', { name: 'Floating tip' });
    await expect(floatingTip).toBeVisible();
    await expect(showBtn).toBeFocused();
    const mask = await floatingTip.evaluate((el) => {
      const s = getComputedStyle(el);
      return s.maskImage || (s as unknown as { webkitMaskImage?: string }).webkitMaskImage || '';
    });
    expect(mask).toContain('data:image/svg+xml');

    // Close button is 44px hit area with 26px visual circle.
    const closeBox = (await floatingTip.getByRole('button', { name: 'Close' }).boundingBox())!;
    expect(Math.round(closeBox.width)).toBe(44);
    expect(Math.round(closeBox.height)).toBe(44);
    const circleBox = (await floatingTip.locator('[data-part="close-circle"]').boundingBox())!;
    expect(Math.round(circleBox.width)).toBe(26);

    // Does not block page interactions.
    await page.getByRole('button', { name: 'Page button' }).click();
    await expect(log(page)).toContainText('page:clicked');
    await expect(floatingTip).toBeVisible();

    // Closes via close button.
    await floatingTip.getByRole('button', { name: 'Close' }).click();
    await expect(floatingTip).toHaveCount(0);

    // Reopens and closes on Escape.
    await showBtn.click();
    await expect(floatingTip).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(floatingTip).toHaveCount(0);
  });

  test('EditMenu appears over selection, overflows behind chevron menu, keeps selection, and supports Alt+F10/Escape', async ({ page }) => {
    await openScene(page, 'extras');
    const para = page.getByTestId('selectable-text');
    await para.scrollIntoViewIfNeeded();

    await para.evaluate((el) => {
      const range = document.createRange();
      range.setStart(el.firstChild!, 0);
      range.setEnd(el.firstChild!, 18);
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }));
    });

    const bar = page.getByRole('toolbar', { name: 'Edit actions' });
    await expect(bar).toBeVisible();
    const barSize = await bar.evaluate((el) => ({
      width: el.offsetWidth,
      height: el.offsetHeight,
    }));
    expect(barSize.height).toBe(44);
    expect(barSize.width).toBeLessThanOrEqual(356);

    // Overflow moves behind the chevron menu button.
    const more = bar.getByRole('button', { name: 'More actions' });
    await expect(more).toBeVisible();

    // Pressing the bar keeps the selection alive.
    await bar.dispatchEvent('pointerdown', { bubbles: true, cancelable: true });
    const selectedText = await page.evaluate(() => window.getSelection()?.toString() ?? '');
    expect(selectedText.length).toBeGreaterThan(0);

    // Follows scrolling.
    const yBefore = (await bar.boundingBox())!.y;
    await page.getByTestId('edit-scroller').evaluate((el) => (el.scrollTop += 40));
    await expect.poll(async () => Math.abs((await bar.boundingBox())!.y - yBefore)).toBeGreaterThan(10);

    // Alt+F10 moves focus into the toolbar, Escape closes and returns focus.
    await page.keyboard.press('Alt+F10');
    await expect(bar.getByRole('button', { name: 'Cut' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);

    // Reopen and use overflow chevron menu (re-select because WebKit clears selection when focus enters the toolbar).
    await para.evaluate((el) => {
      const range = document.createRange();
      range.setStart(el.firstChild!, 0);
      range.setEnd(el.firstChild!, 18);
      const sel = window.getSelection()!;
      sel.removeAllRanges();
      sel.addRange(range);
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true }));
    });
    await expect(bar).toBeVisible();
    await bar.getByRole('button', { name: 'More actions' }).click();
    const overflowMenu = page.getByRole('menu');
    await expect(overflowMenu).toBeVisible();
    await overflowMenu.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(log(page)).toContainText('edit:delete');
  });

  test('ListIndex skips with dots when short, scrubs with bubble, and works as keyboard slider', async ({ page }) => {
    await openScene(page, 'extras');
    const rail = page.getByRole('slider', { name: 'Contacts index' });
    await expect(rail).toHaveAttribute('aria-valuetext', 'A');
    const box = (await rail.boundingBox())!;
    expect(Math.round(box.width)).toBe(24);

    // Compact rail omits items and shows dots between.
    const compact = page.getByRole('slider', { name: 'Compact index' });
    await expect.poll(() => compact.locator('[data-part="dot"]').count()).toBeGreaterThan(0);

    // Keyboard slider navigation.
    await rail.focus();
    await page.keyboard.press('ArrowDown');
    await expect(rail).toHaveAttribute('aria-valuetext', 'B');
    await page.keyboard.press('End');
    await expect(rail).toHaveAttribute('aria-valuetext', 'Z');
    await page.keyboard.press('Home');
    await expect(rail).toHaveAttribute('aria-valuetext', 'A');

    // Pointer press & drag shows 56px bubble and selects immediately.
    const railBox = (await rail.boundingBox())!;
    await rail.evaluate((el, y) => {
      el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true, button: 0, clientY: y }));
    }, railBox.y + railBox.height / 2);
    const bubble = rail.locator('[data-part="bubble"]');
    const bubbleSize = await bubble.evaluate((el) => ({
      width: (el as HTMLElement).offsetWidth,
      height: (el as HTMLElement).offsetHeight,
    }));
    expect(bubbleSize.width).toBe(56);
    expect(bubbleSize.height).toBe(56);
    await expect(rail).toHaveAttribute('data-scrubbing', '');
    await expect(page.getByTestId('index-value')).not.toHaveText('A');
    await rail.evaluate((el) => {
      el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true }));
    });
    await expect(rail).not.toHaveAttribute('data-scrubbing');
  });

  test('ListIndex mirrors bubble in RTL', async ({ page }) => {
    await openScene(page, 'extras', '&dir=rtl');
    const rail = page.getByRole('slider', { name: 'Contacts index' });
    const railBox = (await rail.boundingBox())!;
    const bubbleBox = (await rail.locator('[data-part="bubble"]').boundingBox())!;
    // In RTL, inline-end is physical left, so the bubble sits to the right of the rail.
    expect(bubbleBox.x).toBeGreaterThan(railBox.x);
  });
});

async function dispatchPointerSwipe(
  page: Page,
  target: import('@playwright/test').Locator,
  points: Array<{ dx: number; dy: number; dt?: number }>
): Promise<void> {
  const box = (await target.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await target.evaluate(
    (el, { cx, cy, points }) => {
      const fire = (type: string, x: number, y: number, pointerId = 7) => {
        el.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId,
            pointerType: 'touch',
            isPrimary: true,
            button: 0,
            buttons: type === 'pointerup' ? 0 : 1,
            clientX: x,
            clientY: y,
          })
        );
      };
      fire('pointerdown', cx, cy);
      for (const p of points) {
        fire('pointermove', cx + p.dx, cy + p.dy);
      }
      const last = points[points.length - 1] ?? { dx: 0, dy: 0 };
      fire('pointerup', cx + last.dx, cy + last.dy);
    },
    { cx, cy, points }
  );
}

test.describe('Chip', () => {
  test('toggles, removes with click and Backspace/Delete, and ignores disabled', async ({ page }) => {
    await openScene(page, 'actions');

    const designChip = page.getByRole('button', { name: 'Design' });
    await expect(designChip).toHaveAttribute('aria-pressed', 'true');
    await designChip.click();
    await expect(designChip).toHaveAttribute('aria-pressed', 'false');

    await page.getByRole('button', { name: 'Remove Filter' }).click();
    await expect(log(page)).toContainText('remove:Filter');

    const filterChip = page.getByRole('button', { name: 'Filter', exact: true });
    await filterChip.focus();
    await page.keyboard.press('Backspace');
    await expect(log(page)).toContainText('design:false|remove:Filter|remove:Filter');

    const removable = page.locator('[data-scope="chip"][data-part="root"]').filter({ hasText: 'Removable' });
    await removable.focus();
    await page.keyboard.press('Delete');
    await expect(log(page)).toContainText('remove:Removable');

    const disabledBtn = page.getByRole('button', { name: 'Disabled', exact: true });
    await expect(disabledBtn).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Remove Disabled' })).toBeDisabled();
  });
});

test.describe('SwipeActions', () => {
  test('opens on swipe past half width, respects axis lock, full swipe, mutual exclusion, and keyboard focus', async ({ page }) => {
    await openScene(page, 'actions');
    const row1 = page.getByTestId('swipe-row-1');
    const row2 = page.getByTestId('swipe-row-2');
    const row1Content = row1.locator('[data-scope="swipe-actions"][data-part="content"]');
    const row2Content = row2.locator('[data-scope="swipe-actions"][data-part="content"]');

    // Vertical swipe stays locked to page scrolling.
    await dispatchPointerSwipe(page, row1Content, [
      { dx: 4, dy: 20 },
      { dx: 6, dy: 80 },
    ]);
    await expect(row1).not.toHaveAttribute('data-open');

    // Horizontal swipe past half trailing width (2 buttons = 136px -> half = 68px) opens trailing.
    await dispatchPointerSwipe(page, row1Content, [
      { dx: -20, dy: 0 },
      { dx: -95, dy: 0 },
    ]);
    await expect(row1).toHaveAttribute('data-open', 'trailing');

    // Opening row 2 closes row 1 (mutual exclusion inside list).
    await dispatchPointerSwipe(page, row2Content, [
      { dx: 20, dy: 0 },
      { dx: 60, dy: 0 },
    ]);
    await expect(row2).toHaveAttribute('data-open', 'leading');
    await expect(row1).not.toHaveAttribute('data-open');

    // Clicking outside closes row 2.
    await page.mouse.click(5, 5);
    await expect(row2).not.toHaveAttribute('data-open');

    // Full swipe past 65% runs outermost trailing action (Delete).
    const width = (await row1.boundingBox())!.width;
    await dispatchPointerSwipe(page, row1Content, [
      { dx: -30, dy: 0 },
      { dx: -(width * 0.72), dy: 0 },
    ]);
    await expect(log(page)).toContainText('action:delete');

    // Keyboard: focusing an action button opens the row, Escape closes it.
    const pinBtn = row1.getByRole('button', { name: 'Pin' });
    await pinBtn.focus();
    await expect(row1).toHaveAttribute('data-open', 'leading');
    await page.keyboard.press('Escape');
    await expect(row1).not.toHaveAttribute('data-open');
  });

  test('reverses swipe direction in RTL', async ({ page }) => {
    await openScene(page, 'actions', '&dir=rtl');
    const row1 = page.getByTestId('swipe-row-1');
    const row1Content = row1.locator('[data-scope="swipe-actions"][data-part="content"]');
    // In RTL, leading is on the right edge, so swiping left reveals leading.
    await dispatchPointerSwipe(page, row1Content, [
      { dx: -20, dy: 0 },
      { dx: -60, dy: 0 },
    ]);
    await expect(row1).toHaveAttribute('data-open', 'leading');
  });
});

test.describe('Sheet with heights', () => {
  test('is dragged to another height, and down until it closes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'sheet');
    await page.getByRole('button', { name: 'Open places' }).click();
    const sheet = page.getByRole('dialog', { name: 'Places' });
    const height = () => sheet.evaluate((element) => Math.round(element.getBoundingClientRect().height));
    await expect.poll(height).toBe(280);
    const drag = async (by: number) => {
      const box = (await sheet.boundingBox())!;
      const [x, y] = [box.x + box.width / 2, box.y + 10];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + by, { steps: 10 });
      // It rests, so that the distance decides and not the speed.
      await page.waitForTimeout(120);
      await page.mouse.up();
    };
    await drag(-230);
    await expect.poll(height).toBe(560);
    await drag(60);
    await expect.poll(height).toBe(560);
    await drag(260);
    await expect.poll(height).toBe(280);
    await drag(200);
    await expect(sheet).toHaveCount(0);
    await expect(log(page)).toHaveText('places:true|detent:1|detent:0|places:false');
  });

  test('changes its height with the keyboard', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'sheet');
    await page.getByRole('button', { name: 'Open places' }).click();
    const grabber = page.getByRole('slider', { name: 'Height of the panel' });
    await grabber.focus();
    await expect(grabber).toHaveAttribute('aria-valuenow', '1');
    await page.keyboard.press('ArrowUp');
    await expect(grabber).toHaveAttribute('aria-valuenow', '2');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Home');
    await expect(grabber).toHaveAttribute('aria-valuenow', '1');
    await expect(log(page)).toHaveText('places:true|detent:1|detent:0');
  });

  test('a full dialog covers the screen', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openScene(page, 'sheet');
    await page.getByRole('button', { name: 'Open full' }).click();
    const box = (await page.getByRole('dialog', { name: 'Whole screen' }).boundingBox())!;
    expect([box.x, box.y, box.height]).toEqual([0, 0, 700]);
    expect(box.width).toBeGreaterThanOrEqual(985);
  });
});

test.describe('ActionSheet', () => {
  test('opens from trigger, selects action, skips disabled, closes with Cancel, Escape, and backdrop', async ({ page }) => {
    await openScene(page, 'actions');
    const trigger = page.getByRole('button', { name: 'Open choices' });
    await trigger.click();

    const dialog = page.getByRole('dialog', { name: 'Photo options' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
    await expect(dialog.getByRole('button', { name: 'Delete photo' })).toHaveAttribute('data-destructive', 'true');

    await dialog.getByRole('button', { name: 'Share' }).click();
    await expect(dialog).toHaveCount(0);
    await expect(log(page)).toContainText('sheet:share');

    // Cancel closes.
    await trigger.click();
    await page.getByRole('dialog', { name: 'Photo options' }).getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toHaveCount(0);

    // Escape closes.
    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);

    // Backdrop press closes.
    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(dialog).toHaveCount(0);
  });
});

test.describe('PageControl', () => {
  test('supports slider semantics, arrow keys, Home/End, tap halves, dot shrinking, and RTL', async ({ page }) => {
    await openScene(page, 'feedback');
    const pc = page.getByRole('slider', { name: 'Onboarding pages' });
    await expect(pc).toHaveAttribute('aria-valuetext', 'Page 2 of 5');

    await pc.focus();
    await page.keyboard.press('ArrowRight');
    await expect(pc).toHaveAttribute('aria-valuetext', 'Page 3 of 5');
    await page.keyboard.press('Home');
    await expect(pc).toHaveAttribute('aria-valuetext', 'Page 1 of 5');
    await page.keyboard.press('End');
    await expect(pc).toHaveAttribute('aria-valuetext', 'Page 5 of 5');

    // Tap left half goes back one page.
    const box = (await pc.boundingBox())!;
    await page.mouse.click(box.x + box.width * 0.2, box.y + box.height / 2);
    await expect(pc).toHaveAttribute('aria-valuetext', 'Page 4 of 5');

    // Long row caps visible dots at 9 and shrinks ends.
    const gallery = page.getByRole('slider', { name: 'Gallery pages' });
    await expect(gallery.locator('[data-part="dot"]')).toHaveCount(9);
    await expect(gallery.locator('[data-part="dot"][data-edge="tiny"]')).toHaveCount(2);

    // RTL flips arrow keys.
    await openScene(page, 'feedback', '&dir=rtl');
    const rtlPc = page.getByRole('slider', { name: 'Onboarding pages' });
    await rtlPc.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(rtlPc).toHaveAttribute('aria-valuetext', 'Page 3 of 5');
  });
});

test.describe('PullToRefresh', () => {
  test('triggers via keyboard refresh button and pointer pull past threshold', async ({ page }) => {
    await openScene(page, 'feedback');
    const area = page.getByTestId('ptr-area');
    const refreshBtn = area.getByRole('button', { name: 'Refresh' });

    await refreshBtn.focus();
    await expect(refreshBtn).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(area.getByRole('status')).toHaveText('Loading...');
    await expect(log(page)).toContainText('refresh:1');

    // Pull down ~110px (110^0.85 ≈ 54 > 44 threshold).
    await dispatchPointerSwipe(page, area, [
      { dx: 0, dy: 20 },
      { dx: 0, dy: 110 },
    ]);
    await expect(log(page)).toContainText('refresh:2');
  });
});

test.describe('Notification', () => {
  test('renders non-modal status banner, triggers onPress, auto-dismisses, pauses on hover, and swipes up', async ({ page }) => {
    await openScene(page, 'feedback');
    const showBtn = page.getByRole('button', { name: 'Show banner' });
    await showBtn.focus();
    await page.keyboard.press('Enter');

    const banner = page.getByRole('status').filter({ hasText: 'New message' });
    await expect(banner).toBeVisible();
    // Must not steal focus.
    await expect(showBtn).toBeFocused();

    // Pressable banner acts as a button.
    await banner.getByRole('button', { name: /New message/ }).click();
    await expect(log(page)).toContainText('notif:press');

    // Swipe up past half height dismisses.
    await dispatchPointerSwipe(page, banner, [
      { dx: 0, dy: -15 },
      { dx: 0, dy: -70 },
    ]);
    await expect(banner).toHaveCount(0);

    // Timed banner pauses while hovered and dismisses after leaving.
    await page.getByRole('button', { name: 'Show timed' }).click();
    const timed = page.getByRole('status').filter({ hasText: 'Timed update' });
    await expect(timed).toBeVisible();
    await timed.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished.catch(() => undefined)))
    );
    await timed.hover();
    await page.waitForTimeout(1000);
    await expect(timed).toBeVisible();
    await page.mouse.move(10, 600);
    await expect(timed).toHaveCount(0);
  });
});
