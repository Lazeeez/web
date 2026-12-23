# Lajat Manekar's portfolio

A static [Astro](https://astro.build) site. All page content lives in `src/data/`.

```sh
npm install
npm run dev      # local development
npm run build    # production output in dist/
npm run preview  # serves dist/. Judge speed here, because `npm run dev` is unoptimized
npm run check    # after a build: internal links, assets and anchors in dist/
npm run resume   # rebuilds the site, then the résumé PDF and text from src/data/resume.ts (needs Tectonic)
npm run resumes  # the three résumé versions in resumes/ (needs Tectonic)
```

The résumé scripts use [Tectonic](https://tectonic-typesetting.github.io) from `.tools/tectonic/` or the PATH. GitHub
Actions builds the site and runs the check on every push. It does not rebuild the résumé.

## Deploying to Cloudflare Pages

Connect this repository in Cloudflare Pages with the build command `npm run build` and the output directory `dist`,
then add `lajatbeinga.dev` as a custom domain. `public/_headers` sets the security and cache headers.
