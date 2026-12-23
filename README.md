# Lajat Manekar's portfolio

A static [Astro](https://astro.build) site. `src/data/portfolio.ts` sets the project order and role filters. `src/data/briefs.ts` holds case study headlines, versions and evidence links. Kairo, Cali and Epzero Pro use dedicated pages under `src/pages/work/`. The other four use `[slug].astro`.

```sh
npm install
npm run dev      # local development
npm test         # build, type-check and run Chrome smoke tests
npm run previews # rebuild social preview cards with Chrome
npm run build    # production output in dist/
npm run preview  # serves dist/. Judge speed here, because `npm run dev` is unoptimized
npm run check    # after a build: internal links, assets and anchors in dist/
npm run resume   # rebuilds the site, then the résumé PDF and text from src/data/resume.ts (needs Tectonic)
npm run resumes  # the three résumé versions in resumes/ (needs Tectonic)
```

The résumé scripts use [Tectonic](https://tectonic-typesetting.github.io) from `.tools/tectonic/` or the PATH. GitHub
Actions builds the site and runs the check on every push. It does not rebuild the résumé.

## Verification and deployment

The browser checks use Playwright Core with locally installed Chrome. They exercise the built site at desktop and mobile sizes, check navigation and search metadata, and simulate failed diagram and photo downloads. Run `npm run previews` after changing a project headline.

The production Cloudflare Worker serves static assets from `dist/` on both domains configured in `wrangler.jsonc`. Wrangler runs `npm run resume` before deployment, which requires Tectonic on PATH or in `.tools/tectonic/`. The local website build and tests use the checked-in résumé files. `public/_headers` controls security, indexing and caching.
