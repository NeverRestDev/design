import { cp, mkdir, rm } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ZipArchive } from 'archiver';

const require = createRequire(import.meta.url);
const ASSETS = dirname(require.resolve('@neverrestdev/assets/fonts.css'));
const OUT = fileURLToPath(new URL('../public/brand-assets', import.meta.url));
const ZIP = 'neverrest-brand-kit.zip';
const KIT_GROUPS = ['logo', 'mascots', 'planets', 'backgrounds'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(join(ASSETS, 'dist'), OUT, { recursive: true });
await cp(join(ASSETS, 'src/fonts'), join(OUT, 'fonts'), { recursive: true });

const archive = new ZipArchive({ zlib: { level: 9 } });
const done = new Promise((resolve, reject) => {
  const stream = createWriteStream(join(OUT, ZIP));
  stream.on('close', resolve);
  archive.on('error', reject);
  archive.pipe(stream);
});
for (const group of KIT_GROUPS) archive.directory(join(ASSETS, 'dist', group), `neverrest-brand-kit/${group}`);
archive.directory(join(ASSETS, 'src/fonts'), 'neverrest-brand-kit/fonts');
await archive.finalize();
await done;
