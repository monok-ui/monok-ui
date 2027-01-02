import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const worksDir = path.join(here, 'browser/works');

/** Set `MONOK_TEST_PORT` to run the suite in two checkouts at once. */
const port = Number(process.env.MONOK_TEST_PORT ?? 4188);
const origin = `http://127.0.0.1:${port}`;

/**
 * `ENGINE=firefox` or `ENGINE=webkit` runs the web platforms in that browser. WebKit is the engine
 * inside Safari. React Native stays on Chromium, where it only stands in for a device.
 */
const engine = process.env.ENGINE ?? 'chromium';
const desktop = { chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[engine];
if (!desktop) throw new Error(`Unknown ENGINE "${engine}". Use chromium, firefox or webkit.`);
const onChromium = engine === 'chromium';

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
      for (const file of files.filter((f) => f.endsWith('.html') && !/^(react|vue|angular|react-native)\.html$/.test(f))) {
        projects.push({
          name: `works-${entry.name}-${file.replace(/\.html$/, '')}`,
          testMatch: `works/${entry.name}/${webSpec}`,
          use: { baseURL: `${origin}/works/${entry.name}/${file}` },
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
  projects: discoverWorkProjects(),
  webServer: [
    {
      command: 'pnpm exec vite --config browser/vite.config.mjs',
      url: `${origin}/works/player-card/react.html`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
