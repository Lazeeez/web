import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lajatbeinga.dev',
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
