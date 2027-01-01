import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runVerifyAgentNotes } from '../../../scripts/verify-agent-notes.js';
import { runVerifyDocs } from '../../../scripts/verify-docs.js';
import { runVerifyMdLinks } from '../../../scripts/verify-md-links.js';

const tempDirs: string[] = [];

function createTempRepo(files: Record<string, string>): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'monok-verify-records-'));
  tempDirs.push(dir);
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, 'utf8');
  }
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
});

const note = (status: string, sections: string[]) =>
  `# Agent Note: Example\n\n${status}\n\n${sections.map((title) => `## ${title}\n\nText.\n`).join('\n')}`;
const implemented = ['Problem', 'Decision', 'Alternatives considered', 'Consequences'];
const proposed = ['Problem', 'Proposal', 'Alternatives considered', 'Acceptance criteria', 'Risks'];

function messagesFor(rel: string, content: string): string {
  const dir = createTempRepo({ [path.join('.agents', 'notes', rel)]: content });
  return runVerifyAgentNotes(dir)
    .diagnostics.map((d) => d.message)
    .join('\n');
}

describe('verify-agent-notes', () => {
  it('accepts a correct note in every folder', () => {
    expect(messagesFor('proposed/feature/2027-01-02-a.md', note('Status: proposed', proposed))).toBe('');
    expect(messagesFor('implemented/process/2027-01-02-a.md', note('Status: implemented', implemented))).toBe('');
    expect(messagesFor('rejected/architecture/2027-01-02-a.md', note('Status: rejected — too slow', proposed))).toBe('');
    expect(messagesFor('archived/architecture/2027-01-02-a.md', note('Status: implemented\nArchived: 2027-01-03', ['Old heading']))).toBe('');
  });

  it('rejects a status that does not fit the folder or says too much', () => {
    expect(messagesFor('implemented/process/2027-01-02-a.md', note('Status: proposed', implemented))).toContain('Line 3');
    expect(messagesFor('implemented/process/2027-01-02-a.md', note('Status: implemented — done today', implemented))).toContain('Line 3');
    expect(messagesFor('rejected/process/2027-01-02-a.md', note('Status: rejected', proposed))).toContain('Line 3');
    expect(messagesFor('archived/process/2027-01-02-a.md', note('Status: implemented', implemented))).toContain('Line 4');
  });

  it('rejects a plan that was moved to implemented without being rewritten', () => {
    const messages = messagesFor('implemented/feature/2027-01-02-a.md', note('Status: implemented', proposed));
    expect(messages).toContain('Missing section "## Decision"');
    expect(messages).toContain('"## Proposal" belongs to a plan');
  });

  it('rejects unknown folders and file names', () => {
    expect(messagesFor('done/feature/2027-01-02-a.md', note('Status: implemented', implemented))).toContain('Notes live in');
    expect(messagesFor('implemented/misc/2027-01-02-a.md', note('Status: implemented', implemented))).toContain('Notes live in');
    expect(messagesFor('implemented/feature/Topic.md', note('Status: implemented', implemented))).toContain('file name');
  });
});

describe('verify-docs', () => {
  it('rejects a document that is too long, missing or not on the list', () => {
    const dir = createTempRepo({ 'docs/A.md': 'one two three', 'docs/notes/B.md': 'x' });
    expect(runVerifyDocs(createTempRepo({ 'docs/A.md': 'one two' }), { 'docs/A.md': 2 }).passed).toBe(true);
    expect(runVerifyDocs(dir, { 'docs/A.md': 2, 'docs/C.md': 2 }).diagnostics.map((d) => d.file)).toEqual(['docs/A.md', 'docs/C.md', 'docs/notes/B.md']);
  });
});

describe('verify-md-links', () => {
  it('checks links in notes in force, but not in the frozen archive', () => {
    const broken = '[gone](./gone.md)';
    const inForce = createTempRepo({ [path.join('.agents', 'notes', 'implemented', 'a.md')]: broken });
    const archived = createTempRepo({ [path.join('.agents', 'notes', 'archived', 'a.md')]: broken });
    expect(runVerifyMdLinks(inForce).passed).toBe(false);
    expect(runVerifyMdLinks(archived).passed).toBe(true);
  });
});
