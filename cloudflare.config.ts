import { defineConfig } from 'cf/config';

// 纯静态站：`cf deploy ./dist` 以 assets-only Worker 部署，不运行 Worker 脚本。
export default defineConfig({
  worker: {
    name: 'blog',
    compatibilityDate: '2026-12-04',
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
});
