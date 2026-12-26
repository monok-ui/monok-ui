import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { TargetFramework } from '@monok-ui/registry-schema';

interface PackageJson {
  packageManager?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

function readJson<T>(file: string): T | undefined {
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as T) : undefined;
}

/** Everything the app in `cwd` depends on, or undefined when there is no app. */
export function readAppDependencies(cwd: string): Record<string, string> | undefined {
  const pkg = readJson<PackageJson>(path.join(cwd, 'package.json'));
  return pkg && { ...pkg.devDependencies, ...pkg.dependencies };
}

/** Specific frameworks come first: a React Native app also depends on React, and uni-app on Vue. */
const FRAMEWORK_PACKAGES: Array<[string, TargetFramework]> = [
  ['react-native', 'react-native'],
  ['@dcloudio/uni-app', 'uni-app'],
  ['@angular/core', 'angular'],
  ['vue', 'vue'],
  ['react', 'react'],
];

export function detectFramework(cwd: string): TargetFramework | undefined {
  const config = readJson<{ framework?: TargetFramework }>(path.join(cwd, 'monok.json'));
  if (config?.framework) return config.framework;
  const dependencies = readAppDependencies(cwd) ?? {};
  return FRAMEWORK_PACKAGES.find(([name]) => name in dependencies)?.[1];
}

const LOCKFILES: Array<[string, string]> = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
];

/** Looks upwards too, because a workspace keeps its lockfile at the root. */
function detectPackageManager(cwd: string): { name: string; root: string } {
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    const declared = readJson<PackageJson>(path.join(dir, 'package.json'))?.packageManager?.split('@')[0];
    const name = declared ?? LOCKFILES.find(([file]) => fs.existsSync(path.join(dir, file)))?.[1];
    if (name && LOCKFILES.some(([, known]) => known === name)) return { name, root: dir };
    if (path.dirname(dir) === dir) return { name: 'npm', root: cwd };
  }
}

/** Looks up to the workspace root. Yarn can work without node_modules and leaves .pnp.cjs instead. */
export function hasInstalledPackages(cwd: string): boolean {
  const { root } = detectPackageManager(cwd);
  for (let dir = cwd; ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, 'node_modules')) || fs.existsSync(path.join(dir, '.pnp.cjs'))) return true;
    if (dir === root) return false;
  }
}

const PACKAGE_NAME = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const PACKAGE_RANGE = /^[\^~]?\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** The command that adds packages to the app. It never runs install scripts. */
export function getInstallCommand(cwd: string, packages: Record<string, string>): string[] {
  const specs = Object.entries(packages).map(([name, range]) => {
    // These end up in a shell command, and a registry can come from anywhere.
    if (!PACKAGE_NAME.test(name) || !PACKAGE_RANGE.test(range)) {
      throw new Error(`Refusing to install "${name}@${range}": not a plain package name and version.`);
    }
    return `${name}@${range}`;
  });
  const { name, root } = detectPackageManager(cwd);
  const isModernYarn = name === 'yarn' && fs.existsSync(path.join(root, '.yarnrc.yml'));
  return [name, name === 'npm' ? 'install' : 'add', isModernYarn ? '--mode=skip-build' : '--ignore-scripts', ...specs];
}

export function runInstall(command: string[], cwd: string): void {
  // Package managers are .cmd files on Windows, which need a shell. The quotes keep it from eating "^".
  const [program, ...args] = command;
  const result =
    process.platform === 'win32'
      ? spawnSync([program, ...args.map((arg) => `"${arg}"`)].join(' '), { cwd, stdio: 'inherit', shell: true })
      : spawnSync(program!, args, { cwd, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`"${command.join(' ')}" failed. Nothing was added.`);
}
