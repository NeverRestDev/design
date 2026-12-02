import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { access, mkdtemp, writeFile, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readGuidelines } from '../lib/guidelines.mjs';
import { renderSkill, SKILL_FILE } from '../skill-index.mjs';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../skill-index.mjs', import.meta.url));
const MAX_LINES = 40;

test('skill lists every guideline with its summary', async () => {
  const guidelines = await readGuidelines();
  const skill = renderSkill(guidelines);
  for (const g of guidelines) {
    assert.ok(skill.includes(`../../guidelines/${g.name}.md`), g.name);
    assert.ok(skill.includes(g.summary), `${g.name} summary`);
  }
});

test(`skill stays within ${MAX_LINES} lines`, async () => {
  const lines = renderSkill(await readGuidelines()).trimEnd().split('\n').length;
  assert.ok(lines <= MAX_LINES, `${lines} lines`);
});

test('skill forbids storing brand content in memory', async () => {
  assert.match(renderSkill(await readGuidelines()), /never (copy or )?store brand content in memory/i);
});

test('every relative path in the skill exists', async () => {
  const skill = renderSkill(await readGuidelines());
  const paths = [...skill.matchAll(/`(\.\.\/[^`]+)`/g)].map((m) => m[1]);
  assert.ok(paths.length >= 10);
  for (const path of paths) await access(resolve(dirname(SKILL_FILE), path));
});

test('--check fails after a guideline is added', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'nr-skill-'));
  await cp(fileURLToPath(new URL('../../guidelines', import.meta.url)), join(dir, 'guidelines'), { recursive: true });
  const out = join(dir, 'SKILL.md');
  await run('node', [script, '--dir', join(dir, 'guidelines'), '--out', out]);
  await assert.doesNotReject(run('node', [script, '--check', '--dir', join(dir, 'guidelines'), '--out', out]));
  await writeFile(join(dir, 'guidelines', 'new-topic.md'), '---\ntitle: New\nsummary: New topic.\naudience: [everyone]\nstatus: v0\n---\n');
  await assert.rejects(run('node', [script, '--check', '--dir', join(dir, 'guidelines'), '--out', out]), (e) => e.code === 1);
});
