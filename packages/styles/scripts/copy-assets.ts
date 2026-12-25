import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkgDir = path.resolve(__dirname, '..');
const distDir = path.join(pkgDir, 'dist');
const solidDistDir = path.resolve(pkgDir, '../../design-packs/sculpted-solid/dist');

fs.mkdirSync(path.join(distDir, 'mp'), { recursive: true });
fs.copyFileSync(path.join(solidDistDir, 'index.css'), path.join(distDir, 'monok.css'));
fs.copyFileSync(path.join(solidDistDir, 'mp', 'index.wxss'), path.join(distDir, 'mp', 'monok.wxss'));

console.log('[styles] Copied official Sculpted Solid CSS & WXSS artifacts (ADR-001).');
