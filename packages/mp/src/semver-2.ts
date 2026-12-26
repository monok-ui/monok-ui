/**
 * Pure zero-DOM ES2022 SemVer 2.0.0 parser & precedence comparator for uni-app
 * and WeChat Mini-Program runtimes, matching `packages/core/src/machines/semver-2.ts`
 * and `MonokSemverService` (#35).
 * Normal releases outrank prereleases, numeric prerelease IDs compare numerically and always sort
 * lower than non-numeric IDs, and `+build` metadata is ignored in precedence comparisons.
 */

export interface MpParsedSemver2 {
  readonly major: number;
  readonly minor: number;
  readonly patch: number;
  readonly core: string;
  readonly prerelease: readonly string[];
  readonly build: string | null;
  readonly isPrerelease: boolean;
}

const NUMERIC_ID_RE = /^\d+$/;

export function parseMpSemver2(raw: string): MpParsedSemver2 | null {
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

export function compareMpSemver2(lhs: string, rhs: string): -1 | 0 | 1 | null {
  const a = parseMpSemver2(lhs);
  const b = parseMpSemver2(rhs);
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
