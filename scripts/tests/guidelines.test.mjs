import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readGuidelines } from '../lib/guidelines.mjs';

const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

test('readGuidelines fails loudly on missing summary', async () => {
  await assert.rejects(readGuidelines(fixture('missing-summary')), /bad\.md: missing summary/);
});

test('readGuidelines returns parsed frontmatter sorted by order then name', async () => {
  const guidelines = await readGuidelines(fixture('synced'));
  assert.deepEqual(guidelines.map((g) => g.name), ['first', 'second']);
  assert.equal(guidelines[0].summary, 'First summary.');
  assert.deepEqual(guidelines[0].audience, ['everyone']);
});
