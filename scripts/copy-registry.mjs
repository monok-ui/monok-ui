import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Ships the registry inside `@monok-ui/registry-schema`, so the CLI and the MCP server work outside this repository. */
const source = fileURLToPath(new URL('../registry', import.meta.url));
const target = fileURLToPath(new URL('../packages/registry-schema/dist/registry', import.meta.url));
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });
