# blog

[blog.pollochen.com](https://blog.pollochen.com) 的源码。Astro 7 + Tailwind CSS v4，部署在 Cloudflare Workers。

```sh
npm install
npm run dev      # 开发
npm run check    # lint + 类型检查 + 构建 + 链接检查
npm run deploy   # 手动部署；推送 main 后 GitHub Actions 会自动部署，并每天重建一次刷新 GitHub 数据
```

src/content/posts/ 下为文章。
