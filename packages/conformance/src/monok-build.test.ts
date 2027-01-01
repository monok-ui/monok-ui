import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const repoRoot = path.resolve(import.meta.dirname, '../../..');
const monokBuildBin = path.join(repoRoot, 'packages/build/bin/monok-build.mjs');
const tempDirs: string[] = [];

const tempLinks: string[] = [];

function createFixture(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monok-build-fixture-'));
  tempDirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  const linkType = process.platform === 'win32' ? 'junction' : 'dir';
  const link = (target: string, rel: string) => {
    const dest = path.join(dir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.symlinkSync(target, dest, linkType);
    tempLinks.push(dest);
  };
  link(path.join(repoRoot, 'node_modules/@types/react'), 'node_modules/@types/react');
  link(path.join(repoRoot, 'components/glow-tile/node_modules/react'), 'node_modules/react');
  link(path.join(repoRoot, 'components/glow-tile/node_modules/@angular'), 'node_modules/@angular');
  link(path.join(repoRoot, 'components/glow-tile/node_modules/typescript'), 'node_modules/typescript');
  return dir;
}

afterEach(() => {
  while (tempLinks.length > 0) {
    const linkPath = tempLinks.pop()!;
    if (fs.existsSync(linkPath)) fs.unlinkSync(linkPath);
  }
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('monok-build multi-component fixture', () => {
  it('builds per-component outputs for all four platforms, per-component CSS, and combined styles.css', () => {
    const dir = createFixture({
      'package.json': JSON.stringify({
        name: '@monok-ui/fixture-style',
        version: '0.1.0',
        type: 'module',
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'Bundler',
          lib: ['ES2022', 'DOM'],
          strict: true,
          declaration: true,
          jsx: 'react-jsx',
          outDir: './dist',
          rootDir: './src',
          skipLibCheck: true,
        },
        include: ['src/shared', 'src/react', 'src/vue', 'src/react-native'],
      }),
      'tsconfig.angular.json': JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'Bundler',
          lib: ['ES2022', 'DOM'],
          strict: true,
          declaration: true,
          experimentalDecorators: true,
          useDefineForClassFields: false,
          outDir: './dist',
          rootDir: './src',
          skipLibCheck: true,
        },
        angularCompilerOptions: {
          compilationMode: 'partial',
          strictTemplates: true,
          strictInjectionParameters: true,
        },
        include: ['src/angular'],
      }),
      'src/shared/tokens.css': `.mk-fix { --mk-fix-bg: #ffffff; }`,
      'src/shared/button.css': `.mk-fix-button { color: var(--mk-fix-bg); &:dir(rtl) { text-align: end; } }`,
      'src/shared/switch.css': `.mk-fix-switch { display: inline-flex; }`,
      'src/react/button.tsx': `export function Button() { return <button className="mk-fix-button" type="button">Ok</button>; }`,
      'src/react/switch.tsx': `export function Switch() { return <button className="mk-fix-switch" role="switch" aria-checked="false" />; }`,
      'src/react/index.ts': `export { Button } from './button.js';\nexport { Switch } from './switch.js';`,
      'src/vue/button.ts': `export const Button = { name: 'Button' };`,
      'src/vue/switch.ts': `export const Switch = { name: 'Switch' };`,
      'src/vue/index.ts': `export { Button } from './button.js';\nexport { Switch } from './switch.js';`,
      'src/angular/button.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'mk-fix-button', standalone: true, template: '<button type="button" class="mk-fix-button"></button>' })\nexport class Button {}`,
      'src/angular/switch.ts': `import { Component } from '@angular/core';\n@Component({ selector: 'mk-fix-switch', standalone: true, template: '<button type="button" class="mk-fix-switch"></button>' })\nexport class Switch {}`,
      'src/angular/index.ts': `export { Button } from './button.js';\nexport { Switch } from './switch.js';`,
      'src/react-native/button.tsx': `export function Button() { return null; }`,
      'src/react-native/switch.tsx': `export function Switch() { return null; }`,
      'src/react-native/index.ts': `export { Button } from './button.js';\nexport { Switch } from './switch.js';`,
    });

    const result = spawnSync(process.execPath, [monokBuildBin], {
      cwd: dir,
      encoding: 'utf8',
    });
    expect(result.status, result.stderr || result.stdout).toBe(0);

    for (const platform of ['react', 'vue', 'angular', 'react-native']) {
      for (const entry of ['index', 'button', 'switch']) {
        expect(fs.existsSync(path.join(dir, 'dist', platform, `${entry}.js`)), `${platform}/${entry}.js`).toBe(true);
        expect(fs.existsSync(path.join(dir, 'dist', platform, `${entry}.d.ts`)), `${platform}/${entry}.d.ts`).toBe(true);
      }
    }

    const angularJs = fs.readFileSync(path.join(dir, 'dist/angular/button.js'), 'utf8');
    expect(angularJs).toContain('ɵɵngDeclareComponent');

    const angularSwitchJs = fs.readFileSync(path.join(dir, 'dist/angular/switch.js'), 'utf8');
    expect(angularSwitchJs).toContain('ɵɵngDeclareComponent');

    for (const css of ['tokens.css', 'button.css', 'switch.css', 'styles.css']) {
      expect(fs.existsSync(path.join(dir, 'dist', css)), `dist/${css}`).toBe(true);
    }

    const buttonCss = fs.readFileSync(path.join(dir, 'dist/button.css'), 'utf8');
    expect(buttonCss).not.toContain(':dir(rtl)');
    expect(buttonCss).toContain('[dir=rtl]');

    const stylesCss = fs.readFileSync(path.join(dir, 'dist/styles.css'), 'utf8');
    expect(stylesCss.indexOf('--mk-fix-bg')).toBeGreaterThanOrEqual(0);
    expect(stylesCss.indexOf('--mk-fix-bg')).toBeLessThan(stylesCss.indexOf('.mk-fix-button'));
    expect(stylesCss).toContain('.mk-fix-switch');
  }, 30_000);
});
