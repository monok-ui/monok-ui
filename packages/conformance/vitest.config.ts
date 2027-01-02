import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'conformance',
          environment: 'happy-dom',
          globals: false,
          include: ['src/**/*.test.ts'],
          exclude: ['src/liquid-glass/**', 'src/cozy-island/**'],
        },
      },
      {
        // Ported from Glisse together with the style. Its tests need jsdom.
        resolve: { dedupe: ['react', 'react-dom'] },
        esbuild: { jsx: 'automatic' },
        test: {
          name: 'liquid-glass',
          environment: 'jsdom',
          globals: false,
          include: ['src/liquid-glass/**/*.test.{ts,tsx}'],
          setupFiles: ['src/liquid-glass/setup.ts'],
        },
      },
      {
        // Ported from animal-island-ui together with the style. Testing Library cleans up by itself with globals.
        resolve: { dedupe: ['react', 'react-dom'] },
        esbuild: { jsx: 'automatic' },
        test: {
          name: 'cozy-island',
          environment: 'jsdom',
          globals: true,
          include: ['src/cozy-island/**/*.test.{ts,tsx}'],
          setupFiles: ['src/cozy-island/setup.ts'],
        },
      },
    ],
  },
});
