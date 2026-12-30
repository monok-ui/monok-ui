/**
 * What CSS cannot do: glass that leans towards the finger, a switch and a segmented control that are
 * dragged, a slider that gives past its ends, and a button that turns into its menu.
 *
 * It listens to the page and works with every framework. Without it, everything still works, with the
 * motion that the stylesheets have.
 */
import { closeMenu, openMenu } from './morph.js';
import { press } from './press.js';
import { holdSelection, type SelectionKind } from './selection.js';
import { holdSlider } from './slider.js';
import { reducedMotion } from './spring.js';
import { holdSwitch } from './switch.js';

const glass = '[data-mk-design="glass"]';
const off = ':disabled, [aria-disabled="true"], [data-disabled="true"]';
const part = (scope: string, name: string) => `[data-scope="${scope}"][data-part="${name}"]`;

/** The other shapes of a tab bar have a mark of their own. */
const capsule = `${part('tab-bar', 'bar')}:not([data-variant])`;

const pressed = [
  part('button', 'root'),
  part('toolbar', 'group'),
  part('navigation-bar', 'group'),
  capsule,
  part('tab-bar', 'action'),
  part('search-field', 'cancel'),
  part('fab', 'trigger'),
  part('fab', 'item-icon'),
  '[data-mk-press]',
].join();

const lists: readonly (readonly [list: string, kind: SelectionKind])[] = [
  [
    `${part('tabs', 'list')}:not([data-orientation="vertical"])`,
    {
      items: part('tabs', 'trigger'),
      selected: '[data-state="active"]',
      grows: (height) => [(24 * height) / 32, (16 * height) / 32],
    },
  ],
  [
    capsule,
    {
      items: part('tab-bar', 'tab'),
      selected: '[aria-current="page"], [aria-selected="true"]',
      grows: (height) => [(16 * height) / 62, (16 * height) / 62],
    },
  ],
];

const inGlass = (element: Element) => element.closest('[data-mk-design]')?.matches(glass) ?? false;

function onPointerDown(event: PointerEvent): void {
  if (event.button !== 0 || !event.isPrimary || !(event.target instanceof Element) || !inGlass(event.target)) return;
  const at = <T extends HTMLElement = HTMLElement>(selector: string) => (event.target as Element).closest<T>(selector);
  const host = at(pressed);
  if (host && !host.matches(off)) press(event, host);
  if (reducedMotion()) return;
  const track = at(part('switch', 'track'));
  if (track && !track.matches(off)) return holdSwitch(event, track);
  const slider = at(`input${part('slider', 'control')}`);
  if (slider && !slider.matches(off)) return holdSlider(event, slider);
  for (const [selector, kind] of lists) {
    const list = at(selector);
    const item = list && at(kind.items);
    if (list && item && !item.matches(off)) return holdSelection(event, list, item, kind);
  }
}

function onExpanded(records: MutationRecord[]): void {
  for (const { target } of records) {
    if (
      !(target instanceof HTMLElement) ||
      target.getAttribute('aria-haspopup') !== 'menu' ||
      target.getAttribute('data-scope') === 'fab' ||
      !inGlass(target)
    ) continue;
    if (target.getAttribute('aria-expanded') !== 'true') closeMenu(target);
    else {
      const menu = target.ownerDocument.getElementById(target.getAttribute('aria-controls') ?? '');
      if (menu) openMenu(target, menu);
    }
  }
}

let users = 0;
let disable = () => {};

/** Turns the motion on for the whole page. Returns what turns it off. Safe to call more than once. */
export function enableGlassMotion(): () => void {
  if (typeof document === 'undefined') return () => {};
  if (users++ === 0) {
    document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    const observer = new MutationObserver(onExpanded);
    observer.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });
    disable = () => {
      document.removeEventListener('pointerdown', onPointerDown, { capture: true });
      observer.disconnect();
    };
  }
  let on = true;
  return () => {
    if (!on) return;
    on = false;
    if (--users === 0) disable();
  };
}
