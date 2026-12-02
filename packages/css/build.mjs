import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundleAsync } from 'lightningcss';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
const TARGETS = { chrome: 111 << 16, firefox: 113 << 16, safari: 16 << 16 | 4 << 8 };

const { code } = await bundleAsync({
  filename: resolve(ROOT, 'src/index.css'),
  targets: TARGETS,
  resolver: {
    resolve: (specifier, from) => (specifier.startsWith('.') ? resolve(dirname(from), specifier) : require.resolve(specifier)),
  },
});

await mkdir(resolve(ROOT, 'dist'), { recursive: true });
await writeFile(resolve(ROOT, 'dist/neverrest.css'), code);
