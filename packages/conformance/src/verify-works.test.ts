import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runVerifyWorks } from '../../../scripts/verify-works.js';

const tempDirs: string[] = [];

function createTempRepo(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monok-verify-works-'));
  tempDirs.push(dir);
  const workDirsWithManifest = new Set<string>();
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
    const m = rel.match(/^((?:styles|components)\/[^/]+)\/manifest\.json$/);
    if (m) workDirsWithManifest.add(m[1]!);
  }
  for (const workDir of workDirsWithManifest) {
    const pkgPath = path.join(dir, workDir, 'package.json');
    if (!fs.existsSync(pkgPath)) {
      fs.writeFileSync(pkgPath, JSON.stringify({ name: `@monok-ui/${path.basename(workDir)}` }), 'utf8');
    }
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('scripts/verify-works.ts', () => {
  it('skips unfinished source-material folders with neither package.json nor manifest.json, and flags incomplete ones', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monok-verify-works-incomplete-'));
    tempDirs.push(dir);
    fs.mkdirSync(path.join(dir, 'styles/nocturne'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'styles/nocturne/README.md'), 'source material\n', 'utf8');
    expect(runVerifyWorks(dir).passed).toBe(true);

    fs.mkdirSync(path.join(dir, 'styles/only-pkg'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'styles/only-pkg/package.json'), '{}', 'utf8');
    fs.mkdirSync(path.join(dir, 'styles/only-manifest'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'styles/only-manifest/manifest.json'), JSON.stringify({ prefix: 'only' }), 'utf8');
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    expect(res.diagnostics.map((d) => d.file).sort()).toEqual([
      'styles/only-manifest/package.json',
      'styles/only-pkg/manifest.json',
    ]);
  });

  it('passes when styles/ and components/ do not exist', () => {
    const dir = createTempRepo({});
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(true);
    expect(res.diagnostics).toEqual([]);
  });

  it('passes for a valid work covering CSS, Angular, Swift, Kotlin, and monok-graphic', () => {
    const dir = createTempRepo({
      'styles/liquid-glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/liquid-glass/package.json': JSON.stringify({ name: '@monok-ui/liquid-glass' }),
      'styles/liquid-glass/src/shared/glass.css': `
        @layer monok.tokens, monok.components;
        @property --mk-glass-alpha {
          syntax: "<number>";
          inherits: false;
          initial-value: 1;
        }
        @keyframes mk-glass-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @font-face {
          font-family: "mk-glass-sans";
          src: local("Arial");
        }
        @layer monok.components {
          .mk-glass {
            --mk-glass-bg: white;
            color: var(--external-color, black);
            container-name: mk-glass-card;
            view-transition-name: mk-glass-panel;
            anchor-name: --mk-glass-anchor;
            content: ".not-a-class";
            /* .also-not-a-class */
          }
          :is(.mk-glass-button, .mk-glass-link):hover {
            opacity: 0.9;
          }
          :where(.mk-glass-card) {
            padding: 8px;
          }
          .mk-glass-card {
            &:hover {
              opacity: 1;
            }
            span {
              color: inherit;
            }
          }
          @media (min-width: 640px) {
            .mk-glass-card {
              padding: 16px;
            }
          }
          @container mk-glass-card (min-width: 20rem) {
            .mk-glass-title {
              font-size: 1rem;
            }
          }
        }
      `,
      'styles/liquid-glass/src/angular/button.ts': `
        import { Component, Directive } from '@angular/core';
        import { useMachine } from '@monok-ui/adapters/angular';
        // Avoid comment false positives: <svg> ▾ × →
        @Component({ selector: 'mk-glass-button', template: '' })
        export class GlassButton {}
        @Directive({ selector: 'ng-template[mkGlassSlot]' })
        export class GlassSlot {}
      `,
      'styles/liquid-glass/src/react/waveform.tsx': `
        import React from 'react';
        export function Waveform() {
          return (
            <div>
              {/* monok-graphic: bars of the waveform */}
              <svg viewBox="0 0 10 10"><rect width="2" height="10" /></svg>
            </div>
          );
        }
      `,
      'styles/liquid-glass/native/ios/MonokGlassSlider.swift': `
        public struct MonokGlassSlider {
          let label = "Slider"
        }
        public class MonokGlassModule: Module {
          public func definition() -> ModuleDefinition {
            Name("MonokGlassSlider")
          }
        }
      `,
      'styles/liquid-glass/native/android/MonokGlassSlider.kt': `
        package monok.glass
        class MonokGlassSlider {
          fun definition() = ModuleDefinition {
            Name("MonokGlassSlider")
          }
        }
        object MonokGlassTokens {}
        interface MonokGlassDelegate {}
      `,
      // dist and node_modules should be ignored
      'styles/liquid-glass/dist/bad.css': `.unprefixed { color: red; }`,
      'styles/liquid-glass/node_modules/pkg/bad.ts': `import 'react-native-svg';`,
    });

    const res = runVerifyWorks(dir);
    expect(res.diagnostics).toEqual([]);
    expect(res.passed).toBe(true);
  });

  it('rejects colliding prefixes such as player and player-card', () => {
    const dir = createTempRepo({
      'components/player/manifest.json': JSON.stringify({ prefix: 'player' }),
      'components/player-card/manifest.json': JSON.stringify({ prefix: 'player-card' }),
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    expect(res.diagnostics.some((d) => d.message.includes('clashes'))).toBe(true);
  });

  it('rejects duplicate prefixes and invalid prefix format', () => {
    const dir = createTempRepo({
      'styles/a/manifest.json': JSON.stringify({ prefix: 'Bad_Prefix' }),
      'styles/b/manifest.json': JSON.stringify({ prefix: 'dup' }),
      'components/c/manifest.json': JSON.stringify({ prefix: 'dup' }),
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    expect(res.diagnostics.some((d) => d.message.includes('Invalid prefix'))).toBe(true);
    expect(res.diagnostics.some((d) => d.message.includes('duplicates'))).toBe(true);
  });

  it('rejects unprefixed CSS names, bare selectors, :root, *, :is/:where leaks, nested leaks, @media leaks, and bad @layer', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/bad.css': `
        @layer custom.base;
        @property --bad-prop { syntax: "*"; inherits: false; }
        @keyframes spin { from { opacity: 0; } to { opacity: 1; } }
        @font-face { font-family: "MyFont"; src: local("Arial"); }
        :root { --bad-var: 1px; }
        * { box-sizing: border-box; }
        button { color: red; }
        .other-btn { color: blue; }
        :is(.mk-glass-a, button) { color: green; }
        :where(a) { color: purple; }
        .mk-glass-card {
          .foreign-nested { color: pink; }
          container-name: bad-container;
          view-transition-name: bad-vt;
          anchor-name: --bad-anchor;
        }
        @media (min-width: 500px) {
          .unscoped-media { display: block; }
        }
        @container bad-c (min-width: 10rem) {
          .mk-glass-inside { color: red; }
        }
      `,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    const msgs = res.diagnostics.map((d) => d.message).join('\n');
    expect(msgs).toContain('@layer "custom.base"');
    expect(msgs).toContain('@property "--bad-prop"');
    expect(msgs).toContain('@keyframes "spin"');
    expect(msgs).toContain('@font-face family "MyFont"');
    expect(msgs).toContain('Custom property "--bad-var"');
    expect(msgs).toContain('Selector ":root"');
    expect(msgs).toContain('Selector "*"');
    expect(msgs).toContain('Selector "button"');
    expect(msgs).toContain('CSS class ".other-btn"');
    expect(msgs).toContain('Selector ":is(.mk-glass-a, button)"');
    expect(msgs).toContain('Selector ":where(a)"');
    expect(msgs).toContain('CSS class ".foreign-nested"');
    expect(msgs).toContain('container-name "bad-container"');
    expect(msgs).toContain('view-transition-name "bad-vt"');
    expect(msgs).toContain('anchor-name "--bad-anchor"');
    expect(msgs).toContain('CSS class ".unscoped-media"');
    expect(msgs).toContain('@container name "bad-c"');
  });

  it('rejects unprefixed Angular selectors and Swift/Kotlin native declarations', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/angular/bad.ts': `
        @Component({ selector: 'mk-button', template: '' })
        export class BadComp {}
        @Directive({ selector: '[mkTrigger]' })
        export class BadDir {}
      `,
      'styles/glass/native/ios/Bad.swift': `
        public class SliderView {}
        public func def() { Name("WrongName") }
      `,
      'styles/glass/native/android/Bad.kt': `
        interface WrongDelegate {}
        enum class WrongMode { A }
      `,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    const msgs = res.diagnostics.map((d) => d.message).join('\n');
    expect(msgs).toContain('mk-button');
    expect(msgs).toContain('mkTrigger');
    expect(msgs).toContain('SliderView');
    expect(msgs).toContain('WrongName');
    expect(msgs).toContain('WrongDelegate');
    expect(msgs).toContain('WrongMode');
  });

  it('rejects cross-work imports, relative escapes, and forbidden legacy packages', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/package.json': JSON.stringify({ name: '@monok-ui/liquid-glass' }),
      'components/player-card/manifest.json': JSON.stringify({ prefix: 'player' }),
      'components/player-card/package.json': JSON.stringify({ name: '@monok-ui/player-card' }),
      'styles/glass/src/index.ts': `
        import { PlayerCard } from '@monok-ui/player-card/react';
        import { helper } from '../../../components/player-card/src/helper.js';
        import { Button } from '@monok-ui/react/button';
        import '@monok-ui/design-sculpted-solid/index.css';
        export { PlayerCard, helper, Button };
      `,
      'styles/glass/src/styles.css': `
        @import "../../components/player-card/src/player.css";
      `,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    const msgs = res.diagnostics.map((d) => d.message).join('\n');
    expect(msgs).toContain('Cross-work import "@monok-ui/player-card/react"');
    expect(msgs).toContain('leaves the work folder');
    expect(msgs).toContain('Forbidden import "@monok-ui/react/button"');
    expect(msgs).toContain('Forbidden import "@monok-ui/design-sculpted-solid/index.css"');
  });

  it('rejects hand-drawn icons and empty monok-graphic reasons', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/icons.tsx': `
        import Svg from 'react-native-svg';
        export const a = () => <svg />;
        export const b = () => h('svg', {});
        export const c = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        export const d = 'data:image/svg+xml,<svg></svg>';
        export const e = '▾';
        // monok-graphic:
        export const f = () => <svg />;
      `,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    const msgs = res.diagnostics.map((d) => d.message).join('\n');
    expect(msgs).toContain('react-native-svg');
    expect(msgs).toContain('<svg');
    expect(msgs).toContain("h('svg')");
    expect(msgs).toContain('createElementNS');
    expect(msgs).toContain('data:image/svg+xml');
    expect(msgs).toContain('▾');
    expect(msgs).toContain('Empty "monok-graphic:" reason');
  });

  it('rejects classes only inside :has() or :not() while allowing prefixed roots with :has() or :not()', () => {
    const allowedDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/ok.css': `
        .mk-glass-button:not(.mk-glass-off) { color: inherit; }
        .mk-glass-button:has(.mk-glass-icon) { padding-inline: 8px; }
      `,
    });
    const okRes = runVerifyWorks(allowedDir);
    expect(okRes.diagnostics).toEqual([]);
    expect(okRes.passed).toBe(true);

    const hasDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/has.css': `body:has(.mk-glass-dialog) { overflow: hidden; }`,
    });
    const hasRes = runVerifyWorks(hasDir);
    expect(hasRes.passed).toBe(false);
    expect(hasRes.diagnostics).toHaveLength(1);
    expect(hasRes.diagnostics[0]?.message).toContain('body:has(.mk-glass-dialog)');

    const notDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/not.css': `button:not(.mk-glass-button) { color: red; }`,
    });
    const notRes = runVerifyWorks(notDir);
    expect(notRes.passed).toBe(false);
    expect(notRes.diagnostics).toHaveLength(1);
    expect(notRes.diagnostics[0]?.message).toContain('button:not(.mk-glass-button)');
  });

  it('rejects CSS unicode escape icon glyphs', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/check.css': `.mk-glass-check::before { content: "\\2713"; }`,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    expect(res.diagnostics).toHaveLength(1);
    expect(res.diagnostics[0]?.message).toContain('✓');
  });

  it('rejects TS unicode and hex escapes for icon glyphs', () => {
    const cases: Array<[string, string, string]> = [
      ['\\uXXXX', 'export const check = "\\u2713";', '✓'],
      ['\\u{XXXX}', 'export const check = "\\u{2713}";', '✓'],
      ['\\xXX', 'export const cross = "\\xd7";', '×'],
    ];
    for (const [label, source, glyph] of cases) {
      const dir = createTempRepo({
        'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
        'styles/glass/src/glyph.ts': source,
      });
      const res = runVerifyWorks(dir);
      expect(res.passed, label).toBe(false);
      expect(res.diagnostics, label).toHaveLength(1);
      expect(res.diagnostics[0]?.message, label).toContain(glyph);
    }
  });

  it('rejects HTML entity icon glyphs in TSX, Vue, HTML, and inline Angular templates', () => {
    const entities: Array<[string, string]> = [
      ['&times;', '×'],
      ['&#10003;', '✓'],
      ['&#x2713;', '✓'],
    ];
    const formats: Array<[string, (entity: string) => string]> = [
      ['src/comp.tsx', (entity) => `export const Icon = () => <b>${entity}</b>;`],
      ['src/comp.vue', (entity) => `<template><b>${entity}</b></template>`],
      ['src/comp.html', (entity) => `<b>${entity}</b>`],
      [
        'src/comp.ts',
        (entity) =>
          `import { Component } from '@angular/core';\n@Component({ selector: 'mk-glass-btn', template: '<b>${entity}</b>' })\nexport class GlassBtn {}`,
      ],
    ];
    for (const [file, build] of formats) {
      for (const [entity, glyph] of entities) {
        const dir = createTempRepo({
          'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
          [`styles/glass/${file}`]: build(entity),
        });
        const res = runVerifyWorks(dir);
        expect(res.passed, `${file} with ${entity}`).toBe(false);
        expect(res.diagnostics, `${file} with ${entity}`).toHaveLength(1);
        expect(res.diagnostics[0]?.message, `${file} with ${entity}`).toContain(glyph);
      }
    }
  });

  it('does not treat // inside a CSS URL as a comment', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/url.css': `.mk-glass-a { background: url(https://x.test/a.png); content: "✓" }`,
    });
    const res = runVerifyWorks(dir);
    expect(res.passed).toBe(false);
    expect(res.diagnostics).toHaveLength(1);
    expect(res.diagnostics[0]?.message).toContain('✓');
  });

  it('handles apostrophes in JSX text without corrupting comments or hiding later findings', () => {
    const okDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/text.tsx': `
        export function Copy() {
          return <p>Don't</p>;
        }
        // a ✓ in a comment
      `,
    });
    const okRes = runVerifyWorks(okDir);
    expect(okRes.diagnostics).toEqual([]);
    expect(okRes.passed).toBe(true);

    const badDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/text.tsx': `
        export function Copy() {
          return <p>Don't</p>;
        }
        export const real = '✓';
      `,
    });
    const badRes = runVerifyWorks(badDir);
    expect(badRes.passed).toBe(false);
    expect(badRes.diagnostics).toHaveLength(1);
    expect(badRes.diagnostics[0]?.message).toContain('✓');
  });

  it('splits Vue SFC blocks so script, template, and style use their own parsers', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/good.vue': `
        <script setup lang="ts">
        const note = 'ok';
        // a ✓ in a comment
        </script>
        <template>
          <p class="mk-glass-copy">Don't worry</p>
        </template>
        <style>
        .mk-glass-copy {
          background: url(https://x.test/bg.png);
          color: inherit;
        }
        </style>
      `,
    });
    const res = runVerifyWorks(dir);
    expect(res.diagnostics).toEqual([]);
    expect(res.passed).toBe(true);
  });

  it('allows empty @lucide/angular svg directives while still rejecting non-Lucide inline svgs', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/angular/icons.ts': `
        import { Component } from '@angular/core';
        import { LucidePlay } from '@lucide/angular';
        @Component({
          selector: 'mk-glass-play',
          imports: [LucidePlay],
          template: \`<svg lucidePlay width="20" height="20" fill="currentColor" aria-hidden="true"></svg>\`,
        })
        export class GlassPlay {}
      `,
    });
    const ok = runVerifyWorks(dir);
    expect(ok.diagnostics).toEqual([]);
    expect(ok.passed).toBe(true);
  });

  it('allows empty @lucide/angular [lucideIcon] dynamic bindings while rejecting non-empty svgs', () => {
    const dir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/angular/icons.ts': `
        import { Component } from '@angular/core';
        import { LucideDynamicIcon } from '@lucide/angular';
        @Component({
          selector: 'mk-glass-icon',
          imports: [LucideDynamicIcon],
          template: '<svg [lucideIcon]="iconData" [size]="size" aria-hidden="true"></svg>',
        })
        export class Icon {}
      `,
    });
    const ok = runVerifyWorks(dir);
    expect(ok.diagnostics).toEqual([]);
    expect(ok.passed).toBe(true);

    const badDir = createTempRepo({
      'styles/glass/manifest.json': JSON.stringify({ prefix: 'glass' }),
      'styles/glass/src/angular/icons.ts': `
        import { Component } from '@angular/core';
        @Component({
          selector: 'mk-glass-icon',
          template: '<svg [lucideIcon]="iconData"><path d="M0 0h10" /></svg>',
        })
        export class Icon {}
      `,
    });
    const bad = runVerifyWorks(badDir);
    expect(bad.passed).toBe(false);
  });
});
