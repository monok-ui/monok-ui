# `@monok-ui/cli`

Declarative registry CLI (`monok`) for validating, inspecting, installing, checking, and diffing Monok UI marketplace artifacts.

## Binary & Invocation

- Package: `@monok-ui/cli` (`0.1.0`, MIT)
- Binary: `monok` → `./dist/bin.js`
- Dependency: `@monok-ui/registry-schema` (`workspace:*`)

```sh
pnpm --filter @monok-ui/cli run build
node packages/cli/dist/bin.js help
```

## Commands

| Command | Usage | Behavior |
| :--- | :--- | :--- |
| `init` | `monok init --framework <fw> --platform <plat> [--design <pack>] [--cwd <dir>]` | Writes `monok.json` (`schemaVersion: "1"`, `framework`, `platform`, `defaultDesignPack` defaulting to `@monok/sculpted-solid`, and `paths`; adds `uniModules: "uni_modules"` when `framework` is `uni-app`). |
| `doctor` | `monok doctor [--cwd <dir>] [--registry <dir>] [--json]` | Audits Node.js runtime (`>= 20`), `monok.json` schema validity, `registry/index.json` reachability, and `monok.lock` SHA-256 hygiene. |
| `list` | `monok list [--framework <fw>] [--design <pack>] [--kind <k>] [--json] [--registry <dir>]` | Lists indexed artifacts from `registry/index.json`, optionally filtered by framework, design pack substring, or kind. Pass `--json` for `{ total, items }`. |
| `search` | `monok search <query> [--framework <fw>] [--design <pack>] [--kind <k>] [--json] [--registry <dir>]` | Searches `id`, `name`, `kind`, `designPack`, `ai.summary`, and `ai.useWhen` with the same filters and `--json` output mode as `list`. |
| `validate` | `monok validate <manifestPath>` | Validates a JSON manifest file against `@monok-ui/registry-schema`. Exits `0` on `[VALID]`, `1` on `[INVALID]` with field-level error paths. |
| `inspect` | `monok inspect <id> [--registry <dir>]` | Loads the artifact from `registry/index.json` and its manifest/verification records, then prints license, verification tier, AI guidance (`summary`, `useWhen`, `avoidWhen`), and sparse target matrix. |
| `add` | `monok add <id> --framework <fw> --platform <plat> [--renderer <r>] [--dry-run] [--yes] [--cwd <dir>] [--registry <dir>]` | Prints the install impact plan (files, package import, npm/peer deps, native rebuild flag, required/optional native capabilities, fallback semantics, MIT license, and zero install scripts). Unless `--dry-run` is passed, copies `source` / `uni-module` files after SHA-256 verification and records the install in `monok.lock`. |
| `status` | `monok status [--cwd <dir>]` | Compares every file tracked in `monok.lock` against its recorded SHA-256 digest and reports `CLEAN`, `MODIFIED`, or `MISSING`. |
| `diff` | `monok diff [--cwd <dir>]` | Reports only locally modified or missing files relative to `monok.lock` (including expected vs. current SHA-256 prefixes). |
| `stats` | `monok stats [--registry <dir>] [--json]` | Prints marketplace artifact counts broken down by kind, design pack, framework/platform target, and maturity. |
| `help` | `monok help` / `monok --help` | Prints CLI usage summary and exits `0`. |

> Note: `--registry` defaults to `./registry` or `../../registry` when `index.json` exists there (`resolveDefaultRegistryDir`). `--yes` is accepted by the flag parser and `AddComponentOptions`; `add` currently runs non-interactively either way.

## Security & Integrity Invariants

- **Zero install scripts**: `add` never executes third-party scripts (`postinstall`, shell hooks, etc.).
- **Path traversal containment**: `resolveContainedPath()` enforces `isSafeRelativePath()` and verifies every resolved source, target, manifest, verification record, and lockfile entry stays inside its root directory.
- **SHA-256 verification**: `source` and `uni-module` files validate against declared manifest `sha256` digests before writing. `monok.lock` stores per-file `sha256` hashes and an overall `integrity` digest (`sha256-<hex>`).

## Programmatic API

`@monok-ui/cli` (`src/index.ts`) re-exports `runCli` from `./bin.js` and the command helpers from `./commands.js`:

- `initProject(options)`
- `doctorProject(options?)`
- `searchRegistry(options?)`
- `validateManifestFile(manifestPath)`
- `inspectComponent(id, options?)`
- `planAdd(id, options)`
- `addComponent(id, options)`
- `getProjectStatus(options?)`
- `diffProject(options?)`
- `getRegistryStats(options?)`
- `loadRegistryIndex(registryDir)` / `loadManifestFromRegistry(registryDir, id)`
- `resolveDefaultRegistryDir(cwd?)` / `resolveContainedPath(baseDir, relativePath, label)`
- `sha256Buffer(data)` / `sha256String(text)`

## Scripts

```sh
pnpm --filter @monok-ui/cli run build
pnpm --filter @monok-ui/cli run typecheck
pnpm --filter @monok-ui/cli run test
```

## License

MIT
