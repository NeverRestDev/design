import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

export const GUIDELINES_DIR = fileURLToPath(new URL('../../guidelines', import.meta.url));

const AUDIENCES = ['everyone', 'dev'];
const STATUSES = ['v0', 'settled'];

const validate = (file, data) => {
  const fail = (message) => {
    throw new Error(`${file}: ${message}`);
  };
  for (const field of ['title', 'summary']) {
    if (typeof data[field] !== 'string' || !data[field].trim()) fail(`missing ${field}`);
  }
  if (!Array.isArray(data.audience) || !data.audience.length || !data.audience.every((a) => AUDIENCES.includes(a))) {
    fail(`audience must be a non-empty list of ${AUDIENCES.join('|')}`);
  }
  if (!STATUSES.includes(data.status)) fail(`status must be ${STATUSES.join('|')}`);
};

export async function readGuidelines(dir = GUIDELINES_DIR) {
  const files = (await readdir(dir)).filter((file) => file.endsWith('.md'));
  const guidelines = await Promise.all(
    files.map(async (file) => {
      const path = join(dir, file);
      const { data, content } = matter(await readFile(path, 'utf8'));
      validate(file, data);
      return {
        file: path,
        name: basename(file, '.md'),
        title: data.title,
        summary: data.summary.trim(),
        audience: data.audience,
        status: data.status,
        order: typeof data.order === 'number' ? data.order : Number.MAX_SAFE_INTEGER,
        body: content,
      };
    }),
  );
  return guidelines.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
