import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SERIES } from './site';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string(),
      tags: z.array(z.string()).default([]),
      pinned: z.boolean().default(false),
      draft: z.boolean().default(false),
      series: z.string().optional(),
      seriesOrder: z.number().int().positive().optional(),
    })
    .refine((d) => !d.series || (d.series in SERIES && d.seriesOrder !== undefined), {
      message: 'series 必须在 src/site.ts 的 SERIES 中登记，且需要 seriesOrder',
    }),
});

const projects = defineCollection({
  loader: file('./src/content/projects.yaml'),
  schema: z.object({
    name: z.string(),
    group: z.enum(['featured', 'contribution', 'work']),
    order: z.number().int().default(0),
    summary: z.string(),
    detail: z.string().optional(),
    role: z.string().optional(),
    status: z.enum(['active', 'archived']).default('active'),
    since: z.number().int(),
    stack: z.array(z.string()).default([]),
    repo: z.string().optional(),
    pipeline: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.url() })).min(1),
    posts: z.array(reference('posts')).default([]),
    prs: z.array(z.object({ title: z.string(), date: z.coerce.date(), href: z.url() })).default([]),
  }),
});

export const collections = { posts, projects };
