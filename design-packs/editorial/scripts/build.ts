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
    padding-block: 10px;
    padding-inline: 20px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    letter-spacing: 0.01em;
    cursor: pointer;
    overflow: hidden;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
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
    padding-block: 6px;
    padding-inline: 14px;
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

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="surface"],
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="ghost"] {
      background: Canvas;
      color: ButtonText;
      border: 1px solid ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-variant="danger"],
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-state="completed"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="button"][data-part="root"][data-disabled="true"],
    [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:disabled {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="button"][data-part="root"]:focus-visible {
      outline: 2px solid Highlight;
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
    padding-block-end: var(--mk-editorial-space-3);
    margin-block-end: var(--mk-editorial-space-3);
    border-block-end: 1px solid var(--mk-editorial-hairline);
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
    margin-block: 4px 0;
    margin-inline: 0;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.5;
    color: var(--mk-editorial-fg-secondary);
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="card"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="card"][data-part="root"][data-elevation="flat"],
    [data-mk-design="editorial"] [data-scope="card"][data-part="root"][data-elevation="floating"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="card"][data-part="header"] {
      border-block-end-color: ButtonText;
    }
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
    border-block-end: 1px solid var(--mk-editorial-border);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="list"] {
    flex-direction: column;
    align-items: stretch;
    gap: 0;
    border-block-end: 0;
    border-inline-end: 1px solid var(--mk-editorial-border);
    min-inline-size: 140px;
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"] {
    position: relative;
    border: 0;
    border-block-end: 2px solid transparent;
    margin-block-end: -1px;
    padding-block: 8px;
    padding-inline: 0;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="trigger"] {
    border-block-end: 0;
    border-inline-end: 2px solid transparent;
    margin-block-end: 0;
    margin-inline-end: -1px;
    padding-block: 10px;
    padding-inline: 0 14px;
    text-align: start;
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
    padding-block-start: var(--mk-editorial-space-2);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="tabs"][data-part="list"] {
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tabs"][data-part="root"][data-orientation="vertical"] [data-part="list"] {
      border-inline-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"][data-state="active"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="tabs"][data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const accordionCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="accordion"][data-part="root"] {
    border-block-start: 1px solid var(--mk-editorial-border-strong);
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: transparent;
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="item"] + [data-part="item"] {
    border-block-start: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"] {
    inline-size: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-4);
    padding-block: 16px;
    padding-inline: 0;
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-lg);
    font-weight: 400;
    text-align: start;
    cursor: pointer;
    touch-action: manipulation;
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
    padding-block: 0 18px;
    padding-inline: 0;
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

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="accordion"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="accordion"][data-part="item"] + [data-part="item"] {
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="accordion"][data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
    }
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
    block-size: 40px;
    padding-block: 0;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 0;
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-focus="true"] {
    border-block-end-width: 2px;
    border-block-end-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-invalid="true"] {
    border-block-end-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="control"] {
    flex: 1;
    min-inline-size: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="control"]::placeholder {
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="input"][data-part="clear-trigger"] {
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding-block: 2px;
    padding-inline: 8px;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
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

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="input"][data-part="field"] {
      background: Canvas;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-focus="true"],
    [data-mk-design="editorial"] [data-scope="input"][data-part="field"][data-invalid="true"] {
      border-block-end-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="input"][data-part="control"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="input"][data-part="control"]::placeholder {
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="input"][data-part="clear-trigger"] {
      border-color: ButtonText;
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="input"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const badgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    block-size: 22px;
    padding-block: 0;
    padding-inline: 8px;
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

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="badge"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="accent"],
    [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="solid"],
    [data-mk-design="editorial"] [data-scope="badge"][data-part="root"][data-tone="ink"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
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
    inline-size: 100%;
    max-inline-size: 440px;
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
    max-inline-size: 560px;
    border-block-end: 0;
    padding-block-end: calc(var(--mk-editorial-space-6) + env(safe-area-inset-bottom, 0px));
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
    margin-block: 8px 18px;
    margin-inline: 0;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
    color: var(--mk-editorial-fg-secondary);
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="dialog"][data-part="content"] {
      background: Canvas;
      color: CanvasText;
      border: 2px solid ButtonText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="dialog"][data-part="content"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const toastCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="toast"][data-part="viewport"] {
    position: fixed;
    inset-inline-end: calc(24px + env(safe-area-inset-right, 0px));
    inset-block-end: calc(24px + env(safe-area-inset-bottom, 0px));
    z-index: 80;
    display: flex;
    flex-direction: column-reverse;
    gap: 10px;
    inline-size: min(380px, calc(100vw - 32px));
    pointer-events: none;
    outline: none;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [dir="rtl"] [data-mk-design="editorial"] [data-scope="toast"][data-part="viewport"],
  [data-mk-design="editorial"][dir="rtl"] [data-scope="toast"][data-part="viewport"] {
    inset-inline-end: calc(24px + env(safe-area-inset-left, 0px));
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"] {
    pointer-events: auto;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 14px;
    padding-block: 14px;
    padding-inline: 16px;
    border-radius: var(--mk-editorial-radius-inner);
    border: 1px solid var(--mk-editorial-border-strong);
    border-inline-start: 3px solid var(--mk-editorial-accent);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-floating);
    font-size: var(--mk-editorial-text-sm);
    transition:
      transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      opacity var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="success"] {
    border-inline-start-color: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="error"] {
    border-inline-start-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="item"][data-tone="info"] {
    border-inline-start-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"] {
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-muted);
    cursor: pointer;
    font-size: 14px;
    line-height: 1;
    padding-block: 2px;
    padding-inline: 4px;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"]:hover {
    color: var(--mk-editorial-fg-primary);
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="toast"][data-part="item"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
      border-inline-start-color: Highlight;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="toast"][data-part="close-trigger"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const carouselCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="root"] {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-3);
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="viewport"] {
    position: relative;
    overflow: hidden;
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-surface);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="track"] {
    display: flex;
    transition: transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="slide"] {
    flex: 0 0 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    padding: var(--mk-editorial-space-5);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="slide"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="controls"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"],
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    block-size: 36px;
    min-inline-size: 36px;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"]:disabled,
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"]:disabled,
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"][aria-disabled="true"],
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"][aria-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="indicators"] {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--mk-editorial-space-2);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"] {
    block-size: 4px;
    inline-size: 18px;
    padding: 0;
    border: 0;
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-border);
    cursor: pointer;
    touch-action: manipulation;
    transition:
      inline-size var(--mk-editorial-dur-rollup) var(--mk-editorial-ease-rollup),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"][data-active="true"],
  [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"][aria-current="true"] {
    inline-size: 32px;
    background: var(--mk-editorial-accent);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="track"],
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="viewport"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"],
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"]:disabled,
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"]:disabled {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"] {
      background: Canvas;
      border: 1px solid ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"][data-active="true"],
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"][aria-current="true"] {
      background: Highlight;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="carousel"][data-part="prev"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="next"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="carousel"][data-part="dot"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const timelineCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="timeline"][data-part="root"] {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="root"][data-orientation="horizontal"] {
    flex-direction: row;
    align-items: flex-start;
    gap: var(--mk-editorial-space-4);
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"] {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-1);
    padding-block-start: 0;
    padding-block-end: var(--mk-editorial-space-5);
    padding-inline-start: var(--mk-editorial-space-5);
    border-inline-start: 1px solid var(--mk-editorial-border-strong);
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="root"][data-orientation="horizontal"] [data-part="item"] {
    flex: 1;
    min-inline-size: 0;
    padding-block-start: var(--mk-editorial-space-4);
    padding-block-end: 0;
    padding-inline-start: 0;
    border-inline-start: 0;
    border-block-start: 1px solid var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="dot"] {
    position: absolute;
    inset-block-start: 4px;
    inset-inline-start: -5px;
    inline-size: 9px;
    block-size: 9px;
    border: 1px solid var(--mk-editorial-accent);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    box-sizing: border-box;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="root"][data-orientation="horizontal"] [data-part="dot"] {
    inset-block-start: -5px;
    inset-inline-start: 0;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="complete"] [data-part="dot"] {
    background: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="active"] [data-part="dot"] {
    background: var(--mk-editorial-accent);
    outline: 2px solid var(--mk-editorial-accent-soft);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="pending"] {
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    font-weight: 400;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="time"] {
    font-size: var(--mk-editorial-text-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-muted);
    font-variant-numeric: tabular-nums;
  }

  [data-mk-design="editorial"] [data-scope="timeline"][data-part="description"] {
    margin: 0;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.55;
    color: var(--mk-editorial-fg-secondary);
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"] {
      border-inline-start-color: ButtonText;
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="timeline"][data-part="root"][data-orientation="horizontal"] [data-part="item"] {
      border-block-start-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="timeline"][data-part="dot"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="complete"] [data-part="dot"],
    [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="active"] [data-part="dot"] {
      background: Highlight;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="timeline"][data-part="item"][data-status="pending"] {
      color: GrayText;
    }
  }
}
`;

const codeBlockCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="code-block"][data-part="root"] {
    display: flex;
    flex-direction: column;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="header"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-block: 8px;
    padding-inline: 14px;
    border-block-end: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-surface);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"],
  [data-mk-design="editorial"] [data-scope="code-block"][data-part="wrap-toggle"] {
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding-block: 3px;
    padding-inline: 8px;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"]:hover,
  [data-mk-design="editorial"] [data-scope="code-block"][data-part="wrap-toggle"]:hover {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"][data-copied="true"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="code-block"][data-part="wrap-toggle"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="viewport"] {
    overflow-x: auto;
    padding-block: 14px;
    padding-inline: 16px;
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-part="code"] {
    display: block;
    margin: 0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
    white-space: pre;
    text-align: start;
    color: var(--mk-editorial-fg-primary);
    tab-size: 2;
  }

  [data-mk-design="editorial"] [data-scope="code-block"][data-wrap="true"] [data-part="code"],
  [data-mk-design="editorial"] [data-scope="code-block"][data-part="code"][data-wrap="true"] {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="code-block"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="code-block"][data-part="header"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"],
    [data-mk-design="editorial"] [data-scope="code-block"][data-part="wrap-toggle"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"][data-copied="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="code-block"][data-part="copy"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="code-block"][data-part="wrap-toggle"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const editableCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="editable"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    max-inline-size: 100%;
    font-family: var(--mk-editorial-font-sans);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"] {
    border: 0;
    border-block-end: 1px solid transparent;
    border-radius: var(--mk-editorial-radius-control);
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: inherit;
    font-weight: inherit;
    text-align: start;
    padding-block: 4px;
    padding-inline: 6px;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"][hidden],
  [data-mk-design="editorial"] [data-scope="editable"] [data-part="input"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"]:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
    border-block-end-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"][data-empty="true"] {
    color: var(--mk-editorial-fg-muted);
    font-style: italic;
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="input"] {
    min-inline-size: 0;
    border: 0;
    border-block-end: 2px solid var(--mk-editorial-accent);
    border-radius: var(--mk-editorial-radius-control);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: inherit;
    text-align: start;
    padding-block: 4px;
    padding-inline: 6px;
    outline: none;
  }

  [data-mk-design="editorial"] [data-scope="editable"] [data-part="input"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="editable"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="editable"][data-part="root"][data-disabled="true"] [data-part="preview"],
  [data-mk-design="editorial"] [data-scope="editable"][data-part="root"][data-readonly="true"] [data-part="preview"] {
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"][data-empty="true"] {
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="editable"] [data-part="input"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="editable"] [data-part="preview"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="editable"] [data-part="input"]:focus-visible {
      outline: 2px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="editable"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const emptyStateCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="empty-state"][data-part="root"] {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: var(--mk-editorial-space-3);
    padding-block: 40px;
    padding-inline: var(--mk-editorial-space-6);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"][data-part="root"][data-layout="horizontal"] {
    flex-direction: row;
    align-items: flex-start;
    text-align: start;
    gap: var(--mk-editorial-space-5);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"][data-part="root"][data-layout="compact"] {
    gap: var(--mk-editorial-space-2);
    padding-block: var(--mk-editorial-space-5);
    padding-inline: var(--mk-editorial-space-4);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="icon"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 40px;
    block-size: 40px;
    border-radius: var(--mk-editorial-radius-badge);
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-lg);
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-xl);
    font-weight: 400;
    letter-spacing: -0.015em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="description"] {
    margin: 0;
    max-inline-size: 44ch;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="actions"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--mk-editorial-space-2);
    margin-block-start: var(--mk-editorial-space-2);
  }

  [data-mk-design="editorial"] [data-scope="empty-state"][data-part="root"][data-layout="horizontal"] [data-part="actions"] {
    justify-content: flex-start;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="empty-state"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="icon"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="empty-state"] [data-part="description"] {
      color: CanvasText;
    }
  }
}
`;

const errorSummaryCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="error-summary"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    padding-block: var(--mk-editorial-space-4);
    padding-inline: var(--mk-editorial-space-5);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-danger-background);
    border-inline-start: 4px solid var(--mk-editorial-danger-background);
    background: var(--mk-editorial-danger-soft);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    outline: none;
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="error-summary"][data-part="root"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-lg);
    font-weight: 400;
    letter-spacing: -0.01em;
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="description"] {
    margin: 0;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.5;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="list"] {
    margin: 0;
    padding-inline-start: 18px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="item"] {
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.45;
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="link"] {
    color: var(--mk-editorial-danger-text);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="link"]:hover {
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="link"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="error-summary"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border: 2px solid ButtonText;
      border-inline-start: 4px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="title"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="link"] {
      color: LinkText;
    }

    [data-mk-design="editorial"] [data-scope="error-summary"][data-part="root"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="error-summary"] [data-part="link"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const meterCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="meter"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    inline-size: 100%;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-primary);
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="meter"] [data-part="header"] {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
  }

  [data-mk-design="editorial"] [data-scope="meter"] [data-part="label"] {
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="meter"] [data-part="value"] {
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    font-variant-numeric: tabular-nums;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="meter"] [data-part="track"] {
    position: relative;
    inline-size: 100%;
    block-size: 8px;
    overflow: hidden;
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"] {
    block-size: 100%;
    inline-size: var(--mk-meter-percent, 0%);
    background: var(--mk-editorial-accent);
    transition:
      inline-size var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="meter"][data-status="optimum"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"][data-status="optimum"] {
    background: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="meter"][data-status="suboptimum"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"][data-status="suboptimum"] {
    background: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="meter"][data-status="even-less-good"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"][data-status="even-less-good"] {
    background: var(--mk-editorial-danger-background);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="meter"] [data-part="track"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="meter"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="meter"][data-status="optimum"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="meter"][data-status="suboptimum"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="meter"][data-status="even-less-good"] [data-part="indicator"] {
      background: Highlight;
    }
  }
}
`;

const toolbarCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="toolbar"][data-part="root"] {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 2px;
    padding: 4px;
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="toolbar"][data-part="root"][data-orientation="vertical"] {
    flex-direction: column;
    align-items: stretch;
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-block-size: 32px;
    padding-block: 6px;
    padding-inline: 12px;
    border: 1px solid transparent;
    border-radius: var(--mk-editorial-radius-control);
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"]:hover:not(:disabled):not([aria-disabled="true"]):not([aria-pressed="true"]) {
    background: var(--mk-editorial-hover);
    border-color: var(--mk-editorial-border);
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][aria-pressed="true"],
  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][data-state="on"] {
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    border-color: var(--mk-editorial-action-background);
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"]:disabled,
  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][data-disabled="true"],
  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][aria-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="separator"] {
    inline-size: 1px;
    block-size: 18px;
    margin-inline: 4px;
    background: var(--mk-editorial-hairline);
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="toolbar"][data-part="root"][data-orientation="vertical"] [data-part="separator"] {
    inline-size: auto;
    block-size: 1px;
    margin-inline: 0;
    margin-block: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="toolbar"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"] {
      color: ButtonText;
      border-color: transparent;
    }

    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][aria-pressed="true"],
    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][data-state="on"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"]:disabled,
    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][data-disabled="true"],
    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="item"]:focus-visible {
      outline: 2px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="toolbar"] [data-part="separator"] {
      background: ButtonText;
    }
  }
}
`;

const breadcrumbsCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="breadcrumbs"][data-part="root"] {
    display: flex;
    align-items: center;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="nav"],
  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="list"] {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--mk-editorial-fg-secondary);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    text-decoration: none;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a {
    color: inherit;
    text-decoration: none;
    border-block-end: 1px solid transparent;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a:hover {
    color: var(--mk-editorial-fg-primary);
    border-block-end-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a:focus-visible,
  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="ellipsis"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"][aria-current="page"],
  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"][data-current="true"] {
    color: var(--mk-editorial-fg-primary);
    font-weight: 600;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"][hidden],
  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="ellipsis"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="separator"] {
    color: var(--mk-editorial-fg-muted);
    user-select: none;
  }

  [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="ellipsis"] {
    display: inline-flex;
    align-items: center;
    padding-block: 1px;
    padding-inline: 5px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.2;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a {
      color: LinkText;
    }

    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"][aria-current="page"],
    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"][data-current="true"] {
      color: CanvasText;
      border-block-end: 1px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="ellipsis"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="item"] a:focus-visible,
    [data-mk-design="editorial"] [data-scope="breadcrumbs"] [data-part="ellipsis"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const tagInputCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    min-block-size: 40px;
    padding-block: 6px;
    padding-inline: 10px;
    border: 0;
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-control);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    transition: border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"]:focus-within {
    border-block-end-width: 2px;
    border-block-end-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="list"] {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="tag"] {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    block-size: 24px;
    padding-block: 0;
    padding-inline: 8px 6px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="remove"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 16px;
    block-size: 16px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-muted);
    cursor: pointer;
    font-size: 13px;
    line-height: 1;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="remove"]:hover {
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="remove"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 1px;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="input"] {
    flex: 1 1 120px;
    min-inline-size: 96px;
    block-size: 26px;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="input"]::placeholder {
    color: var(--mk-editorial-fg-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"]:focus-within {
      border-block-end-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="tag"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="remove"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="remove"]:focus-visible {
      outline: 2px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="input"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"] [data-part="input"]::placeholder {
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="tag-input"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-block-end-color: GrayText;
    }
  }
}
`;

const fieldsetCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="fieldset"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="fieldset"] fieldset,
  [data-mk-design="editorial"] [data-scope="fieldset"][data-part="control"] {
    margin: 0;
    padding-block: var(--mk-editorial-space-4);
    padding-inline: var(--mk-editorial-space-5);
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-3);
    min-inline-size: 0;
  }

  [data-mk-design="editorial"] [data-scope="fieldset"] legend,
  [data-mk-design="editorial"] [data-scope="fieldset"] [data-part="legend"] {
    padding-inline: 6px;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-lg);
    font-weight: 400;
    letter-spacing: -0.01em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="fieldset"] [data-part="description"] {
    margin: 0;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.5;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="fieldset"] [data-part="error"] {
    margin: 0;
    font-size: var(--mk-editorial-text-xs);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="fieldset"][data-disabled="true"],
  [data-mk-design="editorial"] [data-scope="fieldset"] fieldset:disabled {
    opacity: 0.45;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="fieldset"] fieldset,
    [data-mk-design="editorial"] [data-scope="fieldset"][data-part="control"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="fieldset"] legend,
    [data-mk-design="editorial"] [data-scope="fieldset"] [data-part="legend"],
    [data-mk-design="editorial"] [data-scope="fieldset"] [data-part="description"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="fieldset"][data-disabled="true"],
    [data-mk-design="editorial"] [data-scope="fieldset"] fieldset:disabled {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }
  }
}
`;

const reorderListCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="reorder-list"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="list"] {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin: 0;
    padding: 0;
    list-style: none;
    border-block-start: 1px solid var(--mk-editorial-border-strong);
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-block: 10px;
    padding-inline: 14px;
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    border-inline-start: 2px solid transparent;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"] + [data-part="item"] {
    border-block-start: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"][data-grabbed="true"] {
    background: var(--mk-editorial-accent-soft);
    border-inline-start-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="handle"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: -2px;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="label"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 500;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="actions"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"],
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 28px;
    padding-block: 4px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-control);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"]:disabled,
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"]:disabled,
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"][aria-disabled="true"],
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"][aria-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="announcer"] {
    font-size: var(--mk-editorial-text-xs);
    color: var(--mk-editorial-fg-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="list"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"] {
      background: Canvas;
      color: CanvasText;
      border-block-start-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"][data-grabbed="true"] {
      background: Highlight;
      color: HighlightText;
      border-inline-start-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"],
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"]:disabled,
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"]:disabled {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="item"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-up"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="reorder-list"] [data-part="move-down"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const readMoreCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="read-more"][data-part="root"] {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="content"] {
    margin: 0;
    inline-size: 100%;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.65;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 4px;
    padding-inline: 0;
    border: 0;
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-control);
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"]:hover:not(:disabled):not([aria-disabled="true"]) {
    color: var(--mk-editorial-fg-secondary);
    border-block-end-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"]:disabled,
  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"][aria-disabled="true"],
  [data-mk-design="editorial"] [data-scope="read-more"][data-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="content"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"] {
      color: LinkText;
      border-block-end-color: LinkText;
    }

    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"]:disabled,
    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"][aria-disabled="true"],
    [data-mk-design="editorial"] [data-scope="read-more"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-block-end-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="read-more"] [data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const passwordStrengthCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="password-strength"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="track"] {
    position: relative;
    inline-size: 100%;
    block-size: 6px;
    border-radius: var(--mk-editorial-radius-badge);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-well);
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"] {
    block-size: 100%;
    inline-size: var(--mk-password-strength-percent, 0%);
    background: var(--mk-editorial-fg-muted);
    transition:
      inline-size var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-weak"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="weak"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"][data-level="very-weak"],
  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"][data-level="weak"] {
    background: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="fair"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"][data-level="fair"] {
    background: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="strong"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-strong"] [data-part="indicator"],
  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"][data-level="strong"],
  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"][data-level="very-strong"] {
    background: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="level"] {
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-weak"] [data-part="level"],
  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="weak"] [data-part="level"] {
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="strong"] [data-part="level"],
  [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-strong"] [data-part="level"] {
    color: var(--mk-editorial-success-text);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="track"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-weak"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="password-strength"][data-level="weak"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="password-strength"][data-level="fair"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="password-strength"][data-level="strong"] [data-part="indicator"],
    [data-mk-design="editorial"] [data-scope="password-strength"][data-level="very-strong"] [data-part="indicator"] {
      background: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="password-strength"] [data-part="level"] {
      color: CanvasText;
    }
  }
}
`;

const calloutCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="callout"][data-part="root"] {
    display: flex;
    align-items: flex-start;
    gap: var(--mk-editorial-space-3);
    padding-block: 14px;
    padding-inline: 16px;
    border-radius: var(--mk-editorial-radius-inner);
    border: 1px solid var(--mk-editorial-border);
    border-inline-start: 3px solid var(--mk-editorial-accent);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.55;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-part="root"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-tone="neutral"] {
    border-inline-start-color: var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-tone="info"] {
    border-inline-start-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-tone="success"] {
    border-inline-start-color: var(--mk-editorial-success-background);
    background: var(--mk-editorial-success-soft);
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-tone="warning"] {
    border-inline-start-color: #b45309;
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"][data-mk-mode="dark"] [data-scope="callout"][data-tone="warning"] {
    border-inline-start-color: #f59e0b;
  }

  [data-mk-design="editorial"] [data-scope="callout"][data-tone="danger"] {
    border-inline-start-color: var(--mk-editorial-danger-background);
    background: var(--mk-editorial-danger-soft);
  }

  [data-mk-design="editorial"] [data-scope="callout"] [data-part="title"] {
    margin: 0;
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    font-weight: 400;
    letter-spacing: -0.01em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="callout"] [data-part="body"] {
    flex: 1;
    min-inline-size: 0;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"] {
    margin-inline-start: auto;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding-block: 2px;
    padding-inline: 8px;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.4;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="callout"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="callout"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="callout"][data-tone="neutral"],
    [data-mk-design="editorial"] [data-scope="callout"][data-tone="info"],
    [data-mk-design="editorial"] [data-scope="callout"][data-tone="success"],
    [data-mk-design="editorial"] [data-scope="callout"][data-tone="warning"],
    [data-mk-design="editorial"] [data-scope="callout"][data-tone="danger"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
      border-inline-start-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="callout"] [data-part="close"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const timeFieldCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="time-field"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding-block: 8px;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 0;
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-md);
    font-variant-numeric: tabular-nums;
    transition: border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="time-field"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 2ch;
    padding-block: 2px;
    padding-inline: 4px;
    border-radius: var(--mk-editorial-radius-badge);
    color: var(--mk-editorial-fg-primary);
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"][hidden],
  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="separator"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"][data-active="true"] {
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 1px;
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
  }

  [data-mk-design="editorial"] [data-scope="time-field"] [data-part="separator"] {
    color: var(--mk-editorial-fg-muted);
    user-select: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="time-field"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="time-field"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="time-field"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-block-end-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"][data-active="true"],
    [data-mk-design="editorial"] [data-scope="time-field"] [data-part="segment"]:focus-visible {
      background: Highlight;
      color: HighlightText;
      outline: 2px solid Highlight;
    }
  }
}
`;

const searchFieldCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    min-inline-size: 220px;
    block-size: 40px;
    padding-block: 0;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 0;
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"]:focus-within {
    border-block-end-width: 2px;
    border-block-end-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="input"] {
    flex: 1 1 auto;
    min-inline-size: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="input"]::placeholder {
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding-block: 2px;
    padding-inline: 8px;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"]:hover:not(:disabled) {
    background: var(--mk-editorial-accent-soft);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"]:focus-within {
      border-block-end-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="search-field"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-block-end-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="search-field"] [data-part="input"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="search-field"] [data-part="input"]::placeholder {
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="search-field"] [data-part="clear"]:focus-visible {
      outline: 2px solid Highlight;
    }
  }
}
`;

const colorSwatchPickerCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="color-swatch-picker"][data-part="root"] {
    display: grid;
    grid-template-columns: repeat(var(--mk-swatch-columns, 4), max-content);
    gap: var(--mk-editorial-space-2);
    align-items: center;
  }

  [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"] {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 32px;
    block-size: 32px;
    padding: 0;
    border-radius: var(--mk-editorial-radius-badge);
    border: 1px solid var(--mk-editorial-border-strong);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 700;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      outline-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"][data-selected="true"] {
    border-color: var(--mk-editorial-accent);
    box-shadow: 0 0 0 2px var(--mk-editorial-canvas), 0 0 0 4px var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"]:disabled,
  [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"][aria-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"] {
      forced-color-adjust: none;
      border: 2px solid CanvasText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"][data-selected="true"] {
      border-color: Highlight;
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 3px;
    }

    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"]:disabled,
    [data-mk-design="editorial"] [data-scope="color-swatch-picker"] [data-part="swatch"][aria-disabled="true"] {
      opacity: 1;
      border-color: GrayText;
    }
  }
}
`;

const navigationRailCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="navigation-rail"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-2);
    padding-block: var(--mk-editorial-space-3);
    padding-inline: var(--mk-editorial-space-2);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border);
    border-inline-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    inline-size: 72px;
    transition:
      inline-size var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"][data-part="root"][data-mode="expanded"] {
    inline-size: 220px;
    padding-inline: var(--mk-editorial-space-3);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"][data-part="root"][data-mode="compact"] {
    flex-direction: row;
    align-items: center;
    justify-content: space-around;
    inline-size: 100%;
    padding-block: var(--mk-editorial-space-2);
    padding-inline: var(--mk-editorial-space-2);
    border-inline-end-color: var(--mk-editorial-border);
    border-block-start: 1px solid var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"] {
    appearance: none;
    align-self: flex-end;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 32px;
    block-size: 28px;
    padding-block: 0;
    padding-inline: var(--mk-editorial-space-2);
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border);
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"] {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--mk-editorial-space-2);
    min-block-size: 38px;
    padding-block: var(--mk-editorial-space-2);
    padding-inline: var(--mk-editorial-space-2);
    border-radius: var(--mk-editorial-radius-control);
    border: 0;
    border-inline-start: 2px solid transparent;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 500;
    text-align: start;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"][data-mode="expanded"] [data-part="item"] {
    justify-content: flex-start;
    padding-inline: var(--mk-editorial-space-3);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"][data-mode="compact"] [data-part="item"] {
    flex-direction: column;
    gap: 2px;
    border-inline-start: 0;
    border-block-start: 2px solid transparent;
    font-size: var(--mk-editorial-text-xs);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"]:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][aria-current="page"],
  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][data-active="true"] {
    background: var(--mk-editorial-accent-soft);
    border-color: var(--mk-editorial-accent);
    color: var(--mk-editorial-fg-primary);
    font-weight: 700;
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"]:disabled,
  [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][aria-disabled="true"] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="navigation-rail"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="navigation-rail"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"] {
      background: Canvas;
      color: ButtonText;
      border-color: transparent;
    }

    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][aria-current="page"],
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][data-active="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="toggle"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"]:disabled,
    [data-mk-design="editorial"] [data-scope="navigation-rail"] [data-part="item"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const rangeSliderCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="range-slider"][data-part="root"] {
    position: relative;
    display: flex;
    align-items: center;
    inline-size: 100%;
    block-size: 32px;
    user-select: none;
    touch-action: none;
  }

  [data-mk-design="editorial"] [data-scope="range-slider"][data-part="root"][data-disabled="true"] {
    opacity: 0.42;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="track"] {
    position: relative;
    inline-size: 100%;
    block-size: 4px;
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    border: 1px solid var(--mk-editorial-border);
  }

  [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="range"] {
    position: absolute;
    inset-block-start: -1px;
    block-size: calc(100% + 2px);
    background: var(--mk-editorial-accent);
    transition:
      inset-inline-start var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      inline-size var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"] {
    position: absolute;
    inset-block-start: 50%;
    inline-size: 16px;
    block-size: 16px;
    border-radius: var(--mk-editorial-radius-control);
    border: 2px solid var(--mk-editorial-accent);
    background: var(--mk-editorial-surface);
    transform: translate(-50%, -50%);
    cursor: grab;
    touch-action: none;
    transition:
      inset-inline-start var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [dir="rtl"] [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"],
  [data-mk-design="editorial"][dir="rtl"] [data-scope="range-slider"] [data-part="thumb"] {
    transform: translate(50%, -50%);
  }

  [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"]:active {
    cursor: grabbing;
    background: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="range"],
    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="track"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="range"] {
      background: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"] {
      background: ButtonFace;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="range-slider"] [data-part="thumb"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 3px;
    }

    [data-mk-design="editorial"] [data-scope="range-slider"][data-part="root"][data-disabled="true"] {
      opacity: 1;
    }

    [data-mk-design="editorial"] [data-scope="range-slider"][data-part="root"][data-disabled="true"] [data-part="thumb"] {
      border-color: GrayText;
    }
  }
}
`;

const angleSliderCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="angle-slider"][data-part="root"] {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    font-family: var(--mk-editorial-font-sans);
    user-select: none;
    touch-action: none;
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"][data-part="root"][data-disabled="true"] {
    opacity: 0.42;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="control"] {
    position: relative;
    inline-size: 96px;
    block-size: 96px;
    border-radius: 50%;
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    display: grid;
    place-items: center;
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"] {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    transform: rotate(var(--mk-angle, 0deg));
    cursor: grab;
    transition: transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"]::after {
    content: "";
    position: absolute;
    inset-block-start: 6px;
    inset-inline-start: 50%;
    inline-size: 3px;
    block-size: 24px;
    background: var(--mk-editorial-accent);
    transform: translateX(-50%);
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"]:active {
    cursor: grabbing;
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 3px;
  }

  [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="value"] {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--mk-editorial-fg-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="control"] {
      background: Canvas;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"]::after {
      background: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="angle-slider"] [data-part="thumb"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 3px;
    }

    [data-mk-design="editorial"] [data-scope="angle-slider"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="angle-slider"][data-part="root"][data-disabled="true"] [data-part="thumb"]::after {
      background: GrayText;
    }
  }
}
`;

const gridListCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="grid-list"][data-part="root"] {
    display: flex;
    flex-direction: column;
    border-block-start: 1px solid var(--mk-editorial-border-strong);
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="grid-list"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    min-block-size: 42px;
    padding-block: var(--mk-editorial-space-2);
    padding-inline: var(--mk-editorial-space-3);
    border-inline-start: 3px solid transparent;
    border-block-end: 1px solid var(--mk-editorial-hairline);
    color: var(--mk-editorial-fg-primary);
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
    cursor: pointer;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"]:last-child {
    border-block-end: 0;
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"]:hover:not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][data-selected="true"],
  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][aria-selected="true"] {
    background: var(--mk-editorial-accent-soft);
    border-inline-start-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][data-inner-focus="true"] {
    border-inline-start-style: double;
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: -2px;
  }

  [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][aria-disabled="true"] {
    opacity: 0.42;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="grid-list"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][data-selected="true"],
    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][aria-selected="true"] {
      background: Highlight;
      color: HighlightText;
      border-inline-start-color: HighlightText;
    }

    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }

    [data-mk-design="editorial"] [data-scope="grid-list"] [data-part="item"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const stopwatchCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="stopwatch"][data-part="root"] {
    display: inline-flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-3);
    padding-block: var(--mk-editorial-space-4);
    padding-inline: var(--mk-editorial-space-4);
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="display"] {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-xl);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="controls"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mk-editorial-space-2);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"],
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"],
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"] {
    padding-block: 6px;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"][aria-pressed="true"] {
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    border-color: var(--mk-editorial-action-background);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="laps"] {
    margin: 0;
    padding-block-start: var(--mk-editorial-space-2);
    padding-inline-start: 0;
    list-style: none;
    border-block-start: 1px solid var(--mk-editorial-hairline);
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    color: var(--mk-editorial-fg-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"],
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="stopwatch"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"],
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"][aria-pressed="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="toggle"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="lap"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="stopwatch"] [data-part="reset"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    [data-mk-design="editorial"] [data-scope="stopwatch"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const shortcutRecorderCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-part="root"] {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"] {
    min-inline-size: 148px;
    padding-block: 7px;
    padding-inline: 12px;
    border-radius: var(--mk-editorial-radius-control);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
    cursor: pointer;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-recording="true"] [data-part="trigger"] {
    border-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-accent-soft);
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-conflict="true"] [data-part="trigger"] {
    border-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="conflict"] {
    padding-block: 3px;
    padding-inline: 8px;
    border: 1px solid var(--mk-editorial-danger-background);
    background: var(--mk-editorial-danger-soft);
    color: var(--mk-editorial-danger-text);
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-recording="true"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }

    [data-mk-design="editorial"] [data-scope="shortcut-recorder"] [data-part="conflict"] {
      background: Canvas;
      color: CanvasText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="shortcut-recorder"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const splitButtonCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="split-button"][data-part="root"] {
    position: relative;
    display: inline-flex;
    align-items: stretch;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="split-button"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"],
  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-block: 8px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 600;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"] {
    padding-inline: 16px;
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"] {
    padding-inline: 10px;
    border-inline-start: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"]:hover:not(:disabled) {
    background: var(--mk-editorial-fg-secondary);
    border-color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] {
    position: absolute;
    inset-block-start: calc(100% + 4px);
    inset-inline-end: 0;
    z-index: 40;
    min-inline-size: 168px;
    margin: 0;
    padding-block: var(--mk-editorial-space-1);
    padding-inline: 0;
    list-style: none;
    border-radius: var(--mk-editorial-radius-card);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-floating);
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] [role="menuitem"] {
    display: flex;
    inline-size: 100%;
    align-items: center;
    padding-block: 8px;
    padding-inline: 14px;
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-size: var(--mk-editorial-text-sm);
    text-align: start;
    cursor: pointer;
  }

  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] [role="menuitem"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] [role="menuitem"]:focus-visible {
    background: var(--mk-editorial-hover);
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"],
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"],
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] {
      background: Canvas;
      color: ButtonText;
      border: 1px solid ButtonText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="primary"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="toggle"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="split-button"] [data-part="menu"] [role="menuitem"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }

    [data-mk-design="editorial"] [data-scope="split-button"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }
  }
}
`;

const countdownButtonCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
  }

  [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"],
  [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-block: 8px;
    padding-inline: 16px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"]:hover:not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="countdown-button"][data-cooling-down="true"] [data-part="button"],
  [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"]:disabled,
  [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][aria-disabled="true"] {
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-secondary);
    border-color: var(--mk-editorial-border);
    cursor: not-allowed;
    opacity: 0.65;
  }

  [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"],
    [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"],
    [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"] {
      background: Canvas;
      color: ButtonText;
      border: 1px solid ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"]:disabled,
    [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="countdown-button"] [data-part="button"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="countdown-button"][data-part="root"][role="button"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const disclosureGroupCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="disclosure-group"][data-part="root"] {
    display: flex;
    flex-direction: column;
    border-block-start: 1px solid var(--mk-editorial-border-strong);
    border-block-end: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"][data-part="root"][data-disabled="true"] {
    opacity: 0.55;
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="item"] + [data-part="item"] {
    border-block-start: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"] {
    inline-size: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-block: 14px;
    padding-inline: var(--mk-editorial-space-4);
    border: 0;
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: var(--mk-editorial-font-sans);
    font-size: var(--mk-editorial-text-md);
    font-weight: 400;
    text-align: start;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"]:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"]:disabled,
  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"][aria-disabled="true"] {
    opacity: 0.48;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: -2px;
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="panel"] {
    padding-block: 0 var(--mk-editorial-space-4);
    padding-inline: var(--mk-editorial-space-4);
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.6;
  }

  [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="panel"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="disclosure-group"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="item"] + [data-part="item"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"]:disabled,
    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="disclosure-group"] [data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
}
`;

const inlineConfirmCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"],
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"],
  [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--mk-editorial-space-1);
    padding-block: 8px;
    padding-inline: 16px;
    border-radius: var(--mk-editorial-radius-button);
    border: 1px solid var(--mk-editorial-border-strong);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    font-weight: 600;
    letter-spacing: 0.03em;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"]:hover:not([aria-disabled="true"]),
  [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-phase="armed"] [data-part="trigger"],
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][data-phase="armed"][role="button"],
  [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"][data-phase="armed"] {
    background: var(--mk-editorial-danger-background);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-foreground);
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-phase="confirmed"] [data-part="trigger"],
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][data-phase="confirmed"][role="button"],
  [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"][data-phase="confirmed"] {
    background: var(--mk-editorial-success-background);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-foreground);
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"]:disabled,
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][aria-disabled="true"],
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-disabled="true"] [data-part="trigger"] {
    opacity: 0.5;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"]:focus-visible,
  [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"],
    [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"],
    [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"] {
      background: Canvas;
      color: ButtonText;
      border: 1px solid ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-phase="armed"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][data-phase="armed"][role="button"],
    [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"][data-phase="armed"],
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-phase="confirmed"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][data-phase="confirmed"][role="button"],
    [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"][data-phase="confirmed"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"]:disabled,
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="inline-confirm"] [data-part="trigger"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="inline-confirm"][data-part="root"][role="button"]:focus-visible,
    [data-mk-design="editorial"] button[data-scope="inline-confirm"][data-part="root"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const marqueeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="marquee"][data-part="root"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-3);
    overflow: hidden;
    padding-block: 10px;
    padding-inline: var(--mk-editorial-space-4);
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
  }

  [data-mk-design="editorial"] [data-scope="marquee"] [data-part="track"] {
    display: flex;
    flex: 1 1 auto;
    min-inline-size: 0;
    align-items: center;
    gap: var(--mk-editorial-space-4);
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"] {
    appearance: none;
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-block: 4px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-button);
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"][aria-pressed="true"] {
    background: var(--mk-editorial-accent-soft);
    border-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="marquee"] [data-part="track"] {
      animation: none;
    }

    [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="marquee"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"][aria-pressed="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="marquee"] [data-part="toggle"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const colorAreaCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="color-area"][data-part="root"] {
    position: relative;
    inline-size: 200px;
    block-size: 160px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-well);
    touch-action: none;
    user-select: none;
  }

  [data-mk-design="editorial"] [data-scope="color-area"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"] {
    position: absolute;
    inline-size: 16px;
    block-size: 16px;
    border: 2px solid var(--mk-editorial-accent);
    border-radius: 999px;
    background: var(--mk-editorial-surface);
    transform: translate(-50%, 50%);
    cursor: grab;
    touch-action: none;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [dir="rtl"] [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"],
  [data-mk-design="editorial"][dir="rtl"] [data-scope="color-area"] [data-part="thumb"],
  [data-mk-design="editorial"] [data-scope="color-area"][dir="rtl"] [data-part="thumb"] {
    transform: translate(50%, 50%);
  }

  [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"]:active {
    cursor: grabbing;
  }

  [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="color-area"][data-part="root"] {
      background: Canvas;
      border-color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="color-area"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"] {
      background: ButtonFace;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="color-area"] [data-part="thumb"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const segmentGroupCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="segment-group"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding-block: 3px;
    padding-inline: 3px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-well);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="segment-group"][data-part="root"][data-orientation="vertical"] {
    flex-direction: column;
    align-items: stretch;
  }

  [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"] {
    appearance: none;
    padding-block: 6px;
    padding-inline: 12px;
    border: 1px solid transparent;
    border-radius: var(--mk-editorial-radius-button);
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"]:hover:not([aria-disabled="true"]) {
    color: var(--mk-editorial-fg-primary);
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"][data-state="checked"] {
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    border-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"][aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="segment-group"][data-part="root"] {
      background: Canvas;
      border-color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"] {
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"][data-state="checked"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="segment-group"] [data-part="item"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const jsonTreeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="json-tree"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-block: var(--mk-editorial-space-3);
    padding-inline: var(--mk-editorial-space-4);
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.5;
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="controls"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    padding-block-end: var(--mk-editorial-space-2);
    margin-block-end: var(--mk-editorial-space-1);
    border-block-end: 1px solid var(--mk-editorial-hairline);
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    padding-block: 3px;
    padding-inline: var(--mk-editorial-space-2);
    border-radius: var(--mk-editorial-radius-button);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"][data-expandable="true"] {
    cursor: pointer;
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"][data-expandable="true"]:hover {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="toggle"],
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="expand-all"],
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="collapse-all"] {
    appearance: none;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-button);
    background: transparent;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: var(--mk-editorial-text-xs);
    padding-block: 2px;
    padding-inline: 8px;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="toggle"]:hover,
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="expand-all"]:hover,
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="collapse-all"]:hover {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="toggle"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="expand-all"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="collapse-all"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="json-tree"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="controls"] {
      border-block-end-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="toggle"],
    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="expand-all"],
    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="collapse-all"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="node"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="toggle"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="expand-all"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="json-tree"] [data-part="collapse-all"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const copyFeedbackCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"]:not(:has([data-part="trigger"])),
  [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"] {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding-block: 6px;
    padding-inline: 12px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-button);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"]:not(:has([data-part="trigger"])):hover:not([aria-disabled="true"]),
  [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="copied"]:not(:has([data-part="trigger"])),
  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="copied"] [data-part="trigger"] {
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="error"]:not(:has([data-part="trigger"])),
  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="error"] [data-part="trigger"] {
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"]:not(:has([data-part="trigger"])),
    [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="copied"]:not(:has([data-part="trigger"])),
    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="copied"] [data-part="trigger"],
    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="error"]:not(:has([data-part="trigger"])),
    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-status="error"] [data-part="trigger"] {
      border-color: Highlight;
      color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="copy-feedback"][data-part="root"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="copy-feedback"] [data-part="trigger"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const stepsProgressCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="steps-progress"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: var(--mk-editorial-space-3);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="bar"] {
    block-size: 4px;
    inline-size: 100%;
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    border: 1px solid var(--mk-editorial-border);
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="fill"] {
    display: block;
    block-size: 100%;
    background: var(--mk-editorial-accent);
    transition: inline-size var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="list"] {
    display: flex;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    flex-wrap: wrap;
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"] {
    appearance: none;
    padding-block: 5px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-button);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-secondary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"][data-state="done"] {
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"][data-state="current"] {
    border-color: var(--mk-editorial-accent);
    color: var(--mk-editorial-fg-primary);
    background: var(--mk-editorial-surface);
  }

  [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="fill"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="bar"] {
      background: Canvas;
      border-color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="fill"] {
      background: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"][data-state="current"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="steps-progress"] [data-part="item"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const scrollSpyCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="scroll-spy"][data-part="root"] {
    display: flex;
    flex-direction: column;
    gap: 2px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    padding-inline-start: var(--mk-editorial-space-3);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding-block: 5px;
    padding-inline: var(--mk-editorial-space-2);
    border-inline-start: 2px solid transparent;
    margin-inline-start: calc(-1 * var(--mk-editorial-space-3) - 1px);
    color: var(--mk-editorial-fg-secondary);
    text-decoration: none;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"]:hover {
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"][aria-current="location"],
  [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"][data-active="true"] {
    color: var(--mk-editorial-fg-primary);
    border-inline-start-color: var(--mk-editorial-accent);
    font-weight: 600;
  }

  [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="scroll-spy"][data-part="root"] {
      border-inline-start-color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"] {
      color: LinkText;
    }

    [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"][aria-current="location"],
    [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"][data-active="true"] {
      color: Highlight;
      border-inline-start-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="scroll-spy"] [data-part="link"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const actionBarCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="action-bar"][data-part="root"] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-block: 10px;
    padding-inline: var(--mk-editorial-space-4);
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-card);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    box-shadow: var(--mk-editorial-shadow-floating);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="action-bar"][data-part="root"][hidden] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="count"] {
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"],
  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"] {
    appearance: none;
    padding-block: 6px;
    padding-inline: 12px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-button);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"]:hover:not(:disabled),
  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"][data-tone="danger"] {
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"]:disabled,
  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"]:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"]:focus-visible,
  [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"],
    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="action-bar"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"],
    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="action"]:focus-visible,
    [data-mk-design="editorial"] [data-scope="action-bar"] [data-part="clear"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const stickyHeaderCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"] {
    position: sticky;
    inset-block-start: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--mk-editorial-space-3);
    padding-block: 12px;
    padding-inline: var(--mk-editorial-space-5);
    border-block-end: 1px solid var(--mk-editorial-hairline);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      box-shadow var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"][data-elevated="true"],
  [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"][data-state="elevated"] {
    border-block-end-color: var(--mk-editorial-border-strong);
    box-shadow: var(--mk-editorial-shadow-floating);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-block-end-color: CanvasText;
      box-shadow: none;
    }

    [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"][data-elevated="true"],
    [data-mk-design="editorial"] [data-scope="sticky-header"][data-part="root"][data-state="elevated"] {
      border-block-end: 2px solid Highlight;
    }
  }
}
`;

const stepperNavCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="stepper-nav"][data-part="root"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mk-editorial-space-2);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"] {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding-block: 8px;
    padding-inline: 14px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-button);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-secondary);
    font-family: inherit;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"]:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
    border-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][data-state="completed"] {
    color: var(--mk-editorial-fg-primary);
    border-color: var(--mk-editorial-border-strong);
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][aria-current="step"],
  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][data-state="current"] {
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    border-color: var(--mk-editorial-action-background);
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"]:disabled,
  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"] {
      background: ButtonFace;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][aria-current="step"],
    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][data-state="current"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"]:disabled,
    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"][aria-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }

    [data-mk-design="editorial"] [data-scope="stepper-nav"] [data-part="step"]:focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }
}
`;

const fileSizeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="file-size"][data-part="root"] {
    display: inline-flex;
    align-items: baseline;
    gap: 4px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-sm);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
    color: var(--mk-editorial-fg-primary);
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="file-size"] [data-part="label"] {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="file-size"] [data-part="value"] {
    font-variant-numeric: tabular-nums;
    color: var(--mk-editorial-fg-primary);
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="file-size"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="file-size"] [data-part="value"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="file-size"] [data-part="label"] {
      color: GrayText;
    }
  }
}
`;

const shortcutChordCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="shortcut-chord"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding-block: 2px;
    padding-inline: 7px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-chord"] [data-part="label"] {
    color: inherit;
    font-family: inherit;
  }

  [data-mk-design="editorial"] [data-scope="shortcut-chord"] [data-part="icon"] {
    color: var(--mk-editorial-fg-muted);
    font-size: 11px;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="shortcut-chord"][data-part="root"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="shortcut-chord"] [data-part="icon"] {
      color: CanvasText;
    }
  }
}
`;

const maskedValueCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="masked-value"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 2px;
    padding-inline: 8px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-sm);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="masked-value"] [data-part="display"] {
    color: inherit;
    font-family: inherit;
  }

  [data-mk-design="editorial"] [data-scope="masked-value"][data-revealed="true"] {
    border-color: var(--mk-editorial-border-strong);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="masked-value"] [data-part="icon"] {
    color: var(--mk-editorial-fg-muted);
    font-size: 11px;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="masked-value"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="masked-value"][data-revealed="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="masked-value"] [data-part="icon"] {
      color: CanvasText;
    }
  }
}
`;

const queueStatusCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="queue-status"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding-block: 4px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="queue-status"][data-part="root"][data-has-failures="true"] {
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
    background: var(--mk-editorial-danger-soft);
  }

  [data-mk-design="editorial"] [data-scope="queue-status"] [data-part="dot"] {
    inline-size: 6px;
    block-size: 6px;
    border-radius: 9999px;
    background: var(--mk-editorial-accent);
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="queue-status"][data-has-failures="true"] [data-part="dot"] {
    background: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="queue-status"] [data-part="label"] {
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="queue-status"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="queue-status"][data-part="root"][data-has-failures="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="queue-status"] [data-part="dot"] {
      background: Highlight;
    }
  }
}
`;

const slugPreviewCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="slug-preview"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.45;
    letter-spacing: 0.01em;
    max-inline-size: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="slug-preview"][data-empty="true"] {
    border-style: dashed;
    color: var(--mk-editorial-fg-muted);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="slug-preview"] [data-part="icon"] {
    color: var(--mk-editorial-fg-muted);
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="slug-preview"] [data-part="value"] {
    color: inherit;
    font-family: inherit;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="slug-preview"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="slug-preview"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="slug-preview"] [data-part="icon"] {
      color: CanvasText;
    }
  }
}
`;

const pageSliceCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="page-slice"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="page-slice"][data-empty="true"] {
    color: var(--mk-editorial-fg-muted);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="page-slice"] [data-part="icon"] {
    color: var(--mk-editorial-fg-muted);
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="page-slice"] [data-part="label"] {
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="page-slice"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="page-slice"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="page-slice"] [data-part="icon"] {
      color: CanvasText;
    }
  }
}
`;

const csvPreviewCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="csv-preview"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.45;
    max-inline-size: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="csv-preview"][data-neutralized="true"] {
    border-color: var(--mk-editorial-danger-background);
    background: var(--mk-editorial-danger-soft);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="csv-preview"][data-empty="true"] {
    border-style: dashed;
    color: var(--mk-editorial-fg-muted);
    background: var(--mk-editorial-well);
  }

  [data-mk-design="editorial"] [data-scope="csv-preview"] [data-part="badge"] {
    color: var(--mk-editorial-fg-muted);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    flex-shrink: 0;
  }

  [data-mk-design="editorial"] [data-scope="csv-preview"] [data-part="output"] {
    color: inherit;
    font-family: inherit;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="csv-preview"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="csv-preview"][data-neutralized="true"],
    [data-mk-design="editorial"] [data-scope="csv-preview"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="csv-preview"] [data-part="badge"] {
      color: CanvasText;
    }
  }
}
`;

const quotaRatioCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="quota-ratio"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-inline-size: 140px;
    padding-block: 3px;
    padding-inline: 8px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
  }

  [data-mk-design="editorial"] [data-scope="quota-ratio"] [data-part="track"] {
    flex: 1;
    min-inline-size: 64px;
    block-size: 6px;
    border: 1px solid var(--mk-editorial-border);
    background: var(--mk-editorial-well);
    overflow: hidden;
  }

  [data-mk-design="editorial"] [data-scope="quota-ratio"] [data-part="fill"] {
    block-size: 100%;
    inline-size: var(--mk-ratio-pct, 0%);
    background: var(--mk-editorial-success-background);
  }

  [data-mk-design="editorial"] [data-scope="quota-ratio"][data-status="suboptimum"] [data-part="fill"] {
    background: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="quota-ratio"][data-status="even-less-good"] [data-part="fill"] {
    background: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="quota-ratio"] [data-part="value"] {
    color: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="quota-ratio"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="quota-ratio"] [data-part="track"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="quota-ratio"] [data-part="fill"],
    [data-mk-design="editorial"] [data-scope="quota-ratio"][data-status="suboptimum"] [data-part="fill"],
    [data-mk-design="editorial"] [data-scope="quota-ratio"][data-status="even-less-good"] [data-part="fill"] {
      background: Highlight;
    }
  }
}
`;

const durationBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="duration-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="duration-badge"][data-compact="false"] {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
  }

  [data-mk-design="editorial"] [data-scope="duration-badge"][data-valid="false"],
  [data-mk-design="editorial"] [data-scope="duration-badge"][data-empty="true"] {
    border-style: dashed;
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="duration-badge"] [data-part="label"] {
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="duration-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="duration-badge"][data-valid="false"],
    [data-mk-design="editorial"] [data-scope="duration-badge"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }
  }
}
`;

const versionBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="version-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    font-variant-numeric: tabular-nums;
    line-height: 1.4;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="version-badge"][data-prerelease="true"] {
    border-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"] [data-scope="version-badge"][data-valid="false"],
  [data-mk-design="editorial"] [data-scope="version-badge"][data-empty="true"] {
    border-style: dashed;
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="version-badge"] [data-part="label"] {
    color: inherit;
    font-variant-numeric: tabular-nums;
  }

  [data-mk-design="editorial"] [data-scope="version-badge"] [data-part="build"] {
    color: var(--mk-editorial-fg-muted);
    font-variant-numeric: tabular-nums;
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="version-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="version-badge"][data-prerelease="true"],
    [data-mk-design="editorial"] [data-scope="version-badge"][data-valid="false"],
    [data-mk-design="editorial"] [data-scope="version-badge"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="version-badge"] [data-part="build"] {
      color: GrayText;
    }
  }
}
`;

const jsonPathPillCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="json-path-pill"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.4;
    white-space: nowrap;
    transition: border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="json-path-pill"][data-root="true"] {
    border-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"] [data-scope="json-path-pill"][data-valid="false"],
  [data-mk-design="editorial"] [data-scope="json-path-pill"][data-empty="true"] {
    border-style: dashed;
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="json-path-pill"] [data-part="label"] {
    color: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="json-path-pill"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="json-path-pill"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="json-path-pill"][data-root="true"],
    [data-mk-design="editorial"] [data-scope="json-path-pill"][data-valid="false"],
    [data-mk-design="editorial"] [data-scope="json-path-pill"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }
  }
}
`;

const externalLinkCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="external-link"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.4;
  }

  [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"] {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: var(--mk-editorial-border-strong);
    text-underline-offset: 0.18em;
    transition:
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      text-decoration-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"]:hover:not([data-blocked="true"]) {
    color: var(--mk-editorial-accent);
    text-decoration-color: var(--mk-editorial-accent);
  }

  [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
  }

  [data-mk-design="editorial"] [data-scope="external-link"] [data-part="indicator"] {
    font-size: 0.85em;
    color: var(--mk-editorial-fg-muted);
    transition: transform var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="external-link"][data-blocked="true"] [data-part="anchor"],
  [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"][data-blocked="true"] {
    color: var(--mk-editorial-fg-muted);
    text-decoration: line-through;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"],
    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="indicator"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"] {
      color: LinkText;
      text-decoration-color: LinkText;
    }

    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"]:focus-visible {
      outline: 2px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="indicator"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="external-link"][data-blocked="true"] [data-part="anchor"],
    [data-mk-design="editorial"] [data-scope="external-link"] [data-part="anchor"][data-blocked="true"] {
      color: GrayText;
    }
  }
}
`;

const encodedTokenPillCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-inline-size: 100%;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.4;
    white-space: nowrap;
    transition: border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-mode="decode"] {
    border-color: var(--mk-editorial-accent);
    background: var(--mk-editorial-accent-soft);
  }

  [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-valid="false"],
  [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-empty="true"] {
    border-style: dashed;
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="encoded-token-pill"] [data-part="key"] {
    color: var(--mk-editorial-fg-secondary);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  [data-mk-design="editorial"] [data-scope="encoded-token-pill"] [data-part="value"] {
    color: inherit;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-mode="decode"],
    [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-valid="false"],
    [data-mk-design="editorial"] [data-scope="encoded-token-pill"][data-empty="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="encoded-token-pill"] [data-part="key"] {
      color: CanvasText;
    }
  }
}
`;

const cspNonceBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding-block: 3px;
    padding-inline: 9px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    line-height: 1.4;
    white-space: nowrap;
    transition: border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-valid="true"] {
    border-color: var(--mk-editorial-success-background);
    background: var(--mk-editorial-success-soft);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-valid="false"] {
    border-color: var(--mk-editorial-danger-background);
    background: var(--mk-editorial-danger-soft);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="csp-nonce-badge"] [data-part="entropy"] {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-variant-numeric: tabular-nums;
    padding-inline-start: 6px;
    border-inline-start: 1px solid var(--mk-editorial-hairline);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-valid="true"],
    [data-mk-design="editorial"] [data-scope="csp-nonce-badge"][data-valid="false"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="csp-nonce-badge"] [data-part="entropy"] {
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const inputGroupCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 38px;
    padding-block: 4px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-control);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-focused="true"] {
    border-color: var(--mk-editorial-accent);
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 1px;
  }

  [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-invalid="true"] {
    border-color: var(--mk-editorial-danger-background);
  }

  [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="input"],
  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="control"] {
    flex: 1;
    min-inline-size: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
  }

  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="input"]::placeholder,
  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="control"]::placeholder {
    color: var(--mk-editorial-fg-muted);
  }

  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="prefix"],
  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="suffix"] {
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-xs);
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="clear"] {
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    padding-block: 2px;
    padding-inline: 6px;
    background: transparent;
    color: var(--mk-editorial-fg-secondary);
    font-size: var(--mk-editorial-text-xs);
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-mk-design="editorial"] [data-scope="input-group"] [data-part="clear"]:hover:not(:disabled) {
    background: var(--mk-editorial-hover);
    color: var(--mk-editorial-fg-primary);
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-focused="true"],
    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-invalid="true"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-focused="true"],
    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-invalid="true"] {
      outline-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="input-group"] [data-part="clear"] {
      border-color: ButtonText;
      color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="input-group"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }
  }
}
`;

const spinnerCss = `@layer monok.components {
  @keyframes mk-editorial-spin {
    to {
      transform: rotate(360deg);
    }
  }

  [data-mk-design="editorial"] [data-scope="spinner"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--mk-editorial-fg-primary);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-sm);
    line-height: 1.4;
  }

  [data-mk-design="editorial"] [data-scope="spinner"][data-part="root"][data-visible="false"] {
    display: none;
  }

  [data-mk-design="editorial"] [data-scope="spinner"] [data-part="ring"] {
    inline-size: 16px;
    block-size: 16px;
    border-radius: 9999px;
    border: 2px solid var(--mk-editorial-border);
    border-block-start-color: var(--mk-editorial-accent);
    animation: mk-editorial-spin 0.8s linear infinite;
  }

  [data-mk-design="editorial"] [data-scope="spinner"][data-part="root"][data-reduced-motion="true"] [data-part="ring"] {
    animation: none;
    border-color: var(--mk-editorial-accent);
    opacity: 0.72;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="spinner"] [data-part="ring"] {
      animation: none;
      border-color: var(--mk-editorial-accent);
      opacity: 0.72;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="spinner"][data-part="root"] {
      color: CanvasText;
    }

    [data-mk-design="editorial"] [data-scope="spinner"] [data-part="ring"] {
      border-color: CanvasText;
      border-block-start-color: Highlight;
    }
  }
}
`;

const buttonGroupCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"] {
    display: inline-flex;
    align-items: stretch;
    flex-direction: row;
    gap: 0;
    font-family: var(--mk-editorial-font-sans);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-orientation="vertical"] {
    flex-direction: column;
  }

  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-attached="false"] {
    gap: 8px;
  }

  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-disabled="true"] {
    opacity: 0.48;
  }

  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-inline-size: 24px;
    min-block-size: 34px;
    padding-block: 6px;
    padding-inline: 14px;
    border: 1px solid var(--mk-editorial-border-strong);
    border-radius: var(--mk-editorial-radius-button);
    background: var(--mk-editorial-surface);
    color: var(--mk-editorial-fg-primary);
    font: inherit;
    font-size: var(--mk-editorial-text-sm);
    cursor: pointer;
    touch-action: manipulation;
    transition:
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-attached="true"]:not([data-orientation="vertical"]) [data-part="item"] + [data-part="item"] {
    margin-inline-start: -1px;
  }

  [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-attached="true"][data-orientation="vertical"] [data-part="item"] + [data-part="item"] {
    margin-block-start: -1px;
  }

  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"]:hover:not(:disabled):not([aria-disabled="true"]) {
    background: var(--mk-editorial-hover);
    z-index: 1;
  }

  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"][data-active="true"] {
    background: var(--mk-editorial-action-background);
    color: var(--mk-editorial-action-foreground);
    z-index: 1;
  }

  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"]:focus-visible {
    outline: 2px solid var(--mk-editorial-accent);
    outline-offset: 2px;
    z-index: 2;
  }

  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"]:disabled,
  [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"][aria-disabled="true"] {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"] {
      background: Canvas;
      color: ButtonText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"][data-active="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"]:focus-visible {
      outline: 2px solid Highlight;
    }

    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"]:disabled,
    [data-mk-design="editorial"] [data-scope="button-group"] [data-part="item"][aria-disabled="true"],
    [data-mk-design="editorial"] [data-scope="button-group"][data-part="root"][data-disabled="true"] {
      opacity: 1;
      color: GrayText;
      border-color: GrayText;
    }
  }
}
`;

const httpCacheBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="cacheable"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="no-store"],
  [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="revalidate"] {
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="http-cache-badge"] [data-part="filename"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="http-cache-badge"] [data-part="filename"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="cacheable"],
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="no-store"],
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="invalid"],
    [data-mk-design="editorial"] [data-scope="http-cache-badge"][data-part="root"][data-state="revalidate"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="http-cache-badge"] [data-part="filename"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const etagStatusPillCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="match"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="stale"] {
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-weak="true"] [data-part="tag"] {
    font-style: italic;
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"] [data-part="status"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="etag-status-pill"] [data-part="status"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="match"],
    [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="stale"],
    [data-mk-design="editorial"] [data-scope="etag-status-pill"][data-part="root"][data-state="invalid"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="etag-status-pill"] [data-part="status"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const mimeTypeBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="safe"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="unsafe"],
  [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="charset"],
  [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="safety"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="safety"] {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="charset"][hidden],
  [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="safety"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="safe"],
    [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="unsafe"],
    [data-mk-design="editorial"] [data-scope="mime-type-badge"][data-part="root"][data-state="invalid"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="charset"],
    [data-mk-design="editorial"] [data-scope="mime-type-badge"] [data-part="safety"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const acceptLanguageBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="matched"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="fallback"] {
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="none"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="quality"],
  [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="status"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="status"] {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="quality"][hidden],
  [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="status"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="matched"],
    [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="fallback"],
    [data-mk-design="editorial"] [data-scope="accept-language-badge"][data-part="root"][data-state="none"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="quality"],
    [data-mk-design="editorial"] [data-scope="accept-language-badge"] [data-part="status"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const originTrustBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="trusted"],
  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="https"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="http"] {
    border-color: var(--mk-editorial-border-strong);
    color: var(--mk-editorial-fg-primary);
  }

  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="untrusted"],
  [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="origin-trust-badge"] [data-part="status"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: var(--mk-editorial-text-xs);
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="trusted"],
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="https"],
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="http"],
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="untrusted"],
    [data-mk-design="editorial"] [data-scope="origin-trust-badge"][data-part="root"][data-state="invalid"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="origin-trust-badge"] [data-part="status"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const cspAuditBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"][data-state="safe"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"][data-state="unsafe"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="csp-audit-badge"] [data-part="summary"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="csp-audit-badge"] [data-part="summary"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"][data-state="safe"],
    [data-mk-design="editorial"] [data-scope="csp-audit-badge"][data-part="root"][data-state="unsafe"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="csp-audit-badge"] [data-part="summary"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const rangeHeaderBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"][data-state="valid"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="range-header-badge"] [data-part="length"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="range-header-badge"] [data-part="length"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"][data-state="valid"],
    [data-mk-design="editorial"] [data-scope="range-header-badge"][data-part="root"][data-state="invalid"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="range-header-badge"] [data-part="length"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const linkRelBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="valid"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="invalid"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="empty"] {
    background: var(--mk-editorial-well);
    border-color: var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
  }

  [data-mk-design="editorial"] [data-scope="link-rel-badge"] [data-part="summary"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-inline-size: 26ch;
  }

  [data-mk-design="editorial"] [data-scope="link-rel-badge"] [data-part="summary"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="valid"],
    [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="invalid"],
    [data-mk-design="editorial"] [data-scope="link-rel-badge"][data-part="root"][data-state="empty"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="link-rel-badge"] [data-part="summary"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
  }
}
`;

const encodingBadgeCss = `@layer monok.components {
  [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"] {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-block-size: 24px;
    padding-block: 3px;
    padding-inline: 10px;
    border: 1px solid var(--mk-editorial-border);
    border-radius: var(--mk-editorial-radius-badge);
    background: var(--mk-editorial-well);
    color: var(--mk-editorial-fg-primary);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: var(--mk-editorial-text-xs);
    line-height: 1.3;
    transition:
      border-color var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet),
      background var(--mk-editorial-dur-sheet) var(--mk-editorial-ease-sheet);
  }

  [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"][data-state="matched"] {
    background: var(--mk-editorial-success-soft);
    border-color: var(--mk-editorial-success-background);
    color: var(--mk-editorial-success-text);
  }

  [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"][data-state="none"] {
    background: var(--mk-editorial-danger-soft);
    border-color: var(--mk-editorial-danger-background);
    color: var(--mk-editorial-danger-text);
  }

  [data-mk-design="editorial"] [data-scope="encoding-badge"] [data-part="status"] {
    padding-inline-start: 8px;
    border-inline-start: 1px solid var(--mk-editorial-border);
    color: var(--mk-editorial-fg-secondary);
    text-align: start;
    white-space: nowrap;
  }

  [data-mk-design="editorial"] [data-scope="encoding-badge"] [data-part="status"][hidden] {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"] {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"],
    [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"][data-state="matched"],
    [data-mk-design="editorial"] [data-scope="encoding-badge"][data-part="root"][data-state="none"] {
      background: Canvas;
      color: CanvasText;
      border-color: ButtonText;
    }

    [data-mk-design="editorial"] [data-scope="encoding-badge"] [data-part="status"] {
      color: CanvasText;
      border-inline-start-color: ButtonText;
    }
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
  'carousel.css': carouselCss,
  'timeline.css': timelineCss,
  'code-block.css': codeBlockCss,
  'editable.css': editableCss,
  'empty-state.css': emptyStateCss,
  'error-summary.css': errorSummaryCss,
  'meter.css': meterCss,
  'toolbar.css': toolbarCss,
  'breadcrumbs.css': breadcrumbsCss,
  'tag-input.css': tagInputCss,
  'fieldset.css': fieldsetCss,
  'reorder-list.css': reorderListCss,
  'read-more.css': readMoreCss,
  'password-strength.css': passwordStrengthCss,
  'callout.css': calloutCss,
  'time-field.css': timeFieldCss,
  'search-field.css': searchFieldCss,
  'color-swatch-picker.css': colorSwatchPickerCss,
  'navigation-rail.css': navigationRailCss,
  'range-slider.css': rangeSliderCss,
  'angle-slider.css': angleSliderCss,
  'grid-list.css': gridListCss,
  'stopwatch.css': stopwatchCss,
  'shortcut-recorder.css': shortcutRecorderCss,
  'split-button.css': splitButtonCss,
  'countdown-button.css': countdownButtonCss,
  'disclosure-group.css': disclosureGroupCss,
  'inline-confirm.css': inlineConfirmCss,
  'marquee.css': marqueeCss,
  'color-area.css': colorAreaCss,
  'segment-group.css': segmentGroupCss,
  'json-tree.css': jsonTreeCss,
  'copy-feedback.css': copyFeedbackCss,
  'steps-progress.css': stepsProgressCss,
  'scroll-spy.css': scrollSpyCss,
  'action-bar.css': actionBarCss,
  'sticky-header.css': stickyHeaderCss,
  'stepper-nav.css': stepperNavCss,
  'file-size.css': fileSizeCss,
  'shortcut-chord.css': shortcutChordCss,
  'masked-value.css': maskedValueCss,
  'queue-status.css': queueStatusCss,
  'slug-preview.css': slugPreviewCss,
  'page-slice.css': pageSliceCss,
  'csv-preview.css': csvPreviewCss,
  'quota-ratio.css': quotaRatioCss,
  'duration-badge.css': durationBadgeCss,
  'version-badge.css': versionBadgeCss,
  'json-path-pill.css': jsonPathPillCss,
  'external-link.css': externalLinkCss,
  'encoded-token-pill.css': encodedTokenPillCss,
  'csp-nonce-badge.css': cspNonceBadgeCss,
  'input-group.css': inputGroupCss,
  'spinner.css': spinnerCss,
  'button-group.css': buttonGroupCss,
  'http-cache-badge.css': httpCacheBadgeCss,
  'etag-status-pill.css': etagStatusPillCss,
  'mime-type-badge.css': mimeTypeBadgeCss,
  'accept-language-badge.css': acceptLanguageBadgeCss,
  'origin-trust-badge.css': originTrustBadgeCss,
  'csp-audit-badge.css': cspAuditBadgeCss,
  'range-header-badge.css': rangeHeaderBadgeCss,
  'link-rel-badge.css': linkRelBadgeCss,
  'encoding-badge.css': encodingBadgeCss,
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
console.log('[design-editorial] Built scoped editorial tokens & 72 component stylesheets (zero-blur, RTL logical, forced-colors).');
