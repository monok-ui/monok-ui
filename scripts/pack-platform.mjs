import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Builds and packs one platform package with everything it needs, then prints the install command. */
const root = fileURLToPath(new URL('..', import.meta.url));
const out = fileURLToPath(new URL('../artifacts', import.meta.url)).replaceAll('\\', '/');
const platforms = {
  react: ['core', 'tokens', 'dom', 'adapters', 'design-sculpted-solid', 'react'],
  vue: ['core', 'tokens', 'dom', 'adapters', 'design-sculpted-solid', 'vue'],
  angular: ['core', 'tokens', 'dom', 'adapters', 'design-sculpted-solid', 'angular'],
  'react-native': ['core', 'tokens', 'dom', 'adapters', 'design-sculpted-solid', 'styles', 'react-native'],
  mp: ['core', 'tokens', 'design-sculpted-solid', 'mp'],
  wc: ['core', 'dom', 'wc'],
};
const platform = process.argv[2] ?? 'react';
const packages = platforms[platform];
if (!packages) {
  console.error(`Unknown platform "${platform}". Use one of: ${Object.keys(platforms).join(', ')}`);
  process.exit(1);
}

const run = (command, stdout = 'ignore') =>
  execSync(command, { cwd: root, stdio: ['ignore', stdout, 'inherit'] });

// The stylesheet inside the web packages comes from the design pack.
const stylesheet = packages.includes('design-sculpted-solid') ? '' : ' --filter "@monok-ui/design-sculpted-solid..."';
run(`pnpm --filter "@monok-ui/${platform}..."${stylesheet} run build`);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const name of packages) {
  run(`pnpm --filter @monok-ui/${name} pack --pack-destination "${out}"`);
}

const files = readdirSync(out).map((file) => `"${out}/${file}"`);
console.log('\nRun this in your app:\n');
console.log(`npm install ${files.join(' ')}\n`);
