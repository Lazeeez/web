// Checks the built site in dist/: every internal link, image, script and stylesheet must exist,
// and every #anchor must match an id on the page it points to. Run after `npm run build`.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const site = 'https://lajatbeinga.dev';
const files = fs.readdirSync(root, { recursive: true }).map((file) => file.replaceAll('\\', '/'));
const known = new Set(files);
const pages = files.filter((file) => file.endsWith('.html'));
if (!pages.length) throw new Error('No pages in dist/. Run `npm run build` first.');

const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const ids = new Map(pages.map((page) => [page, new Set([...read(page).matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))]));
const urlOf = (page) => `${site}/${page.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;
const fileOf = (pathname) => {
  const name = decodeURIComponent(pathname).replace(/^\/|\/$/g, '');
  return [name || 'index.html', `${name}.html`, `${name}/index.html`].find((candidate) => known.has(candidate));
};

const problems = [];
let checked = 0;
for (const page of pages) {
  const html = read(page).replace(/<!--[\s\S]*?-->/g, '');
  const targets = [...html.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)].map((match) => match[1]);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]*)"/g)) targets.push(...set.split(',').map((item) => item.trim().split(/\s+/)[0]));
  for (const [, url] of html.matchAll(/<meta[^>]+(?:og:image|twitter:image)"[^>]+content="([^"]*)"/g)) targets.push(url);
  for (const target of targets) {
    if (/^(?:mailto|tel|data|blob):/.test(target)) continue;
    const url = new URL(target.replaceAll('&amp;', '&'), urlOf(page));
    if (url.origin !== site) continue;
    checked += 1;
    const file = fileOf(url.pathname);
    if (!file) problems.push(`${page}: ${target} does not exist`);
    else if (url.hash.length > 1 && file.endsWith('.html') && !ids.get(file).has(decodeURIComponent(url.hash.slice(1)))) {
      problems.push(`${page}: ${target} has no matching id in ${file}`);
    }
  }
}

if (problems.length) {
  console.error([...new Set(problems)].join('\n'));
  process.exit(1);
}
console.log(`${pages.length} pages and ${checked} internal links checked, no problems`);
