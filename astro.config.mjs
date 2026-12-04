// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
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
  // 等宽字体用于日期、标签、代码等“工程元信息”；中文仍走系统字体，不加载 CJK webfont。
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'JetBrains Mono',
      cssVariable: '--font-jetbrains',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      // 中文字体必须排在通用 monospace 之前：Windows 会把 monospace 解析成宋体，
      // 导致等宽元信息里的中文（如「系列」「置顶」）显示成宋体。
      fallbacks: ['ui-monospace', 'SF Mono', 'Menlo', 'Consolas', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans SC', 'monospace'],
    },
  ],
  vite: { plugins: [tailwindcss()] },
  integrations: [mdx(), sitemap()],
});
