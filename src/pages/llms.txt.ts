import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';
import { getProjects } from '../lib/projects';
import { SITE } from '../site';

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const projects = await getProjects();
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
    '## 项目',
    '',
    ...projects.map((p) => `- [${p.data.name}](${p.data.links[0]!.href}): ${[p.data.summary, p.data.detail].filter(Boolean).join(' ')}`),
    '',
    '## 其他',
    '',
    `- [项目](${SITE.url}/projects)`,
    `- [关于](${SITE.url}/about)`,
    `- [RSS](${SITE.url}/rss.xml)`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
