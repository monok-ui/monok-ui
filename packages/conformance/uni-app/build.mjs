import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Packs the packages, installs them like an app would, and builds for H5 and WeChat. */
const here = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../..', import.meta.url));

const run = (command, cwd) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, { cwd, shell: true });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => (code === 0 ? resolve(output) : reject(new Error(`${command}\n${output}`))));
  });

rmSync(`${here}tgz`, { recursive: true, force: true });
rmSync(`${here}dist`, { recursive: true, force: true });
mkdirSync(`${here}tgz`);
await Promise.all(
  ['core', 'tokens', 'design-sculpted-solid', 'design-liquid-glass', 'mp'].map((name) =>
    run(`pnpm --filter @monok-ui/${name} pack --pack-destination "${here}tgz"`, root)
  )
);
if (!existsSync(`${here}node_modules/@dcloudio`)) {
  await run('npm install --no-audit --no-fund --legacy-peer-deps', here);
}
const files = readdirSync(`${here}tgz`).map((file) => `./tgz/${file}`).join(' ');
await run(`npm install --no-save --no-audit --no-fund --legacy-peer-deps ${files}`, here);
await Promise.all([run('npm run build:h5', here), run('npm run build:weixin', here)]);
console.log('Built the uni-app acceptance project for H5 and WeChat.');
