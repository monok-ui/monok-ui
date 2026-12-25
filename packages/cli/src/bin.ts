#!/usr/bin/env node
import type { TargetFramework, TargetPlatform } from '@monok-ui/registry-schema';
import {
  addComponent,
  diffProject,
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

function parseArgs(argv: string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i] ?? '';
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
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
  monok add <id> --framework <fw> --platform <plat> [--renderer <r>] [--dry-run] [--yes] [--cwd <dir>] [--registry <dir>]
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
      const id = positional[1];
      const framework = getStringFlag(flags, 'framework') as TargetFramework | undefined;
      const platform = getStringFlag(flags, 'platform') as TargetPlatform | undefined;
      if (!id || !framework || !platform) {
        console.error('Usage: monok add <id> --framework <fw> --platform <plat> [--dry-run] [--yes] [--cwd <dir>] [--registry <dir>]');
        return 1;
      }
      const res = addComponent(id, {
        framework,
        platform,
        renderer: getStringFlag(flags, 'renderer'),
        dryRun: flags['dry-run'] === true,
        yes: flags['yes'] === true,
        cwd: getStringFlag(flags, 'cwd'),
        registryDir: getStringFlag(flags, 'registry'),
      });
      console.log(res.plan.formatted);
      if (res.dryRun) {
        console.log('\n[DRY-RUN] No files were written.');
      } else {
        console.log(`\n[INSTALLED] Wrote ${res.writtenFiles.length} file(s) and updated ${res.lockfilePath}`);
      }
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

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  (process.argv[1].endsWith('bin.js') || process.argv[1].endsWith('bin.ts'));

if (isDirectExecution) {
  process.exit(runCli());
}
