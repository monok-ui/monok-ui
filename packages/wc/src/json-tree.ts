import { SafeHTMLElement, defineCustomElementOnce } from './base.js';

export const MONOK_JSON_TREE_TAG = 'mk-wc-json-tree';

export interface MonokJsonTreeExpandedChangeDetail {
  expandedPaths: string[];
}

function parsePathList(raw: string | null): string[] {
  if (!raw || raw.trim() === '') return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (trimmed.length > 0 && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

interface TreeNodeMeta {
  el: HTMLElement;
  path: string;
  parent: string | null;
  expandable: boolean;
}

/**
 * Tier-2 Light DOM Web Component enhancer for `<mk-wc-json-tree>`.
 * Strictly non-destructive expandable tree enhancer for `[data-part="node"]`
 * (`data-path`, `data-parent`, optional `data-expandable`). Exposes
 * `toggle(path)`, `expandAll()`, and `collapseAll()`, syncs `aria-expanded`
 * and `hidden` without deleting DOM nodes, handles cyclic `data-parent` graphs
 * safely, emits `mk-expanded-change` `{ expandedPaths }`, and guards
 * disconnected `attributeChangedCallback`.
 */
export class MonokJsonTreeElement extends SafeHTMLElement {
  static get observedAttributes(): string[] {
    return ['expanded', 'default-expanded', 'disabled'];
  }

  private attached = false;
  private initialized = false;
  private reflecting = false;
  private expanded = new Set<string>();

  get expandedPaths(): string[] {
    return Array.from(this.expanded);
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled') && this.getAttribute('disabled') !== 'false';
  }

  set disabled(next: boolean) {
    if (next) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  connectedCallback(): void {
    if (!this.initialized) {
      this.initialized = true;
      const nodes = this.collectNodes();
      const rawExpanded = this.getAttribute('expanded');
      const rawDefault = this.getAttribute('default-expanded');
      if (rawExpanded !== null) {
        this.expanded = new Set(parsePathList(rawExpanded));
      } else if (rawDefault !== null) {
        this.expanded = new Set(parsePathList(rawDefault));
      } else if (nodes.some((node) => node.path === '$' && node.expandable)) {
        this.expanded = new Set(['$']);
      }
    }

    if (!this.attached) {
      this.addEventListener('click', this.handleClick);
      this.addEventListener('keydown', this.handleKeyDown);
      this.attached = true;
    }

    this.syncState();
  }

  disconnectedCallback(): void {
    if (this.attached) {
      this.removeEventListener('click', this.handleClick);
      this.removeEventListener('keydown', this.handleKeyDown);
      this.attached = false;
    }
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.isConnected) return;
    if (this.reflecting) return;

    if (name === 'expanded') {
      this.expanded = new Set(parsePathList(newValue));
    }

    this.syncState();
  }

  toggle(path: string): string[] {
    if (this.disabled) return this.expandedPaths;
    const nodes = this.collectNodes();
    const target = nodes.find((node) => node.path === path);
    if (!target || !target.expandable) return this.expandedPaths;

    if (this.expanded.has(path)) {
      this.expanded.delete(path);
    } else {
      this.expanded.add(path);
    }

    this.syncExpandedAttr();
    this.syncState();
    this.emitExpandedChange();
    return this.expandedPaths;
  }

  expandAll(): string[] {
    if (this.disabled) return this.expandedPaths;
    const expandablePaths = this.collectNodes()
      .filter((node) => node.expandable)
      .map((node) => node.path);

    if (
      expandablePaths.length === this.expanded.size &&
      expandablePaths.every((path) => this.expanded.has(path))
    ) {
      return this.expandedPaths;
    }

    this.expanded = new Set(expandablePaths);
    this.syncExpandedAttr();
    this.syncState();
    this.emitExpandedChange();
    return this.expandedPaths;
  }

  collapseAll(): string[] {
    if (this.disabled || this.expanded.size === 0) return this.expandedPaths;
    this.expanded.clear();
    this.syncExpandedAttr();
    this.syncState();
    this.emitExpandedChange();
    return this.expandedPaths;
  }

  refresh(): void {
    if (!this.isConnected) return;
    this.syncState();
  }

  private getNodeElements(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>('[data-part="node"]')).filter(
      (el) => el.closest(MONOK_JSON_TREE_TAG) === this
    );
  }

  private getNodeToggle(node: HTMLElement): HTMLElement | null {
    const toggle = node.querySelector<HTMLElement>('[data-part="toggle"]');
    return toggle && toggle.closest('[data-part="node"]') === node ? toggle : null;
  }

  private collectNodes(): TreeNodeMeta[] {
    const elements = this.getNodeElements();
    const raw = elements.map((el, idx) => {
      const pathAttr = el.getAttribute('data-path')?.trim();
      const parentAttr = el.getAttribute('data-parent')?.trim();
      const expandableAttr = el.getAttribute('data-expandable')?.trim().toLowerCase();
      return {
        el,
        path: pathAttr && pathAttr.length > 0 ? pathAttr : String(idx),
        parent: parentAttr && parentAttr.length > 0 ? parentAttr : null,
        explicitExpandable:
          expandableAttr === 'true' ? true : expandableAttr === 'false' ? false : null,
      };
    });

    const parentSet = new Set<string>();
    for (const item of raw) {
      if (item.parent !== null) {
        parentSet.add(item.parent);
      }
    }

    return raw.map((item) => ({
      el: item.el,
      path: item.path,
      parent: item.parent,
      expandable:
        item.explicitExpandable !== null ? item.explicitExpandable : parentSet.has(item.path),
    }));
  }

  private isNodeHidden(
    node: TreeNodeMeta,
    byPath: ReadonlyMap<string, TreeNodeMeta>
  ): boolean {
    const visited = new Set<string>([node.path]);
    let parentPath = node.parent;
    while (parentPath !== null) {
      if (visited.has(parentPath)) return false;
      visited.add(parentPath);
      const ancestor = byPath.get(parentPath);
      if (!ancestor) return false;
      if (!this.expanded.has(ancestor.path)) return true;
      parentPath = ancestor.parent;
    }
    return false;
  }

  private syncExpandedAttr(): void {
    if (!this.hasAttribute('expanded')) return;
    this.reflecting = true;
    try {
      this.setAttribute('expanded', this.expandedPaths.join(','));
    } finally {
      this.reflecting = false;
    }
  }

  private emitExpandedChange(): void {
    this.dispatchEvent(
      new CustomEvent<MonokJsonTreeExpandedChangeDetail>('mk-expanded-change', {
        bubbles: true,
        composed: true,
        detail: { expandedPaths: this.expandedPaths },
      })
    );
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.disabled) return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const expandAllBtn = target.closest<HTMLElement>('[data-part="expand-all"]');
    if (expandAllBtn && expandAllBtn.closest(MONOK_JSON_TREE_TAG) === this) {
      this.expandAll();
      return;
    }

    const collapseAllBtn = target.closest<HTMLElement>('[data-part="collapse-all"]');
    if (collapseAllBtn && collapseAllBtn.closest(MONOK_JSON_TREE_TAG) === this) {
      this.collapseAll();
      return;
    }

    const node = target.closest<HTMLElement>('[data-part="node"]');
    if (!node || node.closest(MONOK_JSON_TREE_TAG) !== this) return;

    const nodeToggle = this.getNodeToggle(node);
    if (nodeToggle) {
      const clickedToggle = target.closest<HTMLElement>('[data-part="toggle"]');
      if (clickedToggle !== nodeToggle) return;
    }

    const meta = this.collectNodes().find((entry) => entry.el === node);
    if (!meta || !meta.expandable) return;
    this.toggle(meta.path);
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled) return;
    if (event.isComposing || event.keyCode === 229) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const node = target.closest<HTMLElement>('[data-part="node"]');
    if (!node || node.closest(MONOK_JSON_TREE_TAG) !== this) return;

    const nodes = this.collectNodes();
    const meta = nodes.find((entry) => entry.el === node);
    if (!meta) return;

    const nodeToggle = this.getNodeToggle(node);
    const isNativeButton = target.tagName.toUpperCase() === 'BUTTON';

    if ((event.key === 'Enter' || event.key === ' ') && !isNativeButton) {
      if (meta.expandable) {
        event.preventDefault();
        this.toggle(meta.path);
      }
      return;
    }

    const ownDir = this.getAttribute('dir')?.trim().toLowerCase();
    const inheritedDir =
      this.closest<HTMLElement>('[dir]')?.getAttribute('dir')?.trim().toLowerCase() ??
      (typeof document !== 'undefined'
        ? document.documentElement?.getAttribute('dir')?.trim().toLowerCase()
        : null);
    const isRtl = (ownDir === 'rtl' || ownDir === 'ltr' ? ownDir : inheritedDir) === 'rtl';
    const expandKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const collapseKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    if (event.key === expandKey && meta.expandable) {
      if (!this.expanded.has(meta.path)) {
        event.preventDefault();
        this.toggle(meta.path);
      } else {
        const firstChild = nodes.find((entry) => entry.parent === meta.path && !entry.el.hidden);
        if (firstChild) {
          event.preventDefault();
          (this.getNodeToggle(firstChild.el) ?? firstChild.el).focus();
        }
      }
      return;
    }

    if (event.key === collapseKey) {
      if (meta.expandable && this.expanded.has(meta.path)) {
        event.preventDefault();
        this.toggle(meta.path);
      } else if (meta.parent !== null) {
        const parentNode = nodes.find((entry) => entry.path === meta.parent);
        if (parentNode) {
          event.preventDefault();
          (this.getNodeToggle(parentNode.el) ?? parentNode.el).focus();
        }
      }
      return;
    }

    if (nodeToggle && target === nodeToggle && (event.key === 'Enter' || event.key === ' ')) {
      // Native button already fires click
      return;
    }
  };

  private syncState(): void {
    const isDisabled = this.disabled;
    const nodes = this.collectNodes();
    const byPath = new Map<string, TreeNodeMeta>();
    for (const node of nodes) {
      byPath.set(node.path, node);
    }

    this.setAttribute('data-scope', 'json-tree');
    if (!this.hasAttribute('data-part')) {
      this.setAttribute('data-part', 'root');
    }
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'tree');
    }
    this.setAttribute('data-disabled', String(isDisabled));
    this.setAttribute('data-expanded-count', String(this.expanded.size));

    for (const node of nodes) {
      const hidden = this.isNodeHidden(node, byPath);
      const isExpanded = node.expandable && this.expanded.has(node.path);
      const toggle = this.getNodeToggle(node.el);

      node.el.setAttribute('data-scope', 'json-tree');
      if (!node.el.hasAttribute('role')) {
        node.el.setAttribute('role', 'treeitem');
      }
      node.el.setAttribute('data-expandable', String(node.expandable));
      node.el.setAttribute('data-state', node.expandable ? (isExpanded ? 'expanded' : 'collapsed') : 'leaf');
      node.el.hidden = hidden;

      if (node.expandable) {
        node.el.setAttribute('aria-expanded', String(isExpanded));
      } else {
        node.el.removeAttribute('aria-expanded');
      }

      if (toggle) {
        if (node.expandable) {
          toggle.setAttribute('aria-expanded', String(isExpanded));
          toggle.setAttribute('data-state', isExpanded ? 'expanded' : 'collapsed');
          if ('disabled' in toggle) {
            (toggle as HTMLButtonElement).disabled = isDisabled;
          }
        } else {
          toggle.removeAttribute('aria-expanded');
        }
      }
    }
  }
}

export function registerMonokJsonTree(): boolean {
  return defineCustomElementOnce(MONOK_JSON_TREE_TAG, MonokJsonTreeElement);
}
