import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CONTENT_DIR } from './lib/contentDir';

const loader = (dir: string) =>
  glob({ pattern: '**/*.{md,mdx}', base: `${CONTENT_DIR}/${dir}` });

const study = defineCollection({
  loader: loader('study'),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    category: z.string(),
    tags: z.array(z.string()),
    updatedAt: z.coerce.date(),
  }),
});

const gym = defineCollection({
  loader: loader('gym'),
  schema: z.object({
    title: z.string(),
    platform: z.enum(['LeetCode', 'HackerRank', 'Beecrowd', 'Outro']),
    url: z.string().url().optional(),
    language: z.string(),
    tags: z.array(z.string()),
    date: z.coerce.date(),
  }),
});

const pdi = defineCollection({
  loader: loader('pdi'),
  schema: z.object({
    title: z.string(),
    targetDate: z.coerce.date().optional(),
    status: z.enum(['In Progress', 'Completed', 'Backlog']),
    priority: z.enum(['High', 'Medium', 'Low']),
    category: z.string().optional(),
    date: z.coerce.date().optional(),
    steps: z.array(z.object({ text: z.string(), done: z.boolean() })).optional(),
  }),
});

export const collections = { study, gym, pdi };
