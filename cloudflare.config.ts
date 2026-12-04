import { defineConfig } from 'cf/config';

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
