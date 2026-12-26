#!/usr/bin/env node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { TargetFramework, TargetPlatform } from '@monok-ui/registry-schema';
import {
  addComponent,
  diffProject,
  doctorProject,
  getProjectStatus,
  getRegistryStats,
  initProject,
  inspectComponent,
  planAdd,
  searchRegistry,
  validateManifestFile,
} from './commands.js';

interface ParsedArgs {
  positional: string[];
  flags: Record<string, string | boolean>;
}

/** Flags without a value, so that `add --dry-run select` still sees "select". */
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
  monok init --framework <fw> --platform <plat> [--design <pack>] [--cwd <dir>]
  monok doctor [--cwd <dir>] [--registry <dir>] [--json]
  monok list [--framework <fw>] [--design <pack>] [--kind <k>] [--json] [--registry <dir>]
  monok search <query> [--framework <fw>] [--design <pack>] [--kind <k>] [--json] [--registry <dir>]
  monok validate <manifestPath>
  monok inspect <id> [--registry <dir>]
  monok add <name> [--framework <fw>] [--platform <plat>] [--renderer <r>] [--dry-run] [--no-install] [--yes] [--cwd <dir>] [--registry <dir>]
  monok status [--cwd <dir>]
  monok diff [--cwd <dir>]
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
      if (flags['json'] === true) {
        console.log(JSON.stringify({ ok: res.ok, checks: res.checks }, null, 2));
      } else {
        console.log(res.formatted);
      }
      return res.ok ? 0 : 1;
    }

    if (cmd === 'init') {
      const framework = getStringFlag(flags, 'framework') as TargetFramework | undefined;
      const platform = getStringFlag(flags, 'platform') as TargetPlatform | undefined;
      if (!framework || !platform) {
        console.error('Usage: monok init --framework <fw> --platform <plat> [--design <pack>] [--cwd <dir>]');
        return 1;
      }
      const res = initProject({
        framework,
        platform,
        defaultDesignPack: getStringFlag(flags, 'design'),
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
        design: getStringFlag(flags, 'design'),
        kind: getStringFlag(flags, 'kind'),
        registryDir: getStringFlag(flags, 'registry'),
      });
      if (flags['json'] === true) {
        console.log(JSON.stringify({ total: res.total, items: res.items }, null, 2));
      } else {
        console.log(res.formatted);
      }
      return 0;
    }

    if (cmd === 'validate') {
      const targetPath = positional[1];
      if (!targetPath) {
        console.error('Usage: monok validate <manifestPath>');
        return 1;
      }
      const res = validateManifestFile(targetPath);
      if (res.ok && res.manifest) {
        console.log(`[VALID] ${res.manifest.id}@${res.manifest.version} (${res.manifestPath})`);
        return 0;
      }
      console.error(`[INVALID] ${res.manifestPath}`);
      for (const err of res.errors) {
        console.error(`  - ${err.path}: ${err.message}`);
      }
      return 1;
    }

    if (cmd === 'inspect') {
      const id = positional[1];
      if (!id) {
        console.error('Usage: monok inspect <id> [--registry <dir>]');
        return 1;
      }
      const res = inspectComponent(id, { registryDir: getStringFlag(flags, 'registry') });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'add') {
      const name = positional[1];
      if (!name) {
        console.error('Usage: monok add <name> [--framework <fw>] [--platform <plat>] [--dry-run] [--no-install] [--yes]');
        return 1;
      }
      const target = {
        framework: getStringFlag(flags, 'framework') as TargetFramework | undefined,
        platform: getStringFlag(flags, 'platform') as TargetPlatform | undefined,
        renderer: getStringFlag(flags, 'renderer'),
        cwd: getStringFlag(flags, 'cwd'),
        registryDir: getStringFlag(flags, 'registry'),
      };
      console.log(planAdd(name, target).formatted);
      const res = addComponent(name, {
        ...target,
        dryRun: flags['dry-run'] === true,
        yes: flags['yes'] === true,
        install: flags['no-install'] !== true,
      });
      const command = res.installCommand?.join(' ');
      if (res.dryRun) {
        if (command) console.log(`Would run: ${command}`);
        console.log('\n[DRY-RUN] Nothing was changed.');
        return 0;
      }
      console.log(`\nAdded ${res.plan.name}.`);
      for (const file of res.writtenFiles) console.log(`  ${file}`);
      if (command && flags['no-install'] === true) console.log(`\nInstall its packages with:\n  ${command}`);
      const peers = Object.entries(res.missingPeers).map(([peer, range]) => `${peer} (${range})`);
      if (peers.length > 0) console.log(`\nYour app also needs: ${peers.join(', ')}`);
      if (res.plan.usage.length > 0) console.log(`\nUse it:\n${res.plan.usage.map((line) => `  ${line}`).join('\n')}`);
      return 0;
    }

    if (cmd === 'status') {
      const res = getProjectStatus({ cwd: getStringFlag(flags, 'cwd') });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'diff') {
      const res = diffProject({ cwd: getStringFlag(flags, 'cwd') });
      console.log(res.formatted);
      return 0;
    }

    if (cmd === 'stats') {
      const res = getRegistryStats({
        registryDir: getStringFlag(flags, 'registry'),
        cwd: getStringFlag(flags, 'cwd'),
      });
      if (flags['json'] === true) {
        console.log(
          JSON.stringify(
            {
              totalArtifacts: res.totalArtifacts,
              totalImplementations: res.totalImplementations,
              communityTemplates: res.communityTemplates,
              byKind: res.byKind,
              byDesignPack: res.byDesignPack,
              byTarget: res.byTarget,
              byMaturity: res.byMaturity,
            },
            null,
            2
          )
        );
      } else {
        console.log(res.formatted);
      }
      return 0;
    }

    console.error(`Unknown command: "${cmd}"`);
    printHelp();
    return 1;
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    return 1;
  }
}

/** npm links `monok` to this file on macOS and Linux, so compare real paths instead of names. */
const entry = process.argv[1];
if (entry && fs.existsSync(entry) && fs.realpathSync.native(entry) === fs.realpathSync.native(fileURLToPath(import.meta.url))) {
  process.exit(runCli());
}
