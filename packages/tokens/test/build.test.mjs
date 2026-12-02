import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadTokens } from '../../../scripts/lib/load-tokens.mjs';

const dist = (file) => readFile(new URL(`../dist/${file}`, import.meta.url), 'utf8');

test('tokens.css exposes semantic and primitive vars with nr prefix', async () => {
  const css = await dist('tokens.css');
  assert.match(css, /--nr-color-bg: #080a13;/);
  assert.match(css, /--nr-color-accent-highlight: #ff7757;/);
});

test('tailwind.css is a Tailwind v4 @theme block', async () => {
  const css = await dist('tailwind.css');
  assert.ok(css.trimStart().startsWith('@theme'), 'starts with @theme');
  assert.match(css, /--color-nr-surface: #10121f;/);
});

test('tokens.json carries discord role colors', async () => {
  const json = JSON.parse(await dist('tokens.json'));
  assert.equal(json.discord.role.cosmo, '#e3502b');
});

test('loadTokens resolves aliases and reports tiers', async () => {
  const tokens = await loadTokens();
  assert.equal(tokens['color.text'].value, '#f4f3f8');
  assert.equal(tokens['color.text'].tier, 'semantic');
  assert.equal(tokens['color.ink'].tier, 'primitive');
  for (const [path, token] of Object.entries(tokens)) {
    assert.ok(['primitive', 'semantic'].includes(token.tier), `${path} has a tier`);
  }
});
