import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@monok-ui/registry-schema': path.resolve(dir, '../registry-schema/src/index.ts'),
    },
  },
  test: {
    environment: 'node',
    globals: false,
  },
});
