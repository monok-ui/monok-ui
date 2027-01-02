#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { transform } from 'esbuild';
import { withoutDir } from './direction.js';

const CSS_TARGETS = ['chrome111', 'safari16.4', 'firefox113'];

function resolveToolBin(cwd: string, pkgName: string, binKey: string): string {
  const pkgJsonPath = path.join(cwd, 'package.json');
  const tryRequire = (from: string): string | null => {
    try {
      const req = createRequire(from);
      const targetPkgPath = req.resolve(`${pkgName}/package.json`);
      const targetPkg = JSON.parse(fs.readFileSync(targetPkgPath, 'utf8')) as {
        bin?: string | Record<string, string>;
      };
      const rel = typeof targetPkg.bin === 'string' ? targetPkg.bin : targetPkg.bin?.[binKey];
      return rel ? path.resolve(path.dirname(targetPkgPath), rel) : null;
    } catch {
      return null;
    }
  };
  const resolved = tryRequire(pkgJsonPath) ?? tryRequire(import.meta.url);
  if (!resolved) {
    throw new Error(`Could not resolve "${binKey}" from "${pkgName}" for ${cwd}.`);
  }
  return resolved;
}

function runNodeTool(cwd: string, pkgName: string, binKey: string, args: string[]): void {
  const binPath = resolveToolBin(cwd, pkgName, binKey);
  const result = spawnSync(process.execPath, [binPath, ...args], {
    cwd,
    stdio: 'inherit',
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(`${binKey} ${args.join(' ')} failed with exit code ${result.status ?? 'unknown'}.`);
  }
}

/**
 * The stylesheets of a work in the order they are joined: `tokens.css` first, then by name. A work
 * whose rules depend on another order lists its parts as `@import "./part.css";` in `styles.css`.
 */
function listCssParts(sharedDir: string): string[] {
  const files = fs.readdirSync(sharedDir).filter((file) => file.endsWith('.css'));
  if (files.includes('styles.css')) {
    const source = fs.readFileSync(path.join(sharedDir, 'styles.css'), 'utf8');
    const listed = [...source.matchAll(/^@import\s+["']\.\/([^"']+\.css)["'];/gm)].map((match) => match[1]!);
    if (listed.length > 0) {
      const parts = files.filter((file) => file !== 'styles.css');
      const wrong = [
        ...parts.filter((file) => !listed.includes(file)),
        ...listed.filter((file, index) => !parts.includes(file) || listed.indexOf(file) !== index),
      ];
      if (wrong.length > 0) {
        throw new Error(`styles.css must import every stylesheet next to it once. Check: ${wrong.join(', ')}.`);
      }
      return listed;
    }
  }
  return files.sort((a, b) => {
    if (a === 'tokens.css') return -1;
    if (b === 'tokens.css') return 1;
    return a.localeCompare(b);
  });
}

async function buildCss(cwd: string): Promise<void> {
  const sharedDir = path.join(cwd, 'src', 'shared');
  if (!fs.existsSync(sharedDir)) return;
  const cssFiles = listCssParts(sharedDir);
  if (cssFiles.length === 0) return;

  const distDir = path.join(cwd, 'dist');
  fs.mkdirSync(distDir, { recursive: true });
  const chunks: string[] = [];
  for (const file of cssFiles) {
    const source = fs.readFileSync(path.join(sharedDir, file), 'utf8');
    const { code, warnings } = await transform(source, {
      loader: 'css',
      target: CSS_TARGETS,
      sourcefile: file,
    });
    if (warnings.length > 0) {
      throw new Error(`CSS warnings in ${file}: ${warnings.map((w) => w.text).join('; ')}`);
    }
    const flattened = withoutDir(code).trimEnd();
    fs.writeFileSync(path.join(distDir, file), `${flattened}\n`, 'utf8');
    chunks.push(flattened);
  }

  fs.writeFileSync(path.join(distDir, 'styles.css'), `${chunks.join('\n\n')}\n`, 'utf8');
}

async function main(): Promise<void> {
  const cwd = process.cwd();
  const typecheckOnly = process.argv.includes('--typecheck');
  const tsconfigPath = path.join(cwd, 'tsconfig.json');
  const angularTsconfigPath = path.join(cwd, 'tsconfig.angular.json');

  if (typecheckOnly) {
    if (fs.existsSync(tsconfigPath)) {
      runNodeTool(cwd, 'typescript', 'tsc', ['-p', 'tsconfig.json', '--noEmit']);
    }
    if (fs.existsSync(angularTsconfigPath)) {
      runNodeTool(cwd, '@angular/compiler-cli', 'ngc', ['-p', 'tsconfig.angular.json', '--noEmit']);
    }
    return;
  }

  fs.rmSync(path.join(cwd, 'dist'), { recursive: true, force: true });
  if (fs.existsSync(tsconfigPath)) {
    runNodeTool(cwd, 'typescript', 'tsc', ['-p', 'tsconfig.json']);
  }
  if (fs.existsSync(angularTsconfigPath)) {
    runNodeTool(cwd, '@angular/compiler-cli', 'ngc', ['-p', 'tsconfig.angular.json']);
  }
  await buildCss(cwd);
}

main().catch((err) => {
  console.error(`[monok-build] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
