import type { RegistryIndex } from '@monok-ui/registry-schema';

export function generateLlmsTxt(index: RegistryIndex): string {
  const styles = index.works.filter((w) => w.kind === 'style');
  const featureComponents = index.works.filter((w) => w.kind === 'component');

  const lines: string[] = [
    '# Monok UI Marketplace Registry',
    '',
    '> 100% MIT-licensed, open-source, cross-platform component marketplace targeting React, Vue, Angular, and React Native.',
    '> Scope note: Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates are out of scope.',
    '',
    `Generated: ${index.generatedAt}`,
    `Works: ${index.works.length} (${styles.length} styles, ${featureComponents.length} feature components) | Native services: ${index.nativeServices.length}`,
    '',
    '## AI Discovery & Installation',
    '',
    '- MCP Server: `@monok-ui/mcp` (`search_components`, `get_component_manifest`, `plan_install`, `validate_manifest`, `compare_styles`)',
    '- CLI: `monok list`, `monok search <query>`, `monok inspect <id>`, `monok add <style|style/component|component|native-services> --dry-run`, `monok status`, `monok doctor`, `monok stats`',
    '- Authoring Guide: `skills/monok-author/SKILL.md` | Usage Guide: `skills/monok-use/SKILL.md`',
    '',
    '## Styles',
    '',
  ];

  for (const work of styles) {
    const platforms = Object.entries(work.platforms)
      .map(([p, m]) => `${p} (${m})`)
      .join(', ');
    lines.push(`### ${work.id} (${work.name} v${work.version})`);
    lines.push(`- Kind: \`style\` | Prefix: \`${work.prefix}\` | License: \`${work.license}\` | Tier: \`${work.verification.highestTier}\``);
    lines.push(`- Platforms: ${platforms}`);
    lines.push(`- Origin: ${work.origin}`);
    lines.push(`- Components (${work.components.length}): ${work.components.map((c) => c.name).join(', ')}`);
    lines.push(`- Manifest: \`${work.manifestPath}\``);
    lines.push('');
  }

  lines.push('## Feature Components', '');
  for (const work of featureComponents) {
    const platforms = Object.entries(work.platforms)
      .map(([p, m]) => `${p} (${m})`)
      .join(', ');
    const comp = work.components[0];
    lines.push(`### ${work.id} (${work.name} v${work.version})`);
    lines.push(`- Kind: \`component\` | Category: \`${work.category}\` | Prefix: \`${work.prefix}\` | License: \`${work.license}\` | Tier: \`${work.verification.highestTier}\``);
    lines.push(`- Platforms: ${platforms}`);
    if (comp) {
      lines.push(`- Summary: ${comp.ai.summary}`);
      lines.push(`- Use when: ${comp.ai.useWhen.join('; ')}`);
      lines.push(`- Avoid when: ${comp.ai.avoidWhen.join('; ')}`);
    }
    lines.push(`- Manifest: \`${work.manifestPath}\``);
    lines.push('');
  }

  if (index.nativeServices.length > 0) {
    lines.push('## Native Services', '');
    for (const svc of index.nativeServices) {
      const targets = svc.implementations
        .map((impl) => {
          const renderer = impl.target.renderer ? `:${impl.target.renderer}` : '';
          const rebuild = impl.requiresNativeRebuild ? ', native-rebuild' : '';
          return `${impl.target.framework}/${impl.target.platform}${renderer} (${impl.distribution}, ${impl.maturity}${rebuild})`;
        })
        .join('; ');
      lines.push(`### ${svc.id} (${svc.name} v${svc.version})`);
      lines.push(`- Tier: \`${svc.verification.highestTier}\` | License: \`${svc.license}\``);
      lines.push(`- Summary: ${svc.ai.summary}`);
      lines.push(`- Targets: ${targets}`);
      lines.push(`- Manifest: \`${svc.manifestPath}\``);
      lines.push('');
    }
  }

  return `${lines.join('\n').trimEnd()}\n`;
}
