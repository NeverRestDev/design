import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_DIR = fileURLToPath(new URL('../../tokens', import.meta.url));
const ALIAS = /^\{([^}]+)\}$/;

const formatValue = (value, type) => {
  if (type === 'fontFamily' && Array.isArray(value)) {
    return value.map((name) => (/\s/.test(name) ? `"${name}"` : name)).join(', ');
  }
  if (type === 'cubicBezier' && Array.isArray(value)) return `cubic-bezier(${value.join(', ')})`;
  return String(value);
};

const flatten = (node, path, inheritedType, out) => {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) {
    out[path.join('.')] = {
      raw: node.$value,
      type,
      path,
      description: node.$description,
      tier: node.$extensions?.nr?.tier,
    };
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (!key.startsWith('$')) flatten(child, [...path, key], type, out);
  }
};

const resolve = (tokens, path, seen = new Set()) => {
  if (seen.has(path)) throw new Error(`circular token alias: ${[...seen, path].join(' -> ')}`);
  const token = tokens[path];
  if (!token) throw new Error(`unknown token: ${path}`);
  const alias = typeof token.raw === 'string' && token.raw.match(ALIAS);
  if (!alias) return token;
  const target = resolve(tokens, alias[1], new Set([...seen, path]));
  return { ...token, raw: target.raw, type: token.type ?? target.type, aliasOf: alias[1] };
};

export async function loadTokens(dir = DEFAULT_DIR) {
  const files = (await readdir(dir)).filter((file) => file.endsWith('.json')).sort();
  const flat = {};
  for (const file of files) {
    flatten(JSON.parse(await readFile(join(dir, file), 'utf8')), [], undefined, flat);
  }
  return Object.fromEntries(
    Object.keys(flat).map((path) => {
      const token = resolve(flat, path);
      return [path, { ...token, value: formatValue(token.raw, token.type) }];
    }),
  );
}
