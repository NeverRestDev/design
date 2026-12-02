import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: glob({ base: '../../guidelines', pattern: '*.md' }),
    schema: docsSchema({
      extend: z.object({
        // Required for guidelines, enforced by scripts/lib/guidelines.mjs; optional here for site-only pages.
        summary: z.string().optional(),
        audience: z.array(z.enum(['everyone', 'dev'])).optional(),
        status: z.enum(['v0', 'settled']).optional(),
        order: z.number().optional(),
      }),
    }),
  }),
};
