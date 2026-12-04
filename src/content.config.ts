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
    /** featured：主项目；contribution：上游贡献；work：其他作品。页面按此顺序分区 */
    group: z.enum(['featured', 'contribution', 'work']),
    /** 同一分区内的排序，小的在前 */
    order: z.number().int().default(0),
    /** 一句话说明“这是什么”，优先用官方描述或作者 README 原话 */
    summary: z.string(),
    /** 只写 summary、流程示意、PR 列表之外的增量信息 */
    detail: z.string().optional(),
    role: z.string().optional(),
    status: z.enum(['active', 'archived']).default('active'),
    since: z.number().int(),
    stack: z.array(z.string()).default([]),
    /** owner/name，用于构建期拉取 star 等数据（失败时不显示） */
    repo: z.string().optional(),
    /** 主项目的流程示意，按顺序展示 */
    pipeline: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.url() })).min(1),
    posts: z.array(reference('posts')).default([]),
    /** 上游贡献：已合并的 PR */
    prs: z.array(z.object({ title: z.string(), date: z.coerce.date(), href: z.url() })).default([]),
  }),
});

export const collections = { posts, projects };
