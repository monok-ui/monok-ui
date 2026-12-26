# `@monok-ui/mcp`

Read-only JSON-RPC 2.0 stdio MCP server (`monok-mcp`) and `llms.txt` generator for the Monok UI open component marketplace.

## Binary & Configuration

- Package: `@monok-ui/mcp` (`0.1.0`, MIT; not published on npm yet)
- Binary: `monok-mcp` → `./dist/server.js`
- Protocol version: `2024-11-05`
- Supported JSON-RPC methods: `initialize`, `notifications/initialized`, `ping`, `tools/list`, `tools/call`
- Dependency: `@monok-ui/registry-schema` (`workspace:*`)

### Registry Directory Resolution

`resolveRegistryDirFromArgs()` resolves the static registry directory in this order:

1. `--registry <dir>` CLI flag
2. `MONOK_REGISTRY_DIR` environment variable
3. The repository's `registry` folder (three directories up from `dist/server.js`, when `index.json` exists there)
4. The copy shipped inside `@monok-ui/registry-schema`, so the server works outside this repository

### Example MCP Client Config

```json
{
  "mcpServers": {
    "monok-ui": {
      "command": "node",
      "args": ["packages/mcp/dist/server.js", "--registry", "./registry"]
    }
  }
}
```

## Exposed Tools

All tools are defined in `MCP_TOOL_DEFINITIONS` (`src/tools.ts`) with `additionalProperties: false`:

| Tool | Required Args | Optional Args | Purpose |
| :--- | :--- | :--- | :--- |
| `search_components` | — | `query`, `framework`, `platform`, `design`, `maturity`, `verifiedOnly` | Searches `registry/index.json` by free text (`id`, `name`, `designPack`, `behaviorContract.id`, `summary`, `useWhen`, `avoidWhen`, `composition`), framework, platform, design pack slug, maturity (`experimental`/`preview`/`stable`/`deprecated`), or non-community verification tier. `preview` means the target passed the acceptance suite in `packages/conformance`. |
| `get_component_manifest` | `id` | `version` | Returns the validated `monok.manifest.json`, `verificationTier`, and associated `VerificationRecord[]` from disk. |
| `plan_install` | `id`, `framework`, `platform` | `renderer`, `capabilities` | Previews exact `files`, `packageRef`, `dependencies`, `peerDependencies`, `requiresNativeRebuild`, missing required/optional native capabilities, graded `fallback`, and a `monok add` command (which passes `--framework` and `--platform`, though those flags are optional on the CLI) or `supportedAlternatives` when unsupported. |
| `validate_manifest` | `manifest` | — | Validates a candidate `monok.manifest.json` object against `@monok-ui/registry-schema`, returning `{ valid, errors }`. |
| `compare_design_packs` | — | — | Summarizes and compares all registered Monok UI Design Packs with artifact counts and covered frameworks. |

### Enum Constraints

- **`framework`**: `react`, `vue`, `angular`, `uni-app`, `react-native`, `wc`, `swift`, `kotlin`, `css`
- **`platform`**: `web`, `h5`, `mp-weixin-webview`, `mp-weixin-skyline`, `mp-alipay`, `app-vue-ios`, `app-vue-android`, `ios`, `android`

## Programmatic API & `llms.txt`

`@monok-ui/mcp` (`src/index.ts`) exports:

- `RegistryStore`, `MCP_TOOL_DEFINITIONS`, and tool input/output types (`./tools.js`)
- `createMcpMessageHandler`, `startStdioServer`, and JSON-RPC types (`./server.js`)
- `generateLlmsTxt(index)` (`./llms-txt.js`) — generates the static Markdown discovery index (`registry/llms.txt`) with AI guidance and the sparse target matrix

All registry paths pass `isSafeRelativePath()` and root containment checks inside `RegistryStore.resolveSafe()`.

## Scripts

```sh
pnpm --filter @monok-ui/mcp run build
pnpm --filter @monok-ui/mcp run typecheck
pnpm --filter @monok-ui/mcp run test
```

## License

MIT
