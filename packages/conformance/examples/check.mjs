import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Compiles the documentation's platform examples with each platform's own compiler, against the
 * built packages. Pass the examples folder, or keep the docs repository next to this one.
 */
const here = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(here, '../../..');
const source = path.resolve(process.argv[2] ?? path.join(root, '../monok-ui-docs/src/examples'));
if (!existsSync(source)) {
  console.error(`No examples at ${source}`);
  process.exit(1);
}
const work = path.join(here, '.work');
rmSync(work, { recursive: true, force: true });

const files = readdirSync(source).flatMap((component) =>
  readdirSync(path.join(source, component)).map((file) => ({ component, file }))
);
const problems = [];
const take = (name) => {
  const picked = files.filter(({ file }) => file === name);
  const folder = path.join(work, name.replace(/\.\w+$/, ''));
  mkdirSync(folder, { recursive: true });
  for (const { component } of picked) {
    cpSync(path.join(source, component, name), path.join(folder, `${component}${path.extname(name)}`));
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
const vue = take('vue.vue');
config(vue.folder, { extends: base, compilerOptions: { noEmit: true, types: [] }, include: ['*.vue'] });
const angular = take('angular.ts');
config(angular.folder, {
  extends: base,
  compilerOptions: { outDir: './out', experimentalDecorators: true, useDefineForClassFields: false, types: [] },
  angularCompilerOptions: { strictTemplates: true },
  include: ['*.ts'],
});
const native = take('react-native.tsx');
writeFileSync(path.join(native.folder, 'env.d.ts'), "declare module 'react-native';\n");
config(native.folder, { extends: base, compilerOptions: { noEmit: true, jsx: 'react-jsx', types: [] }, include: ['*.tsx', '*.d.ts'] });

const bin = (name) => `"${path.join(root, name)}"`;
await Promise.all([
  run('Vue', `${bin('packages/conformance/node_modules/.bin/vue-tsc')} -p tsconfig.json`, vue.folder),
  run('Angular', `${bin('packages/angular/node_modules/.bin/ngc')} -p tsconfig.json`, angular.folder),
  run('React Native', `${bin('node_modules/.bin/tsc')} -p tsconfig.json`, native.folder),
]);

// uni-app: compile the templates and make sure every component and attribute exists.
const { parse, compileScript, compileTemplate } = await import('vue/compiler-sfc');
const sfc = path.join(root, 'packages/mp/sfc');
const camel = (name) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
let uni = 0;
for (const { component, file } of files.filter((entry) => entry.file === 'uni-app.vue')) {
  uni += 1;
  const label = `uni-app ${component}`;
  const { descriptor, errors } = parse(readFileSync(path.join(source, component, file), 'utf8'));
  if (errors.length > 0) problems.push(`${label}: ${errors[0].message}`);
  const { bindings } = compileScript(descriptor, { id: component });
  const result = compileTemplate({
    source: descriptor.template.content,
    filename: file,
    id: component,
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

// HTML: the elements must be registered by the path the example imports.
const elements = JSON.parse(readFileSync(path.join(root, 'packages/wc/package.json'), 'utf8')).exports;
const html = files.filter((entry) => entry.file === 'wc.html');
for (const { component, file } of html) {
  const text = readFileSync(path.join(source, component, file), 'utf8');
  const [, entry] = /import '@monok-ui\/wc(\/[^']+)'/.exec(text) ?? [];
  if (!entry || !elements[`.${entry}`]) problems.push(`HTML ${component}: missing import ${entry}`);
}

rmSync(work, { recursive: true, force: true });
if (problems.length > 0) {
  console.error(problems.join('\n\n'));
  process.exit(1);
}
console.log(
  `Compiled examples: ${vue.count} Vue, ${angular.count} Angular, ${native.count} React Native, ${uni} uni-app, ${html.length} HTML.`
);
