import path from 'node:path';
import { PassThrough } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  createMcpMessageHandler,
  generateLlmsTxt,
  RegistryStore,
  startStdioServer,
  type JsonRpcResponse,
} from './index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..', '..');
const registryDir = path.join(repoRoot, 'registry');

describe('@monok-ui/mcp', () => {
  const store = new RegistryStore(registryDir);
  const handler = createMcpMessageHandler({ registryDir });

  it('handles initialize, notifications/initialized, and tools/list', () => {
    const init = handler({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    expect(init?.error).toBeUndefined();
    expect((init?.result as { serverInfo: { name: string } }).serverInfo.name).toBe('@monok-ui/mcp');

    const notif = handler({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(notif).toBeNull();

    const list = handler({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    const tools = (list?.result as { tools: Array<{ name: string }> }).tools.map((t) => t.name);
    expect(tools).toEqual([
      'search_components',
      'get_component_manifest',
      'plan_install',
      'validate_manifest',
      'compare_design_packs',
    ]);
  });

  it('filters sparse targets via search_components tool', () => {
    const mpResults = store.searchComponents({
      framework: 'uni-app',
      platform: 'mp-weixin-webview',
    });
    expect(mpResults.items.map((i) => i.id)).toEqual(
      expect.arrayContaining(['@monok/solid-button', '@monok/solid-switch', '@monok/solid-sheet'])
    );
    expect(mpResults.items.some((i) => i.id === '@monok/liquid-glass-button')).toBe(false);

    const verifiedOnly = store.searchComponents({ query: 'flight', verifiedOnly: true });
    expect(verifiedOnly.items.some((i) => i.id === '@community/flight-card')).toBe(false);

    const withCommunity = store.searchComponents({ query: 'flight', verifiedOnly: false });
    expect(withCommunity.items.some((i) => i.id === '@community/flight-card')).toBe(true);

    const ranked = store.searchComponents({ query: 'solid-button' });
    expect(ranked.items[0]?.id).toBe('@monok/solid-button');

    const rankedToast = store.searchComponents({ query: 'toast' });
    expect(rankedToast.items[0]?.id).toBe('@monok/solid-toast');
  });

  it('returns full manifest and verification records via get_component_manifest', () => {
    const res = store.getComponentManifest({ id: '@monok/solid-button' });
    expect(res.manifest.id).toBe('@monok/solid-button');
    expect(res.verificationTier).toBe('official');
    expect(res.verifications.length).toBeGreaterThanOrEqual(1);
  });

  it('plans install with native rebuild & missing capability reporting via plan_install', () => {
    const iosGlass = store.planInstall({
      id: '@monok/liquid-glass-button',
      framework: 'react-native',
      platform: 'ios',
      capabilities: [],
    });
    expect(iosGlass.supported).toBe(true);
    expect(iosGlass.requiresNativeRebuild).toBe(true);
    expect(iosGlass.missingRequiredCapabilities).toContain('ios-visual-effect-glass');
    expect(iosGlass.fallback).toContain('Reduce Transparency');

    const unsupported = store.planInstall({
      id: '@monok/liquid-glass-button',
      framework: 'react-native',
      platform: 'android',
    });
    expect(unsupported.supported).toBe(false);
    expect(unsupported.supportedAlternatives?.length).toBe(2);
  });

  it('validates manifests via validate_manifest tool', () => {
    const invalid = store.validateManifestInput({
      manifest: { schemaVersion: '1', id: 'bad-id', license: 'Apache-2.0' },
    });
    expect(invalid.valid).toBe(false);
    expect(invalid.errors.length).toBeGreaterThan(0);
  });

  it('processes newline-delimited JSON-RPC over stdio streams', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const responses: JsonRpcResponse[] = [];

    output.on('data', (chunk: Buffer) => {
      for (const line of chunk.toString('utf8').split(/\r?\n/)) {
        if (line.trim()) responses.push(JSON.parse(line) as JsonRpcResponse);
      }
    });

    const rl = startStdioServer({ registryDir }, input, output);
    input.write(
      `${JSON.stringify({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: {
          name: 'search_components',
          arguments: { design: 'editorial' },
        },
      })}\n`
    );
    input.end();

    await new Promise<void>((resolve) => rl.on('close', () => resolve()));

    expect(responses).toHaveLength(1);
    const callResult = responses[0]?.result as { content: Array<{ text: string }>; isError: boolean };
    expect(callResult.isError).toBe(false);
    const parsed = JSON.parse(callResult.content[0]!.text) as { total: number; items: Array<{ id: string }> };
    expect(parsed.total).toBeGreaterThanOrEqual(2);
    const ids = parsed.items.map((item) => item.id);
    expect(ids).toContain('@monok/editorial-button');
    expect(ids).toContain('@monok/editorial-pack');
  });

  it('generates concise llms.txt catalog from registry index', () => {
    const index = store.loadIndex();
    const txt = generateLlmsTxt(index);
    expect(txt).toContain('# Monok UI Marketplace Registry');
    expect(txt).toContain('@monok/solid-button');
    expect(txt).toContain('@community/flight-card');
    expect(txt).toContain('out of scope');
  });

  it('compares registered design packs and filters by maturity', () => {
    const compared = store.compareDesignPacks();
    expect(compared.total).toBeGreaterThanOrEqual(3);
    const ids = compared.packs.map((p) => p.designPack);
    expect(ids).toContain('@monok/sculpted-solid');
    expect(ids).toContain('@monok/editorial');
    expect(ids).toContain('@monok/liquid-glass');

    const previewOnly = store.searchComponents({ maturity: 'preview' });
    // Only what passed the acceptance suite. scripts/verify-registry-exports.ts keeps the list.
    expect(previewOnly.total).toBe(39);
  });
});
