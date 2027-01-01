import fs from 'node:fs';
import path from 'node:path';
import { MOVING_COMPONENTS, STYLES, type StyleConfig } from './config.js';

interface LegacyManifest {
  id: string;
  name: string;
  ai: {
    summary: string;
    useWhen: string[];
    avoidWhen: string[];
    composition?: string[];
  };
}

interface WorkComponentImport {
  package: string;
  export: string;
  subpath: string;
  styles?: string;
}

interface WorkComponentEntry {
  name: string;
  ai: {
    summary: string;
    useWhen: string[];
    avoidWhen: string[];
    composition?: string[];
  };
  imports: Partial<Record<'react' | 'vue' | 'angular' | 'react-native', WorkComponentImport>>;
}

const toPascal = (kebab: string): string =>
  kebab
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

/** Extra named exports to re-export alongside a component from its subpath entry file. */
const EXTRA_EXPORTS: Record<string, string[]> = {
  list: ['ListItem'],
  'message-list': ['Message'],
  'navigation-bar': ['BackButton'],
  toast: ['Toaster', 'ToastViewport', 'useToastQueue', 'toast'],
  tooltip: ['TooltipDirective', 'TooltipPanel'],
};

/** Preferred primary export name when a component does not export its exact PascalCase name. */
const PRIMARY_EXPORT_OVERRIDES: Record<string, Partial<Record<'react' | 'vue' | 'angular' | 'react-native', string>>> = {
  toast: { react: 'Toaster', vue: 'Toaster', angular: 'Toaster', 'react-native': 'Toaster' },
  tooltip: { angular: 'TooltipDirective' },
};

/** Scans a framework source folder and builds exportName -> { file, types } maps. */
function scanExports(fwDir: string): {
  values: Map<string, string>;
  typesByFile: Map<string, string[]>;
} {
  const values = new Map<string, string>();
  const typesByFile = new Map<string, string[]>();
  const files = fs
    .readdirSync(fwDir)
    .filter((f) => /\.(ts|tsx)$/.test(f) && f !== 'index.ts')
    .sort();

  for (const f of files) {
    const raw = fs.readFileSync(path.join(fwDir, f), 'utf8');
    for (const m of raw.matchAll(/^export\s+(?:declare\s+)?(?:function|const|class|abstract class)\s+([A-Za-z0-9_]+)/gm)) {
      if (!values.has(m[1]!)) values.set(m[1]!, f);
    }
    const types: string[] = [];
    for (const m of raw.matchAll(/^export\s+(?:interface|type)\s+([A-Za-z0-9_]+)/gm)) {
      types.push(m[1]!);
    }
    typesByFile.set(f, types);
  }
  return { values, typesByFile };
}

function buildEntryFiles(style: StyleConfig, outDir: string): Record<string, Partial<Record<'react' | 'vue' | 'angular' | 'react-native', { exportName: string; file: string }>>> {
  const result: Record<string, Partial<Record<'react' | 'vue' | 'angular' | 'react-native', { exportName: string; file: string }>>> = {};
  for (const comp of MOVING_COMPONENTS) result[comp] = {};

  for (const fw of ['react', 'vue', 'angular', 'react-native'] as const) {
    const fwDir = path.join(outDir, 'src', fw);
    const { values, typesByFile } = scanExports(fwDir);

    for (const comp of MOVING_COMPONENTS) {
      const pascal = toPascal(comp);
      const exportName = PRIMARY_EXPORT_OVERRIDES[comp]?.[fw] ?? pascal;
      const sourceFile = values.get(exportName);
      if (!sourceFile) continue; // e.g., hover-card on react-native

      const targetExt = sourceFile.endsWith('.tsx') ? '.tsx' : '.ts';
      const entryFile = `${comp}${targetExt}`;
      const entryBaseTs = `${comp}.ts`;
      const entryBaseTsx = `${comp}.tsx`;
      const alreadyExists =
        fs.existsSync(path.join(fwDir, entryBaseTs)) || fs.existsSync(path.join(fwDir, entryBaseTsx));

      const actualFile = fs.existsSync(path.join(fwDir, entryBaseTs))
        ? entryBaseTs
        : fs.existsSync(path.join(fwDir, entryBaseTsx))
          ? entryBaseTsx
          : entryFile;

      // For grouped files (vue, angular, react-native), write a small re-export entry file per component
      if (fw !== 'react' && !alreadyExists) {
        const valueNames = new Set<string>([exportName]);
        for (const extra of EXTRA_EXPORTS[comp] ?? []) {
          if (values.get(extra) === sourceFile) valueNames.add(extra);
        }
        const fromSpecifier = `./${sourceFile.replace(/\.tsx?$/, '.js')}`;
        const fileTypes = typesByFile.get(sourceFile) ?? [];
        const relatedTypes = fileTypes.filter(
          (t) => t === `${pascal}Props` || t === `${pascal}Item` || t === `${pascal}Option` || t.startsWith(pascal)
        );
        const exportsList = [
          ...[...valueNames].sort(),
          ...relatedTypes.filter((t) => !valueNames.has(t)).map((t) => `type ${t}`),
        ];
        // Special case: toast also re-exports `toast` from @monok-ui/dom if present in sourceFile
        const rawSource = fs.readFileSync(path.join(fwDir, sourceFile), 'utf8');
        const lines: string[] = [];
        if (exportsList.length > 0) {
          lines.push(`export { ${exportsList.join(', ')} } from '${fromSpecifier}';`);
        }
        if (comp === 'toast' && /export \{[^}]*\btoast\b[^}]*\} from '@monok-ui\/dom';/.test(rawSource)) {
          lines.push(`export { toast } from '@monok-ui/dom';`);
        }
        fs.writeFileSync(path.join(fwDir, entryFile), `${lines.join('\n')}\n`, 'utf8');
      }

      result[comp]![fw] = { exportName, file: actualFile };
    }
  }
  return result;
}

function buildManifest(rootDir: string, style: StyleConfig, outDir: string): void {
  const pkg = JSON.parse(fs.readFileSync(path.join(outDir, 'package.json'), 'utf8')) as {
    name: string;
    version: string;
    dependencies?: Record<string, string>;
  };

  const entryMap = buildEntryFiles(style, outDir);
  const manifestsDir = path.join(rootDir, 'registry/manifests');
  const components: WorkComponentEntry[] = [];

  for (const comp of MOVING_COMPONENTS) {
    const legacyPath = [
      path.join(manifestsDir, `solid-${comp}.manifest.json`),
      path.join(manifestsDir, `${comp}.manifest.json`),
    ].find((p) => fs.existsSync(p));
    if (!legacyPath) {
      throw new Error(`Missing legacy manifest for ${comp}`);
    }
    const legacy = JSON.parse(fs.readFileSync(legacyPath, 'utf8')) as LegacyManifest;
    const pascal = toPascal(comp);
    const imports: WorkComponentEntry['imports'] = {};

    for (const fw of ['react', 'vue', 'angular', 'react-native'] as const) {
      const info = entryMap[comp]?.[fw];
      if (!info) continue;
      const entry: WorkComponentImport = {
        package: pkg.name,
        export: info.exportName,
        subpath: `./${fw}/${comp}`,
      };
      if (fw !== 'react-native') {
        entry.styles = `${pkg.name}/styles.css`;
      }
      imports[fw] = entry;
    }

    components.push({
      name: pascal,
      ai: {
        summary: legacy.ai.summary,
        useWhen: legacy.ai.useWhen,
        avoidWhen: legacy.ai.avoidWhen,
        ...(legacy.ai.composition ? { composition: legacy.ai.composition } : {}),
      },
      imports,
    });
  }

  const runtimeDeps: Record<string, string> = {};
  for (const [k, v] of Object.entries(pkg.dependencies ?? {})) {
    if (!v.startsWith('workspace:')) runtimeDeps[k] = v;
  }

  const manifest = {
    schemaVersion: '2' as const,
    id: style.folder,
    name: style.name,
    prefix: style.prefix,
    kind: 'style' as const,
    version: pkg.version,
    license: 'MIT' as const,
    category: 'style',
    origin:
      style.id === 'glass'
        ? 'Optical glass style with specular inner highlights, SVG refraction lenses, and graded solid fallbacks.'
        : 'Zero-blur solid tonal style with inset hairlines, sheen, and top rim highlights.',
    platforms: {
      react: 'experimental' as const,
      vue: 'experimental' as const,
      angular: 'experimental' as const,
      'react-native': 'experimental' as const,
    },
    dependencies: runtimeDeps,
    components,
  };

  fs.writeFileSync(path.join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`[${style.folder}] wrote manifest.json with ${components.length} components and generated subpath entries.`);
}

function verifyManifestEntries(outDir: string): void {
  const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8')) as {
    id: string;
    components: WorkComponentEntry[];
  };
  let checked = 0;
  const errors: string[] = [];
  for (const comp of manifest.components) {
    for (const [fw, imp] of Object.entries(comp.imports)) {
      if (!imp) continue;
      const rel = imp.subpath.replace(/^\.\//, '');
      const tsPath = path.join(outDir, 'src', `${rel}.ts`);
      const tsxPath = path.join(outDir, 'src', `${rel}.tsx`);
      const target = fs.existsSync(tsPath) ? tsPath : fs.existsSync(tsxPath) ? tsxPath : null;
      if (!target) {
        errors.push(`${manifest.id}: ${comp.name} missing entry file for ${imp.subpath}`);
        continue;
      }
      const raw = fs.readFileSync(target, 'utf8');
      const hasExport = new RegExp(`\\b${imp.export}\\b`).test(raw);
      if (!hasExport) {
        errors.push(`${manifest.id}: ${comp.name} (${imp.subpath}) does not reference export "${imp.export}"`);
      }
      checked += 1;
    }
  }
  if (errors.length > 0) {
    for (const e of errors) console.error('  -', e);
    throw new Error(`Manifest entry verification failed with ${errors.length} error(s).`);
  }
  console.log(`[PASS] ${manifest.id}: verified ${checked} manifest subpath entry files.`);
}

const rootDir = process.cwd();
for (const style of [STYLES['liquid-glass'], STYLES['sculpted-solid']]) {
  const outDir = path.join(rootDir, 'styles', style.folder);
  buildManifest(rootDir, style, outDir);
  verifyManifestEntries(outDir);
}
