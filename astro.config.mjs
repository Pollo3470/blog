// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://blog.pollochen.com',
  // 文章内链与历史外链都是 /posts/<slug>（无尾斜杠），输出 <slug>.html 直接匹配。
  trailingSlash: 'never',
  build: { format: 'file' },
  markdown: {
    processor: satteri({
      // 中文正文里的直引号、`--` 保持原样，不做智能标点替换。
      features: { smartPunctuation: false },
    }),
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    },
  },
  vite: { plugins: [tailwindcss()] },
  integrations: [mdx(), sitemap()],
});
