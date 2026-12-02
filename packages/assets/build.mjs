import { mkdir, readdir, rm, writeFile, copyFile } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const SIZES = [64, 128, 256, 512, 1024];
const SPRITE_GROUPS = ['logo', 'mascots', 'planets'];
const FAVICON_SOURCE = join(SRC, 'logo/logo.png');
const FAVICONS = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];
const ICO_SIZES = [16, 32, 48];

const CHANNELS = 4;

// Exact nearest-neighbour scaling on raw RGBA. sharp's resize premultiplies alpha,
// which invents new colors on semi-transparent pixel-art edges.
async function pixelResize(input, size) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const scale = size / Math.max(info.width, info.height);
  const width = Math.max(1, Math.round(info.width * scale));
  const height = Math.max(1, Math.round(info.height * scale));
  const out = Buffer.alloc(width * height * CHANNELS);
  for (let y = 0; y < height; y++) {
    const sourceY = Math.min(info.height - 1, Math.floor(y / scale));
    for (let x = 0; x < width; x++) {
      const sourceX = Math.min(info.width - 1, Math.floor(x / scale));
      data.copy(out, (y * width + x) * CHANNELS, (sourceY * info.width + sourceX) * CHANNELS, (sourceY * info.width + sourceX + 1) * CHANNELS);
    }
  }
  return sharp(out, { raw: { width, height, channels: CHANNELS } });
}

const listFiles = async (group, extension) =>
  (await readdir(join(SRC, group))).filter((file) => file.endsWith(extension)).sort();

async function buildSprites(group) {
  await mkdir(join(DIST, group), { recursive: true });
  const entries = [];
  for (const file of await listFiles(group, '.png')) {
    const name = parse(file).name;
    const input = join(SRC, group, file);
    const files = [];
    for (const size of SIZES) {
      const base = `${group}/${name}-${size}`;
      await (await pixelResize(input, size)).png({ compressionLevel: 9, palette: false }).toFile(join(DIST, `${base}.png`));
      await (await pixelResize(input, size)).webp({ lossless: true }).toFile(join(DIST, `${base}.webp`));
      files.push({ size, format: 'png', path: `${base}.png` }, { size, format: 'webp', path: `${base}.webp` });
    }
    entries.push({ group, name, files });
  }
  return entries;
}

async function buildBackgrounds() {
  const group = 'backgrounds';
  await mkdir(join(DIST, group), { recursive: true });
  const entries = [];
  for (const file of await listFiles(group, '.jpg')) {
    const name = parse(file).name;
    await copyFile(join(SRC, group, file), join(DIST, group, file));
    await sharp(join(SRC, group, file)).webp({ quality: 90 }).toFile(join(DIST, group, `${name}.webp`));
    const { width } = await sharp(join(SRC, group, file)).metadata();
    entries.push({
      group,
      name,
      files: [
        { size: width, format: 'jpg', path: `${group}/${file}` },
        { size: width, format: 'webp', path: `${group}/${name}.webp` },
      ],
    });
  }
  return entries;
}

async function buildFavicons() {
  const dir = join(DIST, 'favicon');
  await mkdir(dir, { recursive: true });
  const files = [];
  for (const [file, size] of FAVICONS) {
    await (await pixelResize(FAVICON_SOURCE, size)).png().toFile(join(dir, file));
    files.push({ size, format: 'png', path: `favicon/${file}` });
  }
  const icoLayers = await Promise.all(ICO_SIZES.map(async (size) => (await pixelResize(FAVICON_SOURCE, size)).png().toBuffer()));
  await writeFile(join(dir, 'favicon.ico'), await pngToIco(icoLayers));
  files.push({ size: Math.max(...ICO_SIZES), format: 'ico', path: 'favicon/favicon.ico' });
  return [{ group: 'favicon', name: 'favicon', files }];
}

await rm(DIST, { recursive: true, force: true });
const manifest = [
  ...(await Promise.all(SPRITE_GROUPS.map(buildSprites))).flat(),
  ...(await buildBackgrounds()),
  ...(await buildFavicons()),
];
await writeFile(join(DIST, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
