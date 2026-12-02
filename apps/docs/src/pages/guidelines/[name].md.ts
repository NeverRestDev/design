import type { APIRoute, GetStaticPaths } from 'astro';
import { readGuidelines } from '../../../../../scripts/lib/guidelines.mjs';
import { readFile } from 'node:fs/promises';
import { GUIDELINES_DIR } from '../../repo';

export const getStaticPaths: GetStaticPaths = async () =>
  (await readGuidelines(GUIDELINES_DIR)).map((guideline) => ({ params: { name: guideline.name }, props: { file: guideline.file } }));

export const GET: APIRoute = async ({ props }) =>
  new Response(await readFile(props['file'] as string, 'utf8'), {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
