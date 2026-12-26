import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_VERSION_BADGE_TAG = 'mk-wc-version-badge';

export interface MonokParsedSemver2 {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly core: string;
  readonly prerelease: readonly string[];
  readonly build: string | null;
  readonly isPrerelease: boolean;
}

const NUMERIC_ID_RE = /^\d+$/;

/**
 * Zero-DOM ES2022 SemVer 2.0.0 parser matching `packages/core/src/machines/semver-2.ts`
 * and `MonokSemverService` (#35).
 */
export function parseMonokSemver2(raw: string): MonokParsedSemver2 | null {
  const cleaned = raw.trim().replace(/^[vV]/, '');
  if (!cleaned) return null;
  const plusIdx = cleaned.indexOf('+');
  if (plusIdx >= 0 && plusIdx + 1 === cleaned.length) return null;
  const coreAndPre = plusIdx >= 0 ? cleaned.slice(0, plusIdx) : cleaned;
  const build = plusIdx >= 0 ? cleaned.slice(plusIdx + 1) : null;
  if (build !== null && build.split('.').some((id) => id.length === 0)) return null;

  const dashIdx = coreAndPre.indexOf('-');
  if (dashIdx >= 0 && dashIdx + 1 === coreAndPre.length) return null;
  const coreStr = dashIdx >= 0 ? coreAndPre.slice(0, dashIdx) : coreAndPre;
  const preStr = dashIdx >= 0 ? coreAndPre.slice(dashIdx + 1) : '';

  const coreParts = coreStr.split('.');
  if (coreParts.length !== 3 || !coreParts.every((p) => NUMERIC_ID_RE.test(p))) return null;
  const major = Number(coreParts[0]);
  const minor = Number(coreParts[1]);
  const patch = Number(coreParts[2]);
  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor) || !Number.isSafeInteger(patch)) {
    return null;
  }

  const prerelease = preStr ? preStr.split('.') : [];
  if (prerelease.some((id) => id.length === 0)) return null;
  return {
    major,
    minor,
    patch,
    core: `${major}.${minor}.${patch}`,
    prerelease,
    build,
    isPrerelease: prerelease.length > 0,
  };
}

/**
 * Zero-DOM ES2022 SemVer 2.0.0 precedence comparator matching
 * `packages/core/src/machines/semver-2.ts` and `MonokSemverService` (#35).
 */
export function compareMonokSemver2(lhs: string, rhs: string): -1 | 0 | 1 | null {
  const a = parseMonokSemver2(lhs);
  const b = parseMonokSemver2(rhs);
  if (!a || !b) return null;
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
  if (a.prerelease.length === 0) return 1;
  if (b.prerelease.length === 0) return -1;

  const len = Math.min(a.prerelease.length, b.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    const x = a.prerelease[i]!;
    const y = b.prerelease[i]!;
    if (x === y) continue;
    const xIsNum = NUMERIC_ID_RE.test(x);
    const yIsNum = NUMERIC_ID_RE.test(y);
    if (xIsNum && yIsNum) {
      return Number(x) < Number(y) ? -1 : 1;
    }
    if (xIsNum) return -1;
    if (yIsNum) return 1;
    return x < y ? -1 : 1;
  }
  if (a.prerelease.length === b.prerelease.length) return 0;
  return a.prerelease.length < b.prerelease.length ? -1 : 1;
}

export function formatMonokSemver2(parsed: MonokParsedSemver2): string {
  const pre = parsed.prerelease.length > 0 ? `-${parsed.prerelease.join('.')}` : '';
  const build = parsed.build ? `+${parsed.build}` : '';
  return `${parsed.core}${pre}${build}`;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-version-badge>`.
 * Attributes:
 * - `version`: SemVer 2.0.0 version string (optional leading `v`/`V`)
 *
 * Non-destructive invariants:
 * - Sets `data-prerelease="true|false"` and accessible `aria-label` (preserving hand-authored `aria-label`).
 * - When `[data-part="build"]` exists, splits dimmed `+build` metadata into it and writes `core(-pre)` into `[data-part="label"]`.
 * - Otherwise writes clean `core(-pre)(+build)` into an empty/auto-written `[data-part="label"]` or empty/auto-written host.
 * - Preserves host child content when `version` attribute is absent.
 * - Guards disconnected `attributeChangedCallback`.
 */
export class MonokVersionBadgeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['version'];
  }

  private lastAutoAriaLabel: string | null = null;
  private lastAutoLabel: string | null = null;
  private lastAutoBuild: string | null = null;
  private lastAutoHost: string | null = null;

  get version(): string {
    return this.getAttribute('version') ?? '';
  }

  set version(next: string) {
    this.setAttribute('version', next);
  }

  get parsed(): MonokParsedSemver2 | null {
    return parseMonokSemver2(this.version);
  }

  get isPrerelease(): boolean {
    return this.parsed?.isPrerelease ?? false;
  }

  get formatted(): string {
    const parsed = this.parsed;
    return parsed ? formatMonokSemver2(parsed) : '';
  }

  connectedCallback(): void {
    this.syncState();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    this.syncState();
  }

  private getPart(part: string): HTMLElement | null {
    const candidate = this.querySelector<HTMLElement>(`[data-part="${part}"]`);
    return candidate && candidate.closest(MONOK_VERSION_BADGE_TAG) === this ? candidate : null;
  }

  private setAutoAriaLabel(nextLabel: string | null): void {
    if (nextLabel === null) {
      if (
        this.lastAutoAriaLabel !== null &&
        this.getAttribute('aria-label') === this.lastAutoAriaLabel
      ) {
        this.removeAttribute('aria-label');
      }
      this.lastAutoAriaLabel = null;
      return;
    }

    if (
      !this.hasAttribute('aria-label') ||
      this.getAttribute('aria-label') === this.lastAutoAriaLabel
    ) {
      this.setAttribute('aria-label', nextLabel);
      this.lastAutoAriaLabel = nextLabel;
    }
  }

  private syncState(): void {
    const hasVersion = this.hasAttribute('version');

    this.setAttribute('data-scope', 'version-badge');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    this.style.fontVariantNumeric = 'tabular-nums';

    if (!hasVersion) {
      this.removeAttribute('data-prerelease');
      this.removeAttribute('data-valid');
      this.removeAttribute('data-core');
      this.removeAttribute('data-build');
      this.removeAttribute('data-formatted');
      this.setAttribute('data-empty', 'true');
      this.setAutoAriaLabel(null);
      return;
    }

    const raw = this.version.trim();
    const parsed = parseMonokSemver2(raw);
    const labelTarget = this.getPart('label');
    const buildTarget = this.getPart('build');

    if (!parsed) {
      this.setAttribute('data-prerelease', 'false');
      this.setAttribute('data-valid', 'false');
      this.setAttribute('data-empty', raw === '' ? 'true' : 'false');
      this.removeAttribute('data-core');
      this.removeAttribute('data-build');
      this.removeAttribute('data-formatted');
      this.setAutoAriaLabel(raw ? `Invalid version ${raw}` : null);

      if (
        buildTarget &&
        buildTarget.children.length === 0 &&
        (buildTarget.textContent === '' || buildTarget.textContent === this.lastAutoBuild)
      ) {
        buildTarget.textContent = '';
        buildTarget.hidden = true;
        buildTarget.removeAttribute('data-dimmed');
        this.lastAutoBuild = '';
      }

      if (labelTarget) {
        if (
          labelTarget.children.length === 0 &&
          (labelTarget.textContent === '' || labelTarget.textContent === this.lastAutoLabel)
        ) {
          labelTarget.textContent = raw;
          this.lastAutoLabel = raw;
        }
        return;
      }

      if (
        this.children.length === 0 &&
        (this.textContent === '' || this.textContent === this.lastAutoHost)
      ) {
        this.textContent = raw;
        this.lastAutoHost = raw;
      }
      return;
    }

    const prePart = parsed.prerelease.length > 0 ? `-${parsed.prerelease.join('.')}` : '';
    const buildPart = parsed.build ? `+${parsed.build}` : '';
    const coreAndPre = `${parsed.core}${prePart}`;
    const full = `${coreAndPre}${buildPart}`;
    const ariaParts = [`Version ${parsed.core}`];
    if (parsed.prerelease.length > 0) {
      ariaParts.push(`prerelease ${parsed.prerelease.join('.')}`);
    }
    if (parsed.build) {
      ariaParts.push(`build ${parsed.build}`);
    }

    this.setAttribute('data-prerelease', parsed.isPrerelease ? 'true' : 'false');
    this.setAttribute('data-valid', 'true');
    this.setAttribute('data-empty', 'false');
    this.setAttribute('data-core', parsed.core);
    if (parsed.build) {
      this.setAttribute('data-build', parsed.build);
    } else {
      this.removeAttribute('data-build');
    }
    this.setAttribute('data-formatted', full);
    this.setAutoAriaLabel(ariaParts.join(', '));

    if (buildTarget) {
      if (
        labelTarget &&
        labelTarget.children.length === 0 &&
        (labelTarget.textContent === '' || labelTarget.textContent === this.lastAutoLabel)
      ) {
        labelTarget.textContent = coreAndPre;
        this.lastAutoLabel = coreAndPre;
      }

      if (
        buildTarget.children.length === 0 &&
        (buildTarget.textContent === '' || buildTarget.textContent === this.lastAutoBuild)
      ) {
        if (parsed.build) {
          buildTarget.textContent = buildPart;
          buildTarget.hidden = false;
          buildTarget.setAttribute('data-dimmed', 'true');
          this.lastAutoBuild = buildPart;
        } else {
          buildTarget.textContent = '';
          buildTarget.hidden = true;
          buildTarget.removeAttribute('data-dimmed');
          this.lastAutoBuild = '';
        }
      }
      return;
    }

    if (labelTarget) {
      if (
        labelTarget.children.length === 0 &&
        (labelTarget.textContent === '' || labelTarget.textContent === this.lastAutoLabel)
      ) {
        labelTarget.textContent = full;
        this.lastAutoLabel = full;
      }
      return;
    }

    if (
      this.children.length === 0 &&
      (this.textContent === '' || this.textContent === this.lastAutoHost)
    ) {
      this.textContent = full;
      this.lastAutoHost = full;
    }
  }
}

export function registerMonokVersionBadge(): boolean {
  return defineCustomElementOnce(MONOK_VERSION_BADGE_TAG, MonokVersionBadgeElement);
}
