// Generate 1200 × 630 social cards with the same typography and copy as the built homepage.
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const cards = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const title = doc.querySelector('h1').textContent;
    return [
      { title, label: 'Tokyo, Japan', subtitle: doc.querySelector('.role').textContent, path: 'og.png' },
      ...[...doc.querySelectorAll('[data-project]')].map(card => ({
        title: card.querySelector('h3').textContent.trim(),
        label: title + '   /   ' + card.querySelector('.eyebrow').textContent,
        subtitle: card.querySelector('h4').textContent,
        path: 'og/' + card.dataset.project + '.png',
      })),
    ];
  }, fs.readFileSync('dist/index.html', 'utf8'));
  const font = name => 'url(data:font/woff2;base64,' + fs.readFileSync('public/fonts/' + name + '.woff2').toString('base64') + ')';
  await page.setContent(`<style>
    @font-face {font-family:display;src:${font('instrument-serif')}}
    @font-face {font-family:accent;src:${font('instrument-serif-italic')}}
    @font-face {font-family:mono;src:${font('geist-mono')}}
    body {margin:0;background:#0d0c0a;color:#f1ece2;padding:65px 74px;border-top:6px solid #ff6a47}
    header,footer {font:25px mono;color:#bbb5ab;white-space:pre}
    h1 {font:156px/1 display;letter-spacing:-4px;margin:74px 0 16px}
    section {font:58px/1.07 accent;color:#ff6a47}
    footer {position:absolute;bottom:55px;left:74px;right:74px;padding-top:20px;border-top:1px solid #504d49}
    footer::after {content:"↗";float:right;color:#ff6a47}
  </style><header></header><h1></h1><section></section><footer>lajatbeinga.dev</footer>`);
  for (const card of cards) {
    await page.evaluate(async ({ title, label, subtitle }) => {
      document.querySelector('header').textContent = label;
      document.querySelector('h1').textContent = title;
      document.querySelector('section').textContent = subtitle;
      await document.fonts.ready;
      if (document.querySelector('section').getBoundingClientRect().bottom > 503) throw Error('Text overflow on ' + title);
    }, card);
    const png = await page.screenshot();
    for (const folder of ['public', 'dist']) fs.writeFileSync(folder + '/' + card.path, png);
  }
  console.log('Rendered ' + cards.length + ' social previews');
} finally {
  await browser.close();
}
