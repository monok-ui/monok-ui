import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CheckDiagnostic, CheckResult } from './verify-agent-notes.js';

const IGNORED_PREFIXES = ['http://', 'https://', 'mailto:', 'file:', 'tel:', 'data:', 'javascript:'];

function collectMarkdownFiles(dir: string, skip: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (full === skip) continue;
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(full, skip));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripInlineCode(line: string): string {
  return line.replace(/`[^`]*`/g, (match) => ' '.repeat(match.length));
}

function extractLinksFromLine(line: string): string[] {
  const cleaned = stripInlineCode(line);
  const links: string[] = [];
  // Match markdown links [label](target), ignoring reference-style definitions
  const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(cleaned)) !== null) {
    const rawTarget = (match[1] ?? '').trim();
    if (!rawTarget) continue;
    // Strip optional angle brackets and title: (<path> "title") or (path "title")
    let target = rawTarget;
    if (target.startsWith('<')) {
      const endAngle = target.indexOf('>');
      if (endAngle > 1) {
        target = target.slice(1, endAngle).trim();
      }
    } else {
      const spaceIdx = target.search(/\s+/);
      if (spaceIdx !== -1) {
        target = target.slice(0, spaceIdx);
      }
    }
    if (target) links.push(target);
  }
  return links;
}

export function runVerifyMdLinks(rootDir: string = process.cwd()): CheckResult {
  const targetFiles: string[] = [];
  for (const rootFile of ['README.md', 'AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'CHANGELOG.md']) {
    const full = path.join(rootDir, rootFile);
    if (fs.existsSync(full)) targetFiles.push(full);
  }
  // Archived notes are frozen, so their links are not repaired.
  const archive = path.join(rootDir, '.agents', 'notes', 'archived');
  for (const dir of ['docs', '.agents', '.github', 'skills', 'styles', 'components']) {
    targetFiles.push(...collectMarkdownFiles(path.join(rootDir, dir), archive));
  }

  const diagnostics: CheckDiagnostic[] = [];
  let checkedLinks = 0;

  for (const filePath of targetFiles) {
    const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    let inFencedBlock = false;
    let fenceChar = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i] ?? '';
      const trimmed = line.trim();

      const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
      if (fenceMatch && fenceMatch[1]) {
        const currentChar = fenceMatch[1][0] ?? '';
        if (!inFencedBlock) {
          inFencedBlock = true;
          fenceChar = currentChar;
        } else if (currentChar === fenceChar) {
          inFencedBlock = false;
          fenceChar = '';
        }
        continue;
      }
      if (inFencedBlock) continue;

      const links = extractLinksFromLine(line);
      for (const rawTarget of links) {
        const lower = rawTarget.toLowerCase();
        if (rawTarget.startsWith('#') || IGNORED_PREFIXES.some((p) => lower.startsWith(p))) {
          continue;
        }

        checkedLinks++;
        const withoutHash = rawTarget.split('#')[0] ?? '';
        const withoutQuery = withoutHash.split('?')[0] ?? '';
        if (!withoutQuery) continue;

        let decoded = withoutQuery;
        try {
          decoded = decodeURIComponent(withoutQuery);
        } catch {
          // Keep original string if malformed percent-encoding
        }

        const resolved = decoded.startsWith('/')
          ? path.resolve(rootDir, decoded.slice(1))
          : path.resolve(path.dirname(filePath), decoded);

        if (!fs.existsSync(resolved)) {
          diagnostics.push({
            file: rel,
            line: i + 1,
            message: `Broken relative link "${rawTarget}" (resolved to ${path.relative(rootDir, resolved).replace(/\\/g, '/')}).`,
          });
        }
      }
    }
  }

  return {
    name: 'verify-md-links',
    passed: diagnostics.length === 0,
    checkedCount: checkedLinks,
    diagnostics,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyMdLinks(process.cwd());
  if (result.passed) {
    console.log(`[PASS] ${result.name}: verified ${result.checkedCount} relative markdown link(s).`);
    process.exit(0);
  } else {
    console.error(`[FAIL] ${result.name}: ${result.diagnostics.length} broken link(s) out of ${result.checkedCount}:`);
    for (const d of result.diagnostics) {
      const loc = d.line ? `${d.file}:${d.line}` : d.file;
      console.error(`  - ${loc}: ${d.message}`);
    }
    process.exit(1);
  }
}
