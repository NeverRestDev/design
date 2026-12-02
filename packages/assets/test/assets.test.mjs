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

const sizesFor = async (group, name) => {
  const { width, height } = await sharp(join(root, 'src', group, `${name}.png`)).metadata();
  return SIZES.filter((size) => size <= Math.max(width, height));
};

test('every sprite has each size up to its source size in png and webp', async () => {
  for (const [group, name] of await sprites()) {
    const sizes = await sizesFor(group, name);
    assert.ok(sizes.length > 0, `${group}/${name} has sizes`);
    for (const size of sizes) {
      for (const format of ['png', 'webp']) {
        assert.ok(await exists(`dist/${group}/${name}-${size}.${format}`), `${group}/${name}-${size}.${format}`);
      }
    }
  }
});

test('never upscales: no output is larger than its source', async () => {
  for (const [group, name] of await sprites()) {
    const { width, height } = await sharp(join(root, 'src', group, `${name}.png`)).metadata();
    for (const size of SIZES.filter((s) => s > Math.max(width, height))) {
      assert.ok(!(await exists(`dist/${group}/${name}-${size}.png`)), `${group}/${name}-${size}.png should not exist`);
    }
  }
});

const MAX_MEAN_DIFF = 2;
const rawPixels = (input) => sharp(input).ensureAlpha().raw().toBuffer();

test('downscaling filters like an area/lanczos resample, not nearest-neighbour speckle', async () => {
  const output = await rawPixels(join(root, 'dist/planets/earth-64.png'));
  const reference = await rawPixels(await sharp(join(root, 'src/planets/earth.png')).resize(64, 64, { fit: 'inside' }).png().toBuffer());
  let diff = 0;
  for (let i = 0; i < output.length; i++) diff += Math.abs(output[i] - reference[i]);
  const mean = diff / output.length;
  assert.ok(mean < MAX_MEAN_DIFF, `mean channel difference ${mean.toFixed(2)} vs filtered reference`);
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
