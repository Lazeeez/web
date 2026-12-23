// The Japanese site lives under /ja and mirrors every English page. The layout and components are
// shared. The words are not: src/data/ja is written for recruiters in Japan, not translated.
const clean = (url: URL) => url.pathname.replace(/(index)?\.html$/, '').replace(/(.)\/$/, '$1');

export const isJa = (url: URL) => /^\/ja($|[/.])/.test(url.pathname);

/** Picks the text for the page's language. */
export const words = (url: URL) => {
  const ja = isJa(url);
  return <T>(en: T, jp: T): T => (ja ? jp : en);
};

/** The same page in both languages, as paths. */
export function versions(url: URL) {
  const path = clean(url);
  const en = isJa(url) ? path.slice(3) || '/' : path;
  return { en, ja: en === '/' ? '/ja' : '/ja' + en };
}
