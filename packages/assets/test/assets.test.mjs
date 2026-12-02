import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const SIZES = [64, 128, 256, 512, 1024];
const SPRITE_GROUPS = ['logo', 'mascots', 'planets'];
const exists = (path) => access(join(root, path)).then(() => true, () => false);

const sprites = async () =>
  (await Promise.all(SPRITE_GROUPS.map(async (group) =>
    (await readdir(join(root, 'src', group))).filter((f) => f.endsWith('.png')).map((f) => [group, f.replace('.png', '')])))).flat();

const palette = async (input) => {
  const { data } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const colors = new Set();
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0) colors.add(data.readUInt32BE(i));
  return colors;
};

test('every sprite has all sizes in png and webp', async () => {
  for (const [group, name] of await sprites()) {
    for (const size of SIZES) {
      for (const format of ['png', 'webp']) {
        assert.ok(await exists(`dist/${group}/${name}-${size}.${format}`), `${group}/${name}-${size}.${format}`);
      }
    }
  }
});

test('upscaling cosmo introduces no new colors (nearest-neighbour)', async () => {
  const source = await palette(join(root, 'src/mascots/cosmo.png'));
  for (const format of ['png', 'webp']) {
    const scaled = await palette(join(root, `dist/mascots/cosmo-1024.${format}`));
    const foreign = [...scaled].filter((c) => !source.has(c));
    assert.equal(foreign.length, 0, `${format}: ${foreign.length} new colors`);
  }
});

test('favicon set exists', async () => {
  for (const file of ['favicon.ico', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
    assert.ok(await exists(`dist/favicon/${file}`), file);
  }
});

test('manifest matches files on disk', async () => {
  const manifest = JSON.parse(await readFile(join(root, 'dist/manifest.json'), 'utf8'));
  assert.ok(manifest.length >= 15);
  for (const entry of manifest) {
    assert.ok(entry.group && entry.name && entry.files.length, JSON.stringify(entry));
    for (const file of entry.files) assert.ok(await exists(`dist/${file.path}`), file.path);
  }
});

test('fonts.css urls resolve', async () => {
  const css = await readFile(join(root, 'fonts.css'), 'utf8');
  const urls = [...css.matchAll(/url\("?\.\/([^")]+)"?\)/g)].map((m) => m[1]);
  assert.ok(urls.length >= 4);
  for (const url of urls) assert.ok(await exists(url), url);
});
