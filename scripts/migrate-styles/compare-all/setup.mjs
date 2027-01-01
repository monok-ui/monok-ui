import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'scripts/migrate-styles/compare-all/gen');
fs.mkdirSync(outDir, { recursive: true });

const harness = fs.readFileSync(
  path.join(rootDir, 'packages/conformance/browser/react/harness.tsx'),
  'utf8'
);

// 1. Old harness (supports design=glass|solid & mode=light|dark)
const oldSrc = harness
  .replace(
    "import '@monok-ui/react/styles.css';\nimport '@monok-ui/design-liquid-glass/core.css';",
    `import '@monok-ui/design-sculpted-solid/core.css';\nimport '@monok-ui/design-liquid-glass/core.css';`
  )
  .replace(
    "import '@monok-ui/react/styles.css';\r\nimport '@monok-ui/design-liquid-glass/core.css';",
    `import '@monok-ui/design-sculpted-solid/core.css';\nimport '@monok-ui/design-liquid-glass/core.css';`
  );
fs.writeFileSync(path.join(outDir, 'old.tsx'), oldSrc, 'utf8');

// 2. Helper to make a new harness pointing at styles/<folder>/src/react + src/shared/*.css
function makeNewHarness(folder, prefix, hasMotion) {
  const cssDir = path.join(rootDir, 'styles', folder, 'src/shared');
  const cssFiles = fs
    .readdirSync(cssDir)
    .filter((f) => f.endsWith('.css'))
    .sort((a, b) => {
      if (a === 'tokens.css') return -1;
      if (b === 'tokens.css') return 1;
      if (a === 'material.css') return -1;
      if (b === 'material.css') return 1;
      return a.localeCompare(b);
    });
  const cssImports = cssFiles
    .map((f) => `import '../../../../styles/${folder}/src/shared/${f}';`)
    .join('\n');

  const motionImport = hasMotion
    ? `import { enableGlassMotion } from '../../../../styles/${folder}/src/shared/motion/index.js';`
    : `const enableGlassMotion = () => {};`;

  let src = harness
    .replace("import '@monok-ui/react/styles.css';", cssImports)
    .replace("import '@monok-ui/design-liquid-glass/core.css';", '')
    .replace("import { enableGlassMotion } from '@monok-ui/design-liquid-glass/motion';", motionImport)
    .replace("} from '@monok-ui/react';", `} from '../../../../styles/${folder}/src/react/index.js';`)
    .replace("  MonokProvider,\n", '  Theme,\n')
    .replace("  MonokProvider,\r\n", '  Theme,\r\n')
    .replace(
      /<MonokProvider[\s\S]*?>/,
      `<Theme preset={params.get('preset') ?? undefined} mode={(params.get('mode') as 'light' | 'dark') ?? 'light'}>
      <div
        className="mk-${prefix}"
        data-mode={(params.get('mode') as 'light' | 'dark') ?? 'light'}
        data-preset={params.get('preset') ?? undefined}
        style={{ background: 'var(--mk-${prefix}-canvas)', color: 'var(--mk-${prefix}-fg-primary)' }}
      >`
    )
    .replace('</MonokProvider>', '</div>\n    </Theme>');

  // Also replace any inline var(--mk-solid-*) / var(--mk-glass-*) references in harness itself if any
  src = src.replaceAll('var(--mk-solid-', `var(--mk-${prefix}-`);
  return src;
}

fs.writeFileSync(path.join(outDir, 'new-glass.tsx'), makeNewHarness('liquid-glass', 'glass', true), 'utf8');
fs.writeFileSync(path.join(outDir, 'new-solid.tsx'), makeNewHarness('sculpted-solid', 'solid', false), 'utf8');

const html = (entry) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Compare ${entry}</title>
    <style>
      body { margin: 0; font-family: sans-serif; }
      section { padding: 24px; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./${entry}"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(outDir, 'old.html'), html('old.tsx'), 'utf8');
fs.writeFileSync(path.join(outDir, 'new-glass.html'), html('new-glass.tsx'), 'utf8');
fs.writeFileSync(path.join(outDir, 'new-solid.html'), html('new-solid.tsx'), 'utf8');

console.log('Generated compare-all harness files.');
