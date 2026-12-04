import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));

test('@neverrestdev/css is a peer dependency', async () => {
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  assert.ok(pkg.peerDependencies['@neverrestdev/css']);
});

test('no component ships its own styles', async () => {
  const files = (await readdir(root, { recursive: true })).filter(
    (f) => /\/src\/[^/]+\.ts$/.test(f) && !f.endsWith('.spec.ts') && !f.startsWith('node_modules') && !f.startsWith('dist'),
  );
  assert.ok(files.length >= 5);
  for (const file of files) {
    assert.doesNotMatch(await readFile(join(root, file), 'utf8'), /\bstyles?(Url|Urls)?\s*:/, file);
  }
});
