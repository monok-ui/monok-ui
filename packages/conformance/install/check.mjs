import { spawn } from 'node:child_process';
import { cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

/**
 * Publishes every package to a registry on this computer, then installs components into empty apps
 * the way a user would: `npx @monok-ui/cli add select`. Each app is built and used in a browser.
 * Nothing leaves this computer. Run `pnpm run build` first.
 * Usage: node install/check.mjs [react,vue,...]
 */
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, '../../..');
// Outside the repository, so that no app finds the workspace by accident.
const work = mkdtempSync(path.join(realpathSync.native(os.tmpdir()), 'monok-install-'));

// Settings that pnpm passes on would hide what a user's own terminal does.
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^(npm|pnpm)_/i.test(key)));
const run = (command, cwd, env = {}) =>
  new Promise((resolve, reject) => {
    // One dead connection must not hang the whole trial.
    const network = { npm_config_fetch_timeout: '20000', npm_config_fetch_retries: '5' };
    const child = spawn(command, { cwd, shell: true, env: { ...cleanEnv, ...network, CI: '1', ...env } });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.stdin.end();
    const limit = setTimeout(() => {
      if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/t', '/f']);
      else child.kill();
      reject(new Error(`${command}\nstopped after 8 minutes\n${output.trim().split('\n').slice(-10).join('\n')}`));
    }, 480_000);
    child.on('close', () => clearTimeout(limit));
    child.on('close', (code) =>
      code === 0 ? resolve(output) : reject(new Error(`${command}\n${output.trim().split('\n').slice(-25).join('\n')}`))
    );
  });
const listen = (server, port = 0) =>
  new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server.address().port)));

async function startRegistry() {
  const probe = createServer();
  const port = await listen(probe);
  await new Promise((resolve) => probe.close(resolve));
  writeFileSync(
    path.join(work, 'verdaccio.yaml'),
    `storage: ./storage
packages:
  '@monok-ui/*': { access: $all, publish: $all }
max_body_size: 50mb
log: { type: stdout, format: pretty, level: error }
`
  );
  const url = `http://127.0.0.1:${port}/`;
  // Started without a shell in between, so that stopping it leaves nothing behind.
  const program = path.join(here, '../node_modules/verdaccio/bin/verdaccio');
  const child = spawn(process.execPath, [program, '--config', 'verdaccio.yaml', '--listen', `127.0.0.1:${port}`], {
    cwd: work,
    stdio: 'ignore',
    env: cleanEnv,
  });
  const ended = new Promise((resolve) => child.on('exit', resolve));
  const stop = () => {
    child.kill();
    return ended;
  };
  for (const end = Date.now() + 30_000; ; ) {
    if (await fetch(`${url}-/ping`).then((response) => response.ok, () => false)) return { url, stop };
    if (Date.now() > end) {
      await stop();
      throw new Error('The local npm registry did not start');
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

const vite = { vite: '^6.4.0', typescript: '~5.8.3' };
const roles = `[
  { value: 'viewer', label: 'Viewer' },
  { value: 'admin', label: 'Admin' },
]`;
const tsconfig = (extra) =>
  JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM'], strict: true, noEmit: true, types: ['vite/client'], ...extra },
    include: ['src'],
  });
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>App</title></head><body>${body}</body></html>`;

/** Opens the select, picks an option, and makes sure the stylesheet arrived. */
async function useSelect(tab) {
  const select = tab.getByRole('combobox', { name: 'Role' });
  await select.click();
  await tab.getByRole('option', { name: 'Admin' }).click();
  await tab.getByText('Picked admin').waitFor();
  const radius = await select.evaluate((element) => {
    for (let node = element; node; node = node.parentElement) {
      if (getComputedStyle(node).borderTopLeftRadius !== '0px') return true;
    }
    return false;
  });
  if (!radius) throw new Error('The select has no styles');
}

async function usePlayerCard(tab) {
  await tab.getByRole('button', { name: 'Play' }).click();
  await tab.getByRole('button', { name: 'Pause' }).waitFor();
  const radius = await tab.locator('.mk-player-card-panel').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  if (radius === '0px') throw new Error('PlayerCard has no styles');
}

const playerPeaks = '[0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3]';
const playerCover = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%23c60'/%3E%3C/svg%3E";

const apps = {
  react: {
    add: ['select'],
    dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
    devDependencies: { ...vite, '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' },
    files: {
      'index.html': page('<div id="root"></div><script type="module" src="/src/main.tsx"></script>'),
      'tsconfig.json': tsconfig({ jsx: 'react-jsx' }),
      'src/main.tsx': `import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MonokProvider, Select } from '@monok-ui/react';
import '@monok-ui/react/styles.css';

const roles = ${roles};
function App() {
  const [role, setRole] = useState('viewer');
  return (
    <MonokProvider>
      <Select label="Role" items={roles} value={role} onValueChange={setRole} />
      <p>Picked {role}</p>
    </MonokProvider>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
`,
    },
    build: 'npx tsc && npx vite build',
    output: 'dist',
    use: useSelect,
  },
  vue: {
    add: ['select'],
    dependencies: { vue: '^3.5.0' },
    devDependencies: { ...vite, '@vitejs/plugin-vue': '^6.0.0', 'vue-tsc': '^3.0.0' },
    files: {
      'index.html': page('<div id="app"></div><script type="module" src="/src/main.ts"></script>'),
      'vite.config.mjs': "import vue from '@vitejs/plugin-vue';\nexport default { plugins: [vue()] };\n",
      'tsconfig.json': tsconfig({}),
      'src/main.ts': `import { createApp, h } from 'vue';
import { MonokProvider } from '@monok-ui/vue';
import '@monok-ui/vue/styles.css';
import App from './App.vue';

createApp({ render: () => h(MonokProvider, null, () => h(App)) }).mount('#app');
`,
      'src/App.vue': `<script setup lang="ts">
import { ref } from 'vue';
import { MkSelect } from '@monok-ui/vue';

const role = ref('viewer');
const roles = ${roles};
</script>

<template>
  <MkSelect v-model="role" label="Role" :items="roles" />
  <p>Picked {{ role }}</p>
</template>
`,
    },
    build: 'npx vue-tsc && npx vite build',
    output: 'dist',
    use: useSelect,
  },
  angular: {
    add: ['select'],
    dependencies: Object.fromEntries(
      ['common', 'compiler', 'core', 'forms', 'platform-browser'].map((name) => [`@angular/${name}`, '^19.2.0']).concat([['rxjs', '^7.8.0'], ['tslib', '^2.8.0'], ['zone.js', '~0.15.0']])
    ),
    devDependencies: { '@angular/build': '^19.2.0', '@angular/cli': '^19.2.0', '@angular/compiler-cli': '^19.2.0', typescript: '~5.8.3' },
    files: {
      'angular.json': JSON.stringify({
        version: 1,
        cli: { analytics: false },
        projects: {
          app: {
            projectType: 'application',
            root: '',
            sourceRoot: 'src',
            architect: {
              build: {
                builder: '@angular/build:application',
                options: {
                  outputPath: 'dist',
                  index: 'src/index.html',
                  browser: 'src/main.ts',
                  polyfills: ['zone.js'],
                  tsConfig: 'tsconfig.json',
                  styles: ['node_modules/@monok-ui/angular/dist/styles.css'],
                },
              },
            },
          },
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ES2022', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM'], strict: true, experimentalDecorators: true, importHelpers: true, types: [] },
        angularCompilerOptions: { strictTemplates: true },
        files: ['src/main.ts'],
      }),
      'src/index.html': page('<app-root></app-root>').replace('<head>', '<head><base href="/">'),
      'src/main.ts': `import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { MkSelectComponent, MonokProviderDirective } from '@monok-ui/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MkSelectComponent, MonokProviderDirective],
  template: \`
    <div monokProvider>
      <mk-select label="Role" [items]="roles" [value]="role()" (valueChange)="role.set($event)" />
      <p>Picked {{ role() }}</p>
    </div>
  \`,
})
class App {
  readonly role = signal('viewer');
  readonly roles = ${roles};
}
bootstrapApplication(App);
`,
    },
    build: 'npx ng build',
    output: 'dist/browser',
    use: useSelect,
  },
  'uni-app': {
    add: ['select'],
    from: 'uni-app',
    files: {
      'src/App.vue': `<script lang="ts">
export default {};
</script>

<style>
@import '@monok-ui/design-sculpted-solid/mp/core.wxss';
</style>
`,
      'src/pages/index/index.vue': `<template>
  <mk-provider>
    <mk-select v-model="role" label="Role" :items="roles" />
    <text>Picked {{ role }}</text>
  </mk-provider>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const role = ref('viewer');
const roles = ${roles};
</script>
`,
    },
    build: 'npm run build:h5',
    output: 'dist/build/h5',
    use: useSelect,
  },
  wc: {
    add: ['switch', '--framework', 'wc'],
    devDependencies: vite,
    files: {
      'index.html': page(`<main data-mk-design="solid" data-mk-preset="crisp" data-mk-mode="light">
  <mk-wc-switch aria-label="Quiet hours"><span data-part="thumb"></span></mk-wc-switch>
</main>
<script type="module">
  import '@monok-ui/wc/switch/register';
  import '@monok-ui/wc/styles.css';
</script>`),
    },
    build: 'npx vite build',
    output: 'dist',
    async use(tab) {
      await tab.getByRole('switch', { name: 'Quiet hours' }).click();
      await tab.getByRole('switch', { name: 'Quiet hours', checked: true }).waitFor();
    },
  },
  // The app with all twelve components that also runs on a phone. Here it only has to install and bundle.
  'react-native': { add: ['select'], from: 'native-app', build: 'npx expo export --platform android --platform ios' },
  'player-card-react': {
    add: ['player-card'],
    dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
    devDependencies: { ...vite, '@types/react': '^19.0.0', '@types/react-dom': '^19.0.0' },
    files: {
      'index.html': page('<div id="root"></div><script type="module" src="/src/main.tsx"></script>'),
      'tsconfig.json': tsconfig({ jsx: 'react-jsx' }),
      'src/main.tsx': `import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PlayerCard } from '@monok-ui/player-card/react';
import '@monok-ui/player-card/styles.css';

function App() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(20);
  return (
    <PlayerCard
      title="Night Drive"
      subtitle="Studio"
      cover={<img src="${playerCover}" alt="" />}
      playing={playing}
      onPlayingChange={setPlaying}
      position={position}
      duration={100}
      onSeek={setPosition}
      peaks={${playerPeaks}}
    />
  );
}
createRoot(document.getElementById('root')!).render(<App />);
`,
    },
    build: 'npx tsc && npx vite build',
    output: 'dist',
    use: usePlayerCard,
  },
  'player-card-vue': {
    add: ['player-card'],
    dependencies: { vue: '^3.5.0' },
    devDependencies: { ...vite, '@vitejs/plugin-vue': '^6.0.0', 'vue-tsc': '^3.0.0' },
    files: {
      'index.html': page('<div id="app"></div><script type="module" src="/src/main.ts"></script>'),
      'vite.config.mjs': "import vue from '@vitejs/plugin-vue';\nexport default { plugins: [vue()] };\n",
      'tsconfig.json': tsconfig({}),
      'src/main.ts': `import { createApp } from 'vue';
import '@monok-ui/player-card/styles.css';
import App from './App.vue';
createApp(App).mount('#app');
`,
      'src/App.vue': `<script setup lang="ts">
import { ref } from 'vue';
import { PlayerCard } from '@monok-ui/player-card/vue';
const playing = ref(false);
const position = ref(20);
</script>

<template>
  <PlayerCard
    title="Night Drive"
    subtitle="Studio"
    cover="${playerCover}"
    :playing="playing"
    :position="position"
    :duration="100"
    :peaks="${playerPeaks}"
    @update:playing="playing = $event"
    @seek="position = $event"
  />
</template>
`,
    },
    build: 'npx vue-tsc && npx vite build',
    output: 'dist',
    use: usePlayerCard,
  },
  'player-card-angular': {
    add: ['player-card'],
    dependencies: Object.fromEntries(
      ['common', 'compiler', 'core', 'forms', 'platform-browser'].map((name) => [`@angular/${name}`, '^19.2.0']).concat([['rxjs', '^7.8.0'], ['tslib', '^2.8.0'], ['zone.js', '~0.15.0']])
    ),
    devDependencies: { '@angular/build': '^19.2.0', '@angular/cli': '^19.2.0', '@angular/compiler-cli': '^19.2.0', typescript: '~5.8.3' },
    files: {
      'angular.json': JSON.stringify({
        version: 1,
        cli: { analytics: false },
        projects: {
          app: {
            projectType: 'application',
            root: '',
            sourceRoot: 'src',
            architect: {
              build: {
                builder: '@angular/build:application',
                options: {
                  outputPath: 'dist',
                  index: 'src/index.html',
                  browser: 'src/main.ts',
                  polyfills: ['zone.js'],
                  tsConfig: 'tsconfig.json',
                  styles: ['node_modules/@monok-ui/player-card/dist/styles.css'],
                },
              },
            },
          },
        },
      }),
      'tsconfig.json': JSON.stringify({
        compilerOptions: { target: 'ES2022', module: 'ES2022', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM'], strict: true, experimentalDecorators: true, importHelpers: true, types: [] },
        angularCompilerOptions: { strictTemplates: true },
        files: ['src/main.ts'],
      }),
      'src/index.html': page('<app-root></app-root>').replace('<head>', '<head><base href="/">'),
      'src/main.ts': `import { Component, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PlayerCard } from '@monok-ui/player-card/angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PlayerCard],
  template: \`
    <mk-player-card
      title="Night Drive"
      subtitle="Studio"
      cover="${playerCover}"
      [playing]="playing()"
      [position]="position()"
      [duration]="100"
      [peaks]="peaks"
      (playingChange)="playing.set($event)"
      (seek)="position.set($event)"
    />
  \`,
})
class App {
  readonly playing = signal(false);
  readonly position = signal(20);
  readonly peaks = ${playerPeaks};
}
bootstrapApplication(App);
`,
    },
    build: 'npx ng build',
    output: 'dist/browser',
    use: usePlayerCard,
  },
  'player-card-react-native': {
    add: ['player-card'],
    from: 'native-app',
    dependencies: { 'react-native-svg': '15.11.2' },
    files: {
      'App.js': `import React, { useState } from 'react';
import { View } from 'react-native';
import { PlayerCard } from '@monok-ui/player-card/react-native';

export default function App() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(20);
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
      <PlayerCard
        title="Night Drive"
        cover={<View style={{ flex: 1, backgroundColor: '#c60' }} />}
        playing={playing}
        onPlayingChange={setPlaying}
        position={position}
        duration={100}
        onSeek={setPosition}
        peaks={${playerPeaks}}
      />
    </View>
  );
}
`,
    },
    build: 'npx expo export --platform android --platform ios',
  },
};

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const serve = (folder) =>
  createServer((request, response) => {
    let file = path.join(folder, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
    if (!existsSync(file)) return void response.writeHead(404).end();
    if (statSync(file).isDirectory()) file = path.join(file, 'index.html');
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(response);
  });

const skipped = new Set(['node_modules', 'dist', 'tgz', 'package-lock.json']);
async function check(name, registry, browser) {
  const step = (what) => console.log(`      ${name}: ${what} (${Math.round((Date.now() - started) / 1000)}s)`);
  const { add, from, dependencies = {}, devDependencies = {}, files = {}, build, output, use } = apps[name];
  const app = path.join(work, name);
  mkdirSync(app);
  if (from) {
    cpSync(path.join(here, '..', from), app, { recursive: true, filter: (file) => !skipped.has(path.basename(file)) });
    if (Object.keys(dependencies).length > 0) {
      const pkgPath = path.join(app, 'package.json');
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      pkg.dependencies = { ...pkg.dependencies, ...dependencies };
      writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
    }
  } else writeFileSync(path.join(app, 'package.json'), JSON.stringify({ name: `${name}-app`, private: true, type: 'module', dependencies, devDependencies }, null, 2));
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(app, file)), { recursive: true });
    writeFileSync(path.join(app, file), content);
  }
  writeFileSync(path.join(app, '.npmrc'), `@monok-ui:registry=${registry}\n`);

  await run('npm install --no-audit --no-fund', app);
  step('app installed');
  // A cache of its own, because npx would reuse a build of the same version from an earlier run.
  const answer = await run(`npx --yes @monok-ui/cli add ${add.join(' ')}`, app, { npm_config_cache: path.join(work, 'cache', name) });
  if (!answer.includes('Use it:')) throw new Error(`The command did not say how to use the component:\n${answer}`);
  const installed = Object.keys(JSON.parse(readFileSync(path.join(app, 'package.json'), 'utf8')).dependencies ?? {});
  if (!installed.some((dependency) => dependency.startsWith('@monok-ui/'))) throw new Error('Nothing was installed');
  step('component added');
  await run(build, app);
  step('built');
  if (!use) return;

  const server = serve(path.join(app, output));
  const tab = await browser.newPage();
  tab.setDefaultTimeout(10_000);
  const errors = [];
  tab.on('pageerror', (error) => errors.push(error.message));
  await tab.goto(`http://127.0.0.1:${await listen(server)}/`);
  await use(tab);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  await tab.close();
  server.close();
}

/** An agent starts the MCP server the same way, outside this repository. */
async function checkMcp(registry) {
  const app = path.join(work, 'mcp');
  mkdirSync(app);
  // Without a package.json, npm takes a parent folder as the project and skips this .npmrc.
  writeFileSync(path.join(app, 'package.json'), '{ "private": true }');
  writeFileSync(path.join(app, '.npmrc'), `@monok-ui:registry=${registry}\n`);
  const call = { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'search_components', arguments: { query: 'select' } } };
  writeFileSync(path.join(app, 'request.json'), `${JSON.stringify(call)}\n`);
  const answer = await run('npx --yes @monok-ui/mcp < request.json', app, { npm_config_cache: path.join(work, 'cache', 'mcp') });
  if (!answer.includes('@monok/solid-select')) throw new Error(`Unexpected answer: ${answer.slice(0, 500)}`);
}

const started = Date.now();
const wanted = process.argv[2]?.split(',') ?? [...Object.keys(apps), 'mcp'];
let failed = 0;
let registry;
let browser;
try {
  [registry, browser] = await Promise.all([startRegistry(), chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })]);
  // Its own npm settings, so that no real account can be involved.
  const settings = path.join(work, 'publish.npmrc');
  writeFileSync(settings, `registry=${registry.url}\n${registry.url.replace('http:', '')}:_authToken=local\n`);
  await run(`pnpm -r publish --no-git-checks --registry ${registry.url}`, root, { npm_config_userconfig: settings });
  console.log(`published after ${Math.round((Date.now() - started) / 1000)}s`);
  await Promise.all(
    wanted.map(async (name) => {
      try {
        await (name === 'mcp' ? checkMcp(registry.url) : check(name, registry.url, browser));
        console.log(`pass  ${name} (${Math.round((Date.now() - started) / 1000)}s)`);
      } catch (error) {
        failed += 1;
        console.log(`FAIL  ${name}: ${error.message}`);
      }
    })
  );
} catch (error) {
  failed += 1;
  console.log(`FAIL  ${error.message}`);
} finally {
  await browser?.close();
  await registry?.stop();
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
}
console.log(failed ? `${failed} failed` : `${wanted.length} passed`);
process.exit(failed ? 1 : 0);
