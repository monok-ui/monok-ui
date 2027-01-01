import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vue from '@vitejs/plugin-vue';
import { angularLinkerPlugin } from './angular-linker-plugin.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const req = createRequire(import.meta.url);
const rnSvgWeb = req.resolve('react-native-svg/lib/module/ReactNativeSVG.web.js', {
  paths: [path('../../../components/player-card')],
});

const design = process.env.MONOK_DESIGN === 'glass' ? 'glass' : 'solid';
const stylePkg = design === 'glass' ? '@monok-ui/liquid-glass' : '@monok-ui/sculpted-solid';
const motionId = '\0monok-style-motion';

/** Rewrites Angular selectors/directives in the shared browser harness when running Liquid Glass. */
function monokStylePlugin() {
  return {
    name: 'monok-style-select',
    enforce: 'pre',
    resolveId(id) {
      if (id === '@monok-style/motion' && design !== 'glass') return motionId;
      return null;
    },
    load(id) {
      if (id === motionId) return 'export function enableGlassMotion() {}';
      return null;
    },
    transform(code, id) {
      if (design !== 'glass' || !id.includes('/browser/angular/main.ts')) return null;
      return code
        .replaceAll('mk-solid-', 'mk-glass-')
        .replaceAll('mkSolid', 'mkGlass');
    },
  };
}

/** Serves one harness per platform against the selected style work package (`MONOK_DESIGN=solid|glass`). */
export default {
  root: path('.'),
  cacheDir: path('../node_modules/.cache/vite-browser'),
  plugins: [monokStylePlugin(), angularLinkerPlugin(), vue()],
  esbuild: { jsx: 'automatic' },
  optimizeDeps: {
    include: ['react-native-svg'],
    exclude: ['@lucide/angular'],
    esbuildOptions: {
      resolveExtensions: ['.web.mjs', '.web.js', '.web.mts', '.web.ts', '.web.jsx', '.web.tsx', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
    },
  },
  resolve: {
    alias: {
      '@monok-style/react': `${stylePkg}/react`,
      '@monok-style/vue': `${stylePkg}/vue`,
      '@monok-style/angular': `${stylePkg}/angular`,
      '@monok-style/react-native': `${stylePkg}/react-native`,
      '@monok-style/styles.css': `${stylePkg}/styles.css`,
      ...(design === 'glass' ? { '@monok-style/motion': `${stylePkg}/motion` } : {}),
      'react-native': 'react-native-web',
      'react-native-svg': rnSvgWeb,
    },
    extensions: ['.web.mjs', '.web.js', '.web.mts', '.web.ts', '.web.jsx', '.web.tsx', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
    dedupe: ['react', 'react-dom', 'vue', '@angular/core', '@angular/common', '@angular/forms'],
  },
  server: { host: '127.0.0.1', port: Number(process.env.MONOK_TEST_PORT ?? 4188), strictPort: true, fs: { allow: [path('../../..')] } },
};
