import type { APIRoute } from 'astro';
import { portfolio } from '../data/portfolio';

export const GET: APIRoute = ({ site }) => {
  const english = ['/', ...portfolio.map((project) => `/work/${project.slug}`), '/research', '/resume', '/colophon'];
  const paths = [...english, ...english.map((path) => (path === '/' ? '/ja' : '/ja' + path))];
  // A deployment can change just one page. Don't report the build date as an edit to every URL.
  const urls = paths.map((path) => `<url><loc>${new URL(path, site).href}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
