import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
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

export const collections = { posts };
