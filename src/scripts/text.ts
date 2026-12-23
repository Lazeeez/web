// Text written by scripts follows the language of the page.
export const ja = document.documentElement.lang === 'ja';
export const t = (en: string, jp: string) => (ja ? jp : en);
