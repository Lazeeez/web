// Run after the static build. Keep browser checks local, including the Epzero search engine.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';

// One entry for each part of a page: its elements in order and the figures it contains.
function outline() {
  // 200万 and 2 million are both 2000000. Digits inside a name, such as BM25, don't count.
  const units = { 万: 1e4, 億: 1e8, million: 1e6, M: 1e6, k: 1e3 };
  const figures = text => [...text.replace(/[\u00a0\u2060]/g, ' ').matchAll(/(?<![A-Z\d.,])(\d[\d,]*(?:\.\d+)?)(?:\s?(万|億|million\b|M\b|k\b))?/g)]
    .map(([, number, unit]) => String(Math.round(Number(number.replaceAll(',', '')) * (units[unit] ?? 1) * 1e6) / 1e6));
  const texts = part => {
    const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('script, style')) found.push(walk.currentNode.textContent);
    return found.join(' | ');
  };
  return [...document.querySelectorAll('main .hello, main .project-head, main section[id], main .tools, main .sheet > *, main .col, main .missing')].map(part => ({
    name: part.id || part.className || part.tagName,
    shape: [part.tagName + (part.id && '#' + part.id), ...Array.from(part.querySelectorAll('h1, h2, h3, h4, p, li, dt, dd, tr, details, figure, svg, .btn, .text-link'), el => el.matches('.btn') ? 'button' : el.tagName)].join(' '),
    // Hidden walkthrough steps count too, but not the recordings a demo loads.
    numbers: [...new Set(figures(texts(part)))],
  }));
}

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
  const outlines = new Map();
  const slugs = ['epzero', 'epzero-pro', 'allfather', 'kairo', 'cali', 'khonsu', 'maat'];
  for (const slug of slugs) for (const prefix of ['', '/ja']) assert(pages.some(url => url.pathname === prefix + '/work/' + slug));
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
    if (url.pathname.includes('/work/')) assert(meta.schemas.length > 0);
    // Each page names its counterpart in the other language, and the header button opens it.
    const ja = /^\/ja($|\/)/.test(url.pathname);
    const english = ja ? url.pathname.slice(3) || '/' : url.pathname;
    const japanese = english === '/' ? '/ja' : '/ja' + english;
    const language = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      versions: Object.fromEntries(Array.from(document.querySelectorAll('link[hreflang]'), el => [el.hreflang, new URL(el.href).pathname])),
      button: new URL(document.querySelector('[data-language]').href).pathname,
      visible: document.querySelector('[data-language]').checkVisibility(),
    }));
    assert.deepEqual(language, { lang: ja ? 'ja' : 'en', versions: { en: english, ja: japanese, 'x-default': english }, button: ja ? english : japanese, visible: true });
    if (ja) {
      // A sentence left in English means a missing Japanese text. Recorded agent output stays as it was.
      await page.waitForLoadState('networkidle');
      const left = await page.evaluate(() => {
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const found = [];
        while (walk.nextNode()) {
          const { textContent: text, parentElement: box } = walk.currentNode;
          if (box.closest('script, style, pre, code, [data-calls]') || /[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) continue;
          if (/[a-z’]+ [a-z’]+ [a-z’]+/i.test(text)) found.push(text.trim());
        }
        return found;
      });
      const names = /^(NEC|C#|C\+\+|Java|Python|Lajat|Vishwakarma Institute|Google Summer|© )/;
      assert.deepEqual(left.filter(text => !names.test(text)), [], url.pathname);
      const wrong = await page.evaluate(() => [...document.querySelectorAll('.flow .node')].flatMap(node => {
        const width = node.querySelector('rect').getBBox().width - 6;
        return [...node.querySelectorAll('text')].filter(text => text.getBBox().width > width).map(text => text.textContent);
      }));
      assert.deepEqual(wrong, [], 'Diagram labels must fit their boxes');
    }
    outlines.set(url.pathname, await page.evaluate(outline));
    targets.set(url.pathname, new Set(meta.ids));
    descriptions.add(meta.description);
    links.push(...meta.links.map(link => new URL(link)));
  }
  // Both languages have the same parts in the same order, and no figure is missing in Japanese.
  for (const [path, english] of outlines) {
    if (/^\/ja($|\/)/.test(path)) continue;
    const japanese = outlines.get(path === '/' ? '/ja' : '/ja' + path);
    assert.deepEqual(japanese.map(part => part.shape), english.map(part => part.shape), path + ' has another layout in Japanese');
    english.forEach(({ name, numbers }, i) => {
      const missing = numbers.filter(number => !japanese[i].numbers.includes(number));
      assert.deepEqual(missing, [], `${path} ${name}: figures missing in Japanese`);
    });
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
    for (const home of ['/', '/ja']) {
    await open(home);
    const base = home === '/' ? '' : home;
    assert(await page.evaluate(() => document.querySelector('.site-header nav').getBoundingClientRect().bottom <= document.querySelector('.site-header').getBoundingClientRect().bottom + 1), 'The menu stays inside the header');
    await page.waitForSelector('[data-motion]');
    await page.click('[data-shape]:nth-child(2)');
    await page.waitForSelector('[data-shape]:nth-child(2)[aria-pressed=true]');
    assert.equal(await page.locator('.select:visible').count(), slugs.length);
    const wide = width > 860;
    assert.equal(await page.locator('.detail:visible').count(), Number(wide));
    const height = await page.locator('[data-shelf]').evaluate(el => el.offsetHeight);
    for (const [index, slug] of slugs.entries()) {
      const project = page.locator('#project-' + slug);
      const button = project.locator('.select');
      // Choosing a project never resizes the shelf on a wide screen or moves the row on a phone.
      const before = (await button.boundingBox()).y + await page.evaluate(() => scrollY);
      if (await button.getAttribute('aria-expanded') !== 'true') await button.click();
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      await project.locator('.detail').waitFor();
      assert.equal(await page.locator('.detail:visible').count(), wide ? 1 : index + 1);
      if (wide) assert.equal(await page.locator('[data-shelf]').evaluate(el => el.offsetHeight), height);
      assert(Math.abs((await button.boundingBox()).y + await page.evaluate(() => scrollY) - before) < 1, slug + ' moved');
      assert(await project.locator('.detail').isVisible());
      assert.equal(await project.locator('.links a').first().getAttribute('href'), base + '/work/' + slug);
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
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (wide) {
      await page.locator('#project-cali .select').press('ArrowUp');
      assert.equal(await page.locator('#project-khonsu .select').getAttribute('aria-expanded'), 'true');
    }
    }
    for (const narrow of width === 375 ? [320, 360, 375, 700] : []) {
      await page.setViewportSize({ width: narrow, height: 850 });
      for (const path of ['/', '/ja', '/work/maat', '/ja/work/maat', '/ja/resume']) {
        await open(path);
        const fit = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, Math.round(document.querySelector('.site-header nav').getBoundingClientRect().right - innerWidth), document.querySelector('.site-header nav').getBoundingClientRect().bottom <= 54]);
        assert(fit[0] <= 0 && fit[1] <= 0 && fit[2], `${path} at ${narrow}: ${fit}`);
      }
    }
    await page.setViewportSize({ width, height: 850 });
    for (const slug of ['kairo', 'cali', '../ja/work/kairo', '../ja/work/cali']) {
      await open('/work/' + slug + '#live');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      for (const choice of await page.locator('.choices label').all()) {
        await choice.click();
        const id = await choice.locator('input').getAttribute('aria-controls');
        assert(await page.locator('#' + id).isVisible());
        assert.equal(await page.locator('.reading:visible').count(), 1);
      }
      await page.waitForSelector('#how [data-next]');
      // The walkthrough's script loads as it nears the screen.
      await page.locator('#how').scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');
      await page.click('#how [data-next]');
      await page.waitForSelector('#how [data-text="s-0-0"].on');
    }
    await open('/work/epzero-pro#live');
    await page.click('[data-sample]:nth-child(2)');
    assert.deepEqual(await page.locator('[data-comparison] dd b').allTextContents(), ['656', '1,073', '1,282']);
    // Addresses shared before the walkthroughs moved still work.
    await open('/#tour-khonsu');
    await page.waitForURL('**/work/khonsu#how');
  }

  // With motion on, parts of the page wait below the screen, settle in once and shift nothing.
  const scrolled = ['/', '/work/epzero', '/work/allfather', '/work/khonsu', '/work/maat', '/work/kairo', '/work/cali', '/ja', '/ja/work/epzero', '/ja/work/allfather', '/ja/work/khonsu', '/ja/work/maat', '/ja/work/kairo', '/ja/work/cali', '/ja/work/epzero-pro'];
  await Promise.all([0, 1, 2].map(async (tab) => {
  const paths = scrolled.filter((_, i) => i % 3 === tab);
  const motion = await browser.newPage({ viewport: { width: 1440, height: 850 } });
  motion.on('pageerror', e => errors.push(e.message));
  await motion.addInitScript(() => {
    window.shift = 0;
    new PerformanceObserver(list => list.getEntries().forEach(e => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  for (const path of paths) {
    await motion.goto(origin + path);
    if (path === '/' || path === '/ja') {
      await motion.waitForSelector('.reveal.wait', { state: 'attached' });
      const progress = await motion.locator('.progress').evaluate(el => el.getBoundingClientRect().width);
      assert.equal(progress, 0, 'The progress bar starts empty');
    }
    for (let done = false; !done;) {
      await motion.mouse.wheel(0, 500);
      await motion.waitForTimeout(60);
      done = await motion.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
    }
    await motion.waitForFunction(() => !document.querySelector('.reveal.wait'));
    const shift = await motion.evaluate(() => window.shift);
    assert(shift < .02, path + ' shifted by ' + shift);
  }
  await motion.close();
  }));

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
  // The language button keeps the visitor's place, and the Japanese demo and search work.
  await open('/work/epzero#live');
  await page.click('[data-language]');
  await page.waitForURL('**/ja/work/epzero#live');
  await page.locator('[data-queries] button').first().click();
  await page.waitForSelector('[data-readout] .hot');
  assert.match(await page.locator('[data-readout]').textContent(), /お使いの端末/);
  await page.keyboard.press('Control+k');
  await page.locator('.palette input').fill('職務経歴書');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/ja/resume');
  assert.deepEqual(errors, []);
  console.log('Project shelf, walkthroughs, study controls, layout stability and Epzero recovery passed');
} finally {
  await browser?.close();
  await server.stop();
}
