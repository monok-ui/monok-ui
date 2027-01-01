import crypto from 'node:crypto';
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

/** Synthetic fixture registry used strictly to test CLI file-integrity and diff/status guards. */
function makeSyntheticSourceRegistry(): string {
  const dir = makeTempDir('monok-cli-synth-reg-');
  const srcRel = 'sources/demo/widget.ts';
  const srcAbs = path.join(dir, srcRel);
  fs.mkdirSync(path.dirname(srcAbs), { recursive: true });
  const body = 'export const widget = 1;\n';
  fs.writeFileSync(srcAbs, body, 'utf8');
  const sha256 = crypto.createHash('sha256').update(body, 'utf8').digest('hex');

  const manifestRel = 'manifests/demo-widget.manifest.json';
  const manifestAbs = path.join(dir, manifestRel);
  fs.mkdirSync(path.dirname(manifestAbs), { recursive: true });
  fs.writeFileSync(
    manifestAbs,
    JSON.stringify(
      {
        schemaVersion: '1',
        id: '@monok/demo-widget',
        name: 'DemoWidget',
        version: '0.1.0',
        kind: 'native-service',
        license: 'MIT',
        author: 'Monok UI Core Team',
        ai: { summary: 'Synthetic test fixture', useWhen: ['Testing CLI file safety'], avoidWhen: ['Production'] },
        implementations: [
          {
            id: 'react-web',
            target: { framework: 'react', platform: 'web' },
            distribution: 'source',
            maturity: 'experimental',
            files: [{ source: srcRel, target: 'src/demo/widget.ts', sha256 }],
          },
        ],
      },
      null,
      2
    ),
    'utf8'
  );
  fs.writeFileSync(
    path.join(dir, 'index.json'),
    JSON.stringify(
      {
        schemaVersion: '1',
        generatedAt: '2027-01-01T00:00:00.000Z',
        items: [
          {
            id: '@monok/demo-widget',
            name: 'DemoWidget',
            version: '0.1.0',
            kind: 'native-service',
            license: 'MIT',
            author: 'Monok UI Core Team',
            manifestPath: manifestRel,
            ai: { summary: 'Synthetic test fixture', useWhen: ['Testing CLI file safety'], avoidWhen: ['Production'] },
            implementations: [{ id: 'react-web', target: { framework: 'react', platform: 'web' }, distribution: 'source', maturity: 'experimental' }],
            verification: { highestTier: 'community', records: [] },
          },
        ],
      },
      null,
      2
    ),
    'utf8'
  );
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

  it('distributes every UI component manifest strictly as packages (no shadcn source copying)', () => {
    const manifestsDir = path.join(registryDir, 'manifests');
    for (const file of fs.readdirSync(manifestsDir).filter((f) => f.endsWith('.json'))) {
      const manifest = JSON.parse(fs.readFileSync(path.join(manifestsDir, file), 'utf8')) as {
        kind: string;
        implementations: Array<{ distribution: string }>;
      };
      if (manifest.kind !== 'component') continue;
      for (const impl of manifest.implementations) {
        expect(impl.distribution, `${file} must not use source distribution`).not.toBe('source');
      }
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

  it('supports dry-run, file hash checks, status, diff, and overwrite guards on file-backed entries', () => {
    const synthReg = makeSyntheticSourceRegistry();
    const projectDir = makeTempDir('monok-cli-proj-');

    const dry = addComponent('@monok/demo-widget', {
      framework: 'react',
      platform: 'web',
      dryRun: true,
      cwd: projectDir,
      registryDir: synthReg,
    });
    expect(dry.dryRun).toBe(true);
    expect(dry.writtenFiles).toEqual([]);
    expect(fs.existsSync(path.join(projectDir, 'monok.lock'))).toBe(false);

    const installed = addComponent('@monok/demo-widget', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: projectDir,
      registryDir: synthReg,
    });
    expect(installed.dryRun).toBe(false);
    expect(installed.writtenFiles).toEqual(['src/demo/widget.ts']);
    expect(fs.existsSync(path.join(projectDir, 'monok.lock'))).toBe(true);

    const cleanStatus = getProjectStatus({ cwd: projectDir });
    expect(cleanStatus.hasModifications).toBe(false);
    expect(cleanStatus.files.every((f) => f.state === 'clean')).toBe(true);

    const filePath = path.join(projectDir, 'src/demo/widget.ts');
    fs.appendFileSync(filePath, '// local edit\n', 'utf8');

    const dirtyStatus = getProjectStatus({ cwd: projectDir });
    expect(dirtyStatus.hasModifications).toBe(true);
    expect(dirtyStatus.files[0]?.state).toBe('modified');

    const diff = diffProject({ cwd: projectDir });
    expect(diff.changedFiles).toHaveLength(1);
    expect(diff.formatted).toContain('[MODIFIED]');

    expect(() =>
      addComponent('@monok/demo-widget', { framework: 'react', platform: 'web', cwd: projectDir, registryDir: synthReg })
    ).toThrow(/--yes/);
    addComponent('@monok/demo-widget', {
      framework: 'react',
      platform: 'web',
      yes: true,
      cwd: projectDir,
      registryDir: synthReg,
    });
    expect(fs.readFileSync(filePath, 'utf8')).toBe('export const widget = 1;\n');
  });

  it('reports optional native capabilities and blocks unsupported targets', () => {
    const cwd = makeTempDir('monok-cli-targets-');
    const plan = planAdd('@monok/solid-hold-to-confirm', { framework: 'react-native', cwd, registryDir });
    expect(plan.nativeCapabilities.optional).toContain('haptics');
    expect(() => planAdd('@monok/glow-tile', { framework: 'uni-app', platform: 'mp-alipay', cwd, registryDir })).toThrow(
      /Supported targets/
    );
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

  it('rejects a file-backed entry that does not match its SHA-256', () => {
    const tampered = makeSyntheticSourceRegistry();
    fs.appendFileSync(path.join(tampered, 'sources/demo/widget.ts'), '\n/* tampered */\n');
    const cwd = makeTempDir('monok-cli-tampered-target-');
    expect(() =>
      addComponent('@monok/demo-widget', { framework: 'react', yes: true, cwd, registryDir: tampered })
    ).toThrow(/SHA-256/);
    expect(fs.readdirSync(cwd)).toEqual([]);
  });

  it('computes registry stats', () => {
    const stats = getRegistryStats({ registryDir });
    expect(stats.totalArtifacts).toBeGreaterThanOrEqual(90);
    expect(stats.byTarget['react/web']).toBeGreaterThan(50);
    expect(stats.formatted).toContain('Monok UI Marketplace Stats');
  });

  it('ranks searchRegistry matches with exact slug/id ahead of summary mentions', () => {
    const rankedToast = searchRegistry({ query: 'toast', registryDir });
    expect(rankedToast.items[0]?.id).toBe('@monok/solid-toast');

    const rankedButton = searchRegistry({ query: 'solid-button', registryDir });
    expect(rankedButton.items[0]?.id).toBe('@monok/solid-button');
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

    it('installs glow-tile and media components as standalone work packages across React, Vue, and Angular', () => {
      const reactDir = makeApp({ react: '^19.0.0', 'react-dom': '^19.0.0' }, 'pnpm-lock.yaml');
      const reactCmds: string[][] = [];
      const reactRes = addComponent('glow-tile', {
        cwd: reactDir,
        registryDir,
        runInstall: (command) => reactCmds.push(command),
      });
      expect(reactCmds).toEqual([['pnpm', 'add', '--ignore-scripts', '@monok-ui/glow-tile@^0.1.0']]);
      expect(reactRes.writtenFiles).toEqual([]);
      expect(reactRes.plan.usage[0]).toBe("import { GlowTile } from '@monok-ui/glow-tile/react';");

      const vueDir = makeApp({ vue: '^3.5.0' }, 'pnpm-lock.yaml');
      const vueCmds: string[][] = [];
      const vueRes = addComponent('player-card', {
        cwd: vueDir,
        registryDir,
        runInstall: (command) => vueCmds.push(command),
      });
      expect(vueCmds).toEqual([['pnpm', 'add', '--ignore-scripts', '@monok-ui/player-card@^0.1.0']]);
      expect(vueRes.plan.usage[0]).toBe("import { PlayerCard } from '@monok-ui/player-card/vue';");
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
      expect(() => addComponent('select', { cwd, registryDir, runInstall: () => {} })).toThrow(
        /dependencies of your app first/
      );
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
