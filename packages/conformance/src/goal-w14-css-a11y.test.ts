import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const solidDistDir = path.join(repoRoot, 'design-packs', 'sculpted-solid', 'dist');

describe('Wave 14: Sculpted Solid RTL logical CSS, forced-colors HCM & WebView ergonomics', () => {
  it('ships zero backdrop-filter across all compiled Sculpted Solid stylesheets', () => {
    const cssFiles = fs.readdirSync(solidDistDir).filter((f) => f.endsWith('.css'));
    expect(cssFiles.length).toBeGreaterThanOrEqual(22);

    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(solidDistDir, file), 'utf8');
      expect(css, `${file} must remain zero-blur`).not.toMatch(/backdrop-filter\s*:/i);
    }
  });

  it('uses logical directional properties instead of physical margin/padding/border left/right', () => {
    const forbiddenPhysical = /\b(margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/i;
    const componentCssFiles = fs
      .readdirSync(solidDistDir)
      .filter((f) => f.endsWith('.css') && f !== 'tokens.web.css');

    for (const file of componentCssFiles) {
      const css = fs.readFileSync(path.join(solidDistDir, file), 'utf8');
      expect(css, `${file} contains physical directional CSS`).not.toMatch(forbiddenPhysical);
    }

    const indexCss = fs.readFileSync(path.join(solidDistDir, 'index.css'), 'utf8');
    expect(indexCss).toContain('inset-inline-start');
    expect(indexCss).toContain('inset-inline-end');
    expect(indexCss).toContain('border-inline-start');
    expect(indexCss).toContain('margin-inline-start');
    expect(indexCss).toContain('padding-inline');
    expect(indexCss).toContain('text-align: start');
    expect(indexCss).toContain('[dir="rtl"]');
  });

  it('includes Windows forced-colors: active rules and mobile WebView safe-area/tap rules', () => {
    const indexCss = fs.readFileSync(path.join(solidDistDir, 'index.css'), 'utf8');
    expect(indexCss).toContain('@media (forced-colors: active)');
    expect(indexCss).toContain('CanvasText');
    expect(indexCss).toContain('HighlightText');
    expect(indexCss).toContain('ButtonText');
    expect(indexCss).toContain('GrayText');
    expect(indexCss).toContain('touch-action: manipulation');
    expect(indexCss).toContain('-webkit-tap-highlight-color: transparent');
    expect(indexCss).toContain('env(safe-area-inset-bottom)');
    expect(indexCss).toContain('100dvh');

    // MP WXSS must omit Web-only forced-colors media block
    const mpWxss = fs.readFileSync(path.join(solidDistDir, 'mp', 'index.wxss'), 'utf8');
    expect(mpWxss).not.toContain('forced-colors: active');
    const mpCoreWxss = fs.readFileSync(path.join(solidDistDir, 'mp', 'core.wxss'), 'utf8');
    expect(mpCoreWxss).not.toContain('forced-colors: active');
  });

  it('ships forced-colors and color-scheme rules inside Sculpted Solid core.css and per-component core stylesheets', () => {
    const coreCss = fs.readFileSync(path.join(solidDistDir, 'core.css'), 'utf8');
    expect(coreCss).toContain('@media (forced-colors: active)');
    expect(coreCss).toContain('color-scheme: light');
    expect(coreCss).toContain('color-scheme: dark');

    const tokensCss = fs.readFileSync(path.join(solidDistDir, 'tokens.web.css'), 'utf8');
    expect(tokensCss).toContain('color-scheme: light');
    expect(tokensCss).toContain('color-scheme: dark');

    const coreComponentFiles = [
      'field.css',
      'button.css',
      'input.css',
      'checkbox.css',
      'switch.css',
      'popup.css',
      'select.css',
      'menu.css',
      'dialog.css',
      'tabs.css',
      'toast.css',
      'value-controls.css',
      'picker-controls.css',
      'display-components.css',
      'navigation.css',
      'table.css',
      'actions.css',
      'feedback.css',
      'wheel.css',
      'chat.css',
      'lists.css',
      'overlay-components.css',
      'bars.css',
      'tab-bar-shapes.css',
      'surfaces.css',
      'media.css',
      'extras.css',
    ];
    for (const file of coreComponentFiles) {
      const css = fs.readFileSync(path.join(solidDistDir, file), 'utf8');
      expect(css, `${file} must include forced-colors rules`).toContain('@media (forced-colors: active)');
    }
  });

  it('verifies Editorial (zero-blur) and Liquid Glass (optical fallback) RTL + forced-colors parity', () => {
    const forbiddenPhysical = /\b(margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/i;

    const editorialCss = fs.readFileSync(
      path.join(repoRoot, 'design-packs', 'editorial', 'dist', 'index.css'),
      'utf8'
    );
    expect(editorialCss).not.toMatch(/backdrop-filter\s*:/i);
    expect(editorialCss).not.toMatch(forbiddenPhysical);
    expect(editorialCss).toContain('@media (forced-colors: active)');
    expect(editorialCss).toContain('carousel');
    expect(editorialCss).toContain('timeline');
    expect(editorialCss).toContain('code-block');

    const glassCss = fs.readFileSync(
      path.join(repoRoot, 'design-packs', 'liquid-glass', 'dist', 'index.css'),
      'utf8'
    );
    expect(glassCss).not.toMatch(forbiddenPhysical);
    expect(glassCss).toContain('@media (forced-colors: active)');
    expect(glassCss).toContain('backdrop-filter: none');
    expect(glassCss).toContain('@supports not (backdrop-filter: blur(1px))');
    expect(glassCss).toContain('@media (prefers-reduced-transparency: reduce)');
    expect(glassCss).toContain('carousel');
    expect(glassCss).toContain('avatar-group');
  });
});
