import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lajatbeinga.dev',
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
