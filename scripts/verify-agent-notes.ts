import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface CheckDiagnostic {
  file: string;
  line?: number;
  message: string;
}

export interface CheckResult {
  name: string;
  passed: boolean;
  checkedCount: number;
  diagnostics: CheckDiagnostic[];
  warnings?: string[];
}

const LIFECYCLES = ['proposed', 'implemented', 'rejected', 'archived'] as const;
type Lifecycle = (typeof LIFECYCLES)[number];

function collectMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results.sort();
}

function getSectionContent(lines: string[], headingPrefix: string): { line: number; body: string } | null {
  const target = headingPrefix.toLowerCase();
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? '';
    if (raw.trim().toLowerCase() === target) {
      const bodyLines: string[] = [];
      for (let j = i + 1; j < lines.length; j++) {
        const next = lines[j] ?? '';
        if (/^##\s+/.test(next)) break;
        bodyLines.push(next);
      }
      return { line: i + 1, body: bodyLines.join('\n').trim() };
    }
  }
  return null;
}

export function runVerifyAgentNotes(rootDir: string = process.cwd()): CheckResult {
  const notesRoot = path.join(rootDir, '.agents', 'notes');
  const diagnostics: CheckDiagnostic[] = [];
  let checkedCount = 0;

  for (const lifecycle of LIFECYCLES) {
    const lifecycleDir = path.join(notesRoot, lifecycle);
    const files = collectMarkdownFiles(lifecycleDir);

    for (const filePath of files) {
      checkedCount++;
      const rel = path.relative(rootDir, filePath).replace(/\\/g, '/');
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split(/\r?\n/);

      // 1. Verify Status: header matches folder name
      let statusLineIdx = -1;
      let statusValue: string | null = null;
      for (let i = 0; i < Math.min(lines.length, 15); i++) {
        const match = (lines[i] ?? '').match(/^Status:\s*([a-zA-Z0-9_-]+)/i);
        if (match && match[1]) {
          statusLineIdx = i + 1;
          statusValue = match[1].toLowerCase();
          break;
        }
      }

      if (statusValue === null) {
        diagnostics.push({
          file: rel,
          line: 1,
          message: `Missing "Status: ${lifecycle}" header near top of Agent Note.`,
        });
      } else if (statusValue !== (lifecycle as Lifecycle)) {
        diagnostics.push({
          file: rel,
          line: statusLineIdx,
          message: `Status header "${statusValue}" does not match folder "${lifecycle}".`,
        });
      }

      // 2. Verify ## Alternatives considered exists and is non-empty
      const altSection = getSectionContent(lines, '## Alternatives considered');
      if (!altSection) {
        diagnostics.push({
          file: rel,
          message: 'Missing required "## Alternatives considered" section.',
        });
      } else if (altSection.body.length === 0) {
        diagnostics.push({
          file: rel,
          line: altSection.line,
          message: '"## Alternatives considered" section must not be empty.',
        });
      }

      // 3. implemented/ notes must have ## Decision and must NOT have ## Proposal
      if (lifecycle === 'implemented') {
        const decisionSection = getSectionContent(lines, '## Decision');
        const proposalSection = getSectionContent(lines, '## Proposal');
        if (!decisionSection) {
          diagnostics.push({
            file: rel,
            message: 'Notes under implemented/ must contain a "## Decision" section.',
          });
        } else if (decisionSection.body.length === 0) {
          diagnostics.push({
            file: rel,
            line: decisionSection.line,
            message: '"## Decision" section in implemented/ note must not be empty.',
          });
        }
        if (proposalSection) {
          diagnostics.push({
            file: rel,
            line: proposalSection.line,
            message: 'Notes under implemented/ must not retain "## Proposal"; rewrite as "## Decision".',
          });
        }
      }
    }
  }

  return {
    name: 'verify-agent-notes',
    passed: diagnostics.length === 0,
    checkedCount,
    diagnostics,
  };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyAgentNotes(process.cwd());
  if (result.passed) {
    console.log(`[PASS] ${result.name}: verified ${result.checkedCount} agent note(s).`);
    process.exit(0);
  } else {
    console.error(`[FAIL] ${result.name}: ${result.diagnostics.length} issue(s) across ${result.checkedCount} note(s):`);
    for (const d of result.diagnostics) {
      const loc = d.line ? `${d.file}:${d.line}` : d.file;
      console.error(`  - ${loc}: ${d.message}`);
    }
    process.exit(1);
  }
}
