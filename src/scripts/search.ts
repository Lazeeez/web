// Site search: BM25 over every claim on the site, built and queried in the browser.
import { Bm25 } from './bm25';

interface Doc {
  title: string;
  text: string;
  href: string;
  section: string;
}

const SUGGESTIONS = ['lock-free', 'kill -9', 'idempotency', 'what failed', 'cross-encoder', 'Kafka', 'fuzzing'];

export async function create() {
  const dialog = document.createElement('dialog');
  dialog.className = 'search';
  dialog.setAttribute('aria-label', 'Search this site');
  dialog.innerHTML = `
    <input type="search" placeholder="Search every claim on this site" aria-label="Search" autocomplete="off" spellcheck="false" />
    <div class="search-tips"></div>
    <ol class="search-results"></ol>
    <p class="search-meta"></p>`;
  document.body.append(dialog);

  const input = dialog.querySelector('input')!;
  const tips = dialog.querySelector<HTMLElement>('.search-tips')!;
  const list = dialog.querySelector('ol')!;
  const meta = dialog.querySelector('p')!;

  const docs: Doc[] = await fetch('/search.json').then((response) => response.json());
  const started = performance.now();
  const index = new Bm25(docs.map((d) => `${d.title} ${d.title} ${d.section} ${d.text}`));
  const built = performance.now() - started;
  meta.textContent = `BM25 over ${docs.length} passages, indexed in ${built.toFixed(1)} ms, in this tab.`;

  tips.replaceChildren(
    ...SUGGESTIONS.map((term) => {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.textContent = term;
      chip.addEventListener('click', () => {
        input.value = term;
        run();
        input.focus();
      });
      return chip;
    }),
  );

  // Marks matched terms with DOM nodes, so document text is never parsed as HTML.
  function mark(text: string, terms: string[]) {
    const fragment = document.createDocumentFragment();
    const safe = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    if (!safe) {
      fragment.append(text);
      return fragment;
    }
    text.split(new RegExp(`(${safe})`, 'gi')).forEach((part, i) => {
      if (i % 2) {
        const hit = document.createElement('mark');
        hit.textContent = part;
        fragment.append(hit);
      } else fragment.append(part);
    });
    return fragment;
  }

  function run() {
    const started = performance.now();
    const matches = index.search(input.value).slice(0, 7);
    const elapsed = performance.now() - started;
    tips.hidden = Boolean(input.value);
    list.replaceChildren(
      ...matches.map((match) => {
        const doc = docs[match.id];
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = doc.href;
        link.addEventListener('click', () => dialog.close());
        const section = document.createElement('small');
        section.textContent = `${doc.section} · score ${match.score.toFixed(2)}`;
        const title = document.createElement('b');
        title.append(mark(doc.title, match.terms));
        const text = document.createElement('span');
        text.append(mark(doc.text, match.terms));
        link.append(section, title, text);
        item.append(link);
        return item;
      }),
    );
    if (input.value) meta.textContent = `${matches.length ? 'Top results' : 'No matches'} from ${docs.length} passages in ${elapsed.toFixed(2)} ms.`;
  }

  input.addEventListener('input', run);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  return {
    open() {
      dialog.showModal();
      input.select();
    },
  };
}
