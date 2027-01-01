import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  addComponent,
  getRegistryStats,
  initProject,
  inspectComponent,
  planAdd,
  searchRegistry,
  validateManifestFile,
} from './commands.js';
import { detectFramework, getInstallCommand } from './project.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../../..');
const registryDir = path.join(repoRoot, 'registry');

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('@monok-ui/cli', () => {
  it('validates work manifests and native/manifest.json cleanly', () => {
    for (const file of [
      'styles/liquid-glass/manifest.json',
      'styles/sculpted-solid/manifest.json',
      'components/player-card/manifest.json',
      'native/manifest.json',
    ]) {
      const res = validateManifestFile(path.join(repoRoot, file));
      expect(res.ok, file).toBe(true);
    }
  });

  it('resolves style, style/component, feature component, and lists styles for ambiguous names', () => {
    expect(inspectComponent('liquid-glass', { registryDir }).resolved.id).toBe('liquid-glass');
    expect(inspectComponent('liquid-glass/button', { registryDir }).resolved.id).toBe('liquid-glass/button');
    expect(inspectComponent('player-card', { registryDir }).resolved.id).toBe('player-card');
    expect(() => inspectComponent('button', { registryDir })).toThrow(/liquid-glass\/button.*sculpted-solid\/button/);
  });

  it('installs works as npm packages and copies files only for native-services', () => {
    const app = makeTempDir('monok-cli-app-');
    fs.writeFileSync(path.join(app, 'package.json'), JSON.stringify({ dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' } }));
    fs.writeFileSync(path.join(app, 'pnpm-lock.yaml'), '');
    fs.mkdirSync(path.join(app, 'node_modules'));

    const cmds: string[][] = [];
    const btn = addComponent('liquid-glass/button', {
      cwd: app,
      registryDir,
      runInstall: (c) => cmds.push(c),
    });
    expect(cmds).toEqual([['pnpm', 'add', '--ignore-scripts', '@monok-ui/liquid-glass@^0.1.0']]);
    expect(btn.plan.usage[0]).toBe("import { Button } from '@monok-ui/liquid-glass/react/button';");
    expect(btn.writtenFiles).toEqual([]);

    const card = addComponent('player-card', {
      cwd: app,
      registryDir,
      runInstall: (c) => cmds.push(c),
    });
    expect(card.plan.usage[0]).toBe("import { PlayerCard } from '@monok-ui/player-card/react';");

    const nativeDir = makeTempDir('monok-cli-native-');
    fs.writeFileSync(path.join(nativeDir, 'package.json'), JSON.stringify({ dependencies: {} }));
    fs.mkdirSync(path.join(nativeDir, 'node_modules'));
    const dryNative = addComponent('native-services', {
      cwd: nativeDir,
      registryDir,
      framework: 'swift',
      platform: 'ios',
      dryRun: true,
    });
    expect(dryNative.plan.distribution).toBe('source');
    expect(dryNative.plan.files.length).toBeGreaterThan(0);
  });

  it('searches, computes stats, initializes projects, and rejects unsafe install specs', () => {
    const results = searchRegistry({ query: 'toast', registryDir });
    expect(results.items.some((i) => i.id === 'liquid-glass/toast')).toBe(true);
    expect(results.items.some((i) => i.id === 'sculpted-solid/toast')).toBe(true);

    const stats = getRegistryStats({ registryDir });
    expect(stats.totalStyles).toBe(2);
    expect(stats.totalFeatureComponents).toBe(4);
    expect(stats.totalNativeServices).toBe(1);

    const initDir = makeTempDir('monok-cli-init-');
    const init = initProject({ framework: 'vue', platform: 'web', cwd: initDir });
    expect(fs.existsSync(init.configPath)).toBe(true);
    expect(detectFramework(initDir)).toBe('vue');

    const plan = planAdd('sculpted-solid/select', { cwd: initDir, registryDir });
    expect(plan.packages).toEqual({ '@monok-ui/sculpted-solid': '^0.1.0' });
    expect(() => getInstallCommand(initDir, { 'a & calc': '^1.0.0' })).toThrow(/Refusing/);
  });

  it('starts through a link, as npm does on macOS and Linux', () => {
    const link = path.join(makeTempDir('monok-cli-link-'), 'linked');
    // A junction needs no extra rights on Windows. Other systems ignore the type.
    fs.symlinkSync(path.resolve(here, '../dist'), link, 'junction');
    const answer = execFileSync(process.execPath, [path.join(link, 'bin.js'), 'search', 'toast'], { encoding: 'utf8' });
    expect(answer).toContain('liquid-glass/toast');
  });
});
