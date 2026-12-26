#!/usr/bin/env node
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  MCP_TOOL_DEFINITIONS,
  RegistryStore,
  type GetComponentManifestArgs,
  type PlanInstallArgs,
  type SearchComponentsArgs,
  type ValidateManifestArgs,
} from './tools.js';

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface McpServerOptions {
  registryDir: string;
  serverName?: string;
  serverVersion?: string;
}

export function createMcpMessageHandler(options: McpServerOptions) {
  const store = new RegistryStore(options.registryDir);
  const serverName = options.serverName ?? '@monok-ui/mcp';
  const serverVersion = options.serverVersion ?? '0.1.0';

  return function handleMessage(msg: JsonRpcRequest): JsonRpcResponse | null {
    const isNotification = msg.id === undefined;

    if (msg.method === 'notifications/initialized') {
      return null;
    }

    const id = msg.id ?? null;

    if (msg.method === 'initialize') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
          },
          serverInfo: {
            name: serverName,
            version: serverVersion,
          },
        },
      };
    }

    if (msg.method === 'ping') {
      return { jsonrpc: '2.0', id, result: {} };
    }

    if (msg.method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: MCP_TOOL_DEFINITIONS,
        },
      };
    }

    if (msg.method === 'tools/call') {
      const params = msg.params ?? {};
      const toolName = typeof params['name'] === 'string' ? params['name'] : '';
      const rawArgs = (params['arguments'] ?? {}) as Record<string, unknown>;

      try {
        let output: unknown;
        switch (toolName) {
          case 'search_components':
            output = store.searchComponents(rawArgs as unknown as SearchComponentsArgs);
            break;
          case 'get_component_manifest':
            output = store.getComponentManifest(rawArgs as unknown as GetComponentManifestArgs);
            break;
          case 'plan_install':
            output = store.planInstall(rawArgs as unknown as PlanInstallArgs);
            break;
          case 'validate_manifest':
            output = store.validateManifestInput(rawArgs as unknown as ValidateManifestArgs);
            break;
          case 'compare_design_packs':
            output = store.compareDesignPacks();
            break;
          default:
            return {
              jsonrpc: '2.0',
              id,
              error: {
                code: -32601,
                message: `Unknown MCP tool: "${toolName}"`,
              },
            };
        }

        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(output, null, 2),
              },
            ],
            isError: false,
          },
        };
      } catch (err) {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify({
                  error: err instanceof Error ? err.message : String(err),
                }),
              },
            ],
            isError: true,
          },
        };
      }
    }

    if (isNotification) return null;

    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32601,
        message: `Method not found: "${msg.method}"`,
      },
    };
  };
}

export function startStdioServer(
  options: McpServerOptions,
  input: NodeJS.ReadableStream = process.stdin,
  output: NodeJS.WritableStream = process.stdout
): readline.Interface {
  const handleMessage = createMcpMessageHandler(options);
  const rl = readline.createInterface({
    input,
    crlfDelay: Infinity,
  });

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    let request: JsonRpcRequest;
    try {
      request = JSON.parse(trimmed) as JsonRpcRequest;
    } catch (err) {
      const parseErr: JsonRpcResponse = {
        jsonrpc: '2.0',
        id: null,
        error: {
          code: -32700,
          message: `Parse error: ${err instanceof Error ? err.message : String(err)}`,
        },
      };
      output.write(`${JSON.stringify(parseErr)}\n`);
      return;
    }

    const response = handleMessage(request);
    if (response !== null) {
      output.write(`${JSON.stringify(response)}\n`);
    }
  });

  return rl;
}

function resolveRegistryDirFromArgs(): string {
  const idx = process.argv.indexOf('--registry');
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(process.argv[idx + 1]!);
  }
  if (process.env['MONOK_REGISTRY_DIR']) {
    return path.resolve(process.env['MONOK_REGISTRY_DIR']);
  }
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const inRepository = path.resolve(currentDir, '..', '..', '..', 'registry');
  if (fs.existsSync(path.join(inRepository, 'index.json'))) return inRepository;
  return path.dirname(createRequire(import.meta.url).resolve('@monok-ui/registry-schema/registry/index.json'));
}

/** npm links `monok-mcp` to this file on macOS and Linux, so compare real paths instead of names. */
const entry = process.argv[1];
if (entry && fs.existsSync(entry) && fs.realpathSync.native(entry) === fs.realpathSync.native(fileURLToPath(import.meta.url))) {
  startStdioServer({ registryDir: resolveRegistryDirFromArgs() });
}
