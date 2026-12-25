import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileDesignPackTokens, type DesignPackTokenDefinition } from '@monok-ui/tokens';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const distDir = path.join(pkgDir, 'dist');
fs.mkdirSync(distDir, { recursive: true });

const pack = JSON.parse(
  fs.readFileSync(path.join(pkgDir, 'tokens.json'), 'utf8')
) as DesignPackTokenDefinition;
const compiled = compileDesignPackTokens(pack);

const buttonCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="button"][data-part="root"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 10px 20px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    letter-spacing: 0.01em;
    cursor: pointer;
    overflow: hidden;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="surface"] {
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    border-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="surface"]:hover:not([disabled]) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="ghost"] {
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    border-color: transparent;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="ghost"]:hover:not([disabled]) {
    border-color: var(--mk-editorial-border);
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="danger"] {
    background: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-foreground);
    border-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-size="sm"] {
    padding: 6px 14px;
    font-size: var(--mk-editorial-text-sm);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-state="completed"] {
    background: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-foreground);
    border-color: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-disabled="true"],
  [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="rollup-track"] {
    display: inline-flex;
    flex-direction: column;
    height: 1.25em;
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:hover [data-part="rollup-line"] {
    transform: translateY(-100%);
    transition: transform var(--mk-editorial-dur-rollup) var(--mk-editorial-ease-rollup);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:hover [data-part="rollup-line"] {
      transform: none;
      transition: none;
    }
  }
}
`;

const cardCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="card"][data-part="root"] {
    box-sizing: border-box;
    padding: var(--mk-editorial-space-5);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-card);
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="card"][data-part="root"][data-elevation="flat"] {
    background: var(--mk-editorial-canvas);
    border-color: var(--mk-editorial-hairline);
    box-shadow: none;
  }

  [data-mk-design="editorial"] [data-scope="card"][data-part="root"][data-elevation="floating"] {
    border-color: var(--mk-editorial-border-strong);
    box-shadow: var(--mk-editorial-shadow-floating);
  }

  [data-mk-design="editorial"] [data-scope="card"][data-part="header"] {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-bottom: var(--mk-editorial-space-3);
    margin-bottom: var(--mk-editorial-space-3);
    border-bottom: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="card"][data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-lg);
    font-weight: 400;
    letter-spacing: -0.01em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="card"][data-part="description"] {
    margin: 4px 0 0 0;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.5;
    color: var(--mk-editorial-fg-secondary);
  }
}
`;

const tabsCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-3);
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] {
    flex-direction: row;
    align-items: flex-start;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="list"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-5);
    border-bottom: 1px solid var(--mk-editorial-border);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="list"] {
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    border-bottom: 0;
    border-right: 1px solid var(--mk-editorial-border);
    min-width: 140px;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"] {
    position: relative;
    border: 0;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    padding: 8px 0;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="trigger"] {
    border-bottom: 0;
    border-right: 2px solid transparent;
    margin-bottom: 0;
    margin-right: -1px;
    padding: 10px 14px 10px 0;
    text-align: left;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"]:hover:not([data-disabled="true"]) {
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"][data-state="active"] {
    color: var(--mk-editorial-fg-primary);
    border-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"][data-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="panel"] {
    padding-top: var(--mk-editorial-space-2);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
  }
}
`;

const accordionCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="accordion"][data-part="root"] {
    border-top: 1px solid var(--mk-editorial-border-strong);
    border-bottom: 1px solid var(--mk-editorial-border-strong);
    background: transparent;
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="item"] + [data-part="item"] {
    border-top: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"] {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-4);
    padding: 16px 0;
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-lg);
    font-weight: 400;
    text-align: left;
    cursor: pointer;
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"]:hover:not([data-disabled="true"]) {
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"][data-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="content"] {
    padding: 0 0 18px 0;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.65;
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"] [data-part="chevron"] {
    display: inline-block;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: 11px;
    color: var(--mk-editorial-fg-muted);
    transition: transform var(--mk-editorial-dur-rollup) var(--mk-editorial-ease-rollup);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"][data-state="open"] [data-part="chevron"] {
    transform: rotate(180deg);
  }
}
`;

const inputCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="input"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="label"] {
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="field"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    height: 40px;
    padding: 0 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 0;
    border-bottom: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-focus="true"] {
    border-bottom-width: 2px;
    border-bottom-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-invalid="true"] {
    border-bottom-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="control"] {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="control"]::placeholder {
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="clear-trigger"] {
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding: 2px 8px;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="clear-trigger"]:hover {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="description"] {
    font-size: var(--mk-editorial-text-xs);
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="description"][data-invalid="true"] {
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }
}
`;

const badgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 22px;
    padding: 0 8px;
    border-radius: var(--mk-editorial-radius-badge);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="accent"] {
    background: var(--mk-editorial-accent-soft);
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="success"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="danger"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="solid"],
  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="ink"] {
    background: var(--mk-editorial-action-background);
    border-color: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
  }
}
`;

const dialogCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="dialog"][data-part="backdrop"] {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: var(--mk-editorial-backdrop);
    transition: opacity var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="backdrop"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="backdrop"][data-presentation="sheet"] {
    align-items: flex-end;
    padding: 0;
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="content"] {
    width: 100%;
    max-width: 440px;
    padding: var(--mk-editorial-space-6);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-floating);
    font-family: var(--mk-editorial-font-sans);
    outline: none;
    transition:
      transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      opacity var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="content"][data-presentation="sheet"] {
    max-width: 560px;
    border-bottom: 0;
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="content"][data-phase="exiting"] {
    opacity: 0;
    transform: translateY(12px);
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-xl);
    font-weight: 400;
    letter-spacing: -0.015em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="dialog"][data-part="description"] {
    margin: 8px 0 18px 0;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
    color: var(--mk-editorial-fg-secondary);
  }
}
`;

const toastCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="toast"][data-part="viewport"] {
    position: fixed;
    right: 24px;
    bottom: 24px;
    z-index: 80;
    display: flex;
    flex-direction: column-reverse;
    gap: 10px;
    width: min(380px, calc(100vw - 32px));
    pointer-events: none;
    outline: none;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"] {
    pointer-events: auto;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    padding: 14px 16px;
    border-radius: var(--mk-editorial-radius-inner);
    border: 1px solid var(--mk-editorial-border-strong);
    border-left: 3px solid var(--mk-editorial-accent);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-floating);
    font-size: var(--mk-editorial-text-sm);
    transition:
      transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      opacity var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="success"] {
    border-left-color: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="error"] {
    border-left-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="info"] {
    border-left-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"] {
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-muted);
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding: 2px 4px;
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"]:hover {
    color: var(--mk-editorial-fg-primary);
  }
}
`;

const parts: Record<string, string> = {
  'button.css': buttonCss,
  'card.css': cardCss,
  'tabs.css': tabsCss,
  'accordion.css': accordionCss,
  'input.css': inputCss,
  'badge.css': badgeCss,
  'dialog.css': dialogCss,
  'toast.css': toastCss,
};

fs.writeFileSync(path.join(distDir, 'tokens.web.css'), compiled.webCss, 'utf8');
fs.writeFileSync(path.join(distDir, 'tokens.native.json'), compiled.nativeJson, 'utf8');
for (const [fileName, css] of Object.entries(parts)) {
  fs.writeFileSync(path.join(distDir, fileName), css, 'utf8');
}
fs.writeFileSync(
  path.join(distDir, 'index.css'),
  ['@layer monok.tokens, monok.components;', compiled.webCss, ...Object.values(parts)].join('\n'),
  'utf8'
);
console.log('[design-editorial] Built scoped editorial tokens & 8 component stylesheets (zero backdrop-filter).');
