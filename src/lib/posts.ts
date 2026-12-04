import { getCollection, type CollectionEntry } from 'astro:content';
import { SERIES } from '../site';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export function getSeriesPosts(posts: Post[], series: string): Post[] {
  return posts
    .filter((p) => p.data.series === series)
    .sort((a, b) => (a.data.seriesOrder ?? 0) - (b.data.seriesOrder ?? 0));
}

export function seriesTitle(id: string): string {
  return SERIES[id]?.title ?? id;
}

/** 按中文字符与英文单词估算阅读时间（分钟），代码块按单词计。 */
export function readingMinutes(body = ''): number {
  const cjk = (body.match(/[㐀-鿿豈-﫿]/g) ?? []).length;
  const words = (body.replace(/[㐀-鿿豈-﫿]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 200));
}

export function tagSlug(tag: string): string {
  return tag.toLowerCase().replace(/\s+/g, '-');
}

export function collectTags(posts: Post[]): { tag: string; count: number }[] {
  const map = new Map<string, { tag: string; count: number }>();
  for (const p of posts)
    for (const t of p.data.tags) {
      const key = t.toLowerCase();
      const e = map.get(key) ?? { tag: t, count: 0 };
      e.count++;
      map.set(key, e);
    }
  return [...map.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

const fmt = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' });
export function formatDate(d: Date): string {
  return fmt.format(d).replaceAll('/', '-');
}

/** 系列文章在系列上下文里去掉「XX 系列教程（三）：」前缀，只留本篇标题。 */
export function shortTitle(post: Post): string {
  if (!post.data.series) return post.data.title;
  return post.data.title.replace(/^.+?（[一二三四五六七八九十百\d]+）[：:]\s*/, '') || post.data.title;
}

export type ListEntry =
  | { kind: 'post'; post: Post; date: Date }
  | { kind: 'series'; id: string; posts: Post[]; date: Date };

/** 时间线条目：同一系列折叠成一条，日期取系列最新一篇。 */
export function timeline(posts: Post[]): ListEntry[] {
  const entries: ListEntry[] = [];
  const seen = new Set<string>();
  for (const p of posts) {
    const s = p.data.series;
    if (!s) {
      entries.push({ kind: 'post', post: p, date: p.data.date });
    } else if (!seen.has(s)) {
      seen.add(s);
      entries.push({ kind: 'series', id: s, posts: getSeriesPosts(posts, s), date: p.data.date });
    }
  }
  return entries;
}

/** 不折叠系列，逐篇列出（标签页等筛选结果用）。 */
export function asEntries(posts: Post[]): ListEntry[] {
  return posts.map((post) => ({ kind: 'post', post, date: post.data.date }));
}
