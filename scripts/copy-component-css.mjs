import { copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Ships the component stylesheet inside the package that runs this, as `dist/styles.css`. */
const source = new URL('../design-packs/sculpted-solid/dist/core.css', import.meta.url);
copyFileSync(fileURLToPath(source), path.resolve('dist/styles.css'));
