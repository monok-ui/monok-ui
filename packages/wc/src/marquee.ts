import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_MARQUEE_TAG = 'mk-wc-marquee';

export interface MonokMarqueePauseChangeDetail {
  paused: boolean;
}

function parseBoolAttr(el: Element, name: string): boolean {
  return el.hasAttribute(name) && el.getAttribute(name) !== 'false';
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-marquee>`.
 * Strictly non-destructive enhancer for `[data-part="track"]` and optional
 * `[data-part="toggle"]`. Supports boolean attributes `paused`,
 * `pause-on-hover`, `reverse`, and `reduced-motion`. Syncs
 * `data-state="running|paused"`, `aria-pressed`, `pointerenter`/`pointerleave`
 * hover pause, emits `mk-pause-change` `{ paused }` on manual playback changes,
 * and guards disconnected `attributeChangedCallback`.
 */
export class MonokMarqueeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['paused', 'pause-on-hover', 'reverse', 'reduced-motion'];
  }

  private attached = false;
  private reflecting = false;
  private manualPaused = false;
  private isHovered = false;

  get paused(): boolean {
    return this.isConnected ? this.manualPaused : parseBoolAttr(this, 'paused');
  }

  set paused(next: boolean) {
    this.setManualPaused(Boolean(next), false);
  }

  get pauseOnHover(): boolean {
    return parseBoolAttr(this, 'pause-on-hover');
  }

  set pauseOnHover(next: boolean) {
    if (next) {
      this.setAttribute('pause-on-hover', '');
    } else {
      this.removeAttribute('pause-on-hover');
    }
  }

  get reverse(): boolean {
    return parseBoolAttr(this, 'reverse');
  }

  set reverse(next: boolean) {
    if (next) {
      this.setAttribute('reverse', '');
    } else {
      this.removeAttribute('reverse');
    }
  }

  get reducedMotion(): boolean {
    return parseBoolAttr(this, 'reduced-motion');
  }

  set reducedMotion(next: boolean) {
    if (next) {
      this.setAttribute('reduced-motion', '');
    } else {
      this.removeAttribute('reduced-motion');
    }
  }

  get hovered(): boolean {
    return this.isHovered;
  }

  get isRunning(): boolean {
    return !(this.manualPaused || this.reducedMotion || (this.pauseOnHover && this.isHovered));
  }

  connectedCallback(): void {
    this.manualPaused = parseBoolAttr(this, 'paused');
    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.addEventListener('pointerenter', this.handlePointerEnter);
      this.addEventListener('pointerleave', this.handlePointerLeave);
      this.attached = true;
    }
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.removeEventListener('pointerenter', this.handlePointerEnter);
      this.removeEventListener('pointerleave', this.handlePointerLeave);
      this.attached = false;
    }
    this.isHovered = false;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'paused') {
      this.manualPaused = parseBoolAttr(this, 'paused');
    }

    this.syncState();
  }

  play(): boolean {
    if (!this.manualPaused) return false;
    this.setManualPaused(false, true);
    return true;
  }

  pause(): boolean {
    if (this.manualPaused) return false;
    this.setManualPaused(true, true);
    return true;
  }

  toggle(): boolean {
    const next = !this.manualPaused;
    this.setManualPaused(next, true);
    return next;
  }

  private setManualPaused(next: boolean, emitEvent: boolean): void {
    const changed = next !== this.manualPaused;
    this.manualPaused = next;
    this.reflectBoolAttr('paused', next);

    if (this.isConnected) {
      this.syncState();
    }

    if (emitEvent && changed) {
      this.dispatchEvent(
        new CustomEvent<MonokMarqueePauseChangeDetail>('mk-pause-change', {
          bubbles: true,
          composed: true,
          detail: { paused: next },
        })
      );
    }
  }

  private reflectBoolAttr(name: string, value: boolean): void {
    this.reflecting = true;
    try {
      if (value) {
        if (!this.hasAttribute(name) || this.getAttribute(name) === 'false') {
          this.setAttribute(name, '');
        }
      } else if (this.hasAttribute(name)) {
        this.removeAttribute(name);
      }
    } finally {
      this.reflecting = false;
    }
  }

  private getTrack(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="track"]');
    return el && el.closest(MONOK_MARQUEE_TAG) === this ? el : null;
  }

  private getToggle(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="toggle"]');
    return el && el.closest(MONOK_MARQUEE_TAG) === this ? el : null;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const toggle = target.closest<HTMLElement>('[data-part="toggle"]');
    if (!toggle || toggle.closest(MONOK_MARQUEE_TAG) !== this) return;
    if (toggle.hasAttribute('disabled') || toggle.getAttribute('aria-disabled') === 'true') return;
    this.toggle();
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.keyCode === 229) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const toggle = target.closest<HTMLElement>('[data-part="toggle"]');
    if (!toggle || toggle.closest(MONOK_MARQUEE_TAG) !== this) return;
    if (toggle.hasAttribute('disabled') || toggle.getAttribute('aria-disabled') === 'true') return;

    if (
      (event.key === 'Enter' || event.key === ' ') &&
      toggle.tagName.toUpperCase() !== 'BUTTON'
    ) {
      event.preventDefault();
      this.toggle();
    }
  };

  private readonly handlePointerEnter = (): void => {
    if (this.isHovered) return;
    this.isHovered = true;
    this.syncState();
  };

  private readonly handlePointerLeave = (): void => {
    if (!this.isHovered) return;
    this.isHovered = false;
    this.syncState();
  };

  private syncState(): void {
    const effectiveRunning = this.isRunning;
    const state = effectiveRunning ? 'running' : 'paused';
    const isReverse = this.reverse;
    const isReduced = this.reducedMotion;
    const isPauseOnHover = this.pauseOnHover;

    this.setAttribute('data-scope', 'marquee');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.setAttribute('data-state', state);
    this.setAttribute('data-paused', String(this.manualPaused));
    this.setAttribute('data-hovered', String(this.isHovered));
    this.setAttribute('data-pause-on-hover', String(isPauseOnHover));
    this.setAttribute('data-reverse', String(isReverse));
    this.setAttribute('data-reduced-motion', String(isReduced));

    const track = this.getTrack();
    if (track) {
      track.setAttribute('data-scope', 'marquee');
      track.setAttribute('data-state', state);
      track.setAttribute('data-reverse', String(isReverse));
      track.style.animationPlayState = state;
      track.style.animationDirection = isReverse ? 'reverse' : 'normal';
    }

    const toggle = this.getToggle();
    if (toggle) {
      toggle.setAttribute('data-scope', 'marquee');
      toggle.setAttribute('data-state', this.manualPaused ? 'paused' : 'running');
      toggle.setAttribute('aria-pressed', String(this.manualPaused));
    }
  }
}

export function registerMonokMarquee(): boolean {
  return defineCustomElementOnce(MONOK_MARQUEE_TAG, MonokMarqueeElement);
}
