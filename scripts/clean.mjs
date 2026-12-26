import { existsSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Empties every `dist`, so that files of removed components do not end up in a release. */
const root = fileURLToPath(new URL('..', import.meta.url));
for (const group of ['packages', 'design-packs', 'native/bridges']) {
  for (const name of readdirSync(path.join(root, group))) {
    const folder = path.join(root, group, name);
    if (existsSync(path.join(folder, 'package.json'))) rmSync(path.join(folder, 'dist'), { recursive: true, force: true });
  }
}
