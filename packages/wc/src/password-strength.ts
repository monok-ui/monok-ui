import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_PASSWORD_STRENGTH_TAG = 'mk-wc-password-strength';

export type MonokPasswordStrengthLevel =
  | 'very-weak'
  | 'weak'
  | 'fair'
  | 'strong'
  | 'very-strong';

export interface MonokPasswordStrengthChecks {
  minLength: boolean;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigit: boolean;
  hasSymbol: boolean;
  notCommon: boolean;
}

export interface MonokPasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  level: MonokPasswordStrengthLevel;
  label: string;
  percent: number;
  checks: MonokPasswordStrengthChecks;
}

const COMMON_PASSWORDS = new Set([
  '123456',
  '12345678',
  '123456789',
  'password',
  'password1',
  'qwerty',
  'qwerty123',
  'abc123',
  'letmein',
  'admin',
  'welcome',
  'iloveyou',
  '000000',
  '111111',
]);

const LEVELS: readonly MonokPasswordStrengthLevel[] = [
  'very-weak',
  'weak',
  'fair',
  'strong',
  'very-strong',
];

const LEVEL_LABELS: Record<MonokPasswordStrengthLevel, string> = {
  'very-weak': 'Very weak',
  weak: 'Weak',
  fair: 'Fair',
  strong: 'Strong',
  'very-strong': 'Very strong',
};

function parseMinLength(raw: string | null): number {
  if (!raw) return 8;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return 8;
  return Math.max(4, parsed);
}

function scorePassword(password: string, minLength: number): MonokPasswordStrengthResult {
  const safeMin = Number.isFinite(minLength) ? Math.max(4, Math.floor(minLength)) : 8;
  const trimmed = password.trim();
  const checks: MonokPasswordStrengthChecks = {
    minLength: password.length >= safeMin,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasDigit: /\d/.test(password),
    hasSymbol: /[^a-zA-Z0-9]/.test(password),
    notCommon: trimmed.length > 0 && !COMMON_PASSWORDS.has(trimmed.toLowerCase()),
  };

  if (password.length === 0) {
    const level: MonokPasswordStrengthLevel = 'very-weak';
    return {
      score: 0,
      level,
      label: LEVEL_LABELS[level],
      percent: 0,
      checks,
    };
  }

  let points = 0;
  if (checks.minLength) points += 1;
  if (password.length >= 12) points += 1;
  if (checks.hasLower && checks.hasUpper) points += 1;
  if (checks.hasDigit) points += 1;
  if (checks.hasSymbol) points += 1;
  if (!checks.notCommon) points = Math.min(points, 1);

  const score = Math.min(4, Math.max(0, points >= 5 ? 4 : points)) as 0 | 1 | 2 | 3 | 4;
  const level = LEVELS[score]!;

  return {
    score,
    level,
    label: LEVEL_LABELS[level],
    percent: score * 25,
    checks,
  };
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-password-strength>`.
 * Strictly non-destructive: listens to a descendant `<input>` (or `value`
 * attribute), scores strength `0..4` with a common-password cap, and syncs
 * `data-level`, `data-score`, `aria-valuenow`, `[data-part="indicator"]`
 * inlineSize, and `[data-part="level"]` text without replacing child nodes.
 */
export class MonokPasswordStrengthElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'min-length', 'label'];
  }

  private attached = false;
  private currentPassword = '';
  private lastResult: MonokPasswordStrengthResult = scorePassword('', 8);

  get value(): string {
    return this.currentPassword;
  }

  set value(next: string) {
    this.setAttribute('value', next);
  }

  get minLength(): number {
    return parseMinLength(this.getAttribute('min-length'));
  }

  set minLength(next: number) {
    const safe = Number.isFinite(next) ? Math.max(4, Math.floor(next)) : 8;
    this.setAttribute('min-length', String(safe));
  }

  get score(): 0 | 1 | 2 | 3 | 4 {
    return this.lastResult.score;
  }

  get level(): MonokPasswordStrengthLevel {
    return this.lastResult.level;
  }

  connectedCallback(): void {
    if (!this.attached) {
      this.addEventListener('input', this.handleInput);
      this.attached = true;
    }
    this.currentPassword = this.readInitialPassword();
    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('input', this.handleInput);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (name === 'value') {
      this.currentPassword = newValue ?? this.getInput()?.value ?? '';
    }
    this.syncState();
  }

  /** Return the latest evaluated password strength result. */
  evaluate(): MonokPasswordStrengthResult {
    return this.lastResult;
  }

  /** Re-read the active password value and sync attributes, bar width, and label text. */
  refresh(): void {
    if (!this.isConnected) return;
    const input = this.getInput();
    if (!this.hasAttribute('value') && input) {
      this.currentPassword = input.value;
    }
    this.syncState();
  }

  private getInput(): HTMLInputElement | null {
    const tagged = this.querySelector<HTMLInputElement>('[data-part="input"]');
    if (tagged && tagged.closest(MONOK_PASSWORD_STRENGTH_TAG) === this) return tagged;
    const anyInput = this.querySelector<HTMLInputElement>('input');
    return anyInput && anyInput.closest(MONOK_PASSWORD_STRENGTH_TAG) === this ? anyInput : null;
  }

  private getIndicator(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="indicator"]');
    return el && el.closest(MONOK_PASSWORD_STRENGTH_TAG) === this ? el : null;
  }

  private getLevelEl(): HTMLElement | null {
    const el = this.querySelector<HTMLElement>('[data-part="level"]');
    return el && el.closest(MONOK_PASSWORD_STRENGTH_TAG) === this ? el : null;
  }

  private readInitialPassword(): string {
    if (this.hasAttribute('value')) {
      return this.getAttribute('value') ?? '';
    }
    return this.getInput()?.value ?? '';
  }

  private readonly handleInput = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.closest(MONOK_PASSWORD_STRENGTH_TAG) !== this) return;
    this.currentPassword = target.value;
    this.syncState();
  };

  private syncState(): void {
    const result = scorePassword(this.currentPassword, this.minLength);
    this.lastResult = result;

    this.setAttribute('data-scope', 'password-strength');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'meter');
    }

    const customLabel = this.getAttribute('label')?.trim();
    if (customLabel) {
      this.setAttribute('aria-label', customLabel);
    } else if (!this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      this.setAttribute('aria-label', 'Password strength');
    }

    this.setAttribute('data-level', result.level);
    this.setAttribute('data-score', String(result.score));
    this.setAttribute('aria-valuemin', '0');
    this.setAttribute('aria-valuemax', '4');
    this.setAttribute('aria-valuenow', String(result.score));
    this.setAttribute('aria-valuetext', `${result.label} (${result.score} of 4)`);
    this.style.setProperty('--mk-password-strength-percent', `${result.percent}%`);

    const indicator = this.getIndicator();
    if (indicator) {
      indicator.setAttribute('data-scope', 'password-strength');
      indicator.setAttribute('data-level', result.level);
      indicator.setAttribute('data-score', String(result.score));
      indicator.style.inlineSize = `${result.percent}%`;
    }

    const levelEl = this.getLevelEl();
    if (levelEl) {
      levelEl.setAttribute('data-scope', 'password-strength');
      levelEl.setAttribute('data-level', result.level);
      levelEl.setAttribute('data-score', String(result.score));
      levelEl.textContent = result.label;
    }
  }
}

export function registerMonokPasswordStrength(): boolean {
  return defineCustomElementOnce(MONOK_PASSWORD_STRENGTH_TAG, MonokPasswordStrengthElement);
}
