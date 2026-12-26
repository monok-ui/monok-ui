/**
 * Zero-DOM ES2022 smart `rel` resolver for HTML anchors:
 * adds `noopener` when `target === '_blank'`, and applies `noreferrer`/`ugc` strictly when opted in
 * (avoiding blind global `noreferrer` that breaks trusted partner/internal analytics).
 */

export interface ExternalLinkRelOptions {
  readonly target?: string;
  readonly existingRel?: string;
  readonly stripReferrer?: boolean;
  readonly ugc?: boolean;
}

export function resolveExternalLinkRel(options: ExternalLinkRelOptions = {}): string | undefined {
  const tokens = new Set(
    (options.existingRel ?? '')
      .split(/\s+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0)
  );
  if (options.target === '_blank') {
    tokens.add('noopener');
  }
  if (options.stripReferrer) {
    tokens.add('noreferrer');
  }
  if (options.ugc) {
    tokens.add('ugc');
  }
  return tokens.size > 0 ? Array.from(tokens).join(' ') : undefined;
}
