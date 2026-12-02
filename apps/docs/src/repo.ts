import { resolve } from 'node:path';

// Bundled pages lose import.meta.url-relative paths, so resolve from the app root (astro runs in apps/docs).
const REPO_ROOT = resolve(process.cwd(), '../..');

export const GUIDELINES_DIR = resolve(REPO_ROOT, 'guidelines');
export const TOKENS_DIR = resolve(REPO_ROOT, 'tokens');
