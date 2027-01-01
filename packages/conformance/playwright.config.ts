import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const worksDir = path.join(here, 'browser/works');

/** Web platforms run the same acceptance suite. React Native has no keyboard model, so it has its own. */
const suites = {
  react: /(components|tab-bars)\.spec\.ts/,
  vue: /(components|tab-bars)\.spec\.ts/,
  angular: /(components|tab-bars)\.spec\.ts/,
  'react-native': /native[\w-]*\.spec\.ts/,
  wc: 'elements.spec.ts',
};
/** Set `MONOK_TEST_PORT` to run the suite in two checkouts at once. It takes this port and the next. */
const port = Number(process.env.MONOK_TEST_PORT ?? 4188);
/** The uni-app project is built by its own tools, then served as files. */
const uniOrigin = `http://127.0.0.1:${port + 1}`;
const origin = `http://127.0.0.1:${port}`;

/**
 * `ENGINE=firefox` or `ENGINE=webkit` runs the web platforms in that browser. WebKit is the engine
 * inside Safari. React Native and uni-app stay on Chromium, where they only stand in for a device.
 */
const engine = process.env.ENGINE ?? 'chromium';
const desktop = { chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[engine];
if (!desktop) throw new Error(`Unknown ENGINE "${engine}". Use chromium, firefox or webkit.`);
const onChromium = engine === 'chromium';
const tested = Object.entries(suites).filter(([name]) => onChromium || name !== 'react-native');

/** Auto-discovers per-work test folders under `browser/works/<name>/` so parallel agents avoid shared config edits. */
function discoverWorkProjects() {
  if (!fs.existsSync(worksDir)) return [];
  const projects = [];
  for (const entry of fs.readdirSync(worksDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(worksDir, entry.name);
    const files = fs.readdirSync(dir);
    const specs = files.filter((f) => f.endsWith('.spec.ts'));
    const nativeSpec = specs.find((f) => f.startsWith('native'));
    const webSpec = specs.find((f) => !f.startsWith('native'));
    if (webSpec) {
      for (const platform of ['react', 'vue', 'angular'] as const) {
        if (!files.includes(`${platform}.html`)) continue;
        projects.push({
          name: `works-${entry.name}-${platform}`,
          testMatch: `works/${entry.name}/${webSpec}`,
          use: { baseURL: `${origin}/works/${entry.name}/${platform}.html` },
        });
      }
    }
    if (onChromium && nativeSpec && files.includes('react-native.html')) {
      projects.push({
        name: `works-${entry.name}-react-native`,
        testMatch: `works/${entry.name}/${nativeSpec}`,
        use: { baseURL: `${origin}/works/${entry.name}/react-native.html` },
      });
    }
  }
  return projects;
}

export default defineConfig({
  testDir: 'browser',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 15_000,
  expect: { timeout: 3_000 },
  reporter: 'line',
  outputDir: `node_modules/.cache/playwright-${engine}`,
  use: {
    ...devices[desktop],
    // Local runs use the installed Chrome. CI installs Playwright's own Chromium.
    channel: process.env.CI || !onChromium ? undefined : 'chrome',
    viewport: { width: 1000, height: 700 },
  },
  projects: [
    ...tested.map(([name, testMatch]) => ({
      name,
      testMatch,
      testIgnore: /works[\\/]/,
      use: { baseURL: `${origin}/${name}/` },
    })),
    ...discoverWorkProjects(),
    ...(onChromium
      ? [
          {
            name: 'uni-app',
            testMatch: /uni-app[\w-]*\.spec\.ts/,
            use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' as const, baseURL: uniOrigin },
          },
        ]
      : []),
  ],
  webServer: [
    {
      command: 'pnpm exec vite --config browser/vite.config.mjs',
      url: `${origin}/react/`,
      reuseExistingServer: !process.env.CI,
    },
    ...(onChromium
      ? [{ command: 'node uni-app/serve.mjs', url: uniOrigin, reuseExistingServer: !process.env.CI }]
      : []),
  ],
});
