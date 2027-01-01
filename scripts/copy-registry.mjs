import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Ships the registry inside `@monok-ui/registry-schema`, so the CLI and the MCP server work outside this repository. */
const root = fileURLToPath(new URL('..', import.meta.url));
const source = path.join(root, 'registry');
const target = path.join(root, 'packages/registry-schema/dist/registry');
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });

const nativeManifest = path.join(root, 'native/manifest.json');
if (existsSync(nativeManifest)) {
  mkdirSync(path.join(target, 'native'), { recursive: true });
  cpSync(nativeManifest, path.join(target, 'native/manifest.json'));
}
