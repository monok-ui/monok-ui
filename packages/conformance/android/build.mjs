import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Builds a release app from the packed packages and installs it on the connected emulator.
 * Usage: node android/build.mjs <work folder>
 * Keep the work folder path short on Windows. The native build fails on long paths.
 */
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, '../../..');
if (!process.argv[2] || !process.env.ANDROID_HOME) {
  console.error('Set ANDROID_HOME and pass a work folder, for example: node android/build.mjs D:/mk');
  process.exit(1);
}
const work = path.resolve(process.argv[2]);
const run = (command, cwd = work) =>
  execSync(command, { cwd, stdio: 'inherit', env: { ...process.env, CI: '1', NODE_ENV: 'production' } });

mkdirSync(work, { recursive: true });
cpSync(path.join(here, '../native-app'), work, { recursive: true });
const tgzDir = path.join(work, 'tgz');
rmSync(tgzDir, { recursive: true, force: true });
mkdirSync(tgzDir, { recursive: true });
for (const pkg of ['@monok-ui/sculpted-solid', '@monok-ui/adapters', '@monok-ui/core', '@monok-ui/dom', '@monok-ui/tokens']) {
  run(`pnpm --filter ${pkg} pack --pack-destination "${tgzDir}"`, root);
}
const packages = readdirSync(tgzDir).map((file) => `./tgz/${file}`);
run(`npm install --no-audit --no-fund --legacy-peer-deps ${packages.join(' ')}`);
if (!existsSync(path.join(work, 'android'))) run('npx expo prebuild -p android --no-install');

const gradle = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
const abi = process.env.ANDROID_ABI ?? 'x86_64';
run(`${gradle} :app:assembleRelease -PreactNativeArchitectures=${abi} --console=plain -q`, path.join(work, 'android'));
const adb = path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb');
run(`"${adb}" install -r "${path.join(work, 'android/app/build/outputs/apk/release/app-release.apk')}"`);
