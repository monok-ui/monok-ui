import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Compiles the documentation's examples with each platform's own compiler, against the built
 * packages. The examples live in `src/examples/<component>/<example>/<platform>.<ext>`.
 *
 *   node check.mjs [examples folder] [--platform=vue,angular] [--component=button,select]
 *
 * Without a folder, the docs repository is expected next to this one.
 */
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, '../../..');
const args = process.argv.slice(2);
const listed = (flag) =>
  new Set(args.filter((arg) => arg.startsWith(`--${flag}=`)).flatMap((arg) => arg.slice(flag.length + 3).split(',')).filter(Boolean));
const wanted = listed('platform');
const components = listed('component');
const folderArg = args.find((arg) => !arg.startsWith('--'));
const source = path.resolve(folderArg ?? path.join(root, '../monok-ui-docs/src/examples'));
if (!existsSync(source)) {
  console.error(`No examples at ${source}`);
  process.exit(1);
}
const runs = (platform) => wanted.size === 0 || wanted.has(platform);
// Inside this package, so every compiler finds the packages and their types.
mkdirSync(path.join(here, '.work'), { recursive: true });
const work = mkdtempSync(path.join(here, '.work', 'run-'));

/** Every example file: `{ component, example, file }`. */
const files = readdirSync(source)
  .filter((component) => components.size === 0 || components.has(component))
  .flatMap((component) =>
    readdirSync(path.join(source, component)).flatMap((example) =>
      readdirSync(path.join(source, component, example)).map((file) => ({ component, example, file }))
    )
  );
const problems = [];
/** Copies every `<platform>` file into one folder, named `<component>--<example>`. */
const take = (name) => {
  const picked = files.filter(({ file }) => file === name);
  const folder = path.join(work, name.replace(/\.\w+$/, ''));
  mkdirSync(folder, { recursive: true });
  for (const { component, example } of picked) {
    cpSync(path.join(source, component, example, name), path.join(folder, `${component}--${example}${path.extname(name)}`));
  }
  return { folder, count: picked.length };
};
const config = (folder, value) =>
  writeFileSync(path.join(folder, 'tsconfig.json'), JSON.stringify(value, null, 2));
const run = (label, command, cwd) =>
  new Promise((resolve) => {
    const child = spawn(command, { cwd, shell: true });
    let output = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (output += chunk));
    child.on('close', (code) => {
      if (code !== 0) problems.push(`${label}\n${output.trim()}`);
      resolve();
    });
  });

const base = path.join(root, 'tsconfig.base.json').replaceAll('\\', '/');
/**
 * Libraries only the documentation uses, such as form libraries, come from its own node_modules.
 * Packages this repository provides keep resolving here, so the packages under test stay the built ones.
 */
const docs = path.resolve(source, '../..');
const paths = {};
if (existsSync(path.join(docs, 'package.json'))) {
  const manifest = JSON.parse(readFileSync(path.join(docs, 'package.json'), 'utf8'));
  const levels = [here, path.join(root, 'packages/conformance'), root].map((dir) => path.join(dir, 'node_modules'));
  for (const name of Object.keys(manifest.dependencies ?? {})) {
    const theirs = path.join(docs, 'node_modules', name);
    if (levels.some((dir) => existsSync(path.join(dir, name))) || !existsSync(theirs)) continue;
    paths[name] = [theirs.replaceAll('\\', '/')];
    paths[`${name}/*`] = [`${theirs.replaceAll('\\', '/')}/*`];
  }
}
const bin = (name) => `"${path.join(root, name)}"`;
const counts = {};
const jobs = [];
if (runs('vue')) {
  const vue = take('vue.vue');
  counts.Vue = vue.count;
  config(vue.folder, { extends: base, compilerOptions: { noEmit: true, types: [], paths }, include: ['*.vue'] });
  jobs.push(run('Vue', `${bin('packages/conformance/node_modules/.bin/vue-tsc')} -p tsconfig.json`, vue.folder));
}
if (runs('angular')) {
  const angular = take('angular.ts');
  counts.Angular = angular.count;
  config(angular.folder, {
    extends: base,
    compilerOptions: { outDir: './out', experimentalDecorators: true, useDefineForClassFields: false, types: [], paths },
    angularCompilerOptions: { strictTemplates: true },
    include: ['*.ts'],
  });
  jobs.push(run('Angular', `${bin('packages/angular/node_modules/.bin/ngc')} -p tsconfig.json`, angular.folder));
}
if (runs('react-native')) {
  const native = take('react-native.tsx');
  counts['React Native'] = native.count;
  writeFileSync(path.join(native.folder, 'env.d.ts'), "declare module 'react-native';\n");
  config(native.folder, { extends: base, compilerOptions: { noEmit: true, jsx: 'react-jsx', types: [], paths }, include: ['*.tsx', '*.d.ts'] });
  jobs.push(run('React Native', `${bin('node_modules/.bin/tsc')} -p tsconfig.json`, native.folder));
}
await Promise.all(jobs);

// uni-app: compile the templates and make sure every component, prop and event exists.
if (runs('uni-app')) {
  const { parse, compileScript, compileTemplate } = await import('vue/compiler-sfc');
  const sfc = path.join(root, 'packages/mp/sfc');
  const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
  counts['uni-app'] = 0;
  for (const { component, example, file } of files.filter((entry) => entry.file === 'uni-app.vue')) {
    counts['uni-app'] += 1;
    const label = `uni-app ${component}/${example}`;
    const { descriptor, errors } = parse(readFileSync(path.join(source, component, example, file), 'utf8'));
    if (errors.length > 0) problems.push(`${label}: ${errors[0].message}`);
    const { bindings } = compileScript(descriptor, { id: `${component}-${example}` });
    const result = compileTemplate({
      source: descriptor.template.content,
      filename: file,
      id: `${component}-${example}`,
      compilerOptions: { bindingMetadata: bindings },
    });
    for (const error of result.errors) problems.push(`${label}: ${error.message ?? error}`);
    const visit = (node) => {
      if (node.type === 1 && node.tag.startsWith('mk-')) {
        const target = path.join(sfc, `${node.tag}.vue`);
        if (!existsSync(target)) problems.push(`${label}: <${node.tag}> does not exist`);
        else {
          const text = readFileSync(target, 'utf8');
          for (const attribute of node.props) {
            const isEvent = attribute.type === 7 && attribute.name === 'on';
            const isModel = attribute.type === 7 && attribute.name === 'model';
            if (attribute.type === 7 && !isEvent && !isModel && attribute.name !== 'bind') continue;
            const name = attribute.type === 6 ? attribute.name : attribute.arg?.content ?? 'modelValue';
            if (attribute.type === 6 && /^(class|style|id)$/.test(name)) continue;
            const known = isEvent
              ? text.includes(`'${name}'`)
              : new RegExp(`\\b${camel(name)}\\??:`).test(text);
            if (!known) problems.push(`${label}: <${node.tag}> has no ${isEvent ? 'event' : 'prop'} "${name}"`);
          }
        }
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(descriptor.template.ast);
  }
}

// HTML: the elements must be registered by the paths the example imports.
if (runs('wc')) {
  const elements = JSON.parse(readFileSync(path.join(root, 'packages/wc/package.json'), 'utf8')).exports;
  const html = files.filter((entry) => entry.file === 'wc.html');
  counts.HTML = html.length;
  for (const { component, example, file } of html) {
    const text = readFileSync(path.join(source, component, example, file), 'utf8');
    const entries = [...text.matchAll(/import '@monok-ui\/wc(\/[^']+)'/g)].map(([, entry]) => entry);
    if (entries.length === 0 && text.includes('<mk-wc-')) problems.push(`HTML ${component}/${example}: uses an element without importing it`);
    for (const entry of entries) if (!elements[`.${entry}`]) problems.push(`HTML ${component}/${example}: missing import ${entry}`);
  }
}

rmSync(work, { recursive: true, force: true });
if (problems.length > 0) {
  console.error(problems.join('\n\n'));
  process.exit(1);
}
console.log(`Compiled examples: ${Object.entries(counts).map(([name, count]) => `${count} ${name}`).join(', ')}.`);
