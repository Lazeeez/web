# Lajat Manekar's portfolio

A static [Astro](https://astro.build) site. All page content lives in `src/data/`.

```sh
npm install
npm run dev      # local development
npm run build    # production output in dist/
npm run preview  # serves dist/. Judge speed here, because `npm run dev` is unoptimized
npm run resume   # rebuilds the site, then the résumé PDF and text from src/data/resume.ts
```

## Deploying to Cloudflare Pages

Connect this repository in Cloudflare Pages with the build command `npm run build` and the output directory `dist`,
then add `lajatbeinga.dev` as a custom domain. `public/_headers` sets the security and cache headers.
