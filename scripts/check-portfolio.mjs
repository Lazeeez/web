// Run after the static build. Keep browser checks local, including the Epzero search engine.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const origin = 'http://127.0.0.1:' + server.port;
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  const errors = [];
  const requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => requests.push(new URL(req.url()).pathname));
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  const open = path => page.goto(origin + path);
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]));
  const targets = new Map();
  const descriptions = new Set();
  const links = [];
  const slugs = ['epzero', 'epzero-pro', 'allfather', 'kairo', 'cali', 'khonsu', 'maat'];
  for (const slug of slugs) assert(pages.some(url => url.pathname === '/work/' + slug));
  for (const url of pages) {
    assert.equal((await open(url.pathname)).status(), 200);
    const meta = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel=canonical]').href,
      description: document.querySelector('meta[name=description]').content,
      image: document.querySelector('meta[property="og:image"]').content,
      h1: document.querySelectorAll('h1').length,
      ids: Array.from(document.querySelectorAll('[id]'), el => el.id),
      links: Array.from(document.links, el => el.href).filter(href => href.startsWith(location.origin + '/')),
      schemas: Array.from(document.querySelectorAll('script[type="application/ld+json"]'), el => JSON.parse(el.text)),
    }));
    assert.equal(await page.locator('script[type="module"]:not([src])').count(), 0, 'CSP requires external modules');
    assert.equal(meta.canonical, url.href);
    assert(!await page.locator('a[href*="github.com/Lazeeez/Epzero-Pro" i]').count(), 'Do not link to private source');
    assert.equal(meta.h1, 1);
    assert.equal(new Set(meta.ids).size, meta.ids.length, url.pathname);
    assert(fs.existsSync('dist' + new URL(meta.image).pathname));
    if (url.pathname.startsWith('/work/')) assert(meta.schemas.length > 0);
    targets.set(url.pathname, new Set(meta.ids));
    descriptions.add(meta.description);
    links.push(...meta.links.map(link => new URL(link)));
  }
  assert.equal(descriptions.size, pages.length);
  for (const { pathname, hash } of links) {
    if (targets.has(pathname)) {
      if (hash) assert(targets.get(pathname).has(hash.slice(1)), pathname + hash);
    } else assert(fs.existsSync('dist' + pathname), pathname);
  }
  console.log(pages.length, 'pages and', links.length, 'internal links checked');

  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    requests.length = 0;
    await open('/');
    await page.waitForSelector('[data-filter]');
    await page.waitForSelector('[data-motion]');
    await page.click('[data-shape]:nth-child(2)');
    await page.waitForSelector('[data-shape]:nth-child(2)[aria-pressed=true]');
    assert.equal(await page.locator('.select:visible').count(), slugs.length);
    for (const slug of slugs) {
      const project = page.locator('#project-' + slug);
      await project.locator('.select').click();
      assert.equal(await page.locator('.detail:visible').count(), 1);
      assert(await project.locator('.detail').isVisible());
      assert.equal(await project.locator('.links a').first().getAttribute('href'), '/work/' + slug);
      const chart = project.locator('[data-comparison]');
      if (!await chart.count()) {
        await project.locator('.choices label').last().click();
        assert.equal(await project.locator('.reading:visible').count(), 1);
        continue;
      }
      const sample = chart.locator('[data-sample]').last();
      await sample.click();
      assert.equal(await sample.getAttribute('aria-pressed'), 'true');
      assert.deepEqual(await chart.locator('dd b').allTextContents(),
        JSON.parse(await sample.getAttribute('data-sample')).bars.map(bar => bar.value));
    }
    assert.equal(await page.locator('[data-exhibit]').count(), 1);
    assert(!requests.some(path => path.startsWith('/diagrams/')));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const filters = await page.locator('[data-filter]').all();
    for (const filter of filters) {
      await filter.click();
      const expected = (await filter.getAttribute('data-filter')).split(' ');
      const visible = await page.locator('[data-project]:not([hidden])').evaluateAll(cards => cards.map(c => c.dataset.project));
      assert.deepEqual(visible.sort(), expected.sort());
    }
    await filters[0].click();
    for (const slug of ['kairo', 'cali']) {
      await open('/work/' + slug + '#live');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const choice of await page.locator('.choices label').all()) {
        await choice.click();
        const id = await choice.locator('input').getAttribute('aria-controls');
        assert(await page.locator('#' + id).isVisible());
        assert.equal(await page.locator('.reading:visible').count(), 1);
      }
    }
    await open('/work/epzero-pro#live');
    await page.click('[data-sample]:nth-child(2)');
    assert.deepEqual(await page.locator('[data-comparison] dd b').allTextContents(), ['656', '1,073', '1,282']);
    await open('/#tour-khonsu');
    assert.equal(await page.locator('[data-pick]').count(), slugs.length);
    await page.waitForSelector('#tour-khonsu[aria-pressed=true]');
    await page.route('**/diagrams/maat', route => route.abort(), { times: 1 });
    await page.click('#tour-maat');
    await page.click('.on .load-flow button');
    await page.click('.on [data-next]');
    for (const pick of await page.locator('[data-pick]').all()) {
      await pick.click();
      assert.equal(new URL(page.url()).hash, '#' + await pick.getAttribute('id'));
      await page.click('.on [data-next]');
    }
    await page.reload();
    await page.waitForSelector('#tour-cali[aria-pressed=true]');
  }

  // Interrupt the first metadata request and delay the retry. Hover must never fetch the index.
  requests.length = 0;
  await page.route('**/data/epzero/photos.json', route => route.abort(), { times: 1 });
  await open('/work/epzero#live');
  const query = page.locator('[data-queries] button').first();
  await query.waitFor();
  await page.locator('[data-wall] button').first().hover();
  assert(!requests.some(path => path.endsWith('vectors.v2.bin')));
  await query.click();
  await page.waitForFunction(() => document.querySelector('[data-status]').textContent.includes('retry'));
  let release;
  const metadata = new Promise(resolve => { release = resolve; });
  await page.route('**/data/epzero/photos.json', async route => { await metadata; await route.continue(); });
  const ids = () => page.locator('[data-wall] button').evaluateAll(items => items.map(el => el.dataset.id));
  const original = await ids();
  const vectors = page.waitForResponse('**/data/epzero/vectors.v2.bin');
  await query.click();
  await vectors;
  assert.equal(await page.locator('[data-caption]').textContent(), '');
  release();
  await page.waitForSelector('[data-readout] .hot');
  assert.notDeepEqual(await ids(), original);
  assert.deepEqual(errors, []);
  console.log('Project filters, walkthroughs, study controls and Epzero recovery passed');
} finally {
  await browser?.close();
  await server.stop();
}
