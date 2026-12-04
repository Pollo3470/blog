import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';
import { SITE } from '../site';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const body = [
    `# ${SITE.title}`,
    '',
    `> ${SITE.description}`,
    '',
    '每篇文章都有 Markdown 原文：在文章 URL 后加 `.md`。',
    '',
    '## 文章',
    '',
    ...posts.map((p) => `- [${p.data.title}](${SITE.url}/posts/${p.id}.md): ${p.data.summary}`),
    '',
    '## 其他',
    '',
    `- [关于](${SITE.url}/about)`,
    `- [RSS](${SITE.url}/rss.xml)`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
