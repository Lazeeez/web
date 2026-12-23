# lajatbeinga.dev

The source of [Lajat Manekar's portfolio](https://lajatbeinga.dev). It is a static [Astro](https://astro.build) site with no client-side framework, served by a Cloudflare Worker.

## Run it

You need Node.js 22 or newer. The browser tests also need Google Chrome.

```sh
npm install
npm run dev      # local development
npm test         # build, type-check and run the Chrome tests
npm run check    # after a build: links, assets, anchors and the security policy
npm run preview  # serve dist/. Judge speed here, because `npm run dev` is not optimized
```

## Where things are

| To change | Edit |
| --- | --- |
| Project order, headline numbers and the Kairo timings | `src/data/portfolio.ts` |
| Evidence links and versions at the top of each project page | `src/data/briefs.ts` |
| Case studies for Epzero, Allfather, Khonsu and Maat | `src/data/{projects,stories,deep}.ts`, shown by `src/pages/work/[slug].astro` |
| Pages for Kairo, Cali and Epzero Pro | `src/pages/work/*.astro`, using `src/layouts/Study.astro` |
| Step-by-step walkthroughs | `src/data/flows.ts` |
| Experience, skills and education | `src/data/profile.ts` |
| Résumés | `src/data/resume.ts` and `src/data/resumes.ts`. The `featured` list in `resume.ts` picks the three projects on the public résumé |

Every number on the site should link to a report in the project's own repository. When a report changes, search `src/data` and `src/pages/work` for the old number. Allfather's nightly results are the exception: each build reads the latest ones from GitHub, and falls back to a saved copy.

## Japanese site

Every page has a Japanese version under `/ja`, opened by the language button in the header. It is written for recruiters in Japan rather than translated: the text is in `src/data/ja` and the pages in `src/pages/ja`. Components, diagrams' geometry and all figures are shared, so a number changes in one place.

- The build stops if a diagram step or table row has no Japanese text.
- `npm test` fails if an English sentence is left on a Japanese page, a label overflows its box or the two versions of a page don't link to each other.
- Work at NEC is described in general terms only. Don't add internal figures.

## Motion

Smooth movement is part of the design, so a few rules keep it that way:

- Animate only `transform`, `translate`, `scale` and `opacity`. The one exception is opening a row, which has to change its height.
- Content that swaps in place shares one grid cell, so the page never changes height.
- Sections below the screen settle in once, on their own clock. Nothing is tied to the scroll position except the progress bar.
- The hero artwork (`src/scripts/field.ts`) is drawn by the graphics card. It stops when it is offscreen, paused, or the visitor prefers reduced motion.
- `npm test` scrolls twelve pages with motion on and fails if anything shifts.

## Résumés and social cards

```sh
npm run resume   # rebuild the site, then the PDF and text résumé it links to
npm run resumes  # the three versions in resumes/, each kept to one page
npm run previews # social preview cards. Run it after changing a project's headline
```

The résumé scripts need [Tectonic](https://tectonic-typesetting.github.io), either on the PATH or in `.tools/tectonic/`.

## Deploy

```sh
npx wrangler deploy
```

Wrangler runs `npm run resume` first, so Tectonic must be available. GitHub Actions builds and checks every push but does not deploy. `wrangler.jsonc` sets the domains, and `public/_headers` sets security and caching.
