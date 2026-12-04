# blog

Pollo 的个人技术博客 `https://blog.pollochen.com`。Astro 7 纯静态站，用 `cf` CLI 部署为 Cloudflare assets-only Worker，评论用 Giscus。

## 坑

- 构建期取 GitHub 数据，匿名额度用完时页面会静默隐藏 stars 等数字：构建、部署都带 `GITHUB_TOKEN=$(gh auth token)`。
- 等宽字体回退链（`astro.config.mjs`）里中文字体排在 `monospace` 之前，否则 Windows 显示成宋体。
- Mermaid 主题色写死在 `src/scripts/mermaid.ts`，改色板时同步。
- 滚动驱动动画的 `animation-timeline` 写在单独的规则里，否则 lightningcss 会把它并进 `animation` 简写而失效。

## 约定

- 文章文件名即 URL slug，发布后保持不变；图片放图床 `https://pic.pollochen.com`。
- 一个提交只做一件事；未推送的返工用 `git commit --fixup` + `git rebase --autosquash` 并入原提交。
