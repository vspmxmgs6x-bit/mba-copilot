import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conversationToMarkdown, exportFilename } from './export-markdown.ts';

const when = new Date('2026-12-17T12:00:00Z');

test('writes each turn under a heading, with its sources', () => {
  const md = conversationToMarkdown(
    [
      { role: 'user', content: 'How many points is the ecosystem exercise worth?' },
      {
        role: 'assistant',
        content: 'Up to 10 points. (Source: syllabus.pdf)',
        sources: [{ filename: 'syllabus.pdf', score: 0.712, text: 'Gen AI Ecosystem exercise.\n Up to 10 points.' }],
      },
    ],
    when,
  );
  assert.match(md, /^# MBA Copilot conversation/);
  assert.match(md, /_Saved 2026-12-17_/);
  assert.match(md, /## You\n\nHow many points/);
  assert.match(md, /## Copilot\n\nUp to 10 points/);
  assert.match(md, /- syllabus\.pdf \(71% match\) — "Gen AI Ecosystem exercise\. Up to 10 points\."/);
});

test('cuts long passages and skips the sources block when there are none', () => {
  const md = conversationToMarkdown(
    [
      { role: 'assistant', content: 'Hi', sources: [] },
      { role: 'assistant', content: 'x', sources: [{ filename: 'a.pdf', score: 0.5, text: 'y'.repeat(300) }] },
    ],
    when,
  );
  assert.equal(md.match(/\*\*Sources used\*\*/g)?.length, 1);
  assert.match(md, /"y{200}\.\.\."/);
});

test('names the file by date', () => {
  assert.equal(exportFilename(when), 'mba-copilot-2026-12-17.md');
});
