// Run after the static build. Keep browser checks local, including the Epzero search engine.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { preview } from 'astro';
import { chromium } from 'playwright-core';
import { appendBlock, vectorBuffer } from '../src/scripts/exhibits/vector-blocks.ts';
import { canonicalStringify, parseLossless } from '../src/scripts/exhibits/lossless-json.ts';

// Compare every intermediate search matrix with its full-width reference,
// including non-doubling prefixes and browsers with fixed-size ArrayBuffers.
for (const buffer of [vectorBuffer(17, 13), new ArrayBuffer(17 * 13)]) {
  const matrix = Array.from({ length: 17 }, (_, i) => Array.from({ length: 13 }, (_, j) => i * 13 + j - 110));
  let lo = 0;
  for (const hi of [2, 5, 6, 13]) {
    const block = Int8Array.from(matrix.flatMap(row => row.slice(lo, hi)));
    const prefix = appendBlock(buffer, block, 17, lo, hi);
    assert.equal(prefix.buffer, buffer);
    assert.deepEqual([...prefix], matrix.flatMap(row => row.slice(0, hi)));
    lo = hi;
  }
}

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
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  const errors = [];
  const requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => requests.push(new URL(req.url()).pathname));
  await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  const open = path => page.goto(origin + path);
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
  const releases = JSON.parse(fs.readFileSync('src/data/releases.json', 'utf8'));
  const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]));
  const targets = new Map();
  const descriptions = new Set();
  const links = [];
  const outlines = new Map();
  const slugs = ['epzero', 'epzero-pro', 'allfather', 'kairo', 'cali', 'khonsu', 'maat'];
  for (const slug of slugs) for (const prefix of ['', '/ja']) assert(pages.some(url => url.pathname === prefix + '/work/' + slug));
  for (const url of pages) {
    assert.equal((await open(url.pathname)).status(), 200);
    const slug = url.pathname.match(/^\/(?:ja\/)?work\/([^/]+)$/)?.[1];
    if (slug && releases[slug]) {
      const text = await page.locator('body').textContent();
      assert(text.includes('v' + releases[slug]), url.pathname + ' has stale release metadata');
      if (slug === 'kairo') assert(text.includes('Python ctypes'), 'missing Kairo benchmark provenance');
    }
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
    if (url.pathname === '/ja/resume' || url.pathname === '/ja/colophon') {
      assert.equal(new URL(meta.image).pathname, '/og/ja/home.png', url.pathname + ' should use Japanese OG image');
    }
    if (url.pathname === '/ja/research') {
      assert.equal(new URL(meta.image).pathname, '/og/ja/research.png', url.pathname + ' should use Japanese research OG image');
    }
    if (url.pathname.includes('/work/')) {
      if (url.pathname.endsWith('/work/maat')) {
        const receipt = page.locator('[data-receipt]:visible');
        assert.equal(await receipt.getAttribute('data-receipt'), 'chaos-ledger-kill');
        await receipt.scrollIntoViewIfNeeded();
        const height = await page.locator('.audit').evaluate(el => el.offsetHeight);
        await page.locator('[data-name="planted-bug"]').click();
        assert.equal(await receipt.getAttribute('data-receipt'), 'planted-bug');
        assert(await receipt.locator('.bad').count() > 0);
        assert.equal(await page.locator('.audit').evaluate(el => el.offsetHeight), height);
        await page.locator('[data-name="chaos-ledger-kill"]').click();
        assert.equal(await receipt.getAttribute('data-receipt'), 'chaos-ledger-kill');
      }
      const method = page.locator('.project-head .method');
      const toggle = method.locator('summary');
      assert.equal(await method.locator('p').count(), 2, url.pathname);
      assert.equal(await method.locator('p').first().isVisible(), false);
      await toggle.press('Enter');
      for (const paragraph of await method.locator('p').all()) {
        assert(await paragraph.isVisible() && (await paragraph.innerText()).trim().length > 20, url.pathname);
      }
      await toggle.press('Space');
      assert.equal(await method.locator('p').last().isVisible(), false);
      assert(meta.schemas.length > 0);
      const graph = meta.schemas[0]['@graph'];
      assert(Array.isArray(graph), url.pathname + ' JSON-LD should use @graph');
      const article = graph.find(item => item['@type'] === 'TechArticle');
      const crumbs = graph.find(item => item['@type'] === 'BreadcrumbList');
      assert(article && article.mainEntityOfPage && article.image && article.dateModified, url.pathname + ' TechArticle fields');
      assert(crumbs && crumbs.itemListElement?.length === 2, url.pathname + ' BreadcrumbList');
    }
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
      for (const path of ['/', '/ja', '/work/maat', '/ja/work/maat', '/work/cali', '/ja/work/cali', '/work/kairo', '/ja/work/kairo', '/work/epzero-pro', '/ja/work/epzero-pro', '/research', '/ja/research', '/ja/resume']) {
        await open(path);
        const fit = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, Math.round(document.querySelector('.site-header nav').getBoundingClientRect().right - innerWidth), document.querySelector('.site-header nav').getBoundingClientRect().bottom <= 54]);
        assert(fit[0] <= 0 && fit[1] <= 0 && fit[2], `${path} at ${narrow}: ${fit}`);
      }
    }
    await page.setViewportSize({ width, height: 850 });
    for (const slug of ['kairo', 'cali', '../ja/work/kairo', '../ja/work/cali']) {
      await open('/work/' + slug + '#live');
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (slug.endsWith('cali')) {
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="verified"]');
        const panelsHeight = await page.locator('.cali-panels').evaluate(el => el.offsetHeight);
        const tabs = await page.locator('[data-cali-tab]').all();
        assert(tabs.length >= 3, slug + ' should have at least 3 diff tabs');
        for (const tab of tabs) {
          const id = await tab.getAttribute('data-cali-tab');
          await tab.click();
          assert.equal(await tab.getAttribute('aria-selected'), 'true');
          assert.equal(await page.locator(`[data-cali-panel="${id}"]`).getAttribute('aria-hidden'), 'false');
          assert.equal(await page.locator('.cali-panels').evaluate(el => el.offsetHeight), panelsHeight, slug + ' tab switch shifted height');
        }
        const countEl = page.locator('[data-tamper-field="count"]');
        const originalCount = (await countEl.textContent()).trim();
        assert(originalCount !== '0', slug + ' failing candidate should have non-zero regression count');
        await page.locator('[data-act="tamper"]').click();
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="tampered"]');
        assert.equal((await countEl.textContent()).trim(), '0');
        assert(await countEl.evaluate(el => el.classList.contains('is-tampered')));
        await page.locator('[data-act="restore"]').click();
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="verified"]');
        assert.equal((await countEl.textContent()).trim(), originalCount);
        assert(!(await countEl.evaluate(el => el.classList.contains('is-tampered'))));

        // Client-side upload of a real Ed25519-signed certificate + tampered signature check.
        const rawSample = fs.readFileSync('public/data/cali/sample.calidiff.json', 'utf8').trimEnd();
        const canonical = canonicalStringify(parseLossless(rawSample), ['certificate_sha256', 'signature']);
        const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
        const rawPub = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32);
        const sig = crypto.sign(null, Buffer.from(canonical, 'utf8'), privateKey);
        const withSig = (sigBuf) => {
          const sigJson = JSON.stringify({
            algorithm: 'ed25519',
            public_key_b64: rawPub.toString('base64'),
            sig_b64: sigBuf.toString('base64'),
          });
          return rawSample.slice(0, -1) + `,\n  "signature": ${sigJson}\n}\n`;
        };
        const fileInput = page.locator('[data-cali-file]');
        await fileInput.setInputFiles({
          name: 'signed.calidiff.json',
          mimeType: 'application/json',
          buffer: Buffer.from(withSig(sig)),
        });
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="verified"][data-sig-state="verified"]');
        const badSig = Buffer.from(sig);
        badSig[0] ^= 0xff;
        await fileInput.setInputFiles({
          name: 'tampered-sig.calidiff.json',
          mimeType: 'application/json',
          buffer: Buffer.from(withSig(badSig)),
        });
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="tampered"][data-sig-state="invalid"]');
        await page.locator('[data-act="reset-sample"]').click();
        await page.waitForSelector('[data-exhibit="cali"] [data-sha-badge][data-sha-state="verified"]');
      } else {
        await page.waitForSelector('[data-exhibit="kairo"] [data-kairo-rank][data-kairo-hit="hit"]');
        assert.equal((await page.locator('[data-kairo-kpi="r5"]').textContent()).trim(), '100.0%');
        await page.locator('[data-kairo-mode="dense"]').click();
        assert.equal((await page.locator('[data-kairo-kpi="r5"]').textContent()).trim(), '93.8%');
        assert.equal(await page.locator('[data-kairo-rank]').getAttribute('data-kairo-hit'), 'miss');
        await page.locator('[data-kairo-query="q11_ja_to_en_wasapi"]').click();
        assert.equal(await page.locator('[data-kairo-rank]').getAttribute('data-kairo-hit'), 'hit');
        await page.locator('[data-kairo-mode="hybrid"]').click();
        assert.equal((await page.locator('[data-kairo-kpi="r5"]').textContent()).trim(), '100.0%');
      }
      await page.waitForSelector('#how [data-next]');
      // The walkthrough's script loads as it nears the screen.
      await page.locator('#how').scrollIntoViewIfNeeded();
      await page.waitForSelector('#how [data-exhibit="flow"][data-ready="1"]');
      await page.click('#how [data-next]');
      await page.waitForSelector('#how [data-text="s-0-0"].on');
    }
    for (const path of ['/work/epzero-pro#live', '/ja/work/epzero-pro#live']) {
      await open(path);
      await page.waitForSelector('[data-exhibit="epzero-pro"] [data-ep-out="ram"]');
      await page.click('[data-sample]:nth-child(2)');
      assert.deepEqual(await page.locator('[data-comparison] dd b').allTextContents(), ['656', '1,073', '1,282']);
      await page.locator('[data-ep-scale="50000000"]').click();
      await page.locator('[data-ep-dim="1536"]').click();
      await page.locator('[data-ep-mode="fp32"]').click();
      assert.equal((await page.locator('[data-ep-out="savings"]').textContent()).trim(), '0.0%');
      await page.locator('[data-ep-mode="mmap"]').click();
      const savings = parseFloat(await page.locator('[data-ep-out="savings"]').textContent());
      assert(savings > 95, `${path} mmap savings expected >95%, got ${savings}`);
      const slider = page.locator('[data-ep-resident]');
      const peak = page.locator('[data-ep-rebuild]');
      const before = await peak.textContent();
      await slider.focus();
      await slider.press('End');
      assert.equal(await page.locator('[data-ep-percent]').textContent(), '100%');
      assert.equal(await page.locator('[data-ep-out="ram"]').textContent(), await page.locator('[data-ep-out="total"]').textContent());
      assert.notEqual(await peak.textContent(), before);
      await page.locator('[data-ep-mode="fp32"]').click();
      assert(await slider.isHidden());
      const measurements = page.locator('.ep-measured');
      await measurements.locator('summary').click();
      const raw = JSON.parse(fs.readFileSync('public/data/epzero-pro/overlay-compaction.json', 'utf8'));
      for (const run of raw.runs) {
        assert((await measurements.innerText()).includes(run.cutover_ms.toFixed(1) + ' ms'));
      }
      assert.equal(await measurements.locator('a[download][href="/data/epzero-pro/overlay-compaction.json"]').count(), 1);
      assert.equal(await measurements.locator('a[download][href="/data/epzero-pro/overlay-recall.json"]').count(), 1);
      const sweep = JSON.parse(fs.readFileSync('public/data/epzero-pro/overlay-recall.json', 'utf8'));
      const tables = measurements.locator('[data-recall]');
      const warm = sweep.runs.filter(r => r.cache_request === 'warm');
      assert.equal(await tables.count(), warm.length);
      for (const [i, run] of warm.entries()) {
        for (const [j, metric] of run.after_reopen.entries()) {
          const cells = tables.nth(i).locator('tbody tr').nth(j).locator('td');
          assert.deepEqual(await cells.allTextContents(), [(metric.recall_at_10 * 100).toFixed(1) + '%', metric.mean_us.toFixed(1) + ' µs']);
        }
      }
    }
    for (const path of ['/research', '/ja/research']) {
      await open(path);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.waitForSelector('[data-exhibit="research"] [data-res-bars]');
      await page.locator('[data-res-dataset="x1"]').click();
      assert.equal(await page.locator('[data-res-bars] .res-row').count(), 3);
      await page.locator('[data-res-order="reversed"]').click();
      const reversedVals = (await page.locator('[data-res-bars] .res-val').allTextContents()).map(v => parseFloat(v));
      assert(reversedVals.every(v => v < 0.85), `${path} reversed ratios expected <0.85, got ${reversedVals}`);
      assert.equal(await page.locator('.stack-card').count(), slugs.length);
      assert.equal(await page.locator('.paper-card [data-copy]').count(), 3);
    }
    // Addresses shared before the walkthroughs moved still work, preserving locale.
    await open('/#tour-khonsu');
    await page.waitForURL('**/work/khonsu#how');
    await open('/ja#tour-khonsu');
    await page.waitForURL('**/ja/work/khonsu#how');
  }

  // Both 404 pages list all 7 projects.
  for (const [path, prefix] of [['/404', ''], ['/ja/404', '/ja']]) {
    await open(path);
    const hrefs = await page.locator('.missing ul a').evaluateAll(els => els.map(el => el.getAttribute('href')));
    assert.equal(hrefs.length, slugs.length, path + ' should list all 7 projects');
    for (const slug of slugs) assert(hrefs.includes(prefix + '/work/' + slug), `${path} missing ${slug}`);
  }

  // exhibits.css must never bleed into .site-header .bar on long project pages.
  await page.setViewportSize({ width: 1440, height: 850 });
  for (const path of ['/work/epzero', '/work/allfather', '/work/khonsu', '/work/maat']) {
    await open(path);
    const headerBar = await page.locator('.site-header .bar').evaluate(el => {
      const s = getComputedStyle(el);
      return { height: el.getBoundingClientRect().height, borderTop: s.borderTopWidth, wrap: s.flexWrap };
    });
    assert(headerBar.height <= 54 && headerBar.borderTop === '0px' && headerBar.wrap === 'nowrap', `${path} header bar bleed: ${JSON.stringify(headerBar)}`);
  }

  // Table sorting: missing markers stay last in both directions, and binary/duration units sort numerically.
  await open('/work/epzero#benchmarks');
  const glassHeading = page.locator('table[data-sortable]').first().locator('th').nth(3).locator('button');
  await glassHeading.click(); // descending
  const glassDesc = await page.locator('table[data-sortable]').first().locator('tbody tr td:nth-child(4)').allTextContents();
  assert.equal(glassDesc.at(-1).trim(), '—', 'Missing marker must sort last descending');
  await glassHeading.click(); // ascending
  const glassAsc = await page.locator('table[data-sortable]').first().locator('tbody tr td:nth-child(4)').allTextContents();
  assert.equal(glassAsc.at(-1).trim(), '—', 'Missing marker must sort last ascending');

  await open('/work/khonsu#benchmarks');
  const altTable = page.locator('table[data-sortable]').nth(1);
  await altTable.locator('th').nth(2).locator('button').click(); // descending
  const altDesc = await altTable.locator('tbody tr td:nth-child(3)').allTextContents();
  const idxMiB = altDesc.findIndex(v => v.includes('2.1'));
  const idxKiB = altDesc.findIndex(v => v.includes('452'));
  assert(idxMiB >= 0 && idxKiB >= 0 && idxMiB < idxKiB, `Expected 2.1 MiB before 452 KiB descending, got ${JSON.stringify(altDesc)}`);
  const engTable = page.locator('table[data-sortable]').nth(2);
  await engTable.locator('th').nth(1).locator('button').click(); // descending
  const engDesc = (await engTable.locator('tbody tr td:nth-child(2)').allTextContents()).map(s => s.replace(/\u00a0/g, ' ').trim());
  const idx146 = engDesc.findIndex(v => v.startsWith('146 ms'));
  const idx85 = engDesc.findIndex(v => v === '8.5 ms');
  const idx134 = engDesc.findIndex(v => v === '134 µs');
  const idx2 = engDesc.findIndex(v => v === '~2 µs');
  const idx13 = engDesc.findIndex(v => v === '1.3 ns');
  assert(idx146 < idx85 && idx85 < idx134 && idx134 < idx2 && idx2 < idx13, `Duration sort order wrong: ${JSON.stringify(engDesc)}`);

  // With motion on, parts of the page wait below the screen, settle in once and shift nothing.
  const scrolled = ['/', '/work/epzero', '/work/allfather', '/work/khonsu', '/work/maat', '/work/kairo', '/work/cali', '/work/epzero-pro', '/research', '/ja', '/ja/work/epzero', '/ja/work/allfather', '/ja/work/khonsu', '/ja/work/maat', '/ja/work/kairo', '/ja/work/cali', '/ja/work/epzero-pro', '/ja/research'];
  await Promise.all([0, 1, 2].map(async (tab) => {
  const paths = scrolled.filter((_, i) => i % 3 === tab);
  const motion = await browser.newPage({ viewport: { width: 1440, height: 850 } });
  motion.on('pageerror', e => errors.push(e.message));
  await motion.addInitScript(() => {
    window.shift = 0;
    new PerformanceObserver(list => list.getEntries().forEach(e => { if (!e.hadRecentInput) window.shift += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  for (const path of paths) {
    if (path === '/') {
      await motion.route('**/*.woff2', async route => {
        await new Promise(resolve => setTimeout(resolve, 600));
        await route.continue();
      });
    }
    await motion.goto(origin + path);
    if (path === '/') {
      await motion.evaluate(() => document.fonts.ready.then(() => undefined));
      await motion.unroute('**/*.woff2');
    }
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

  // A kernel startup failure should allow retrying the recording without reloading the page.
  await page.route('**/data/khonsu/khonsu.mjs', route => route.abort(), { times: 1 });
  await open('/work/khonsu#live');
  await page.waitForSelector('[data-exhibit="khonsu"].failed [data-verdict].bad');
  await page.locator('[data-tabs] button').first().click();
  await page.waitForSelector('[data-calls] button');
  // Flip twice: focus stays on the flip button and logs never contain stale "checking" text.
  const flipBtn = page.locator('[data-act="flip"]');
  await flipBtn.focus();
  await flipBtn.click();
  await page.waitForFunction(() => document.querySelector('[data-log] li')?.textContent?.includes('Kernel result:'));
  assert(await flipBtn.evaluate(el => document.activeElement === el), 'Focus must stay on flip button after first flip');
  const firstLogCount = await page.locator('[data-log] li').count();
  await flipBtn.click();
  await page.waitForFunction((n) => document.querySelectorAll('[data-log] li').length > n, firstLogCount);
  assert(await flipBtn.evaluate(el => document.activeElement === el), 'Focus must stay on flip button after second flip');
  const logText = await page.locator('[data-log]').textContent();
  assert(!logText.includes('checking'), 'Flip log must not interpolate stale pre-open state: ' + logText);
  await page.locator('[data-act="rerun"]').click();
  await page.waitForFunction(() => document.querySelector('[data-log]').textContent.includes('first divergence'));

  // index.json failure should mark verdict bad and disable action buttons.
  await page.route('**/data/khonsu/index.json', route => route.abort(), { times: 1 });
  await page.reload();
  await page.waitForSelector('[data-exhibit="khonsu"].failed [data-verdict].bad');
  assert(await page.locator('[data-act="flip"]').isDisabled(), 'Action buttons must be disabled when index.json fails');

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
  // Adjusting the ef slider updates label and triggers a debounced search + evaluation cleanly.
  await page.waitForFunction(() => document.querySelector('[data-status]')?.textContent?.startsWith('Ready:'));
  await page.locator('[data-ef]').evaluate((el) => {
    el.value = '3';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
  assert.equal(await page.locator('[data-ef-label]').textContent(), '24');
  await page.waitForFunction(() => document.querySelector('[data-evaluation]')?.textContent?.includes('Measured just now:'));
  // The language button keeps the visitor's place, and the Japanese demo and search work.
  await open('/work/epzero#live');
  await page.click('[data-language]');
  await page.waitForURL('**/ja/work/epzero#live');
  await page.locator('[data-queries] button').first().click();
  await page.waitForSelector('[data-readout] .hot');
  assert.match(await page.locator('[data-readout]').textContent(), /お使いの端末/);
  // Pressing Ctrl+K twice opens then closes the palette without InvalidStateError; combobox ARIA + empty state work.
  await page.keyboard.press('Control+k');
  await page.waitForSelector('dialog.palette[open]');
  assert.equal(await page.locator('.palette input').getAttribute('role'), 'combobox');
  assert.equal(await page.locator('.palette input').getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('.palette input').getAttribute('aria-controls'), 'palette-list');
  assert(await page.locator('.palette input').getAttribute('aria-activedescendant'));
  const filter = page.locator('.palette input');
  const selectedLabel = async () => {
    const selected = page.locator('.palette [role=option][aria-selected=true]');
    assert.equal(await selected.count(), 1);
    assert.equal(await filter.getAttribute('aria-activedescendant'), await selected.getAttribute('id'));
    return selected.locator('span').textContent();
  };
  await filter.fill('Ｅｐｚｅｒｏ　Ｐｒｏ');
  assert.match(await selectedLabel(), /^Epzero Pro/);
  await page.setViewportSize({ width: 375, height: 655 });
  assert(await page.locator('.palette small').evaluateAll(hints => hints.every(hint => {
    const range = document.createRange();
    range.selectNodeContents(hint);
    return range.getClientRects().length === 1 && hint.getBoundingClientRect().right <= innerWidth;
  })), 'Japanese result categories should fit on one line');
  await filter.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
  assert.equal(await page.locator('dialog.palette[open]').count(), 1, 'IME confirmation must not navigate');
  await filter.fill('Epzero');
  // Arrow navigation should preserve option nodes, scroll position and the active descendant.
  const firstOption = await page.locator('#palette-opt-0').elementHandle();
  const optionCount = await page.locator('.palette [role=option]').count();
  assert(optionCount >= 2);
  await page.keyboard.press('ArrowUp');
  assert.equal(await filter.getAttribute('aria-activedescendant'), 'palette-opt-' + (optionCount - 1));
  await page.keyboard.press('ArrowDown');
  assert.equal(await filter.getAttribute('aria-activedescendant'), 'palette-opt-0');
  assert(await firstOption.evaluate(option => option.isConnected));
  await firstOption.dispose();
  await filter.fill('vector database');
  assert.match(await selectedLabel(), /^Epzero：/);
  await filter.fill('resume');
  assert.equal(await selectedLabel(), '職務経歴書');
  await page.locator('.palette input').fill('zzzzzz-no-match');
  assert.equal(await filter.getAttribute('aria-activedescendant'), null);
  assert.equal(await page.locator('.palette [role=status]').textContent(), '0件');
  assert.match(await page.locator('.palette li.empty').textContent(), /一致する項目がありません/);
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('dialog.palette[open]').count(), 0, 'Second Ctrl+K must close the palette');
  await page.keyboard.press('Control+k');
  await page.locator('.palette input').fill('職務経歴書');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/ja/resume');
  await page.setViewportSize({ width: 740, height: 340 });
  await open('/');
  await page.keyboard.press('Control+k');
  await page.waitForSelector('dialog.palette[open]');
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => {
    const active = document.querySelector('.palette [aria-selected=true]').getBoundingClientRect();
    const footer = document.querySelector('.palette p').getBoundingClientRect();
    return active.bottom <= footer.top + 1 && footer.bottom <= innerHeight;
  });
  assert.match(await page.locator('.palette [role=status]').textContent(), /^\d+ results$/);
  for (const search of ['resume', 'Re\u0301sume\u0301', 'cv', '履歴書', '職務経歴書']) {
    await filter.fill(search);
    assert.equal(await selectedLabel(), 'Résumé', search);
  }
  await filter.fill('コード検索');
  assert.match(await selectedLabel(), /^Allfather/);
  await filter.fill('epzero-pro');
  assert.match(await selectedLabel(), /^Epzero Pro/);
  await page.keyboard.press('Enter');
  await page.waitForURL('**/work/epzero-pro');
  assert.deepEqual(errors, []);
  console.log('Project shelf, walkthroughs, study controls, layout stability and Epzero recovery passed');
} finally {
  await browser?.close();
  await server.stop();
}
