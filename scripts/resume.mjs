// Renders the built /resume page to a real PDF and a plain-text copy, then places both in
// public/ and dist/. Run after `npm run build`. Needs Chrome installed.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const dist = path.resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const server = http.createServer((request, response) => {
  let file = path.join(dist, decodeURIComponent(request.url.split('?')[0]));
  if (!path.extname(file)) file += '.html';
  if (!fs.existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(4410, resolve));

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto('http://localhost:4410/resume');
await page.evaluate(() => document.fonts.ready);
await page.emulateMedia({ media: 'print', colorScheme: 'light' });

const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: false, tagged: true });
const pages = pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
if (pages !== 1) {
  console.error(`The resume must fit one page, and it takes ${pages}.`);
  process.exitCode = 1;
}

// Reads the page the way a parser would: one line per block, in document order.
const text = await page.evaluate(() => {
  const lines = [];
  for (const node of document.querySelectorAll('[data-resume] h1, [data-resume] h2, [data-resume] p, [data-resume] li')) {
    // Labelled links lose their address in plain text, so it's written out here.
    const value = node.matches('.contact')
      ? [...node.childNodes].map((part) => (part.nodeName === 'A' && !/[.@]/.test(part.textContent) ? part.href : part.textContent)).join('').trim()
      : node.textContent.trim();
    if (node.tagName === 'H2') lines.push('', value.toUpperCase());
    else lines.push(node.tagName === 'LI' ? `- ${value}` : value);
  }
  return `${lines.join('\n')}\n`;
});

const unconfirmed = fs.readFileSync('src/data/resume.ts', 'utf8').match(/\{\{/g)?.length ?? 0;
if (unconfirmed) {
  console.error(`The resume has ${unconfirmed} sample values. Replace them in src/data/resume.ts before releasing.`);
  process.exitCode = 1;
}

for (const folder of ['public', 'dist']) {
  fs.writeFileSync(path.join(folder, 'Lajat_Manekar_Resume.pdf'), pdf);
  fs.writeFileSync(path.join(folder, 'Lajat_Manekar_Resume.txt'), text);
}
await browser.close();
server.closeAllConnections();
server.close();
console.log(`Resume written: ${Math.round(pdf.length / 1024)} KB PDF, ${text.length} characters of text`);
