#!/usr/bin/env node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { TargetFramework, TargetPlatform } from '@monok-ui/registry-schema';
import {
  addComponent,
  doctorProject,
  getProjectStatus,
  getRegistryStats,
  initProject,
  inspectComponent,
  searchRegistry,
  validateManifestFile,
} from './commands.js';

interface ParsedArgs {
  positional: string[];
  flags: Record<string, string | boolean>;
}

const SWITCHES = new Set(['json', 'dry-run', 'yes', 'help', 'no-install']);

function parseArgs(argv: string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i] ?? '';
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!SWITCHES.has(key) && next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function getStringFlag(flags: Record<string, string | boolean>, name: string): string | undefined {
  const value = flags[name];
  return typeof value === 'string' ? value : undefined;
}

function printHelp(): void {
  console.log(`Monok UI CLI (monok)

Commands:
  monok init --framework <fw> --platform <plat> [--style <style>] [--cwd <dir>]
  monok doctor [--cwd <dir>] [--registry <dir>] [--json]
  monok list [--framework <fw>] [--style <style>] [--kind <k>] [--json] [--registry <dir>]
  monok search <query> [--framework <fw>] [--style <style>] [--kind <k>] [--json] [--registry <dir>]
  monok validate <manifestPath>
  monok inspect <id> [--registry <dir>]
  monok add <style|style/component|component|native-services> [--framework <fw>] [--platform <plat>] [--renderer <r>] [--dry-run] [--no-install] [--cwd <dir>] [--registry <dir>]
  monok status [--cwd <dir>]
  monok stats [--registry <dir>] [--json]
`);
}

export function runCli(argv: string[] = process.argv.slice(2)): number {
  const { positional, flags } = parseArgs(argv);
  const cmd = positional[0];

  if (!cmd || cmd === 'help' || flags['help'] === true) {
    printHelp();
    return 0;
  }

  try {
    if (cmd === 'doctor') {
      const res = doctorProject({
        cwd: getStringFlag(flags, 'cwd'),
        registryDir: getStringFlag(flags, 'registry'),
      });
      console.log(flags['json'] === true ? JSON.stringify({ ok: res.ok, checks: res.checks }, null, 2) : res.formatted);
      return res.ok ? 0 : 1;
    }

    if (cmd === 'init') {
      const framework = getStringFlag(flags, 'framework') as TargetFramework | undefined;
      const platform = getStringFlag(flags, 'platform') as TargetPlatform | undefined;
      if (!framework || !platform) {
        console.error('Usage: monok init --framework <fw> --platform <plat> [--style <style>] [--cwd <dir>]');
        return 1;
      }
      const res = initProject({
        framework,
        platform,
        defaultDesignPack: getStringFlag(flags, 'style') ?? getStringFlag(flags, 'design'),
        cwd: getStringFlag(flags, 'cwd'),
      });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'list' || cmd === 'search') {
      const query = cmd === 'search' ? positional.slice(1).join(' ') : undefined;
      const res = searchRegistry({
        query,
        framework: getStringFlag(flags, 'framework') as TargetFramework | undefined,
        style: getStringFlag(flags, 'style') ?? getStringFlag(flags, 'design'),
        kind: getStringFlag(flags, 'kind'),
        registryDir: getStringFlag(flags, 'registry'),
      });
      console.log(flags['json'] === true ? JSON.stringify({ total: res.total, items: res.items }, null, 2) : res.formatted);
      return 0;
    }

    if (cmd === 'validate') {
      const target = positional[1];
      if (!target) {
        console.error('Usage: monok validate <manifestPath>');
        return 1;
      }
      const res = validateManifestFile(target);
      if (!res.ok) {
        console.error(`Invalid manifest ${res.manifestPath}:`);
        for (const err of res.errors) console.error(`  - ${err.path}: ${err.message}`);
        return 1;
      }
      console.log(`Valid manifest: ${res.manifestPath}`);
      return 0;
    }

    if (cmd === 'inspect') {
      const target = positional[1];
      if (!target) {
        console.error('Usage: monok inspect <id>');
        return 1;
      }
      const res = inspectComponent(target, { registryDir: getStringFlag(flags, 'registry') });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'add') {
      const target = positional[1];
      if (!target) {
        console.error('Usage: monok add <style|style/component|component|native-services>');
        return 1;
      }
      const res = addComponent(target, {
        cwd: getStringFlag(flags, 'cwd'),
        registryDir: getStringFlag(flags, 'registry'),
        framework: getStringFlag(flags, 'framework') as TargetFramework | undefined,
        platform: getStringFlag(flags, 'platform') as TargetPlatform | undefined,
        renderer: getStringFlag(flags, 'renderer'),
        dryRun: flags['dry-run'] === true,
        install: flags['no-install'] !== true,
      });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'status') {
      const res = getProjectStatus({ cwd: getStringFlag(flags, 'cwd') });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'stats') {
      const res = getRegistryStats({ registryDir: getStringFlag(flags, 'registry') });
      console.log(flags['json'] === true ? JSON.stringify(res, null, 2) : res.formatted);
      return 0;
    }

    console.error(`Unknown command: ${cmd}`);
    return 1;
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    return 1;
  }
}

/** npm links `monok` to this file on macOS and Linux, so compare real paths instead of names. */
const entry = process.argv[1];
if (entry && fs.existsSync(entry) && fs.realpathSync.native(entry) === fs.realpathSync.native(fileURLToPath(import.meta.url))) {
  process.exit(runCli());
}
