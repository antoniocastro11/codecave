import { relative, resolve } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { GYM_DIR, STUDY_DIR } from './lib/contentDir';

const nested = GYM_DIR ? relative(resolve(STUDY_DIR), resolve(GYM_DIR)) : '';
const skipGym = nested && !nested.startsWith('..') ? [`!${nested}/**`] : [];

const loader = (base: string | null, skip: string[] = []) =>
  base
    ? glob({ pattern: ['**/*.{md,mdx}', '!**/node_modules/**', '!**/.*/**', ...skip], base })
    : { name: 'empty', load: async () => {} };

const study = defineCollection({
  loader: loader(STUDY_DIR, skipGym),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    category: z.string().default('Sem categoria'),
    tags: z.array(z.string()).default([]),
    updatedAt: z.coerce.date().optional(),
  }),
});

const gym = defineCollection({
  loader: loader(GYM_DIR),
  schema: z.object({
    title: z.string().optional(),
    platform: z.enum(['LeetCode', 'HackerRank', 'Beecrowd', 'Outro']).default('Outro'),
    url: z.string().url().optional(),
    language: z.string().default('Outro'),
    tags: z.array(z.string()).default([]),
    date: z.coerce.date().optional(),
  }),
});

export const collections = { study, gym };
