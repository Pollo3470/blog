# blog

Pollo 的个人技术博客 `https://blog.pollochen.com`。Astro 7 纯静态站，部署到 Cloudflare Workers Static Assets，评论用 Giscus（本仓库的 GitHub Discussions）。

## 命令

| 命令 | 作用 |
| --- | --- |
| `astro dev --background` | 后台启动开发服务器；用 `astro dev status/logs/stop` 管理 |
| `npm run build` | 构建到 `dist/` 并生成 Pagefind 搜索索引 |
| `npm run check` | 类型检查 + 构建 + 站内链接与锚点检查（提交前必须通过） |
| `npm run preview` | `check` 通过后用 `cf previews deploy ./dist` 发布预览 |
| `npm run deploy` | `check` 通过后用 `cf deploy ./dist` 发布生产 |

`npm run dev` 下没有 `/pagefind/`，搜索框不可用属正常；要测搜索请先 build，再发预览。

Cloudflare 一律用 `cf` CLI（`cloudflare.config.ts`），不要引入 Wrangler 配置。纯静态站用 `cf deploy ./dist` 部署为 assets-only Worker，不需要 Astro 的 Cloudflare 适配器。生产地址 `https://blog.pollochen.com`，workers.dev 地址 `https://blog.chenrunnan00.workers.dev`。

## 结构

- `src/content/posts/*.md`：文章。文件名即 slug，URL 为 `/posts/<slug>`（无尾斜杠），**发布后不要改文件名**。
- `src/content.config.ts`：frontmatter schema（`title`、`date`、`summary` 必填；`updated`、`tags`、`pinned`、`draft`、`series`、`seriesOrder` 可选）。
- `src/content/projects.yaml`：项目页数据（`/projects`、首页项目区、关于页、`llms.txt` 共用）。`group` 分为主项目、上游贡献、其他作品（页面按此顺序，同组内按 `order`；首页只展示主项目，放在名字下方）；`summary` 一句话说明“是什么”（优先官方描述或作者 README 原话），`detail` 只写增量信息；上游贡献用 `prs` 逐条列已合并 PR。`repo` 用于构建期拉取 stars、forks、最新版本与 license（拉取失败只是不显示，不会让构建失败）。项目不放截图或配图。
- `src/site.ts`：站点信息、导航、系列登记（`SERIES`）、Giscus 配置。新系列先在 `SERIES` 登记，否则 schema 校验失败。
- `src/pages/`：页面与端点。`/posts/<slug>.md` 输出原文，`/llms.txt` 输出文章索引，`/rss.xml` 为订阅源。
- `src/scripts/code.ts`：给正文代码块加语言标签与复制按钮。
- `src/scripts/mermaid.ts`：页面含 ` ```mermaid ` 代码块时才在浏览器里加载 mermaid 渲染；构建期不跑浏览器。
- `scripts/check-links.mjs`：检查 `dist/` 中所有站内链接与锚点。
- `cloudflare.config.ts`：Worker 名称与静态资源路由（`htmlHandling: drop-trailing-slash`，`404.html` 兜底）。
- `public/_headers`：`/_astro/*` 长缓存，`*.md` 的 Content-Type。

## 约定

- 写文章：在 `src/content/posts/` 新建 `<english-kebab-slug>.md`，图片放图床 `https://pic.pollochen.com`，不要提交到仓库。
- 系列文章用 `series` + `seriesOrder`，不要在正文手写系列导航或上下篇链接，页面会自动生成。
- 视觉：中性底色 + 单一绿色强调色，发丝边框，等宽字体（JetBrains Mono，经 Astro Fonts API 自托管）只用于日期、标签、序号等拉丁字符元信息；纯中文标签（如「置顶」「系列」）用正文字体，不加字间距。等宽字体的回退链在 `astro.config.mjs`，中文字体必须排在通用 `monospace` 之前，否则 Windows 会显示成宋体。动效以 CSS 为主（跨页面 View Transitions、滚动驱动的顶栏与阅读进度、`.reveal` 渐入），JS 只用于主题切换时的 `startViewTransition`；都要尊重 `prefers-reduced-motion`。Mermaid 主题色在 `src/scripts/mermaid.ts` 里写死，改色板时同步。
- 文案：Agent 只写说明书，不代写自我介绍。作者口吻的句子（自述、头衔、立场）只用作者本人提供的原话，没有就不渲染（关于页 `intro` 为空时整块隐藏）。首页不放简介或标语：名字下方只有链接行与主项目卡，由内容说明身份；不加按月份标注的“近况/动态”块（无自动部署时会过期，且更新稀疏时反而显得停更）；中性说明只陈述可核实的事实，优先复用作者原话；元信息用最短的名词短语。不从现有文章反推“本站写什么”，同一句话不在两处重复。
- 改样式优先改 `src/styles/global.css` 里的 CSS 变量；深浅色由 `<html class="dark">` 切换，并派发 `themechange` 事件（Mermaid、Giscus 依赖它）。
- 新增依赖前先确认 Astro / Cloudflare 官方是否已有内置方案。
- Conventional Commits。
