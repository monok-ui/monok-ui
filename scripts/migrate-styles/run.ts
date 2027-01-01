import fs from 'node:fs';
import path from 'node:path';
import { SHARED_DOM_VARS, STYLES, type StyleConfig } from './config.js';
import { migrateStyleCss, partClass } from './css.js';
import { writeAngularHelpers, writeReactHelpers, writeRnHelpers, writeVueHelpers } from './frameworks.js';
import { generateMessages, migrateMotion, migrateRnDesign } from './shared.js';
import { generateTokens } from './tokens.js';

function prefixLocalCssVar(name: string, prefix: string): string {
  if (!name.startsWith('--mk-')) return name;
  if (name.startsWith(`--mk-${prefix}-`)) return name;
  if (SHARED_DOM_VARS.has(name)) return name;
  return `--mk-${prefix}-${name.slice('--mk-'.length)}`;
}

/** Transforms React component source files. */
function transformReactFile(raw: string, fileName: string, style: StyleConfig): string {
  let out = raw;
  const p = style.prefix;

  // Rewrite imports
  out = out
    .replaceAll("from './i18n.js'", "from './theme.js'")
    .replaceAll("useMonokI18n", "useTheme")
    .replaceAll("from './use-machine.js'", "from '@monok-ui/adapters/react'")
    .replaceAll("from './internal/icons.js'", "from './icons.js'")
    .replaceAll("from './internal/parts.js'", "from './parts.js'")
    .replaceAll("from './internal/portal.js'", "from './portal.js'")
    .replaceAll("from './internal/trigger.js'", "from './trigger.js'")
    .replaceAll("from './internal/menu-entries.js'", "from './menu-entries.js'")
    .replaceAll("from './provider.js'", "from './theme.js'")
    .replaceAll(
      "import type { SolidButtonSize, SolidButtonVariant } from '@monok-ui/design-sculpted-solid/rn';",
      "import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';"
    )
    .replaceAll("from '@monok-ui/design-sculpted-solid/rn'", "from './types.js'")
    .replace(/import \{([^}]*)\btoReactProps\b([^}]*)\} from '@monok-ui\/dom';/g, (_m, a: string, b: string) => {
      const rest = `${a}${b}`
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const lines: string[] = [];
      if (rest.length > 0) lines.push(`import { ${rest.join(', ')} } from '@monok-ui/dom';`);
      lines.push(`import { toPartProps, partClass, useTheme } from './theme.js';`);
      return lines.join('\n');
    });

  // Ensure useTheme/partClass/toPartProps imported if needed
  if (out.includes('useTheme()') && !out.includes('useTheme')) {
    out = out.replace(/('use client';\s*)/, `$1import { useTheme, toPartProps, partClass } from './theme.js';\n`);
  }

  // Replace literal `data-scope="X" data-part="Y"` in JSX with className too (preserving data-scope/data-part!)
  // For `part="root"`, also add `mk-<p>`!
  out = out.replace(
    /data-scope="([a-z0-9-]+)"\s+data-part="([a-z0-9-]+)"(?:\s+className=\{([^}]+)\})?/g,
    (_m, scope: string, part: string, existingClass?: string) => {
      const cls = part === 'root' ? `mk-${p} ${partClass(p, scope, part)}` : partClass(p, scope, part);
      const themeAttrs = part === 'root' ? ` data-mode={__mkTheme.mode} data-preset={__mkTheme.preset}` : '';
      if (existingClass) {
        return `data-scope="${scope}" data-part="${part}"${themeAttrs} className={[\`${cls}\`, ${existingClass}].filter(Boolean).join(' ')}`;
      }
      return `data-scope="${scope}" data-part="${part}"${themeAttrs} className="${cls}"`;
    }
  );

  // Replace toReactProps(...) with toPartProps(...)
  // Note: always pass __mkTheme for `parts.table` (which has `data-part="root"` in @monok-ui/dom!)
  out = out.replaceAll('toReactProps(', 'toPartProps(');
  if (fileName === 'table.tsx') {
    out = out.replaceAll('toPartProps(parts.table)', 'toPartProps(parts.table, __mkTheme)');
    out = out.replaceAll('toPartProps(parts.container)', 'toPartProps(parts.container, __mkTheme, true)');
    out = out.replace(
      'const visibleKeys = parts.sortedRows.map((entry) => entry.key);',
      'const __mkTheme = useTheme();\n  const visibleKeys = parts.sortedRows.map((entry) => entry.key);'
    );
  }
  if (fileName === 'wheel-date-picker.tsx') {
    // Avoid colliding with Theme's `data-mode="light" | "dark"`
    out = out.replace('data-mode={mode}', 'data-picker-mode={mode}');
  }

  // If file has a root JSX element with `mk-${p} ` class literal, pass `data-mode={__theme.mode} data-preset={__theme.preset}`?
  // Better: replace `toPartProps(parts.root)` with `toPartProps(parts.root, __theme)` when useTheme is called,
  // or inject `const __mkTheme = useTheme();` right inside forwardRef/function component bodies for components that have parts.root or literal data-part="root".
  if (
    (out.includes('toPartProps(parts.root') || out.includes(`className="mk-${p} `)) &&
    !out.includes('useTheme()') &&
    !fileName.includes('menu-entries')
  ) {
    if (!/import \{[^}]*\buseTheme\b[^}]*\} from '\.\/theme\.js';/.test(out)) {
      out = out.replace(
        /import \{([^}]*)\} from '\.\/theme\.js';/,
        (_m, names: string) => `import { ${names.trim()}, useTheme } from './theme.js';`
      );
      if (!out.includes("from './theme.js'")) {
        out = out.replace(/('use client';\s*)/, `$1import { useTheme } from './theme.js';\n`);
      }
    }
    // Insert `const __mkTheme = useTheme();` inside the component function body (after destructured params)
    out = out.replace(
      /(export const [A-Z][A-Za-z0-9_]* = React\.forwardRef<[^>]+>\(function [A-Za-z0-9_]+\([\s\S]*?\)\s*\{\n)/,
      `$1  const __mkTheme = useTheme();\n`
    );
    out = out.replaceAll('toPartProps(parts.root)', 'toPartProps(parts.root, __mkTheme)');
    out = out.replaceAll('toPartProps(parts.trigger)', 'toPartProps(parts.trigger, __mkTheme)');
  }

  // Dedupe any duplicate `useTheme` imported from `./theme.js`
  const themeImports = new Set<string>();
  let firstThemeImportSeen = false;
  out = out.replace(/import \{([^}]*)\} from '\.\/theme\.js';\n?/g, (_m, names: string) => {
    for (const n of names.split(',').map((s) => s.trim()).filter(Boolean)) themeImports.add(n);
    if (!firstThemeImportSeen) {
      firstThemeImportSeen = true;
      return '__THEME_IMPORT_PLACEHOLDER__\n';
    }
    return '';
  });
  if (firstThemeImportSeen) {
    out = out.replace('__THEME_IMPORT_PLACEHOLDER__', `import { ${[...themeImports].join(', ')} } from './theme.js';`);
  }

  // Note: for files that already call useTheme(), also pass theme to parts.root/parts.trigger
  out = out.replace(/const \{ messages \} = useTheme\(\);/g, 'const __mkTheme = useTheme();\n  const { messages } = __mkTheme;');
  out = out.replaceAll('toPartProps(parts.root)', 'toPartProps(parts.root, __mkTheme)');
  out = out.replaceAll('toPartProps(parts.trigger)', 'toPartProps(parts.trigger, __mkTheme)');
  // Ensure every React component function that references `__mkTheme` actually declares it!
  if (out.includes('__mkTheme')) {
    const injectThemeHook = (src: string): string => {
      const markerRe = /(?:export const [A-Z][A-Za-z0-9_]*\s*=\s*React\.forwardRef<[\s\S]*?>\(\s*function [A-Za-z0-9_]+|export function [A-Z][A-Za-z0-9_]*)\s*(?:<[^>]+>)?\(/g;
      const inserts: number[] = [];
      let m: RegExpExecArray | null;
      while ((m = markerRe.exec(src)) !== null) {
        const openIdx = src.indexOf('(', m.index + m[0].length - 1);
        let depth = 0;
        let i = openIdx;
        for (; i < src.length; i += 1) {
          const ch = src[i]!;
          if (ch === '(') depth += 1;
          else if (ch === ')') {
            depth -= 1;
            if (depth === 0) break;
          }
        }
        // Find opening `{` of function body after `)` (skip return type annotation)
        const bodyOpen = src.indexOf('{', i + 1);
        if (bodyOpen === -1) continue;
        // Find matching `}` of function body to check if this body uses `__mkTheme` and lacks its declaration
        let bDepth = 0;
        let j = bodyOpen;
        for (; j < src.length; j += 1) {
          const ch = src[j]!;
          if (ch === '{') bDepth += 1;
          else if (ch === '}') {
            bDepth -= 1;
            if (bDepth === 0) break;
          }
        }
        const body = src.slice(bodyOpen, j + 1);
        if (body.includes('__mkTheme') && !body.includes('const __mkTheme = useTheme()')) {
          inserts.push(bodyOpen + 1);
        }
      }
      let res = src;
      for (const pos of inserts.sort((a, b) => b - a)) {
        res = `${res.slice(0, pos)}\n  const __mkTheme = useTheme();${res.slice(pos)}`;
      }
      return res;
    };
    out = injectThemeHook(out);
    // Make sure `useTheme` is imported from `./theme.js`
    if (!/import \{[^}]*\buseTheme\b[^}]*\} from '\.\/theme\.js';/.test(out)) {
      if (out.includes("from './theme.js'")) {
        out = out.replace(
          /import \{([^}]*)\} from '\.\/theme\.js';/,
          (_m, names: string) => `import { ${names.trim()}, useTheme } from './theme.js';`
        );
      } else {
        out = out.replace(/('use client';\s*)/, `$1import { useTheme } from './theme.js';\n`);
      }
    }
  }
  // Prevent explicit `className={className}` from wiping out `mk-<p> mk-<p>-<scope>` set by `toPartProps(...)`
  // Case 1: `<tag {...toPartProps(parts.foo...)} ... className={className}` (with or without ref/etc between)
  out = out.replace(
    /\{\.\.\.toPartProps\((parts\.[a-zA-Z0-9_]+(?:,\s*__mkTheme)?)\)\}([^>]*?)\s+className=\{className\}/g,
    (_m, args: string, middle: string) => `{...mergePartProps(toPartProps(${args}), { className })}${middle}`
  );
  // Case 2: `<tag {...mergePartProps(toPartProps(...), rest)} ... className={className}` (with optional id/ref/style between)
  out = out.replace(
    /mergePartProps\(toPartProps\(([^)]+)\),\s*rest\)(\}(?:\s+(?:id|ref|style)=\{[^}]+\})*\s+)className=\{className\}/g,
    'mergePartProps(toPartProps($1), { ...rest, className })$2'
  );
  // Ensure `mergePartProps` is imported if we introduced it (check ALL imports from @monok-ui/adapters/react!)
  const hasMergeImport = /import\s+\{[^}]*\bmergePartProps\b[^}]*\}\s+from\s+'@monok-ui\/adapters\/react';/s.test(out);
  if (out.includes('mergePartProps(') && !hasMergeImport) {
    if (out.includes("from '@monok-ui/adapters/react'")) {
      out = out.replace(
        /import \{([^}]*)\} from '@monok-ui\/adapters\/react';/,
        (_m, names: string) => {
          const cleaned = names.replace(/,\s*$/, '').trim();
          return `import { ${cleaned}, mergePartProps } from '@monok-ui/adapters/react';`;
        }
      );
    } else {
      out = out.replace(/('use client';\s*)/, `$1import { mergePartProps } from '@monok-ui/adapters/react';\n`);
    }
  }

  // Replace inline `--mk-*` CSS variable strings
  out = out.replace(/['"](--mk-[a-z0-9-]+)['"]/gi, (_m, v: string) => `'${prefixLocalCssVar(v, p)}'`);

  // Inline icon SVG replacements in specific files
  if (fileName === 'message-bar.tsx') {
    out = out.replace(
      /const SendArrowIcon = \(\) => \([\s\S]*?\n\);/,
      `import { SendArrowIcon } from './icons.js';`
    );
  }
  if (fileName === 'reorder-list.tsx') {
    out = out.replace(
      /const GripIcon = \(\) => \([\s\S]*?\n\);\s*\nconst MoveIcon = [\s\S]*?\n\);/,
      `import { GripIcon, MoveDownIcon, MoveUpIcon } from './icons.js';\nconst MoveIcon = ({ path }: { path: string }) => (path.startsWith('M1 7') ? <MoveUpIcon /> : <MoveDownIcon />);`
    );
  }
  if (fileName === 'tip.tsx') {
    out = out.replace(
      '<svg {...toPartProps(parts.frame)}>',
      '// monok-graphic: rounded balloon outline with arrow for Tip\n        <svg {...toPartProps(parts.frame)}>'
    );
  }

  // Replace stray icon glyphs in React files
  if (fileName === 'ai-v2.tsx' || fileName === 'interactive.tsx' || fileName === 'overlays.tsx') {
    out = out.replaceAll("'✓'", "'OK'");
  }
  if (fileName === 'batch6.tsx') {
    out = out.replaceAll("'★'", "'*'");
  }
  if (fileName === 'menus.tsx') {
    out = out.replaceAll("'‹'", "'Prev'").replaceAll("'›'", "'Next'");
  }

  return out;
}

/** Transforms Vue component source files (removes `Mk` prefix on exported components). */
function transformVueFile(raw: string, fileName: string, style: StyleConfig): string {
  let out = raw;
  const p = style.prefix;

  out = out
    .replaceAll("from './i18n.js'", "from './theme.js'")
    .replaceAll("useMonokI18n", "useTheme")
    .replaceAll("from './use-machine.js'", "from '@monok-ui/adapters/vue'")
    .replaceAll("from './internal/overlay.js'", "from './overlay.js'")
    .replaceAll("from './internal/render.js'", "from './render.js'")
    .replaceAll("from './provider.js'", "from './theme.js'")
    .replaceAll(
      "import type { SolidButtonSize, SolidButtonVariant } from '@monok-ui/design-sculpted-solid/rn';",
      "import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';"
    )
    .replaceAll("from '@monok-ui/design-sculpted-solid/rn'", "from './types.js'")
    .replace(/import \{([^}]*)\btoVueProps\b([^}]*)\} from '@monok-ui\/dom';/g, (_m, a: string, b: string) => {
      const rest = `${a}${b}`
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const lines: string[] = [];
      if (rest.length > 0) lines.push(`import { ${rest.join(', ')} } from '@monok-ui/dom';`);
      lines.push(`import { toPartProps, partClass, useTheme } from './theme.js';`);
      return lines.join('\n');
    });

  // Replace toVueProps(...) with toPartProps(...)
  out = out.replaceAll('toVueProps(', 'toPartProps(');
  if (fileName === 'table.ts') {
    out = out.replaceAll('toPartProps(parts.table)', 'toPartProps(parts.table, __mkTheme.value)');
    out = out.replaceAll('toPartProps(parts.container)', 'toPartProps(parts.container, __mkTheme.value, true)');
  }
  if (fileName === 'wheel.ts') {
    out = out.replaceAll("'data-mode': props.mode", "'data-picker-mode': props.mode");
  }

  // Replace literal `'data-scope': 'X', 'data-part': 'Y'` in h() objects with class too (merging any existing `class: ...`!)
  out = out.replace(
    /'data-scope':\s*'([a-z0-9-]+)',\s*'data-part':\s*'([a-z0-9-]+)'(,\s*class:\s*([^,}]+))?/g,
    (_m, scope: string, part: string, _classClause?: string, existingClass?: string) => {
      const cls = part === 'root' ? `mk-${p} ${partClass(p, scope, part)}` : partClass(p, scope, part);
      const themeAttrs =
        part === 'root'
          ? `, 'data-mode': __mkTheme.value.mode, 'data-preset': __mkTheme.value.preset`
          : '';
      if (existingClass) {
        return `'data-scope': '${scope}', 'data-part': '${part}', class: ['${cls}', ${existingClass.trim()}]${themeAttrs}`;
      }
      return `'data-scope': '${scope}', 'data-part': '${part}', class: '${cls}'${themeAttrs}`;
    }
  );

  // Replace inline `--mk-*` CSS variable strings
  out = out.replace(/['"](--mk-[a-z0-9-]+)['"]/gi, (_m, v: string) => `'${prefixLocalCssVar(v, p)}'`);

  // Replace inline SVG icon helpers in chat.ts / lists.ts
  if (fileName === 'chat.ts') {
    out = out.replace(
      /const sendArrowIcon = \(\) =>[\s\S]*?\n\s*\);/,
      `import { sendArrowIcon } from './icons.js';`
    );
  }
  if (fileName === 'lists.ts') {
    out = out.replace(
      /const gripIcon = \(\) =>[\s\S]*?\n\s*\);/,
      `import { gripIcon, moveDownIcon, moveUpIcon } from './icons.js';`
    );
    out = out.replace(
      /const moveIcon = \((?:d|path): string\) =>[\s\S]*?\n\s*\);/,
      `const moveIcon = (d: string) => (d.startsWith('M1 7') ? moveUpIcon() : moveDownIcon());`
    );
  }
  if (fileName === 'extras.ts') {
    out = out.replace(
      "h('svg',",
      "// monok-graphic: rounded balloon outline with arrow for Tip\n                    h('svg',"
    );
  }
  if (fileName === 'interactive.ts') {
    out = out.replaceAll("'✓'", "'OK'").replaceAll("'★'", "'*'");
  }
  if (fileName === 'menus.ts') {
    out = out.replaceAll("'‹'", "'Prev'").replaceAll("'›'", "'Next'");
  }

  // Strip `Mk` prefix from component names (keep `Mk` out of public code names per Decision 5)
  out = out.replace(/\bMk([A-Z][A-Za-z0-9_]*)\b/g, (full, rest: string) => {
    // Do not rename imported @monok-ui types/symbols
    if (['SlotContext', 'MonokPortal'].includes(rest)) return full;
    return rest;
  });

  // Add theme injection to Vue setup() where `toPartProps(parts.root)` or `toPartProps(parts.trigger)` or `__mkTheme` exists
  if (
    out.includes('toPartProps(parts.root)') ||
    out.includes('toPartProps(parts.trigger)') ||
    out.includes('__mkTheme')
  ) {
    if (!/import \{[^}]*\buseTheme\b[^}]*\} from '\.\/theme\.js';/.test(out)) {
      if (out.includes("from './theme.js'")) {
        out = out.replace(
          /import \{([^}]*)\} from '\.\/theme\.js';/,
          (_m, names: string) => `import { ${names.trim()}, useTheme } from './theme.js';`
        );
      } else {
        out = `import { useTheme } from './theme.js';\n${out}`;
      }
    }
    if (!out.includes('const __mkTheme = useTheme();')) {
      out = out.replace(
        /(setup\([^)]*\)\s*\{\n)/g,
        `$1    const __mkTheme = useTheme();\n`
      );
    }
    out = out.replaceAll('toPartProps(parts.root)', 'toPartProps(parts.root, __mkTheme.value)');
    out = out.replaceAll('toPartProps(parts.trigger)', 'toPartProps(parts.trigger, __mkTheme.value)');
  }

  if (fileName === 'toggles.ts') {
    out = out.replace(
      "return h('div', { ...toPartProps(parts.root, __mkTheme.value), class: className, style: style as StyleValue }, [",
      "const __rp = toPartProps(parts.root, useTheme().value);\n    return h('div', { ...__rp, class: [__rp.class, className], style: style as StyleValue }, ["
    );
    out = out.replaceAll('toPartProps(parts.root, __mkTheme.value)', 'toPartProps(parts.root, useTheme().value)');
  }
  // Ensure Vue `h('div', { ...toPartProps(parts.root, ...), class: className` merges instead of overwriting
  out = out.replace(
    /h\('([a-z0-9]+)',\s*\{\s*\.\.\.(toPartProps\(parts\.root[^)]*\)),\s*class:\s*([^,}]+)/g,
    "h('$1', { ...mergeProps($2, { class: $3 })"
  );

  // Avoid duplicate `import { useMessages }` + `import { useTheme }` if needed — harmless in TS
  return out;
}

/** Transforms Angular component source files (tags `mk-<p>-*`, directives `mk<P>*`, strip `Mk`/`Component`). */
function transformAngularFile(raw: string, fileName: string, style: StyleConfig): string {
  let out = raw;
  const p = style.prefix;
  const P = style.pascalPrefix;

  out = out
    .replaceAll("from './i18n.js'", "from './theme.js'")
    .replaceAll("from './provider.js'", "from './theme.js'")
    .replaceAll("from './internal/host.js'", "from './host.js'")
    .replaceAll("from './internal/directives.js'", "from './directives.js'")
    .replaceAll(
      "import type { SolidButtonSize, SolidButtonVariant } from '@monok-ui/design-sculpted-solid/rn';",
      "import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';"
    )
    .replaceAll("from '@monok-ui/design-sculpted-solid/rn'", "from './types.js'");

  // Rename directives in imports & templates & TS
  out = out
    .replaceAll('MkPartDirective', 'PartDirective')
    .replaceAll('MkPortalDirective', 'PortalDirective')
    .replaceAll('MkPopupDirective', 'PopupDirective')
    .replaceAll('MkAfterRenderDirective', 'AfterRenderDirective')
    .replaceAll('MkSlotDirective', 'SlotDirective')
    .replaceAll('MkTriggerDirective', 'TriggerDirective')
    .replaceAll('MkIconComponent', 'Icon')
    .replaceAll('MkIconName', 'IconName')
    .replaceAll('[mkPart]', `[mk${P}Part]`)
    .replaceAll('[mkPortal]', `[mk${P}Portal]`)
    .replaceAll('mkPortal=', `mk${P}Portal=`)
    .replaceAll('mkPortal ', `mk${P}Portal `)
    .replaceAll('[mkPopup]', `[mk${P}Popup]`)
    .replaceAll('[mkAfterRender]', `[mk${P}AfterRender]`)
    .replaceAll('mkSlot=', `mk${P}Slot=`)
    .replaceAll('mkSlot ', `mk${P}Slot `)
    .replaceAll('[mkTrigger]', `[mk${P}Trigger]`)
    .replaceAll('mkTrigger', `mk${P}Trigger`)
    .replaceAll('[mkTooltip]', `[mk${P}Tooltip]`)
    .replaceAll('<mk-icon', `<mk-${p}-icon`)
    .replaceAll('</mk-icon>', `</mk-${p}-icon>`);

  // Prefix component element selectors: selector: 'mk-foo' -> selector: 'mk-<p>-foo'
  out = out.replace(/selector:\s*'mk-(?!glass-|solid-)([a-z0-9-]+)'/g, `selector: 'mk-${p}-$1'`);
  out = out.replace(/selector:\s*'([a-z0-9]+)\[mk-list-item\]'/g, `selector: '$1[mk${P}ListItem]'`);
  out = out.replace(/selector:\s*'\[mk(?!Glass|Solid)([A-Z][a-zA-Z0-9]*)\]'/g, `selector: '[mk${P}$1]'`);

  // Redirect createPartBinding from @monok-ui/dom to ./directives.js so host roots get prefixed classes + theme attrs
  if (out.includes('createPartBinding')) {
    out = out.replace(
      /import \{([^}]*)\bcreatePartBinding\b([^}]*)\} from '@monok-ui\/dom';/g,
      (_m, a: string, b: string) => {
        const rest = `${a}${b}`
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const lines: string[] = [];
        if (rest.length > 0) lines.push(`import { ${rest.join(', ')} } from '@monok-ui/dom';`);
        if (out.includes("from './directives.js'")) {
          // Will be merged below
          lines.push(`import { createPartBinding } from './directives.js';`);
        } else {
          lines.push(`import { createPartBinding } from './directives.js';`);
        }
        return lines.join('\n');
      }
    );
    out = out.replaceAll('createPartBinding(this.host)', 'createPartBinding(this.host, this.__mkTheme)');
  }

  // Transform Angular host object literal: 'data-scope': 'X',\n 'data-part': 'Y',
  out = out.replace(
    /'data-scope':\s*'([a-z0-9-]+)',\s*'data-part':\s*'([a-z0-9-]+)',/g,
    (_m, scope: string, part: string) => {
      const cls = part === 'root' ? `mk-${p} ${partClass(p, scope, part)}` : partClass(p, scope, part);
      if (part === 'root') {
        return `'data-scope': '${scope}',\n    'data-part': '${part}',\n    class: '${cls}',\n    '[attr.data-mode]': '__mkTheme().mode',\n    '[attr.data-preset]': '__mkTheme().preset',`;
      }
      return `'data-scope': '${scope}',\n    'data-part': '${part}',\n    class: '${cls}',`;
    }
  );

  // Inject __mkTheme wherever referenced in Angular components
  if (out.includes('__mkTheme')) {
    if (!/import \{[^}]*\binjectTheme\b[^}]*\} from '\.\/theme\.js';/.test(out)) {
      if (out.includes("from './theme.js'")) {
        out = out.replace(
          /import \{([^}]*)\} from '\.\/theme\.js';/,
          (_m, names: string) => `import { ${names.trim()}, injectTheme } from './theme.js';`
        );
      } else {
        out = `import { injectTheme } from './theme.js';\n${out}`;
      }
    }
    if (!out.includes("from '@angular/core'")) {
      // already present in every Angular file
    } else if (!/import \{[^}]*\binject\b[^}]*\} from '@angular\/core';/.test(out)) {
      out = out.replace(
        /import \{([^}]*)\} from '@angular\/core';/,
        (_m, names: string) => `import { ${names.trim()}, inject } from '@angular/core';`
      );
    }
    // Insert `protected readonly __mkTheme = injectTheme();` right inside every `@Component` class
    out = out.replace(
      /(\n\}\)\s*\nexport class [A-Za-z0-9_]+(?:<[^>]+>)?(?:\s+extends\s+[^{]+)?(?:\s+implements\s+[^{]+)?\{\n)(?!\s*protected readonly __mkTheme)/g,
      `$1  protected readonly __mkTheme = injectTheme();\n`
    );
  }

  // Add class for literal `data-scope="X" data-part="Y"` inside Angular templates
  out = out.replace(
    /data-scope="([a-z0-9-]+)"\s+data-part="([a-z0-9-]+)"/g,
    (_m, scope: string, part: string) => {
      const cls = part === 'root' ? `mk-${p} ${partClass(p, scope, part)}` : partClass(p, scope, part);
      return `data-scope="${scope}" data-part="${part}" class="${cls}"`;
    }
  );

  // Prefix `--mk-*` CSS vars
  out = out.replace(/['"](--mk-[a-z0-9-]+)['"]/gi, (_m, v: string) => `'${prefixLocalCssVar(v, p)}'`);

  // Inline SVG icons in Angular files
  if (fileName === 'chat.ts') {
    out = out.replace(/<svg[\s\S]*?<\/svg>/g, `<mk-${p}-icon name="send" />`);
    out = out.replace(
      /(selector:\s*'mk-(?:glass|solid)-message-bar'[\s\S]*?imports:\s*\[AfterRenderDirective,\s*PartDirective,\s*NgTemplateOutlet)\]/,
      '$1, Icon]'
    );
    if (!/\bIcon\b/.test(out.match(/import \{[^}]*\} from '\.\/directives\.js';/)?.[0] ?? '')) {
      out = out.replace(
        /import \{([^}]*)\} from '\.\/directives\.js';/,
        (_m, names: string) => `import { ${names.trim()}, Icon } from './directives.js';`
      );
    }
  }
  if (fileName === 'lists.ts') {
    let svgIdx = 0;
    const names = ['grip', 'sortAsc', 'sortDesc'] as const;
    out = out.replace(/<svg[\s\S]*?<\/svg>/g, () => `<mk-${p}-icon name="${names[svgIdx++] ?? 'grip'}" />`);
    out = out.replace(
      /imports:\s*\[PartDirective,\s*NgTemplateOutlet\],/,
      'imports: [PartDirective, NgTemplateOutlet, Icon],'
    );
    if (!/\bIcon\b/.test(out.match(/import \{[^}]*\} from '\.\/directives\.js';/)?.[0] ?? '')) {
      out = out.replace(
        /import \{([^}]*)\} from '\.\/directives\.js';/,
        (_m, names: string) => `import { ${names.trim()}, Icon } from './directives.js';`
      );
    }
  }
  if (fileName === 'extras.ts') {
    out = out.replace(
      `        <svg [mk${P}Part]="parts().frame"><path /></svg>`,
      `        <mk-${p}-tip-frame [mk${P}Part]="parts().frame" />`
    );
    out = out.replace(
      `imports: [Icon, PartDirective, PortalDirective, NgTemplateOutlet],`,
      `imports: [Icon, PartDirective, PortalDirective, NgTemplateOutlet, TipFrame],`
    );
    out = out.replace(
      /(@Component\(\{\s*selector: 'mk-(?:glass|solid)-tip',)/,
      `@Component({
  selector: 'mk-${p}-tip-frame',
  standalone: true,
  host: { style: 'display: contents' },
  // monok-graphic: rounded balloon outline with arrow for Tip
  template: '<svg><path /></svg>',
})
class TipFrame {}

$1`
    );
  }

  // Strip `Mk` prefix and `Component` suffix on exported component classes (e.g. MkButtonComponent -> Button)
  out = out.replace(/\bMk([A-Z][A-Za-z0-9_]*)Component\b/g, '$1');
  out = out.replace(/\bMk([A-Z][A-Za-z0-9_]*)\b/g, (full, rest: string) => {
    if (rest === 'SlotContext' || rest === 'IconName') return full;
    return rest;
  });

  if (fileName === 'input.ts') {
    // Avoid clash between `@angular/core` `Input` decorator and `export class Input`
    out = out
      .replace(/import \{([^}]*)\bInput\b([^}]*)\} from '@angular\/core';/, 'import {$1Input as NgInput$2} from \'@angular/core\';')
      .replaceAll('@Input(', '@NgInput(');
  }
  if (fileName === 'extras.ts') {
    // Avoid clash between `@monok-ui/core` `ListIndexItem` and exported `ListIndexItem`
    out = out
      .replace(/type ListIndexItem,\s*\n/, 'type ListIndexItem as CoreListIndexItem,\n')
      .replace('export type ListIndexItem = ListIndexItem;', 'export type ListIndexItem = CoreListIndexItem;')
      .replaceAll('extends ListIndexItem', 'extends CoreListIndexItem');
  }
  out = out.replace(/<(\/?)mk-(?!glass-|solid-)([a-z0-9-]+)/g, `<$1mk-${p}-$2`);

  return out;
}

/** Transforms React Native component source files. */
function transformRnFile(raw: string, fileName: string, style: StyleConfig): string {
  let out = raw;
  out = out
    .replaceAll("from './internal/icons.js'", "from './icons.js'")
    .replaceAll("from './internal/look.js'", "from './look.js'")
    .replaceAll("from './internal/menu.js'", "from './menu.js'")
    .replaceAll("from './internal/motion.js'", "from './motion.js'")
    .replaceAll("from './internal/popup.js'", "from './popup.js'")
    .replaceAll("from './internal/swipe-context.js'", "from './swipe-context.js'")
    .replaceAll("from './design.js'", "from './design.js'")
    .replaceAll("from '../provider.js'", "from './provider.js'")
    .replaceAll("from '../runtime.js'", "from './runtime.js'")
    .replaceAll("from '../popups.js'", "from './popups.js'")
    .replaceAll("from '../design.js'", "from './design.js'")
    .replace(
      /import \{\s*type SolidButtonSize,\s*type SolidButtonVariant,\s*\} from '@monok-ui\/styles\/rn';/,
      "import { type NativeButtonSize as SolidButtonSize, type NativeButtonVariant as SolidButtonVariant } from './design.js';"
    );

  if (fileName === 'mobile.tsx') {
    out = out.replaceAll("'✓'", "'OK'");
  }
  return out;
}

const REACT_FILES = [
  'accordion.tsx', 'action-sheet.tsx', 'alert-dialog.tsx', 'alert.tsx', 'avatar.tsx', 'badge.tsx',
  'breadcrumb.tsx', 'button.tsx', 'card.tsx', 'checkbox.tsx', 'chip.tsx', 'color-well.tsx',
  'combobox.tsx', 'command-palette.tsx', 'context-menu.tsx', 'date-picker.tsx', 'dialog.tsx',
  'dropdown-menu.tsx', 'edit-menu.tsx', 'empty-state.tsx', 'fab.tsx', 'file-upload.tsx',
  'hover-card.tsx', 'input.tsx', 'list-index.tsx', 'list.tsx', 'message-bar.tsx',
  'message-list.tsx', 'navigation-bar.tsx', 'notification.tsx', 'number-input.tsx',
  'page-control.tsx', 'pagination.tsx', 'pin-input.tsx', 'popover.tsx', 'progress.tsx',
  'pull-to-refresh.tsx', 'radio-group.tsx', 'reorder-list.tsx', 'scroll-edge.tsx',
  'search-field.tsx', 'select.tsx', 'separator.tsx', 'sheet.tsx', 'sidebar.tsx',
  'skeleton.tsx', 'slider.tsx', 'spinner.tsx', 'stepper.tsx', 'swipe-actions.tsx',
  'switch.tsx', 'tab-bar.tsx', 'table.tsx', 'tabs.tsx', 'textarea.tsx', 'tip.tsx',
  'toast.tsx', 'toggle-group.tsx', 'toolbar.tsx', 'tooltip.tsx', 'wheel-date-picker.tsx',
  'wheel-picker.tsx',
];

const VUE_FILES = [
  'actions.ts', 'bars.ts', 'button.ts', 'chat.ts', 'display.ts', 'extras.ts', 'feedback.ts',
  'fields.ts', 'input.ts', 'lists.ts', 'navigation.ts', 'overlays.ts', 'pickers.ts',
  'popups.ts', 'select.ts', 'surfaces.ts', 'table.ts', 'tabs.ts', 'toast.ts', 'toggles.ts',
  'wheel.ts',
];

const ANGULAR_FILES = [
  'actions.ts', 'bars.ts', 'button.ts', 'chat.ts', 'checkbox.ts', 'display.ts', 'extras.ts',
  'feedback.ts', 'fields.ts', 'input.ts', 'lists.ts', 'navigation.ts', 'overlays.ts',
  'pickers.ts', 'popups.ts', 'select.ts', 'surfaces.ts', 'switch.ts', 'table.ts', 'tabs.ts',
  'toast.ts', 'wheel.ts',
];

const RN_FILES = [
  'actions.tsx', 'bars.tsx', 'chat.tsx', 'choices.tsx', 'commands.tsx', 'components.tsx',
  'data.tsx', 'display.tsx', 'extras.tsx', 'feedback.tsx', 'forms.tsx', 'lists.tsx',
  'popups.tsx', 'primitives.tsx', 'reorder.tsx', 'toast.tsx', 'wheel.tsx',
];

const RN_INTERNAL_FILES = ['menu.tsx', 'motion.tsx', 'popup.tsx', 'swipe-context.ts'];

function migrateStyle(rootDir: string, style: StyleConfig, only?: Set<string>, platforms?: Set<string>): void {
  const outDir = path.join(rootDir, 'styles', style.folder);
  const runPlatform = (fw: string) => !platforms || platforms.has(fw);
  const wantFile = (f: string) => !only || only.has(path.basename(f, path.extname(f)));

  // Shared: tokens, messages, CSS, motion, RN design
  const { tokensCss, rnTokensTs } = generateTokens(rootDir, style);
  fs.mkdirSync(path.join(outDir, 'src/shared'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'src/shared/tokens.css'), tokensCss, 'utf8');
  fs.writeFileSync(path.join(outDir, 'src/shared/generated-tokens.ts'), rnTokensTs, 'utf8');
  generateMessages(rootDir, outDir);
  migrateMotion(rootDir, style, outDir);
  migrateRnDesign(rootDir, style, outDir);
  const cssWritten = migrateStyleCss(rootDir, style, outDir);
  console.log(`[${style.folder}] shared: tokens.css, messages.ts, ${cssWritten.length} CSS files${style.hasMotion ? ', motion/' : ''}`);

  // React
  if (runPlatform('react')) {
    writeReactHelpers(style, outDir);
    const dst = path.join(outDir, 'src/react');
    const menuEntries = transformReactFile(
      fs.readFileSync(path.join(rootDir, 'packages/react/src/internal/menu-entries.tsx'), 'utf8'),
      'menu-entries.tsx',
      style
    );
    fs.writeFileSync(path.join(dst, 'menu-entries.tsx'), menuEntries, 'utf8');

    const exported: string[] = ['./theme.js', './types.js'];
    for (const file of REACT_FILES) {
      if (!wantFile(file)) continue;
      const srcPath = path.join(rootDir, 'packages/react/src', file);
      if (!fs.existsSync(srcPath)) continue;
      const content = transformReactFile(fs.readFileSync(srcPath, 'utf8'), file, style);
      fs.writeFileSync(path.join(dst, file), content, 'utf8');
      exported.push(`./${file.replace(/\.tsx?$/, '.js')}`);
    }
    fs.writeFileSync(
      path.join(dst, 'index.ts'),
      `'use client';\n\n${exported.map((e) => `export * from '${e}';`).join('\n')}\n`,
      'utf8'
    );
    console.log(`[${style.folder}] react: ${exported.length - 2} component files`);
  }

  // Vue
  if (runPlatform('vue')) {
    writeVueHelpers(style, outDir);
    const dst = path.join(outDir, 'src/vue');
    const exported: string[] = ['./theme.js', './types.js'];
    for (const file of VUE_FILES) {
      if (!wantFile(file)) continue;
      const srcPath = path.join(rootDir, 'packages/vue/src', file);
      if (!fs.existsSync(srcPath)) continue;
      const content = transformVueFile(fs.readFileSync(srcPath, 'utf8'), file, style);
      fs.writeFileSync(path.join(dst, file), content, 'utf8');
      exported.push(`./${file.replace(/\.tsx?$/, '.js')}`);
    }
    fs.writeFileSync(
      path.join(dst, 'index.ts'),
      `${exported.map((e) => `export * from '${e}';`).join('\n')}\n`,
      'utf8'
    );
    console.log(`[${style.folder}] vue: ${exported.length - 2} files`);
  }

  // Angular
  if (runPlatform('angular')) {
    writeAngularHelpers(style, outDir);
    const dst = path.join(outDir, 'src/angular');
    const exported: string[] = ['./theme.js', './types.js', './directives.js'];
    for (const file of ANGULAR_FILES) {
      if (!wantFile(file)) continue;
      const srcPath = path.join(rootDir, 'packages/angular/src', file);
      if (!fs.existsSync(srcPath)) continue;
      const content = transformAngularFile(fs.readFileSync(srcPath, 'utf8'), file, style);
      fs.writeFileSync(path.join(dst, file), content, 'utf8');
      exported.push(`./${file.replace(/\.tsx?$/, '.js')}`);
    }
    fs.writeFileSync(
      path.join(dst, 'index.ts'),
      `${exported.map((e) => `export * from '${e}';`).join('\n')}\n`,
      'utf8'
    );
    console.log(`[${style.folder}] angular: ${exported.length - 3} files`);
  }

  // React Native
  if (runPlatform('react-native')) {
    writeRnHelpers(rootDir, style, outDir);
    const dst = path.join(outDir, 'src/react-native');
    for (const file of RN_INTERNAL_FILES) {
      const srcPath = path.join(rootDir, 'packages/react-native/src/internal', file);
      if (!fs.existsSync(srcPath)) continue;
      const content = transformRnFile(fs.readFileSync(srcPath, 'utf8'), file, style);
      fs.writeFileSync(path.join(dst, file), content, 'utf8');
    }
    const exported: string[] = ['./runtime.js', './provider.js', './design.js'];
    for (const file of RN_FILES) {
      if (!wantFile(file)) continue;
      const srcPath = path.join(rootDir, 'packages/react-native/src', file);
      if (!fs.existsSync(srcPath)) continue;
      const content = transformRnFile(fs.readFileSync(srcPath, 'utf8'), file, style);
      fs.writeFileSync(path.join(dst, file), content, 'utf8');
      exported.push(`./${file.replace(/\.tsx?$/, '.js')}`);
    }
    fs.writeFileSync(
      path.join(dst, 'index.ts'),
      `${exported.map((e) => `export * from '${e}';`).join('\n')}\n`,
      'utf8'
    );
    console.log(`[${style.folder}] react-native: ${exported.length - 3} files`);
  }
}

// CLI args
const args = process.argv.slice(2);
const getArg = (flag: string): string | undefined => {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : undefined;
};

const styleArg = getArg('--style') ?? 'all';
const onlyArg = getArg('--only');
const platformArg = getArg('--platform');
const only = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim())) : undefined;
const platforms = platformArg ? new Set(platformArg.split(',').map((s) => s.trim())) : undefined;
const rootDir = process.cwd();

const targets =
  styleArg === 'all'
    ? [STYLES['liquid-glass'], STYLES['sculpted-solid']]
    : [STYLES[styleArg as keyof typeof STYLES]];

for (const target of targets) {
  if (!target) throw new Error(`Unknown style: ${styleArg}`);
  migrateStyle(rootDir, target, only, platforms);
}
