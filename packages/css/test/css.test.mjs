import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import postcss from 'postcss';
import { loadTokens } from '../../../scripts/lib/load-tokens.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const CLASS_CONTRACT = [
  'nr-button', 'nr-button--primary', 'nr-button--secondary', 'nr-button--ghost',
  'nr-card',
  'nr-badge', 'nr-badge--violet', 'nr-badge--cyan', 'nr-badge--orange', 'nr-badge--neutral',
  'nr-field', 'nr-field__label', 'nr-field__hint', 'nr-field__error', 'nr-input',
  'nr-eyebrow',
  'nr-section-heading', 'nr-section-heading__eyebrow', 'nr-section-heading__title',
];

const sourceFiles = async (dir = join(root, 'src')) =>
  (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.css')).map((f) => join(dir, f));

const tokenTiers = async () =>
  new Map(Object.entries(await loadTokens()).map(([, t]) => [`--nr-${t.path.join('-')}`, t.tier]));

const usedVars = (css) => [...css.matchAll(/var\((--nr-[\w-]+)/g)].map((m) => m[1]);

test('every --nr- var used in src exists in tokens', async () => {
  const tiers = await tokenTiers();
  for (const file of await sourceFiles()) {
    for (const name of usedVars(await readFile(file, 'utf8'))) {
      assert.ok(tiers.has(name), `${relative(root, file)} uses unknown ${name}`);
    }
  }
});

test('components use semantic tokens only', async () => {
  const tiers = await tokenTiers();
  for (const file of await sourceFiles(join(root, 'src/components'))) {
    for (const name of usedVars(await readFile(file, 'utf8'))) {
      assert.notEqual(tiers.get(name), 'primitive', `${relative(root, file)} uses primitive ${name}`);
    }
  }
});

test('all rules sit inside @layer nr', async () => {
  for (const file of await sourceFiles()) {
    const ast = postcss.parse(await readFile(file, 'utf8'));
    for (const node of ast.nodes) {
      const ok = node.type === 'comment' || (node.type === 'atrule' && (node.name === 'import' || (node.name === 'layer' && node.params === 'nr')));
      assert.ok(ok, `${relative(root, file)}: top-level ${node.type} ${node.selector ?? node.name ?? ''} outside @layer nr`);
    }
  }
});

test('bundle contains the full class contract', async () => {
  const css = await readFile(join(root, 'dist/neverrest.css'), 'utf8');
  for (const name of CLASS_CONTRACT) assert.match(css, new RegExp(`\\.${name}(?![\\w-])`), name);
  assert.match(css, /--nr-color-bg:/, 'bundle includes tokens');
});
