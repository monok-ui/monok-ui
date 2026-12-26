/**
 * Zero-DOM ES2022 HotkeyScope stack for nested overlays (modals, command palettes, drawers).
 * Unlike focus traps, this strictly isolates which named keyboard shortcut scope is active.
 */

export interface HotkeyScopeSnapshot {
  readonly activeScope: string;
  readonly stack: readonly string[];
  readonly depth: number;
}

export interface HotkeyScopeStack {
  push(scope: string): HotkeyScopeSnapshot;
  pop(scope?: string): HotkeyScopeSnapshot;
  isActive(scope: string): boolean;
  shouldHandle(scope: string): boolean;
  reset(): HotkeyScopeSnapshot;
  getSnapshot(): HotkeyScopeSnapshot;
  subscribe(listener: (snapshot: HotkeyScopeSnapshot) => void): () => void;
}

function normalizeScope(raw: string): string {
  return raw.trim();
}

export function createHotkeyScopeStack(defaultScope = 'global'): HotkeyScopeStack {
  const base = normalizeScope(defaultScope) || 'global';
  let stack: string[] = [base];
  const listeners = new Set<(snapshot: HotkeyScopeSnapshot) => void>();

  const project = (): HotkeyScopeSnapshot => ({
    activeScope: stack[stack.length - 1] ?? base,
    stack: stack.slice(),
    depth: stack.length,
  });

  const emit = () => {
    const snap = project();
    for (const listener of listeners) listener(snap);
    return snap;
  };

  return {
    push(scope: string): HotkeyScopeSnapshot {
      const normalized = normalizeScope(scope);
      if (!normalized || normalized === stack[stack.length - 1]) {
        return project();
      }
      // Move existing scope to the top so closing always unwinds cleanly without duplicates.
      const existing = stack.indexOf(normalized);
      if (existing > 0) {
        stack = stack.slice(0, existing).concat(stack.slice(existing + 1));
      }
      if (existing !== 0) {
        stack = stack.concat(normalized);
      } else {
        return project();
      }
      return emit();
    },
    pop(scope?: string): HotkeyScopeSnapshot {
      if (stack.length <= 1) return project();
      if (scope === undefined) {
        stack = stack.slice(0, -1);
        return emit();
      }
      const normalized = normalizeScope(scope);
      const idx = stack.lastIndexOf(normalized);
      // Never pop the base root scope.
      if (idx <= 0) return project();
      stack = stack.slice(0, idx).concat(stack.slice(idx + 1));
      return emit();
    },
    isActive(scope: string): boolean {
      const normalized = normalizeScope(scope);
      return normalized.length > 0 && stack[stack.length - 1] === normalized;
    },
    shouldHandle(scope: string): boolean {
      const normalized = normalizeScope(scope);
      if (!normalized) return false;
      return stack[stack.length - 1] === normalized;
    },
    reset(): HotkeyScopeSnapshot {
      if (stack.length === 1) return project();
      stack = [base];
      return emit();
    },
    getSnapshot: project,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
