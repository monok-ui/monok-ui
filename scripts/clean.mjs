import { existsSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Empties every `dist`, so that files of removed components do not end up in a release. */
const root = fileURLToPath(new URL('..', import.meta.url));
for (const group of ['packages', 'components', 'styles', 'design-packs', 'native/bridges']) {
  const groupDir = path.join(root, group);
  if (!existsSync(groupDir)) continue;
  for (const name of readdirSync(groupDir)) {
    const folder = path.join(groupDir, name);
    if (existsSync(path.join(folder, 'package.json'))) rmSync(path.join(folder, 'dist'), { recursive: true, force: true });
  }
}
