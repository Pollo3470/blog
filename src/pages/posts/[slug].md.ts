import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, formatDate } from '../../lib/posts';
import { SITE } from '../../site';

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { post } = props as Awaited<ReturnType<typeof getStaticPaths>>[number]['props'];
  const head = [
    `# ${post.data.title}`,
    '',
    `> ${post.data.summary}`,
    '',
    `- 作者：${SITE.author}`,
    `- 发布：${formatDate(post.data.date)}`,
    `- 原文：${SITE.url}/posts/${post.id}`,
    '',
  ].join('\n');
  return new Response(`${head}\n${post.body ?? ''}`, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
