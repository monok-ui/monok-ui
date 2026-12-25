import type { RegistryIndex } from '@monok-ui/registry-schema';

export function generateLlmsTxt(index: RegistryIndex): string {
  const lines: string[] = [
    '# Monok UI Marketplace Registry',
    '',
    '> 100% MIT-licensed, open-source, cross-platform component marketplace spanning Web (React, Vue), uni-app (Mini-Programs, H5, App), and React Native.',
    '> Scope note: Charts / data visualization engines and rich-text (WYSIWYG) editors are explicitly out of scope.',
    '',
    `Generated: ${index.generatedAt}`,
    `Total Indexed Items: ${index.items.length}`,
    '',
    '## AI Discovery & Installation',
    '',
    '- MCP Server: `@monok-ui/mcp` (`search_components`, `get_component_manifest`, `plan_install`, `validate_manifest`)',
    '- CLI: `monok inspect <id>`, `monok add <id> --framework <fw> --platform <plat> --dry-run`, `monok status`, `monok diff`',
    '- Skills: `skills/monok-use/SKILL.md`, `skills/monok-author/SKILL.md`',
    '',
    '## Components & Sparse Target Matrix',
    '',
  ];

  for (const item of index.items) {
    const targets = item.implementations
      .map((impl) => {
        const renderer = impl.target.renderer ? `:${impl.target.renderer}` : '';
        const rebuild = impl.requiresNativeRebuild ? ', native-rebuild' : '';
        return `${impl.target.framework}/${impl.target.platform}${renderer} (${impl.distribution}, ${impl.maturity}${rebuild})`;
      })
      .join('; ');

    lines.push(`### ${item.id} (${item.name} v${item.version})`);
    lines.push(
      `- Tier: \`${item.verification.highestTier}\` | License: \`${item.license}\`${item.designPack ? ` | Design Pack: \`${item.designPack}\`` : ''}${item.behaviorContract ? ` | Contract: \`${item.behaviorContract.id}@${item.behaviorContract.version}\`` : ''}`
    );
    lines.push(`- Summary: ${item.ai.summary}`);
    lines.push(`- Use when: ${item.ai.useWhen.join('; ')}`);
    lines.push(`- Avoid when: ${item.ai.avoidWhen.join('; ')}`);
    lines.push(`- Targets: ${targets}`);
    lines.push(`- Manifest: \`${item.manifestPath}\``);
    lines.push('');
  }

  return `${lines.join('\n').trimEnd()}\n`;
}
