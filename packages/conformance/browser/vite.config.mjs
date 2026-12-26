import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

/** Serves one harness per platform, against the built packages: the same files that get published. */
export default {
  root: path('.'),
  cacheDir: path('../node_modules/.cache/vite-browser'),
  plugins: [vue()],
  esbuild: { jsx: 'automatic' },
  resolve: {
    dedupe: ['react', 'react-dom', 'vue', '@angular/core', '@angular/common', '@angular/forms'],
  },
  server: { host: '127.0.0.1', port: 4188, strictPort: true, fs: { allow: [path('../../..')] } },
};
