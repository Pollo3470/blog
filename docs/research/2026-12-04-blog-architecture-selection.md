# 个人博客架构选型调研报告

> 调研日期：2026-12-04  
> 目标站点：`https://blog.pollochen.com`（现仓库：`repos/astro-gyoza`）  
> 核心约束：**由 AI Coding Agent 长期担任项目负责人与持续维护者**，面向 AI Agent / 全栈工程师的个人技术品牌与内容阵地。

> **最终决定（2026-12-04，已拍板，优先于下文推荐）**
>
> - 新建仓库 `Pollo3470/blog`（本地 `repos/blog`）从零重建；旧仓库 `Pollo3470/astro-gyoza` 已在 GitHub 归档，并移出工作区与 Agent 上下文。下文对旧仓库的描述仅作历史记录。
> - 除文章正文外不保留任何旧资产：不做旧站止血、不做新旧并行，新站验收通过后直接切换域名。
> - 部署：Cloudflare Workers Static Assets（用 `cf` CLI 部署）。评论：Giscus（`Pollo3470/blog` 的 Discussions），不再使用 Waline。视觉：简洁工程风，深浅双主题。
> - 第 4.3、4.4、5 节中「保留 Waline」「默认留在 Vercel」「旧站止血」等建议均已被上述决定取代。

> **核实说明（2026-12-04）**  
> 本文第 3、4 节的外部事实已逐条对照一手来源核实：npm registry（`npm view <pkg> version time`）、GitHub API（releases、仓库 `pushed_at`/stars、模板仓库的 `package.json`）、官方文档与官方博客深链接，见文末编号一致的参考列表。修订要点：
>
> - **已更正**：现仓库实际锁定的 Astro 版本（`4.16.18`，不是 4.6.1）；Fonts API 是 Astro 6 引入的，不是 Astro 7；Fuwari 仍停留在 Astro 5.13 + Tailwind 3，并没有跟进 v6/v7；Quartz 已到 v5，不是 Quartz 4；Cloudflare 并未宣布 Pages「进入维护态」；`workerd` 本地运行只适用于 SSR 适配器场景；ArcReel stars 改为当前值。
> - **已补充**：rehype-mermaid 自带不依赖 Playwright 的 `pre-mermaid` 策略；`excludeLangs` 的引入版本与默认值；Pagefind 1.5 / 1.6 的 CJK 分词机制；Vercel Hobby 条款原文；各版本的官方升级指南链接。
> - **标为「未核实」**：少量产品特性描述（见正文标注）。第 1 节的仓库内部审计数据已在本地仓库逐项复核：真实文章 11 篇 + 4 篇模板示例、7 处 Mermaid 分布在 4 篇文章、部署工作流需安装 `fonts-noto-cjk` 与 Playwright Chromium、最近 14 个提交中有 6 个与 CI/Playwright/Mermaid 修复相关、`src/config.json` 的 bio 仍为 "Backend developer."。
> - **结论**：核实结果不推翻「Astro 最新版 + 自建极简底座」的推荐，反而加强了它（Fuwari 落后、`@astrojs/tailwind` 已废弃、Astro 4→7 跨度属实）。

---

## 1. 现状审计：`repos/astro-gyoza` 为什么显得「老旧」

对 `repos/astro-gyoza` 的代码、依赖、内容和 CI 记录审计后，当前架构存在四类明确的技术债：

### 1.1 技术栈跨代滞后（落后 3 个大版本）

| 维度           | 现有现状（`repos/astro-gyoza`）                                                                          | 2026 年底主流基线                                                                           | 差距说明                                                                                                                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Astro**      | `package.json` 声明 `^4.6.1`；`pnpm-lock.yaml` 实际锁定 **`4.16.18`**（v4 最后一版，2024-12-18 发布）[2] | **Astro `7.4.14`**（npm 发布于 2026-12-01）[2]                                              | 跨越三个大版本：v5（Content Layer API、Vite 6）[6]、v6（Vite 7 + Environment API、Fonts API、Zod 4、移除旧版集合）[4][5]、v7（Rust 编译器、Rust Markdown 管线、Vite 8/Rolldown、`--background` 等 Agent 工具）[1][3][7] |
| **样式方案**   | `tailwindcss ^3.4.3` + `@astrojs/tailwind ^5.1.0`                                                        | **Tailwind CSS v4**（当前 `4.3.5`）+ `@tailwindcss/vite`                                    | Astro 官方文档已把 `@astrojs/tailwind` 标为 **Deprecated**，只保留用于 Tailwind 3 的旧项目[11]；v4 推荐的写法是 Vite 插件加 CSS 内 `@import "tailwindcss";`[9][10]                                                      |
| **页面切换**   | `@swup/astro ^1.4.1`                                                                                     | 原生 `<ClientRouter />`（`astro:transitions`），或者直接用浏览器原生跨文档 View Transitions | 第三方 DOM 替换库容易与脚本生命周期冲突。Astro 官方文档也指出，随着浏览器 API 演进，`<ClientRouter />` 的额外功能「会越来越不必要」[12]                                                                                 |
| **前端运行时** | React 18 + Framer Motion 11 + Jotai 2 + Radix Dialog + react-toastify                                    | 静态页面默认零 JS，仅交互岛按需加载                                                         | 一个静态博客为了主题切换、滚动监听、弹窗和动画引入了整套 React 状态与动画运行时                                                                                                                                         |
| **内容集合**   | Legacy `type: 'content'`（`src/content/config.ts`）                                                      | Content Layer API（`src/content.config.ts` + Loaders）                                      | Astro 6 已移除旧版 Content Collections 的自动兼容和 `legacy.collections` 开关（迁移期另有临时的 `legacy.collectionsBackwardsCompat` 开关可用）[5]                                                                       |
| **上游模板**   | `lxchapu/astro-gyoza`：共 83 次提交，315 stars；2024-08-25 之后只有 1 次提交（2026-08-06）[15]           | 活跃框架或自有底座                                                                          | 上游基本停更。第三方主题绑定了 9 个自定义 remark/rehype 插件和固定的 UI 结构，深度演进受限                                                                                                                              |

### 1.2 构建与部署链路极其脆弱（头号工程痛点）

- 现有文章中共有 **7 处 Mermaid 图表**（全部为 `flowchart TB/LR` 与 `sequenceDiagram`，且**全部包含中文标签**），分布在 `mp-mcp-dev.md` 和 `vps-xray-00/01/06` 中。
- 现有方案采用 `rehype-mermaid`（`strategy: 'img-svg'`）。该插件在浏览器之外运行时依赖 **Playwright + 浏览器**（官方 README 要求 `npx playwright install --with-deps chromium`）[26]。
- 这直接导致最近 14 条 Git 提交中有 **6 条在修 CI / Playwright / Mermaid 中文渲染问题**：
  - `package.json` 的 `postinstall` 每次 `pnpm i` 都会拉取 Chromium；
  - `.github/workflows/deploy.yml` 不得不锁死 `ubuntu-24.04`、运行 `apt-get install -y fonts-noto-cjk`、`playwright install --with-deps chromium`，且无法走 Vercel 原生 Git 构建，只能由 GitHub Actions 编译后用 `vercel deploy` 上传 `dist/`。
- **注意**：这一痛点**不需要重建也能止血**——把 `rehype-mermaid` 改成 `pre-mermaid` 策略并在页面按需加载 `mermaid`，就能去掉 Playwright 与字体依赖[26]。因此它不是「必须重建」的论据；重建的理由主要在 1.1（跨 3 个大版本、上游停更、静态博客背着整套 React 运行时）与 1.3（缺系列专栏、定位错位）。

### 1.3 内容与个人品牌错位

- 真实文章目前 **11 篇**（含 7 篇 VPS/Xray 系列、`mattpocock-skills.md`、`mp-mcp-dev.md`、`vps-guide.md`、`fix-inotify-watch-limit-reached.md`），另有 4 篇未清理的模板示例文章（`embed.md`、`guide.md`、`how-to-use-icons.md`、`markdown.md`）。
- 缺乏原生**系列专栏（Series）**支持：VPS 系列每篇开头只能手动复制粘贴一段 7 行的 `> **系列导航**` 引用块。
- 个人定位已严重过期：`src/config.json` 仍写着 `"bio": "Backend developer."` / `"description": "Java, Python"`，没有体现当前 **AI 视频 / Agent 工程师、ArcReel 作者**的身份（`ArcReel/ArcReel` 截至 2026-12-04 约 7.1k stars）和代表作。

### 1.4 必须保留的既有资产

- **URL 路由**：`/posts/<slug>`、`/archives`、`/projects`、`/about`、`/friends`、`/tags/<tag>`、`/categories/<category>`、`/rss.xml`（保证既有外链与搜索引擎索引不失效）。
- **外部服务**：图床 `https://pic.pollochen.com`（PicGo）、评论后端 `https://waline.pollochen.com`（Waline）、域名 `blog.pollochen.com`（Cloudflare DNS）。

---

## 2. 选型核心判准（AI 长期负责视角）

因为今后博客的**项目负责人与持续维护权归属 AI Coding Agent**，选型标准与传统「找个好看皮肤套上」有本质区别：

1. **架构透明度与所有权（Agent Legibility）**：依赖少、目录扁平、无黑盒主题抽象，Agent 读几个文件就能掌握全局并安全重构。
2. **强类型与可机械验证（Verifiable）**：TypeScript strict + Zod 内容 schema + 编译期类型检查 + 自动化校验（构建、断链、格式化），让每次修改都有确定性反馈闭环。
3. **长期抗腐化（Low Dependency Rot）**：构建链路零重型系统依赖（彻底去掉 Playwright/apt），跨版本演进路线清晰，社区生命力强。
4. **内容表达与未来扩展上限**：Markdown 为本，同时支持 **MDX 交互式 React 组件**（契合 AI/Agent 技术演示）、系列专栏、双语扩展、`llms.txt` / 原始 Markdown 端点（AI-readable blog）以及与 `personal-wiki` 的内容协同。

---

## 3. 候选方案横向调研（基于一手官方信息源）

### 3.1 方案总览对比

> 星级为主观评估，不是外部事实。

| 方案                                | 最新版本（2026-12-04）                                        | AI 可维护性                | 运行时性能               | MDX / 交互能力         | 中文搜索 & 生态                | 迁移成本             | 综合评级                    |
| ----------------------------------- | ------------------------------------------------------------- | -------------------------- | ------------------------ | ---------------------- | ------------------------------ | -------------------- | --------------------------- |
| **A. Astro 7 + 自建极简底座**       | Astro `7.4.14` + Tailwind `4.3.5`                             | ★★★★★                      | ★★★★★（默认零 JS）       | ★★★★★（React Islands） | ★★★★★（Pagefind 支持中文分词） | 中低（1–2 天，预估） | **首选推荐**                |
| **B. Astro 成熟模板（AstroPaper）** | AstroPaper `7.2.1`（依赖 `astro ^7.4.12`）                    | ★★★★☆                      | ★★★★★                    | ★★★★☆                  | ★★★★★                          | 低（半天，预估）     | 备选（适合极速切换）        |
| **C. Next.js 16 + Fumadocs MDX**    | Next.js `16.5.0` + `fumadocs-core 16.19.10`                   | ★★★☆☆                      | ★★★☆☆（带 React 运行时） | ★★★★★（全栈 React）    | ★★★★☆                          | 中                   | 备选（仅重度 Web App 需要） |
| **D. Hugo**                         | Hugo `v0.171.0`                                               | ★★☆☆☆（Go 模板无类型检查） | ★★★★★                    | ★☆☆☆☆（无 MDX/React）  | ★★★☆☆                          | 中                   | 不推荐                      |
| **E. VitePress / Quartz 5**         | VitePress `1.6.4`（`2.0.0-alpha.21` 预发布）/ Quartz `v5.4.2` | ★★★☆☆                      | ★★★★☆                    | ★★★☆☆（Vue / JSX）     | ★★★★☆                          | 中                   | 定位错配（文档/笔记站）     |
| **F. 原地升级 `astro-gyoza`**       | Astro `4.16.18` → `7.4.14`                                    | ★★☆☆☆                      | ★★★☆☆                    | ★★★☆☆                  | ★★★★☆                          | 高（连跨 3 大版本）  | **明确不推荐**              |

### 3.2 各方案一手事实与深度评估

#### 方案 A：Astro 7 + Clean-Room 自建极简底座（推荐）

- **一手事实**：
  - **Astro 7.0** 于 2026-06-22 发布[1]，当前最新稳定版为 **`7.4.14`**（npm 与 GitHub Release 均为 2026-12-01）[2]。官方发布文章与 v7 升级指南中的要点如下：
    - `.astro` 编译器改为 Rust 重写，并且是「唯一编译器」（`astro` 依赖 `@astrojs/compiler-rs`）[1][3]。
    - Markdown/MDX 改走 Rust 管线（默认 Sätteri）[1]。
    - 升级到 **Vite 8 + Rolldown**，官方基准称构建提速 **15–61%**[1]。
    - 不再自动纠正 HTML：未闭合标签会直接报错[1]。
    - Route Caching 转为稳定[1]。
    - 面向 AI Agent 新增 `astro dev --background`（以后台进程运行 dev server，同时开启 JSON 日志；在 macOS/Linux 上检测到 AI Agent 时会自动启用），以及 `astro dev --json`、`stop` / `status` / `logs` 子命令[1][7]。
  - **Fonts API** 是 **Astro 6.0**（2026-03-10）引入的内置能力，不是 Astro 7 新增[4]。Astro 6 的其他要点：Zod 4 负责内容 schema 校验、Vite 7、Vite Environment API[4][5]。
  - **Cloudflare 收购**：2026-01-16，Astro 官方博客发布《The Astro Technology Company joins Cloudflare》。原文承诺：「Astro stays open-source and MIT-licensed」「Astro's open governance and current roadmap remain in place」「fully committed to maintaining Astro as a platform-agnostic framework」[8]。（Cloudflare 博客上的对应公告本次未单独核实。）
  - **Tailwind CSS v4**：Astro 官方文档的 `@astrojs/tailwind` 页面已标为 **Deprecated**，原文为「Tailwind CSS now offers a Vite plugin which is the preferred way to use Tailwind 4 in Astro」[11]。Astro `>=5.2.0` 可以用 `astro add tailwind` 自动安装 `@tailwindcss/vite`[10]；Tailwind 官方指南采用 `vite.plugins: [tailwindcss()]` 加 `@import "tailwindcss";`[9]。注意：npm 上的 `@astrojs/tailwind`（`6.0.2`）没有设置 deprecated 标记，「废弃」以文档为准。
- **为什么最适合「AI 当负责人」**：
  - 全部组件、布局、样式与数据层都是仓库内自有代码（预计核心源码只有千余行清晰的 `.astro`/`.ts`），没有第三方主题的隐藏约定和过度封装（告别 Jotai / Swup / Framer Motion）。
  - 内容集合基于 Astro Content Layer API + Zod 4 强类型校验（`astro@7.4.14` 依赖 `zod ^4.6.7`）。Agent 修改字段或新增 `series` 专栏时，编译期就会暴露所有受影响的位置。
  - Astro 7 的 `--background` / JSON 日志让 Agent 有官方支持的方式来管理 dev server 并读取结构化反馈[7]。
  - 普通文章页输出纯静态 HTML + CSS，没有前端框架负担。需要展示 AI Agent 工作流或交互式 Demo 时，局部挂载 React Island（MDX）即可，复用你的 React/TypeScript 技术栈。
- **Markdown 管线（本地复核，Context7 查 Astro 官方文档）**：Astro 7 默认用 Rust 实现的 Sätteri 渲染 `.md/.mdx`，不再默认安装 `@astrojs/markdown-remark`；remark/rehype 插件要么移植为 Sätteri 的 MDAST/HAST 插件，要么安装 `@astrojs/markdown-remark` 并设置 `markdown.processor: unified({...})` 继续使用[3]。`markdown.syntaxHighlight.excludeLangs` 在 v7 文档中仍然存在。现有 11 篇真实文章**没有用到**数学公式、`remark-directive` 的 spoiler/embed 语法（只有模板示例 `embed.md`、`markdown.md` 用到），所以新底座只需覆盖：代码高亮、标题锚点、外链/图片处理、阅读时间、Mermaid。建议新底座直接用 Sätteri 默认管线，确实缺什么再写少量 Sätteri 插件，兜底方案是 `unified()`。
- **潜在代价**：需要一次性完成设计系统与页面实现（可以由 Agent 先做设计稿/原型评审，再落地）。

#### 方案 B：Astro + 头部开源模板（`AstroPaper` / `Fuwari`）

- **一手事实**（GitHub API 与仓库 `package.json`，2026-12-04 读取）：
  - **`satnaing/astro-paper`**：5.2k stars，默认分支最后一次提交是 2026-11-21（`bump: version 7.2.0 → 7.2.1`）。依赖为 `astro ^7.4.12`、`tailwindcss`/`@tailwindcss/vite ^4.3.5`、`pagefind ^1.6.0`，要求 `node >=22.23.4`；`astro.config.ts` 使用了 Astro Fonts API（`fontProviders.google()`）[13]。**已核实**：它确实跟进了 Astro 7。
  - **`saicaca/fuwari`**：5.2k stars，但默认分支最后一次提交是 **2025-12-11**（依赖 bump）。依赖仍为 **`astro 5.13.10` + `tailwindcss ^3.4.19` + `@astrojs/tailwind` + `@swup/astro`**，另有 `pagefind ^1.4.0` 和 `@biomejs/biome 2.2.5`[14]。**与草稿不符**：它没有跟进 Astro 6/7，技术栈与现有 Gyoza 同代。
- **取舍判断**：
  - `Fuwari` 视觉风格偏二次元个人站，和 Gyoza 同质；技术栈也停在 Astro 5 + Tailwind 3 + Swup，选它等于换一个同样需要大升级的模板，**排除**。
  - `AstroPaper` 排版克制、紧跟上游，但原生不带项目展示、系列专栏、友链等结构，深度魔改后同样会脱离上游更新。因此**更建议参考 AstroPaper 的极简信息架构，但按方案 A 自建干净的代码库**。

#### 方案 C：Next.js 16.5 + Fumadocs MDX

- **一手事实**：
  - **Next.js `16.5.0`** 于 2026-12-02 发布。官方博客摘要为「faster Turbopack builds, cross-deployment caching, Go Route Handlers」，同日还发布了实验性的 Go `route.go` 支持[16]。
  - 静态导出（`output: 'export'`）不支持「Image Optimization with the default `loader`」、ISR、Server Actions、Rewrites/Redirects/Headers、Proxy 等需要服务器的特性；`next/image` 必须改用自定义 loader；Cache Components 暂不支持静态导出[17]。
  - Next.js 15 起，`params`、`searchParams`、`cookies()`、`headers()` 等 Request-time API 改为异步（breaking change）[18]。
  - **Fumadocs** 官方支持 Next.js（推荐）、React Router、TanStack Start、Waku、Astro 五个框架；其中 Astro 方案为「content collections and MDX rendered as React islands」[19]。（草稿中「内置 Zod 博客集合与搜索」的说法本次**未核实**，已删除。）
- **取舍判断**：
  - 对个人博客而言属于「杀鸡用牛刀」：每个静态页面仍要下发 React 客户端水合包，而且 Next.js 的大版本演进（异步 API、缓存模型）带来的升级维护成本明显高于 Astro。只有计划把博客演进为重交互的动态 Web 应用（含账号、在线工具、数据库）时才值得选。

#### 方案 D：Hugo（v0.171.0）

- **一手事实**：Hugo **`v0.171.0`** 于 2026-11-30 发布（主要新特性是 `images.Meta` 写入 EXIF/XMP）[20]。v0.146.0（2025-04-10）带来「fully refreshed template system」[21]；v0.165.0 把 `tailwindcss` 从默认的 `security.exec.allow` 列表中移除[22]。
- **取舍判断**：Go `html/template` 缺乏类型安全与现代组件化抽象，无法嵌入 React/MDX 交互示例，AI Agent 重构和维护前端交互的效率明显低于 Astro + TypeScript。

#### 方案 E：VitePress / Quartz 5 / Astro Starlight

- **一手事实**：
  - **VitePress**：官网定位为「Vite & Vue Powered Static Site Generator」「Markdown to beautiful docs in minutes」。npm `latest` 为 `1.6.4`，`next` 为 `2.0.0-alpha.21`[23]。（草稿中的「内置 MiniSearch 与 Shiki」本次**未核实**。）
  - **Quartz** 已进入 **v5**（最新 `v5.4.2`，2026-12-01；仓库默认分支为 `v5`），官网定位为「a fast, batteries-included static-site generator that transforms Markdown content into fully functional websites」[24]。（草稿中「Obsidian 风格双链、知识图谱、悬浮预览」的特性列表本次**未逐项核实**。）
- **取舍判断**：二者都属于「文档/知识库」形态，而不是个人博客与品牌门面；`personal-wiki` 含隐私履历信息，也不适合整库直接用 Quartz 发布。若未来要为 ArcReel 建独立文档站，Astro Starlight 或 Fumadocs 都是合适的选择。

#### 方案 F：原地把 `repos/astro-gyoza` 从 Astro 4.16 升级到 Astro 7

- **判断**：**投入产出比最低**。需要依次走完三份官方升级指南：[v5](https://docs.astro.build/en/guides/upgrade-to/v5/)（Content Layer、Vite 6）[6] → [v6](https://docs.astro.build/en/guides/upgrade-to/v6/)（移除旧集合、Zod 4、Vite 7、Environment API）[5] → [v7](https://docs.astro.build/en/guides/upgrade-to/v7/)（Rust 编译器、严格 HTML、Vite 8/Rolldown）[3]。同时还要迁移 Tailwind 3 → 4、拆除 Swup / Jotai / Framer Motion、重写 9 个自定义插件。工作量不低于重建，却还要背负旧模板的历史结构包袱。

---

## 4. 关键配套技术选型

### 4.1 Mermaid 图表渲染（根治 CI 顽疾）

| 方案                                                         | 原理                                                                                                                                                                                                                                                                                                            | 构建依赖                                        | 中文渲染质量                                                                                                                                                        | 暗黑模式切换          | 推荐度                 |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ---------------------- |
| **按需懒加载客户端 Mermaid（推荐）**                         | 在 Astro 中设置 `markdown.syntaxHighlight.excludeLangs: ['mermaid']`（`astro@5.5.0` 起提供，默认值只有 `['math']`，需要手动加入 `mermaid`）[25]；或用 `rehype-mermaid` 的 `pre-mermaid` 策略输出 `<pre class="mermaid">`（同步执行，Playwright 是可选 peer 依赖）[26]。只在含图表的页面动态 `import('mermaid')` | **无 Playwright / 无中文字体包**                | ★★★★★（浏览器原生字体）                                                                                                                                             | ★★★★★（实时响应切换） | **首选**               |
| **`lukilabs/beautiful-mermaid`**（npm `1.1.3`，11.3k stars） | README 自述「zero DOM dependencies」「Pure TypeScript」，同步输出 SVG 或 ASCII，支持 Flowchart/State/Sequence/Class/ER/XY 六类图，兼容 Shiki 主题，用 CSS 自定义属性实现主题切换[27]                                                                                                                            | 零浏览器依赖                                    | ★★★☆☆：存在 CJK 相关问题，**需实测**。#14「CJK 字符超出容器/被裁切」已关闭；#89「子图标题含 CJK 时布局错乱」仍为 open；#119/#122（ASCII 输出全角对齐）仍为 open[28] | ★★★★☆（CSS 变量）     | 可作为后续优化的实验项 |
| **现有 `rehype-mermaid` (`img-svg`)**                        | 构建期用 Playwright + Chromium 渲染成 SVG[26]                                                                                                                                                                                                                                                                   | 极重（Chromium + `fonts-noto-cjk` + 锁 Ubuntu） | 依赖 CI 系统字体                                                                                                                                                    | 静态双图              | **淘汰**               |

> 结论：默认采用**按需懒加载客户端 Mermaid**。普通文字文章没有额外 JS 开销，含图表的 4 篇文章按需加载渲染；同时彻底移除 Playwright、`postinstall` 和 CI 安装字体的步骤，让托管平台可以直接原生构建（构建耗时待实测）。

### 4.2 全文搜索

- **继续使用 Pagefind（当前 `1.6.0`，2026-11-01）**：纯静态分片索引，无需后端服务。
  - 官方文档写明：Pagefind 按 `<html lang>` 为每种语言建立独立索引；对中文、日文、泰文「does support segmentation for words not separated by whitespace」，但不做词干化；该能力只在 extended 版本中提供（`npx pagefind` 默认就是 extended）[29]。
  - **v1.5.0**（2026-04-06）起，搜索查询端改用浏览器 `Intl.Segmenter` 切分 CJK 查询词[30]。
  - **v1.6.0** 起，索引端的中/日/泰分词改用 ICU4X，与浏览器端更一致，但官方也承认「It's not perfect yet」[31]。
  - 落地时需要设置 `<html lang="zh-CN">`，并用真实文章验证中文检索质量。

### 4.3 评论系统

- **默认保留现有 Waline（`https://waline.pollochen.com`）**：服务端已部署，迁移后可以延续历史评论。可以把它封装为独立的懒加载组件（滚入视口后再加载），避免拖慢首屏。Waline 仓库仍在活跃维护（最近推送 2026-11-30）[32]。
- **架构预留 Giscus 插拔接口**：Giscus 是「A commenting system powered by GitHub Discussions」，没有需要自运维的服务端，适合开发者读者[32]。如果以后不想维护 Waline 服务，可以通过配置开关切换（历史评论不会自动迁移）。

### 4.4 托管与部署平台

> 判断：两者对纯静态博客都够用，Cloudflare 的优势（同账号、静态请求免费不限量、以后加 Edge API/D1 方便）只在需要服务端能力时才明显。迁移期**默认留在 Vercel**（零 DNS 改动，去掉 Playwright 后改回原生 Git 部署），是否换到 Cloudflare 由你决定。

| 平台                                    | 优势                                                                                                                                                                                                                                                                                                                                                          | 注意点                                                                                                                                                                                                                                                                                      | 结论                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| **Cloudflare Workers（Static Assets）** | Cloudflare Pages 文档原文：「For new static sites and full-stack applications, start with Cloudflare Workers」[33]。定价页原文：「Requests to static assets are free and unlimited」[34]。与 `pollochen.com` 的 Cloudflare DNS 同在一个账号。以后若改为 SSR/混合渲染，Astro 6+ 的 `@astrojs/cloudflare` 适配器在 dev、预渲染和生产环境都运行 `workerd`[4][36] | Cloudflare 只是建议新项目从 Workers 起步，**并未宣布 Pages 废弃或进入维护态**[33]。如果开启 Workers Caching，命中缓存的请求（包括静态资源）会按请求计费[34]。纯静态站不需要适配器[36]，按 Workers Static Assets 方式部署即可[35]。需要在 Dashboard 绑定一次 Git 仓库与 `blog.pollochen.com` | 可选（需要 Edge 能力时再迁） |
| **Vercel（原生 Git 部署）**             | `blog.pollochen.com` 已在 Vercel 运行，不需要改 DNS；去掉 Playwright 后可以删除复杂的 GitHub Actions，改回原生 Git 自动部署 + PR Preview                                                                                                                                                                                                                      | 服务条款第 4 节原文：「You shall only use the Services under a Hobby plan for your personal or non-commercial use」[37]。Hobby 套餐的 Fast Data Transfer 额度为「First 100 GB」[38]（「商业用途」的具体定义本次未在官方页面找到）                                                           | **迁移期默认（零切换成本）** |

### 4.5 面向 2026+ 的 AI 工程师博客增强能力

1. **原生系列专栏（Series）**：在文章 frontmatter 增加 `series` 与 `seriesOrder`，自动渲染系列目录与上下篇导航，彻底替代 VPS 系列里手写的导航块。
2. **AI-Readable 输出**：`llms.txt` 是一个提案（「A proposal to standardise on using an `/llms.txt` file」），提案本身也建议在原 URL 后加 `.md` 提供页面的纯 Markdown 版本[39]。Astro 集成目录中已有多个实现：例如 `astro-llms-md`（生成 `llms.txt`、`llms-full.txt` 和逐页 Markdown）、`@4hse/astro-llms-txt`（npm `1.0.5`）等[40]。这类社区包都比较小众，自建一个构建期 endpoint 也不难，可以按维护成本二选一。
3. **动态 OG 社交卡片**：可选方案均已确认存在。
   - Satori（`vercel/satori`，npm `0.64.3`，「convert HTML and CSS to SVG」）[42]。
   - Rust 编写的 **Takumi**（`kane50613/takumi`，「Render JSX, HTML, and CSS to images… without a headless browser」），以及基于它的社区集成 `astro-takumi`（npm `2.0.4`，作者 `vikas5914`）[41]。
   - Astro 核心成员维护的 `astro-og-canvas`（npm `0.13.3`）[42]。
   - 本次未实测各方案的中文字体渲染效果。
4. **Agent 工程化防线**：仓库内置清晰的 `AGENTS.md`、Biome 格式化与 Lint、`astro check` 类型校验、断链与 frontmatter 检查，并利用 Astro 7 的 `astro dev --background --json` 给 Agent 提供结构化反馈[7]；另外可以加一个 `personal-wiki` → 博客的发布辅助脚本或 Skill。

---

## 5. 最终推荐方案与落地路线图

### 推荐结论

> **采用「方案 A」：用 Astro 7.4+、Tailwind CSS v4（`@tailwindcss/vite`）、TypeScript（Strict）和 Content Layer API 从零构建极简的自有底座**，搭配：
>
> - **Mermaid**：按需懒加载的客户端渲染，彻底移除 Playwright
> - **搜索**：Pagefind 1.6（extended 版中文分词 + `Intl.Segmenter` 切分查询）
> - **评论**：默认对接现有 Waline，架构预留 Giscus 开关
> - **Markdown**：Astro 7 默认的 Sätteri 管线；只为必需能力补少量插件，`unified()` 作兜底
> - **部署**：迁移期默认留在 **Vercel**，去掉 GHA 变通流程后改回原生 Git 部署；需要 Edge 能力时再考虑 **Cloudflare Workers Static Assets**
> - **定位**：从传统博客模板升级为「**AI Agent 工程师个人主页 + 技术专栏博客 + 开源作品展厅（ArcReel 等）**」

### 建议执行节奏（待你拍板关键偏好后启动）

0. **（可选）旧站止血**：在 `repos/astro-gyoza` 把 Mermaid 改为 `pre-mermaid` + 客户端按需渲染，删掉 Playwright、字体安装和 GHA 部署流程，改回 Vercel 原生 Git 部署。改动小，能让新站开发期间旧站稳定发文。
1. **Phase 0 · 拍板关键决策**：确认 4 件事——新建仓库还是在原仓库重构、视觉风格偏好、部署平台选 Vercel 还是 Cloudflare Workers、评论保留 Waline 还是换 Giscus。
2. **Phase 1 · 视觉原型与信息架构**：先定设计规范（极简工程风、双主题、排版层次，以及首页、文章页、专栏页、项目页的布局），确认后再写全量代码。
3. **Phase 2 · 底座搭建与全量内容迁移**：初始化 Astro 7 + Tailwind v4 + Pagefind + 懒加载 Mermaid + Waline + RSS/Sitemap/`llms.txt`；1:1 无损迁移 11 篇真实文章与 2 个项目，保留所有 `/posts/<slug>` 路由，更新个人 Bio 与 ArcReel 展示。
4. **Phase 3 · 质量门禁与无感切换**：建立 CI（`astro check` + Biome + 断链检查 + 构建校验）；在预览域名验收通过后，把 `blog.pollochen.com` 切换上线，并补齐 `AGENTS.md`，作为后续长期维护的契约。

---

## 参考来源（一手资料，2026-12-04 访问）

1. Astro 官方博客 — Astro 7.0（2026-06-22）：https://astro.build/blog/astro-7/
2. `astro@7.4.14` GitHub Release（2026-12-01）：https://github.com/withastro/astro/releases/tag/astro%407.4.14 ；npm registry 发布时间与依赖（`npm view astro time` / `npm view astro dependencies`）：https://registry.npmjs.org/astro
3. Astro 官方文档 — Upgrade to Astro v7：https://docs.astro.build/en/guides/upgrade-to/v7/
4. Astro 官方博客 — Astro 6.0（2026-03-10，含 Fonts API、Zod 4、`workerd` 开发运行时）：https://astro.build/blog/astro-6/ （`workerd` 段落：https://astro.build/blog/astro-6/#a-redesigned-astro-dev ）
5. Astro 官方文档 — Upgrade to Astro v6（移除旧集合、Vite 7）：https://docs.astro.build/en/guides/upgrade-to/v6/#removed-legacy-content-collections ；https://docs.astro.build/en/guides/upgrade-to/v6/#vite-70
6. Astro 官方文档 — Upgrade to Astro v5（Content Layer API、Vite 6）：https://docs.astro.build/en/guides/upgrade-to/v5/#legacy-v20-content-collections-api ；https://docs.astro.build/en/guides/upgrade-to/v5/#vite-60
7. Astro 官方文档 — CLI Reference，`--background` / `--json`：https://docs.astro.build/en/reference/cli-reference/#--background ；https://docs.astro.build/en/reference/cli-reference/#--json
8. Astro 官方博客 — The Astro Technology Company joins Cloudflare（2026-01-16）：https://astro.build/blog/joining-cloudflare/
9. Tailwind CSS 官方文档 — Install Tailwind CSS with Astro：https://tailwindcss.com/docs/installation/framework-guides/astro
10. Astro 官方文档 — Styling，Add Tailwind 4：https://docs.astro.build/en/guides/styling/#add-tailwind-4
11. Astro 官方文档 — `@astrojs/tailwind`（Deprecated）：https://docs.astro.build/en/guides/integrations-guide/tailwind/
12. Astro 官方文档 — View Transitions，浏览器原生 vs `<ClientRouter />`：https://docs.astro.build/en/guides/view-transitions/#differences-between-browser-native-view-transitions-and-astros-clientrouter-
13. AstroPaper `package.json` / `astro.config.ts`：https://github.com/satnaing/astro-paper/blob/main/package.json ；https://github.com/satnaing/astro-paper/blob/main/astro.config.ts
14. Fuwari `package.json` 与提交记录：https://github.com/saicaca/fuwari/blob/main/package.json ；https://github.com/saicaca/fuwari/commits/main
15. 上游 `lxchapu/astro-gyoza` 提交记录：https://github.com/lxchapu/astro-gyoza/commits/main
16. Next.js 官方博客 — Next.js 16.5（2026-12-02）：https://nextjs.org/blog/next-16-5 ；Release：https://github.com/vercel/next.js/releases/tag/v16.5.0
17. Next.js 官方文档 — Static Exports，Unsupported Features：https://nextjs.org/docs/app/guides/static-exports#unsupported-features
18. Next.js 官方文档 — Upgrading to Version 15（Async Request APIs）：https://nextjs.org/docs/app/guides/upgrading/version-15
19. Fumadocs 官方文档 — 框架支持：https://fumadocs.dev/docs ；Astro：https://fumadocs.dev/docs/astro
20. Hugo v0.171.0 Release（2026-11-30）：https://github.com/gohugoio/hugo/releases/tag/v0.171.0
21. Hugo v0.146.0 Release（新模板系统）：https://github.com/gohugoio/hugo/releases/tag/v0.146.0
22. Hugo v0.165.0 Release（`security.exec.allow` 移除 tailwindcss）：https://github.com/gohugoio/hugo/releases/tag/v0.165.0
23. VitePress 官网：https://vitepress.dev/ ；npm dist-tags：https://registry.npmjs.org/vitepress
24. Quartz 5 官网：https://quartz.jzhao.xyz/ ；Release v5.4.2：https://github.com/jackyzha0/quartz/releases/tag/v5.4.2
25. Astro 配置参考 — `markdown.syntaxHighlight.excludeLangs`：https://docs.astro.build/en/reference/configuration-reference/#markdownsyntaxhighlightexcludelangs
26. `rehype-mermaid` README（Playwright 依赖与 `pre-mermaid` 策略）：https://github.com/remcohaszing/rehype-mermaid#pre-mermaid ；`package.json`（`playwright` 为可选 peer 依赖）：https://github.com/remcohaszing/rehype-mermaid/blob/main/package.json
27. `beautiful-mermaid` README：https://github.com/lukilabs/beautiful-mermaid#readme
28. `beautiful-mermaid` CJK 相关 issue：https://github.com/lukilabs/beautiful-mermaid/issues/14 （closed）；https://github.com/lukilabs/beautiful-mermaid/issues/89 （open）；https://github.com/lukilabs/beautiful-mermaid/issues/119 （open）；https://github.com/lukilabs/beautiful-mermaid/issues/122 （open）
29. Pagefind 官方文档 — Multilingual search / Specialized languages：https://pagefind.app/docs/multilingual/
30. Pagefind v1.5.0 Release（`Intl.Segmenter` 查询分词）：https://github.com/Pagefind/pagefind/releases/tag/v1.5.0
31. Pagefind v1.6.0 Release（ICU4X 索引分词）：https://github.com/Pagefind/pagefind/releases/tag/v1.6.0
32. Waline 仓库：https://github.com/walinejs/waline ；Giscus 仓库：https://github.com/giscus/giscus
33. Cloudflare Pages 文档首页（建议新项目从 Workers 起步）：https://developers.cloudflare.com/pages/ ；Pages → Workers 迁移指南：https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/
34. Cloudflare Workers 定价（静态资源请求免费且不限量）：https://developers.cloudflare.com/workers/platform/pricing/
35. Cloudflare Workers Static Assets：https://developers.cloudflare.com/workers/static-assets/ ；Astro on Workers 指南：https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/
36. Astro 官方文档 — `@astrojs/cloudflare` 适配器：https://docs.astro.build/en/guides/integrations-guide/cloudflare/#prerenderenvironment
37. Vercel Terms of Service（第 4 节 Hobby Plan）：https://vercel.com/legal/terms
38. Vercel 文档 — Hobby Plan：https://vercel.com/docs/plans/hobby
39. llms.txt 提案：https://llmstxt.org/
40. Astro 集成目录（搜索 llms）：https://astro.build/integrations/?search=llms ；`astro-llms-md`：https://github.com/tfmurad/astro-llms-md
41. Takumi：https://github.com/kane50613/takumi ；`astro-takumi`：https://github.com/vikas5914/astro-takumi
42. Satori：https://github.com/vercel/satori ；`astro-og-canvas`：https://github.com/delucis/astro-og-canvas
