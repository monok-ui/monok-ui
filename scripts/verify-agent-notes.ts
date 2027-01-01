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

const CLASSES = ['architecture', 'feature', 'bug-fix', 'simplification', 'process', 'testing'];

const SECTIONS: Record<Lifecycle, string[]> = {
  proposed: ['Problem', 'Proposal', 'Alternatives considered', 'Acceptance criteria', 'Risks'],
  implemented: ['Problem', 'Decision', 'Alternatives considered', 'Consequences'],
  rejected: ['Problem', 'Proposal', 'Alternatives considered'],
  // Archived notes are frozen, so only their path and header are checked.
  archived: [],
};

/** Sections of a plan. They must be rewritten when the plan is built. */
const PLAN_SECTIONS = ['Proposal', 'Plan', 'Migration plan', 'Acceptance criteria', 'Risks'];

const STATUS: Record<Lifecycle, { pattern: RegExp; expected: string }> = {
  proposed: { pattern: /^Status: proposed$/, expected: 'Status: proposed' },
  implemented: { pattern: /^Status: implemented$/, expected: 'Status: implemented' },
  rejected: { pattern: /^Status: rejected — \S.*$/, expected: 'Status: rejected — <why, in one line>' },
  archived: { pattern: /^Status: implemented$/, expected: 'Status: implemented' },
};

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectFiles(full));
    else results.push(full);
  }
  return results.sort();
}

interface Section {
  title: string;
  line: number;
  body: string;
}

function readSections(lines: string[]): Section[] {
  const sections: Section[] = [];
  let inFence = false;
  for (const [index, line] of lines.entries()) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = inFence ? null : line.match(/^##\s+(.+?)\s*$/);
    if (heading) sections.push({ title: heading[1] ?? '', line: index + 1, body: '' });
    else if (sections.length > 0) sections[sections.length - 1]!.body += `${line}\n`;
  }
  return sections;
}

export function runVerifyAgentNotes(rootDir: string = process.cwd()): CheckResult {
  const notesRoot = path.join(rootDir, '.agents', 'notes');
  const diagnostics: CheckDiagnostic[] = [];
  let checkedCount = 0;

  for (const filePath of collectFiles(notesRoot)) {
    const inNotes = path.relative(notesRoot, filePath).replace(/\\/g, '/');
    if (inNotes === 'README.md') continue;
    checkedCount++;
    const file = path.relative(rootDir, filePath).replace(/\\/g, '/');
    const report = (message: string, line?: number) => diagnostics.push(line ? { file, line, message } : { file, message });

    const [lifecycleName = '', className = '', fileName = '', ...rest] = inNotes.split('/');
    const lifecycle = LIFECYCLES.find((name) => name === lifecycleName);
    if (!lifecycle || !CLASSES.includes(className) || !fileName || rest.length > 0) {
      report(`Notes live in {${LIFECYCLES.join(',')}}/{${CLASSES.join(',')}}/yyyy-mm-dd-topic.md.`);
      continue;
    }
    if (!/^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(fileName)) {
      report('The file name must be yyyy-mm-dd-topic.md in lowercase.');
    }

    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    if (!/^# Agent Note: \S/.test(lines[0] ?? '')) report('Line 1 must be "# Agent Note: <title>".', 1);
    if (lines[1] !== '') report('Line 2 must be empty.', 2);
    const status = STATUS[lifecycle];
    if (!status.pattern.test(lines[2] ?? '')) report(`Line 3 must be "${status.expected}" in ${lifecycle}/.`, 3);
    if (lifecycle === 'archived') {
      if (!/^Archived: \d{4}-\d{2}-\d{2}$/.test(lines[3] ?? '')) report('Line 4 must be "Archived: yyyy-mm-dd".', 4);
      continue;
    }

    const sections = readSections(lines);
    if (sections.length > 0 && sections[0]!.title !== 'Problem') {
      report('"## Problem" must be the first section.', sections[0]!.line);
    }
    for (const title of SECTIONS[lifecycle]) {
      const section = sections.find((candidate) => candidate.title === title);
      if (!section) report(`Missing section "## ${title}".`);
      else if (section.body.trim() === '') report(`Section "## ${title}" is empty.`, section.line);
    }
    if (lifecycle === 'implemented') {
      for (const section of sections) {
        if (PLAN_SECTIONS.includes(section.title)) {
          report(`"## ${section.title}" belongs to a plan. Say what is true now under "## Decision" or "## Consequences".`, section.line);
        }
      }
    }
  }

  return { name: 'verify-agent-notes', passed: diagnostics.length === 0, checkedCount, diagnostics };
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const result = runVerifyAgentNotes(process.cwd());
  console.log(`[${result.passed ? 'PASS' : 'FAIL'}] ${result.name}: ${result.checkedCount} note(s), ${result.diagnostics.length} issue(s).`);
  for (const d of result.diagnostics) console.error(`  - ${d.line ? `${d.file}:${d.line}` : d.file}: ${d.message}`);
  process.exit(result.passed ? 0 : 1);
}
