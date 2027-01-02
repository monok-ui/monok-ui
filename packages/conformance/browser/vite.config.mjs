import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vue from '@vitejs/plugin-vue';
import { angularLinkerPlugin } from './angular-linker-plugin.mjs';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));
const req = createRequire(import.meta.url);
const rnSvgWeb = req.resolve('react-native-svg/lib/module/ReactNativeSVG.web.js', {
  paths: [path('../../../components/player-card')],
});

const stylePkg = '@monok-ui/sculpted-solid';

/** Serves one harness per platform against the Sculpted Solid style work package. */
export default {
  root: path('.'),
  cacheDir: path('../node_modules/.cache/vite-browser'),
  plugins: [angularLinkerPlugin(), vue()],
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
      'react-native': 'react-native-web',
      'react-native-svg': rnSvgWeb,
    },
    extensions: ['.web.mjs', '.web.js', '.web.mts', '.web.ts', '.web.jsx', '.web.tsx', '.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json'],
    dedupe: ['react', 'react-dom', 'vue', '@angular/core', '@angular/common', '@angular/forms'],
  },
  server: { host: '127.0.0.1', port: Number(process.env.MONOK_TEST_PORT ?? 4188), strictPort: true, fs: { allow: [path('../../..')] } },
};
