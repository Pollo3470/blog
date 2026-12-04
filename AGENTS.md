# blog

Pollo 的个人技术博客 `https://blog.pollochen.com`。Astro 7 纯静态站，部署到 Cloudflare Workers Static Assets，评论用 Giscus（本仓库的 GitHub Discussions）。

## 命令

| 命令 | 作用 |
| --- | --- |
| `astro dev --background` | 后台启动开发服务器；用 `astro dev status/logs/stop` 管理 |
| `npm run build` | 构建到 `dist/` 并生成 Pagefind 搜索索引 |
| `npm run check` | 类型检查 + 构建 + 站内链接与锚点检查（提交前必须通过） |
| `npm run preview` | 用 `wrangler dev` 按线上路由规则预览 `dist/` |
| `npm run deploy` | `check` 通过后 `wrangler deploy` |

`npm run dev` 下没有 `/pagefind/`，搜索框不可用属正常；要测搜索请先 build 再 preview。

## 结构

- `src/content/posts/*.md`：文章。文件名即 slug，URL 为 `/posts/<slug>`（无尾斜杠），**发布后不要改文件名**。
- `src/content.config.ts`：frontmatter schema（`title`、`date`、`summary` 必填；`updated`、`tags`、`pinned`、`draft`、`series`、`seriesOrder` 可选）。
- `src/site.ts`：站点信息、导航、系列登记（`SERIES`）、Giscus 配置。新系列先在 `SERIES` 登记，否则 schema 校验失败。
- `src/pages/`：页面与端点。`/posts/<slug>.md` 输出原文，`/llms.txt` 输出文章索引，`/rss.xml` 为订阅源。
- `src/scripts/mermaid.ts`：页面含 ` ```mermaid ` 代码块时才在浏览器里加载 mermaid 渲染；构建期不跑浏览器。
- `scripts/check-links.mjs`：检查 `dist/` 中所有站内链接与锚点。
- `wrangler.jsonc`：只托管 `dist/`，`html_handling: drop-trailing-slash`，`404.html` 兜底。

## 约定

- 写文章：在 `src/content/posts/` 新建 `<english-kebab-slug>.md`，图片放图床 `https://pic.pollochen.com`，不要提交到仓库。
- 系列文章用 `series` + `seriesOrder`，不要在正文手写系列导航或上下篇链接，页面会自动生成。
- 改样式优先改 `src/styles/global.css` 里的 CSS 变量；深浅色由 `<html class="dark">` 切换，并派发 `themechange` 事件（Mermaid、Giscus 依赖它）。
- 新增依赖前先确认 Astro / Cloudflare 官方是否已有内置方案。
- Conventional Commits。
