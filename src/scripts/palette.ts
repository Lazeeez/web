import { ja, t } from './text';

// The command palette: every page, section and action, reachable from the keyboard.

interface Command {
  label: string;
  hint: string;
  aliases?: string[];
  run: () => void;
}

const go = (href: string) => () => {
  location.href = href;
};

let toastTimer = 0;
function notify(message: string) {
  let toast = document.querySelector<HTMLElement>('.palette-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'palette-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    if (toast) toast.hidden = true;
  }, 2200);
}

async function copyEmail() {
  const email = 'lajatm9@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    notify(t(`Copied ${email}`, `${email} をコピーしました`));
  } catch {
    notify(t('Opening your mail app…', 'メールアプリを開きます…'));
    location.href = `mailto:${email}`;
  }
}

function switchLanguage() {
  const link = document.querySelector<HTMLAnchorElement>('[data-language]');
  const target = new URL(link?.href ?? (ja ? '/' : '/ja'), location.origin);
  if (location.hash) target.hash = location.hash;
  location.href = target.href;
}

function commands(toggleTheme: () => void): Command[] {
  const sections = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((link) => ({
    label: link.textContent ?? '',
    hint: t('This page', 'このページ'),
    run: go(link.hash),
  }));
  const home = ja ? '/ja' : '/';
  const route = (path: string, en: string, jp: string, hint = t('Page', 'ページ'), aliases: string[] = []) => ({
    label: t(en, jp),
    hint,
    aliases: [t(jp, en), ...aliases],
    run: go(path.startsWith('/') ? (ja ? '/ja' : '') + path : home + path),
  });
  const project = t('Project', '開発事例');
  return [
    ...sections,
    route('', 'Home', 'トップページ'),
    route('#about', 'About', '自己紹介'),
    route('#now', 'Work at NEC', 'NECでの仕事'),
    route('#work', 'Projects', '開発事例'),
    route('#contact', 'Contact', '連絡先'),
    route('#experience', 'Experience', '職務経歴（NEC、ElasticRun）'),
    route('#skills', 'Technical strengths', '技術スキル', t('Skills', 'ページ'), ['skills']),
    route('/work/epzero', 'Epzero, the vector database', 'Epzero：ベクトル検索エンジン', project),
    route('/work/epzero-pro', 'Epzero Pro, compression and disk storage', 'Epzero Pro：4bit圧縮とディスク検索', project),
    route('/work/allfather', 'Allfather, AI code search', 'Allfather：AIコード検索', project),
    route('/work/kairo', 'Kairo, on-device AI for Windows', 'Kairo：オンデバイスAIアシスタント', project),
    route('/work/cali', 'Cali, LLM migration testing', 'Cali：AIモデルの切り替え検証', project),
    route('/work/khonsu', 'Khonsu, the agent debugger', 'Khonsu：AIエージェントのデバッガー', project),
    route('/work/maat', 'Maat, the payment platform', 'Maat：QRコード決済基盤', project),
    route('/resume', 'Résumé', '職務経歴書', t('Page', 'ページ'), ['cv', '履歴書']),
    route('/research', 'Research & architecture', '研究・システム構成', t('Page', 'ページ'), ['papers', 'sigmod', 'sigir', '論文']),
    route('/colophon', 'How this site is built', 'このサイトについて'),
    { label: t('日本語版 (Japanese version)', 'English version'), hint: t('Language', '言語'), run: switchLanguage },
    { label: t('Switch between dark and light', '明るい表示と暗い表示を切り替える'), aliases: ['theme', 'テーマ'], hint: t('Action', '操作'), run: toggleTheme },
    { label: t('Copy my email address', 'メールアドレスをコピー'), aliases: ['email', 'メール'], hint: t('Action', '操作'), run: () => void copyEmail() },
  ];
}

function normalize(text: string) {
  // Fold full-width input and Latin accents without dropping Japanese voicing marks.
  return text.normalize('NFKC').toLowerCase().normalize('NFD')
    .replace(/([a-z])\p{M}+/gu, '$1').normalize('NFC').replace(/[\s-]/g, '');
}

function rank(query: string, text: string) {
  if (text === query) return 0;
  if (text.startsWith(query)) return 1;
  if (text.includes(query)) return 2;
  // Keep ordered-letter shortcuts available after direct matches.
  let at = 0;
  for (const char of query) {
    const index = text.indexOf(char, at);
    if (index < 0) return Infinity;
    at = index + char.length;
  }
  return 3;
}

export function create(toggleTheme: () => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'palette';
  dialog.setAttribute('aria-label', t('Command palette', 'サイト内検索'));
  dialog.innerHTML = `
    <input type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="palette-list" placeholder="${t('Go to a page, or run a command', 'ページや操作を検索')}" aria-label="${t('Filter commands', 'ページや操作を絞り込む')}" autocomplete="off" spellcheck="false" />
    <ul id="palette-list" role="listbox"></ul>
    <p><span>${t('Arrow keys to move, Enter to run, Esc to close', '矢印キーで選択、Enterで実行、Escで閉じる')}</span>
      <span role="status" aria-atomic="true"></span></p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input')!;
  const list = dialog.querySelector('ul')!;
  const status = dialog.querySelector('[role=status]')!;
  const all = commands(toggleTheme).map(command => ({
    ...command, terms: [command.label, ...(command.aliases ?? [])].map(normalize),
  }));
  let shown = all;
  let active = 0;

  function render() {
    const query = normalize(input.value);
    shown = !query ? all : all
      .map(command => ({ command, score: Math.min(...command.terms.map(term => rank(query, term))) }))
      .filter(result => Number.isFinite(result.score))
      .sort((a, b) => a.score - b.score)
      .map(result => result.command);
    const count = shown.length;
    status.textContent = t(`${count} ${count === 1 ? 'result' : 'results'}`, `${count}件`);
    if (!shown.length) {
      active = 0;
      input.removeAttribute('aria-activedescendant');
      const empty = document.createElement('li');
      empty.className = 'empty';
      empty.setAttribute('role', 'presentation');
      empty.textContent = t('No matching results', '一致する項目がありません');
      list.replaceChildren(empty);
      return;
    }
    active = Math.min(active, shown.length - 1);
    list.replaceChildren(
      ...shown.map((command, index) => {
        const item = document.createElement('li');
        item.id = `palette-opt-${index}`;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(index === active));
        const label = document.createElement('span');
        label.textContent = command.label;
        const hint = document.createElement('small');
        hint.textContent = command.hint;
        item.append(label, hint);
        item.addEventListener('click', () => run(index));
        return item;
      }),
    );
    select(active);
  }

  function select(index: number) {
    list.children[active]?.setAttribute('aria-selected', 'false');
    active = index;
    const item = list.children[active];
    item.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', item.id);
    item.scrollIntoView({ block: 'nearest' });
  }

  function run(index: number) {
    const selected = shown[index];
    if (!selected) return;
    dialog.close();
    selected.run();
  }

  input.addEventListener('input', () => {
    active = 0;
    render();
  });
  dialog.addEventListener('keydown', (event) => {
    // Enter also confirms Japanese input, which must not run a command.
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!shown.length) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      select((active + step + shown.length) % shown.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(active);
    }
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  });

  return {
    open() {
      if (dialog.open) {
        dialog.close();
        return;
      }
      input.value = '';
      active = 0;
      input.setAttribute('aria-expanded', 'true');
      dialog.showModal();
      render();
      input.focus();
    },
  };
}
