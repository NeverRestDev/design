import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { loadTokens } from './lib/load-tokens.mjs';
import { GUIDELINES_DIR } from './lib/guidelines.mjs';

const BLOCK = /(<!-- tokens:([\w.-]+) -->\n)[\s\S]*?(<!-- \/tokens -->)/g;

const LITERAL = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|rgba?\([^)]*\)|\b\d*\.?\d+rem\b/gi;

export const findLiterals = (text) => text.replace(BLOCK, '').match(LITERAL) ?? [];

const table = (headers, rows) =>
  [`| ${headers.join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

const code = (value) => `\`${value}\``;
const select = (tokens, predicate) => Object.entries(tokens).filter(([path, token]) => predicate(path, token));
const isColor = (path) => path.startsWith('color.');

const BLOCKS = {
  'color.core': (tokens) =>
    table(
      ['Token', 'Value', 'Use'],
      select(tokens, (path, t) => isColor(path) && t.tier === 'primitive').map(([path, t]) => [code(path), code(t.value), t.description ?? '']),
    ),
  'color.semantic': (tokens) =>
    table(
      ['Token', 'Maps to', 'Value', 'Use'],
      select(tokens, (path, t) => isColor(path) && t.tier === 'semantic').map(([path, t]) => [code(path), code(t.aliasOf ?? '—'), code(t.value), t.description ?? '']),
    ),
  'typography.families': (tokens) =>
    table(
      ['Role', 'Family', 'Full stack', 'Use'],
      select(tokens, (path) => path.startsWith('font.family.')).map(([path, t]) => [path.split('.').at(-1), t.raw[0], code(t.value), t.description ?? '']),
    ),
  'typography.scale': (tokens) =>
    table(
      ['Size', 'Value', 'Token'],
      select(tokens, (path) => path.startsWith('font.size.')).map(([path, t]) => [path.split('.').at(-1), code(t.value), code(path)]),
    ),
  'discord.roles': (tokens) =>
    table(
      ['Role', 'Color', 'Note'],
      select(tokens, (path) => path.startsWith('discord.role.')).map(([path, t]) => [path.split('.').at(-1), code(t.value), t.description ?? '']),
    ),
};

export function renderBlock(id, tokens) {
  const render = BLOCKS[id];
  if (!render) throw new Error(`unknown token block: ${id}`);
  return render(tokens);
}

export function syncText(text, tokens) {
  return text.replace(BLOCK, (_, open, id, close) => `${open}${renderBlock(id, tokens)}\n${close}`);
}

async function main() {
  const { values } = parseArgs({ options: { check: { type: 'boolean' }, dir: { type: 'string' } } });
  const dir = values.dir ?? GUIDELINES_DIR;
  const tokens = await loadTokens();
  const stale = [];
  const literals = [];
  for (const file of (await readdir(dir)).filter((f) => f.endsWith('.md'))) {
    const path = join(dir, file);
    const text = await readFile(path, 'utf8');
    const found = findLiterals(text);
    if (found.length) literals.push(`${file}: ${found.join(', ')}`);
    const synced = syncText(text, tokens);
    if (synced === text) continue;
    if (values.check) stale.push(file);
    else await writeFile(path, synced);
  }
  if (literals.length) {
    console.error(`Hand-written values in guidelines (use a token block or a token name):\n${literals.join('\n')}`);
    process.exit(1);
  }
  if (stale.length) {
    console.error(`Stale token blocks (run mise run gen): ${stale.join(', ')}`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
