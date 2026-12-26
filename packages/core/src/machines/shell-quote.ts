/**
 * Zero-DOM ES2022 shell-safe argument quoting for copyable CLI/cURL snippets.
 * Strips ASCII control characters and normalizes smart quotes to prevent smuggling and breakage.
 */

export function sanitizeShellToken(raw: string): string {
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

/** POSIX (`sh`/`bash`/`zsh`): wrap in single quotes, escape `'` as `'\''`. */
export function quotePosixArg(raw: string): string {
  const clean = sanitizeShellToken(raw);
  return `'${clean.replace(/'/g, "'\\''")}'`;
}

/** PowerShell: wrap in single quotes, escape `'` as `''`. */
export function quotePowerShellArg(raw: string): string {
  const clean = sanitizeShellToken(raw);
  return `'${clean.replace(/'/g, "''")}'`;
}
