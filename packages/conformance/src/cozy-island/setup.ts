import '@testing-library/jest-dom/vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// As an app imports it: the built stylesheet, which `pnpm run build` writes. Tests of the server have no document.
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = readFileSync(resolve(import.meta.dirname, '../../../../styles/cozy-island/dist/styles.css'), 'utf8');
  document.head.prepend(style);
}
