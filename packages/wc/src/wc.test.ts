import { beforeEach, describe, expect, it } from 'vitest';
import {
  MONOK_BADGE_TAG,
  MONOK_BUTTON_TAG,
  MONOK_SWITCH_TAG,
  registerMonokBadge,
  registerMonokButton,
  registerMonokSwitch,
  type MonokSwitchElement,
} from './index.js';

describe('@monok-ui/wc (non-destructive Light DOM)', () => {
  beforeEach(() => {
    registerMonokButton();
    registerMonokSwitch();
    registerMonokBadge();
    document.body.innerHTML = '';
  });

  it('registers elements idempotently', () => {
    expect(customElements.get(MONOK_BUTTON_TAG)).toBeDefined();
    expect(customElements.get(MONOK_SWITCH_TAG)).toBeDefined();
    expect(customElements.get(MONOK_BADGE_TAG)).toBeDefined();
    expect(registerMonokButton()).toBe(false);
    expect(registerMonokSwitch()).toBe(false);
    expect(registerMonokBadge()).toBe(false);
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
});
