import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { generateLlmsTxt } from './llms-txt.js';
import { createMcpMessageHandler } from './server.js';
import { RegistryStore } from './tools.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const registryDir = path.resolve(here, '../../../registry');

describe('@monok-ui/mcp', () => {
  it('handles JSON-RPC initialize, tools/list, and tools/call cleanly', () => {
    const handle = createMcpMessageHandler({ registryDir });
    const init = handle({ jsonrpc: '2.0', id: 1, method: 'initialize' });
    expect(init?.result).toMatchObject({ protocolVersion: '2024-11-05' });

    const list = handle({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
    const tools = (list?.result as { tools: Array<{ name: string }> }).tools.map((t) => t.name);
    expect(tools).toEqual([
      'search_components',
      'get_component_manifest',
      'plan_install',
      'validate_manifest',
      'compare_styles',
    ]);

    const search = handle({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'search_components', arguments: { query: 'player-card', framework: 'react' } },
    });
    expect(search?.error).toBeUndefined();
    const body = JSON.parse(
      (search?.result as { content: Array<{ text: string }> }).content[0]!.text
    ) as { items: Array<{ id: string }> };
    expect(body.items[0]?.id).toBe('player-card');
  });

  it('compares independent styles with compare_styles', () => {
    const store = new RegistryStore(registryDir);
    const { styles } = store.compareStyles();
    const ids = styles.map((s) => s.id).sort();
    expect(ids).toEqual(['cozy-island', 'liquid-glass', 'sculpted-solid']);
    const counts = Object.fromEntries(styles.map((s) => [s.id, s.componentCount]));
    expect(counts).toEqual({ 'cozy-island': 43, 'liquid-glass': 23, 'sculpted-solid': 62 });
  });

  it('plans package installs for style/component, feature component, and file copy for native-services', () => {
    const store = new RegistryStore(registryDir);

    const btnPlan = store.planInstall({ id: 'liquid-glass/button', framework: 'react' });
    expect(btnPlan.supported).toBe(true);
    expect(btnPlan.packageRef?.name).toBe('@monok-ui/liquid-glass');
    expect(btnPlan.usage?.[0]).toBe("import { Button } from '@monok-ui/liquid-glass/react/button';");

    const cardPlan = store.planInstall({ id: 'player-card', framework: 'vue' });
    expect(cardPlan.supported).toBe(true);
    expect(cardPlan.packageRef?.name).toBe('@monok-ui/player-card');
    expect(cardPlan.usage?.[0]).toBe("import { PlayerCard } from '@monok-ui/player-card/vue';");

    const nativePlan = store.planInstall({ id: '@monok/native-services', framework: 'swift', platform: 'ios' });
    expect(nativePlan.supported).toBe(true);
    expect(nativePlan.requiresNativeRebuild).toBe(true);
    expect(nativePlan.files.length).toBeGreaterThan(0);

    expect(() => store.getComponentManifest({ id: 'button' })).toThrow(/multiple styles/);
  });

  it('validates manifests and generates llms.txt from registry v2', () => {
    const store = new RegistryStore(registryDir);
    const bad = store.validateManifestInput({ manifest: { schemaVersion: '2', id: 'bad', postinstall: 'echo nope' } });
    expect(bad.valid).toBe(false);

    const idx = store.loadIndex();
    const llms = generateLlmsTxt(idx);
    expect(llms).toContain('## Styles');
    expect(llms).toContain('## Feature Components');
    expect(llms).toContain('liquid-glass');
    expect(llms).toContain('sculpted-solid');
    expect(llms).toContain('player-card');
    expect(fs.existsSync(path.join(registryDir, 'llms.txt'))).toBe(true);
  });
});
