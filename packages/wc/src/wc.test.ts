import { beforeEach, describe, expect, it } from 'vitest';
import {
  MONOK_ACCORDION_TAG,
  MONOK_BADGE_TAG,
  MONOK_BUTTON_TAG,
  MONOK_CHECKBOX_TAG,
  MONOK_SWITCH_TAG,
  MONOK_TABS_TAG,
  registerMonokAccordion,
  registerMonokBadge,
  registerMonokButton,
  registerMonokCheckbox,
  registerMonokSwitch,
  registerMonokTabs,
  type MonokAccordionElement,
  type MonokCheckboxElement,
  type MonokCheckboxState,
  type MonokSwitchElement,
  type MonokTabsElement,
} from './index.js';

describe('@monok-ui/wc (non-destructive Light DOM)', () => {
  beforeEach(() => {
    registerMonokButton();
    registerMonokSwitch();
    registerMonokBadge();
    registerMonokCheckbox();
    registerMonokTabs();
    registerMonokAccordion();
    document.body.innerHTML = '';
  });

  it('registers elements idempotently', () => {
    expect(customElements.get(MONOK_BUTTON_TAG)).toBeDefined();
    expect(customElements.get(MONOK_SWITCH_TAG)).toBeDefined();
    expect(customElements.get(MONOK_BADGE_TAG)).toBeDefined();
    expect(customElements.get(MONOK_CHECKBOX_TAG)).toBeDefined();
    expect(customElements.get(MONOK_TABS_TAG)).toBeDefined();
    expect(customElements.get(MONOK_ACCORDION_TAG)).toBeDefined();
    expect(registerMonokButton()).toBe(false);
    expect(registerMonokSwitch()).toBe(false);
    expect(registerMonokBadge()).toBe(false);
    expect(registerMonokCheckbox()).toBe(false);
    expect(registerMonokTabs()).toBe(false);
    expect(registerMonokAccordion()).toBe(false);
  });

  it('preserves child DOM node identity inside mk-wc-button and dispatches mk-press', () => {
    const host = document.createElement(MONOK_BUTTON_TAG);
    const nativeBtn = document.createElement('button');
    const iconSpan = document.createElement('span');
    iconSpan.textContent = '★';
    const labelText = document.createTextNode('Save');
    nativeBtn.append(iconSpan, labelText);
    host.appendChild(nativeBtn);

    document.body.appendChild(host);

    // Non-destructive ownership invariant: exact same child nodes remain in place
    expect(host.firstChild).toBe(nativeBtn);
    expect(nativeBtn.childNodes[0]).toBe(iconSpan);
    expect(nativeBtn.childNodes[1]).toBe(labelText);
    expect(nativeBtn.getAttribute('data-scope')).toBe('button');
    expect(nativeBtn.getAttribute('data-pressed')).toBe('false');

    let presses = 0;
    host.addEventListener('mk-press', () => {
      presses += 1;
    });

    nativeBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(nativeBtn.getAttribute('data-pressed')).toBe('true');

    nativeBtn.click();
    expect(nativeBtn.getAttribute('data-pressed')).toBe('false');
    expect(presses).toBe(1);

    // Disabled guard blocks mk-press
    host.setAttribute('disabled', '');
    nativeBtn.click();
    expect(nativeBtn.getAttribute('data-disabled')).toBe('true');
    expect(presses).toBe(1);
  });

  it('enhances standalone mk-wc-button when no child <button> is present', () => {
    const host = document.createElement(MONOK_BUTTON_TAG);
    const label = document.createTextNode('Launch');
    host.appendChild(label);
    document.body.appendChild(host);

    expect(host.firstChild).toBe(label);
    expect(host.getAttribute('role')).toBe('button');
    expect(host.getAttribute('tabindex')).toBe('0');

    let presses = 0;
    host.addEventListener('mk-press', () => {
      presses += 1;
    });
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.getAttribute('data-pressed')).toBe('true');
    host.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    expect(host.getAttribute('data-pressed')).toBe('false');
    expect(presses).toBe(1);
  });

  it('handles uncontrolled keyboard toggle and aria-checked sync on mk-wc-switch', () => {
    const sw = document.createElement(MONOK_SWITCH_TAG) as MonokSwitchElement;
    const thumb = document.createElement('span');
    sw.appendChild(thumb);
    document.body.appendChild(sw);

    expect(sw.firstChild).toBe(thumb);
    expect(sw.getAttribute('role')).toBe('switch');
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(sw.getAttribute('data-state')).toBe('unchecked');

    const observed: boolean[] = [];
    sw.addEventListener('mk-change', (ev) => {
      observed.push((ev as CustomEvent<{ checked: boolean }>).detail.checked);
    });

    sw.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(sw.getAttribute('data-state')).toBe('checked');

    sw.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(observed).toEqual([true, false]);
  });

  it('respects controlled checked prop and disabled guard on mk-wc-switch', () => {
    const sw = document.createElement(MONOK_SWITCH_TAG) as MonokSwitchElement;
    sw.setAttribute('checked', 'true');
    document.body.appendChild(sw);

    const observed: boolean[] = [];
    sw.addEventListener('mk-change', (ev) => {
      observed.push((ev as CustomEvent<{ checked: boolean }>).detail.checked);
    });

    // Controlled mode emits intent but does not self-mutate until host updates attribute
    sw.click();
    expect(observed).toEqual([false]);
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute('aria-checked')).toBe('true');

    // Host commits updated controlled value
    sw.setAttribute('checked', 'false');
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute('aria-checked')).toBe('false');

    // Disabled blocks toggles
    sw.setAttribute('disabled', '');
    sw.click();
    expect(observed).toEqual([false]);
    expect(sw.getAttribute('tabindex')).toBe('-1');
  });

  it('syncs tone to data-tone on mk-wc-badge without touching children', () => {
    const badge = document.createElement(MONOK_BADGE_TAG);
    const inner = document.createElement('strong');
    inner.textContent = 'Beta';
    badge.appendChild(inner);
    badge.setAttribute('tone', 'accent');
    document.body.appendChild(badge);

    expect(badge.firstChild).toBe(inner);
    expect(badge.getAttribute('data-scope')).toBe('badge');
    expect(badge.getAttribute('data-tone')).toBe('accent');

    badge.setAttribute('tone', 'success');
    expect(badge.getAttribute('data-tone')).toBe('success');
  });

  it('supports tri-state uncontrolled & controlled modes on mk-wc-checkbox without mutating children', () => {
    const cb = document.createElement(MONOK_CHECKBOX_TAG) as MonokCheckboxElement;
    cb.setAttribute('indeterminate', '');
    const indicator = document.createElement('span');
    indicator.setAttribute('data-part', 'indicator');
    indicator.textContent = '−';
    cb.appendChild(indicator);
    document.body.appendChild(cb);

    expect(cb.firstChild).toBe(indicator);
    expect(cb.getAttribute('role')).toBe('checkbox');
    expect(cb.getAttribute('aria-checked')).toBe('mixed');
    expect(cb.getAttribute('data-state')).toBe('indeterminate');
    expect(indicator.getAttribute('data-state')).toBe('indeterminate');

    const changes: MonokCheckboxState[] = [];
    cb.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ checked: MonokCheckboxState }>).detail.checked);
    });

    // Indeterminate -> checked -> unchecked
    cb.click();
    expect(cb.checked).toBe(true);
    expect(cb.getAttribute('aria-checked')).toBe('true');
    expect(cb.getAttribute('data-state')).toBe('checked');
    expect(indicator.getAttribute('data-state')).toBe('checked');

    cb.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(cb.checked).toBe(false);
    expect(cb.getAttribute('aria-checked')).toBe('false');
    expect(changes).toEqual([true, false]);

    // Controlled mode emits intent without mutating host-owned state
    cb.setAttribute('checked', 'true');
    cb.click();
    expect(cb.checked).toBe(true);
    expect(cb.getAttribute('aria-checked')).toBe('true');
    expect(changes).toEqual([true, false, false]);

    cb.setAttribute('checked', 'false');
    expect(cb.checked).toBe(false);

    // Disabled guard blocks toggle
    cb.setAttribute('disabled', '');
    cb.click();
    expect(cb.getAttribute('tabindex')).toBe('-1');
    expect(changes).toEqual([true, false, false]);
  });

  it('enhances mk-wc-tabs with roving focus, orientation, manual mode, and preserved nodes', () => {
    const tabs = document.createElement(MONOK_TABS_TAG) as MonokTabsElement;
    tabs.setAttribute('default-value', 'a');

    const list = document.createElement('div');
    list.setAttribute('data-part', 'list');

    const tabA = document.createElement('button');
    tabA.id = 'tab-a';
    tabA.setAttribute('data-part', 'trigger');
    tabA.setAttribute('data-value', 'a');
    tabA.textContent = 'A';

    const tabB = document.createElement('button');
    tabB.id = 'tab-b';
    tabB.setAttribute('data-part', 'trigger');
    tabB.setAttribute('data-value', 'b');
    tabB.setAttribute('disabled', '');
    tabB.textContent = 'B';

    const tabC = document.createElement('button');
    tabC.id = 'tab-c';
    tabC.setAttribute('data-part', 'trigger');
    tabC.setAttribute('data-value', 'c');
    tabC.textContent = 'C';

    list.append(tabA, tabB, tabC);

    const panelA = document.createElement('div');
    panelA.id = 'panel-a';
    panelA.setAttribute('data-part', 'panel');
    panelA.setAttribute('data-value', 'a');
    panelA.textContent = 'Panel A';

    const panelC = document.createElement('div');
    panelC.id = 'panel-c';
    panelC.setAttribute('data-part', 'panel');
    panelC.setAttribute('data-value', 'c');
    panelC.textContent = 'Panel C';

    tabs.append(list, panelA, panelC);
    document.body.appendChild(tabs);

    // Child DOM identity preserved + aria wiring only where IDs exist
    expect(tabs.children[0]).toBe(list);
    expect(list.children[0]).toBe(tabA);
    expect(tabA.getAttribute('aria-controls')).toBe('panel-a');
    expect(panelA.getAttribute('aria-labelledby')).toBe('tab-a');
    expect(panelA.hidden).toBe(false);
    expect(panelC.hidden).toBe(true);

    const changes: string[] = [];
    tabs.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: string }>).detail.value);
    });

    // Disabled tab click ignored
    tabB.click();
    expect(tabs.value).toBe('a');
    expect(changes).toEqual([]);

    // ArrowRight skips disabled tab B and activates C in automatic mode
    tabA.focus();
    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(tabC);
    expect(tabs.value).toBe('c');
    expect(panelA.hidden).toBe(true);
    expect(panelC.hidden).toBe(false);
    expect(changes).toEqual(['c']);

    // Vertical + manual mode moves focus without selecting until Enter
    tabs.setAttribute('orientation', 'vertical');
    tabs.setAttribute('activation-mode', 'manual');
    tabC.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(tabA);
    expect(tabs.value).toBe('c');
    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(tabs.value).toBe('a');
    expect(changes).toEqual(['c', 'a']);

    // Controlled value blocks self-mutation until host updates attribute
    tabs.setAttribute('value', 'a');
    tabC.click();
    expect(tabs.value).toBe('a');
    expect(panelA.hidden).toBe(false);
    expect(changes).toEqual(['c', 'a', 'c']);
    tabs.setAttribute('value', 'c');
    expect(panelC.hidden).toBe(false);
  });

  it('enhances mk-wc-accordion with single/multiple, collapsible guard, and keyboard nav', () => {
    const acc = document.createElement(MONOK_ACCORDION_TAG) as MonokAccordionElement;
    acc.setAttribute('default-value', 'one');
    acc.setAttribute('collapsible', 'false');

    const makeItem = (value: string, disabled = false) => {
      const item = document.createElement('div');
      item.setAttribute('data-part', 'item');
      item.setAttribute('data-value', value);
      if (disabled) item.setAttribute('disabled', '');

      const trigger = document.createElement('button');
      trigger.id = `acc-t-${value}`;
      trigger.setAttribute('data-part', 'trigger');
      trigger.textContent = value;

      const content = document.createElement('div');
      content.id = `acc-c-${value}`;
      content.setAttribute('data-part', 'content');
      content.textContent = `Body ${value}`;

      item.append(trigger, content);
      return { item, trigger, content };
    };

    const one = makeItem('one');
    const two = makeItem('two', true);
    const three = makeItem('three');
    acc.append(one.item, two.item, three.item);
    document.body.appendChild(acc);

    expect(acc.children[0]).toBe(one.item);
    expect(one.trigger.getAttribute('aria-expanded')).toBe('true');
    expect(one.trigger.getAttribute('aria-controls')).toBe('acc-c-one');
    expect(one.content.hidden).toBe(false);
    expect(three.content.hidden).toBe(true);

    const changes: string[][] = [];
    acc.addEventListener('mk-change', (ev) => {
      changes.push((ev as CustomEvent<{ value: string[] }>).detail.value);
    });

    // collapsible=false prevents closing the only open item
    one.trigger.click();
    expect(acc.value).toEqual(['one']);
    expect(changes).toEqual([]);

    // Disabled item ignored
    two.trigger.click();
    expect(acc.value).toEqual(['one']);

    // ArrowDown skips disabled item and focuses three
    one.trigger.focus();
    one.trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(three.trigger);

    // Clicking three replaces one in single mode
    three.trigger.click();
    expect(acc.value).toEqual(['three']);
    expect(one.content.hidden).toBe(true);
    expect(three.content.hidden).toBe(false);

    // Multiple mode opens both items
    acc.setAttribute('multiple', '');
    one.trigger.click();
    expect(acc.value).toEqual(['three', 'one']);
    expect(one.content.hidden).toBe(false);
    expect(three.content.hidden).toBe(false);

    // Controlled mode emits intent without self-mutation
    acc.setAttribute('value', 'one');
    three.trigger.click();
    expect(acc.value).toEqual(['one']);
    expect(changes[changes.length - 1]).toEqual(['one', 'three']);
  });
});
