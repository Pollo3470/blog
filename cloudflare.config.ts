import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'blog',
    compatibilityDate: '2026-12-04',
    domains: ['blog.pollochen.com'],
    assets: {
      htmlHandling: 'drop-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
});
