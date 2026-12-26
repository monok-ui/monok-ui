import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  addComponent,
  diffProject,
  doctorProject,
  getProjectStatus,
  getRegistryStats,
  initProject,
  inspectComponent,
  planAdd,
  resolveContainedPath,
  searchRegistry,
  validateManifestFile,
} from './index.js';
import { detectFramework, getInstallCommand } from './project.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const registryDir = path.join(repoRoot, 'registry');

const tempDirs: string[] = [];
function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('@monok-ui/cli', () => {
  it('validates all fixture manifests cleanly via validateManifestFile', () => {
    const manifestsDir = path.join(registryDir, 'manifests');
    const files = fs.readdirSync(manifestsDir).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThanOrEqual(7);

    for (const file of files) {
      const res = validateManifestFile(path.join(manifestsDir, file));
      expect(res.ok, `Manifest ${file} failed: ${JSON.stringify(res.errors)}`).toBe(true);
    }
  });

  it('rejects invalid manifest with non-MIT license or installScript', () => {
    const dir = makeTempDir('monok-cli-invalid-');
    const badPath = path.join(dir, 'bad.manifest.json');
    fs.writeFileSync(
      badPath,
      JSON.stringify({
        schemaVersion: '1',
        id: '@bad/comp',
        name: 'Bad',
        version: '0.1.0',
        kind: 'component',
        license: 'GPL-3.0',
        author: 'Evil',
        installScript: 'rm -rf /',
        ai: { summary: 'x', useWhen: ['a'], avoidWhen: ['b'] },
        implementations: [],
      }),
      'utf8'
    );
    const res = validateManifestFile(badPath);
    expect(res.ok).toBe(false);
    expect(res.errors.some((e) => e.path === 'license')).toBe(true);
    expect(res.errors.some((e) => e.path === 'installScript')).toBe(true);
  });

  it('inspects component metadata, AI guidance, and sparse target matrix', () => {
    const res = inspectComponent('@monok/liquid-glass-button', { registryDir });
    expect(res.manifest.id).toBe('@monok/liquid-glass-button');
    expect(res.formatted).toContain('Target Matrix:');
    expect(res.formatted).toContain('react-native / ios (fabric)');
    expect(res.formatted).toContain('YES (native rebuild)');
  });

  it('supports dry-run and real add, then detects local edits via status and diff', () => {
    const projectDir = makeTempDir('monok-cli-proj-');

    // Dry run writes nothing
    const dry = addComponent('@community/metric-tile', {
      framework: 'react',
      platform: 'web',
      dryRun: true,
      cwd: projectDir,
      registryDir,
    });
    expect(dry.dryRun).toBe(true);
    expect(dry.writtenFiles).toEqual([]);
    expect(fs.existsSync(path.join(projectDir, 'monok.lock'))).toBe(false);

    // Real add copies files, verifies SHA-256, writes monok.lock
    const installed = addComponent('@community/metric-tile', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: projectDir,
      registryDir,
    });
    expect(installed.dryRun).toBe(false);
    expect(installed.writtenFiles).toEqual([
      'src/components/monok/MetricTile.tsx',
      'src/components/monok/metric-tile.css',
    ]);
    expect(fs.existsSync(path.join(projectDir, 'monok.lock'))).toBe(true);

    // Initial status is clean
    const cleanStatus = getProjectStatus({ cwd: projectDir });
    expect(cleanStatus.hasModifications).toBe(false);
    expect(cleanStatus.files.every((f) => f.state === 'clean')).toBe(true);

    // Simulate user editing MetricTile.tsx locally
    const tilePath = path.join(projectDir, 'src/components/monok/MetricTile.tsx');
    fs.appendFileSync(tilePath, '\n// local user customization\n', 'utf8');

    const dirtyStatus = getProjectStatus({ cwd: projectDir });
    expect(dirtyStatus.hasModifications).toBe(true);
    expect(dirtyStatus.files.find((f) => f.file.endsWith('MetricTile.tsx'))?.state).toBe('modified');
    expect(dirtyStatus.files.find((f) => f.file.endsWith('metric-tile.css'))?.state).toBe('clean');

    const diff = diffProject({ cwd: projectDir });
    expect(diff.changedFiles).toHaveLength(1);
    expect(diff.formatted).toContain('[MODIFIED]');
  });

  it('installs community @community/flight-card without core changes and blocks unsupported targets', () => {
    const projectDir = makeTempDir('monok-cli-flight-');
    const added = addComponent('@community/flight-card', {
      framework: 'react-native',
      platform: 'ios',
      yes: true,
      cwd: projectDir,
      registryDir,
    });
    expect(added.writtenFiles).toEqual(['src/components/monok/FlightCard.native.tsx']);
    expect(added.plan.nativeCapabilities.optional).toContain('haptics');

    expect(() =>
      planAdd('@community/flight-card', {
        framework: 'uni-app',
        platform: 'mp-alipay',
        cwd: projectDir,
        registryDir,
      })
    ).toThrow(/Supported targets/);
  });

  it('blocks path traversal attempts', () => {
    const projectDir = makeTempDir('monok-cli-traversal-');
    expect(() => resolveContainedPath(projectDir, '../escape.ts', 'target')).toThrow(/Unsafe target path/);
    expect(() => resolveContainedPath(projectDir, '/etc/passwd', 'target')).toThrow(/Unsafe target path/);
  });

  it('lists and searches registry artifacts by query, framework, and design pack', () => {
    const all = searchRegistry({ registryDir });
    expect(all.total).toBeGreaterThanOrEqual(70);

    const glass = searchRegistry({ design: 'glass', registryDir });
    expect(glass.items.some((i) => i.id === '@monok/liquid-glass-pack')).toBe(true);

    const vueMatches = searchRegistry({ query: 'carousel', framework: 'vue', registryDir });
    expect(vueMatches.items.some((i) => i.id === '@monok/solid-carousel')).toBe(true);
  });

  it('bootstraps a schema-valid monok.json via initProject', () => {
    const dir = makeTempDir('monok-cli-init-');
    const res = initProject({ framework: 'uni-app', platform: 'mp-weixin-webview', cwd: dir });
    expect(fs.existsSync(res.configPath)).toBe(true);
    expect(res.config.paths.uniModules).toBe('uni_modules');
    expect(res.config.defaultDesignPack).toBe('@monok/sculpted-solid');

    const doc = doctorProject({ cwd: dir, registryDir });
    expect(doc.ok).toBe(true);
    expect(doc.checks.find((c) => c.name === 'monok-config')?.status).toBe('pass');
    expect(doc.checks.find((c) => c.name === 'registry-index')?.status).toBe('pass');
  });

  it('installs 2nd community template @community/ai-status-card (React & Vue) and rejects tampered SHA-256', () => {
    const reactDir = makeTempDir('monok-cli-ai-react-');
    const reactRes = addComponent('@community/ai-status-card', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: reactDir,
      registryDir,
    });
    expect(reactRes.writtenFiles).toEqual([
      'src/components/monok/AiStatusCard.tsx',
      'src/components/monok/ai-status-card.css',
    ]);

    const vueDir = makeTempDir('monok-cli-ai-vue-');
    const vueRes = addComponent('@community/ai-status-card', {
      framework: 'vue',
      platform: 'web',
      yes: true,
      cwd: vueDir,
      registryDir,
    });
    expect(vueRes.writtenFiles).toEqual([
      'src/components/monok/AiStatusCard.vue',
      'src/components/monok/ai-status-card.css',
    ]);

    // Copy registry subset into temp dir and tamper with CSS source to assert SHA-256 guard
    const tamperedReg = makeTempDir('monok-cli-tampered-reg-');
    fs.cpSync(path.join(registryDir, 'index.json'), path.join(tamperedReg, 'index.json'));
    fs.cpSync(
      path.join(registryDir, 'manifests', 'ai-status-card.manifest.json'),
      path.join(tamperedReg, 'manifests', 'ai-status-card.manifest.json')
    );
    fs.cpSync(
      path.join(registryDir, 'sources', 'ai-status-card'),
      path.join(tamperedReg, 'sources', 'ai-status-card'),
      { recursive: true }
    );
    fs.appendFileSync(
      path.join(tamperedReg, 'sources', 'ai-status-card', 'react-web', 'ai-status-card.css'),
      '\n/* tampered */\n',
      'utf8'
    );

    const targetDir = makeTempDir('monok-cli-tampered-target-');
    expect(() =>
      addComponent('@community/ai-status-card', {
        framework: 'react',
        platform: 'web',
        yes: true,
        cwd: targetDir,
        registryDir: tamperedReg,
      })
    ).toThrow(/SHA-256|integrity|digest|mismatch/i);
  });

  it('installs 3rd community template @community/metric-tile and computes registry stats', () => {
    const reactDir = makeTempDir('monok-cli-metric-');
    const res = addComponent('@community/metric-tile', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: reactDir,
      registryDir,
    });
    expect(res.writtenFiles).toEqual([
      'src/components/monok/MetricTile.tsx',
      'src/components/monok/metric-tile.css',
    ]);

    const stats = getRegistryStats({ registryDir });
    expect(stats.totalArtifacts).toBeGreaterThanOrEqual(90);
    expect(stats.communityTemplates).toBeGreaterThanOrEqual(3);
    expect(stats.byTarget['react/web']).toBeGreaterThan(50);
    expect(stats.formatted).toContain('Monok UI Marketplace Stats');
  });

  it('ranks searchRegistry matches with exact slug/id ahead of summary mentions and installs @community/activity-feed-item', () => {
    const rankedToast = searchRegistry({ query: 'toast', registryDir });
    expect(rankedToast.items[0]?.id).toBe('@monok/solid-toast');

    const rankedButton = searchRegistry({ query: 'solid-button', registryDir });
    expect(rankedButton.items[0]?.id).toBe('@monok/solid-button');

    const actDir = makeTempDir('monok-cli-activity-');
    const res = addComponent('@community/activity-feed-item', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: actDir,
      registryDir,
    });
    expect(res.writtenFiles).toEqual([
      'src/components/monok/ActivityFeedItem.tsx',
      'src/components/monok/activity-feed-item.css',
    ]);
  });

  describe('components that live in a package', () => {
    function makeApp(dependencies: Record<string, string>, lockfile = 'package-lock.json'): string {
      const dir = makeTempDir('monok-cli-app-');
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ dependencies }));
      fs.writeFileSync(path.join(dir, lockfile), '');
      fs.mkdirSync(path.join(dir, 'node_modules'));
      return dir;
    }

    it('installs the package for the framework of the app and shows the import', () => {
      const cwd = makeApp({ vue: '^3.5.0' }, 'pnpm-lock.yaml');
      const commands: string[][] = [];
      const res = addComponent('select', { cwd, registryDir, runInstall: (command) => commands.push(command) });
      expect(commands).toEqual([['pnpm', 'add', '--ignore-scripts', '@monok-ui/vue@^0.2.0']]);
      expect(res.plan.usage[0]).toBe("import { MkSelect } from '@monok-ui/vue';");
      expect(res.missingPeers).toEqual({});
      expect(fs.existsSync(res.lockfilePath)).toBe(true);
    });

    it('leaves the app alone when the install fails or is not wanted', () => {
      const cwd = makeApp({ react: '^19.0.0' });
      const fail = () => {
        throw new Error('no network');
      };
      expect(() => addComponent('select', { cwd, registryDir, runInstall: fail })).toThrow('no network');
      expect(() => addComponent('nonsense', { cwd, registryDir, runInstall: fail })).toThrow(/monok search nonsense/);
      expect(addComponent('select', { cwd, registryDir, dryRun: true, runInstall: fail }).dryRun).toBe(true);
      expect(fs.existsSync(path.join(cwd, 'monok.lock'))).toBe(false);

      const manual = addComponent('select', { cwd, registryDir, install: false, runInstall: fail });
      expect(manual.installCommand?.join(' ')).toBe('npm install --ignore-scripts @monok-ui/react@^0.2.0');
      expect(manual.missingPeers).toEqual({ 'react-dom': '>=18.0.0' });
    });

    it('refuses to be the first install of an app, because install scripts are off', () => {
      const cwd = makeApp({ react: '^19.0.0' });
      fs.rmSync(path.join(cwd, 'node_modules'), { recursive: true });
      expect(() => addComponent('select', { cwd, registryDir, runInstall: () => {} })).toThrow(/dependencies of your app first/);
    });

    it('does not overwrite edited files without --yes', () => {
      const cwd = makeApp({ react: '^19.0.0' });
      const file = path.join(cwd, 'src/components/monok/MetricTile.tsx');
      addComponent('metric-tile', { cwd, registryDir });
      fs.writeFileSync(file, 'my version');
      expect(() => addComponent('metric-tile', { cwd, registryDir })).toThrow(/--yes/);
      expect(fs.readFileSync(file, 'utf8')).toBe('my version');
      addComponent('metric-tile', { cwd, registryDir, yes: true });
      expect(fs.readFileSync(file, 'utf8')).not.toBe('my version');
    });

    it('tells frameworks apart that build on each other', () => {
      expect(detectFramework(makeApp({ react: '*', 'react-native': '*' }))).toBe('react-native');
      expect(detectFramework(makeApp({ vue: '*', '@dcloudio/uni-app': '*' }))).toBe('uni-app');
      expect(detectFramework(makeApp({}))).toBeUndefined();
    });

    it('builds a safe command for every registry entry and rejects anything else', () => {
      const cwd = makeApp({});
      for (const item of searchRegistry({ registryDir }).items) {
        for (const { target } of item.implementations) {
          const { packages } = planAdd(item.id, { ...target, cwd, registryDir });
          expect(() => getInstallCommand(cwd, packages), item.id).not.toThrow();
        }
      }
      expect(() => getInstallCommand(cwd, { 'a & calc': '^1.0.0' })).toThrow(/Refusing/);
      expect(() => getInstallCommand(cwd, { a: '1.0.0 --registry=http://evil' })).toThrow(/Refusing/);
    });
  });
});
