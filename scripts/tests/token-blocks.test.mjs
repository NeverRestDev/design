import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { loadTokens } from '../lib/load-tokens.mjs';
import { renderBlock, syncText } from '../token-blocks.mjs';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../token-blocks.mjs', import.meta.url));
const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));

test('syncText fills a discord.roles block and keeps surrounding text', async () => {
  const tokens = await loadTokens();
  const input = 'before\n<!-- tokens:discord.roles -->\nold\n<!-- /tokens -->\nafter\n';
  const output = syncText(input, tokens);
  assert.match(output, /\| cosmo \| `#e3502b` \|/);
  assert.ok(output.startsWith('before\n<!-- tokens:discord.roles -->\n'));
  assert.ok(output.endsWith('<!-- /tokens -->\nafter\n'));
  assert.doesNotMatch(output, /\nold\n/);
});

test('syncText is idempotent', async () => {
  const tokens = await loadTokens();
  const once = syncText('<!-- tokens:color.core -->\n<!-- /tokens -->\n', tokens);
  assert.equal(syncText(once, tokens), once);
});

test('renderBlock rejects unknown ids', async () => {
  const tokens = await loadTokens();
  assert.throws(() => renderBlock('nope', tokens), /unknown token block: nope/);
});

test('--check exits 1 on a stale file and 0 on a synced one', async () => {
  await assert.rejects(run('node', [script, '--check', '--dir', fixture('stale')]), (error) => error.code === 1);
  await run('node', [script, '--dir', fixture('synced')]);
  await assert.doesNotReject(run('node', [script, '--check', '--dir', fixture('synced')]));
});

test('findLiterals flags hex and rem values outside token blocks only', async () => {
  const { findLiterals } = await import('../token-blocks.mjs');
  const text = 'Cosmo #ff7757, size 2.5rem, #WeNeverRest, ./voice.md#cosmos-voice\n<!-- tokens:discord.roles -->\n| cosmo | `#e3502b` |\n<!-- /tokens -->\n';
  assert.deepEqual(findLiterals(text), ['#ff7757', '2.5rem']);
});

test('sync and --check fail on hand-written values', async () => {
  await assert.rejects(run('node', [script, '--check', '--dir', fixture('literal')]), (error) => error.code === 1 && /#ff7757/.test(error.stderr));
  await assert.rejects(run('node', [script, '--dir', fixture('literal')]), (error) => error.code === 1);
});

test('typography.scale block lists the size tokens', async () => {
  const tokens = await loadTokens();
  assert.match(renderBlock('typography.scale', tokens), /\| 2xl \| `2\.5rem` \|/);
});
