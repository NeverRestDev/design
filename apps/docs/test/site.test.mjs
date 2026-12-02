import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { readGuidelines } from '../../../scripts/lib/guidelines.mjs';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const read = (path) => readFile(join(dist, path), 'utf8');
const exists = (path) => access(join(dist, path)).then(() => true, () => false);
const pagePath = (name) => (name === 'index' ? 'index.html' : `${name}/index.html`);

test('llms.txt lists every guideline', async () => {
  const llms = await read('llms.txt');
  for (const g of await readGuidelines()) assert.ok(llms.includes(g.title), g.title);
});

test('raw guideline markdown is served unchanged', async () => {
  for (const g of await readGuidelines()) {
    assert.equal(await read(`guidelines/${g.name}.md`), await readFile(g.file, 'utf8'), g.name);
  }
});

test('every guideline has a page', async () => {
  for (const g of await readGuidelines()) assert.ok(await exists(pagePath(g.name)), g.name);
});

test('color page shows token values', async () => {
  assert.match(await read('color/index.html'), /#080a13/);
});

test('cross-guideline links point to site routes', async () => {
  for (const g of await readGuidelines()) {
    const html = await read(pagePath(g.name));
    assert.doesNotMatch(html, /href="\.\/[a-z-]+\.md/, `${g.name} has raw .md link`);
  }
  assert.match(await read('color/index.html'), /href="\/open-decisions\/"/);
});

test('downloads page links the brand kit zip', async () => {
  assert.match(await read('downloads/index.html'), /neverrest-brand-kit\.zip/);
  assert.ok(await exists('brand-assets/neverrest-brand-kit.zip'));
});

test('components page renders live css examples', async () => {
  assert.match(await read('build/components/index.html'), /class="nr-button nr-button--primary"/);
});
