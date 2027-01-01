import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const distDir = path.join(pkgDir, 'dist');
const solidDistDir = path.resolve(pkgDir, '../../design-packs/sculpted-solid/dist');

fs.mkdirSync(distDir, { recursive: true });
fs.copyFileSync(path.join(solidDistDir, 'index.css'), path.join(distDir, 'monok.css'));

console.log('[styles] Copied official Sculpted Solid CSS artifact (ADR-001).');
