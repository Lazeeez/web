import { ja, t } from './text';

// The command palette: every page, section and action, reachable from the keyboard.

interface Command {
  label: string;
  hint: string;
  run: () => void;
}

const go = (href: string) => () => {
  location.href = href;
};

function commands(toggleTheme: () => void): Command[] {
  const sections = [...document.querySelectorAll<HTMLAnchorElement>('.toc a')].map((link) => ({
    label: link.textContent ?? '',
    hint: t('This page', 'このページ'),
    run: go(link.hash),
  }));
  if (ja) return [
    ...sections,
    { label: 'トップページ', hint: 'ページ', run: go('/ja') },
    { label: '自己紹介・強み', hint: 'ページ', run: go('/ja#about') },
    { label: '開発事例', hint: 'ページ', run: go('/ja#work') },
    { label: '職務経歴（NEC、ElasticRun）', hint: 'ページ', run: go('/ja#experience') },
    { label: '技術スキル', hint: 'ページ', run: go('/ja#skills') },
    { label: 'よくあるご質問', hint: 'ページ', run: go('/ja#faq') },
    { label: '連絡先', hint: 'ページ', run: go('/ja#contact') },
    { label: '職務経歴書', hint: 'ページ', run: go('/ja/resume') },
    { label: 'Kairo：オンデバイスAIアシスタント', hint: '開発事例', run: go('/ja/work/kairo') },
    { label: 'Epzero：ベクトル検索エンジン', hint: '開発事例', run: go('/ja/work/epzero') },
    { label: 'Allfather：AIコード検索', hint: '開発事例', run: go('/ja/work/allfather') },
    { label: 'Maat：QRコード決済基盤', hint: '開発事例', run: go('/ja/work/maat') },
    { label: 'Epzero Pro：4bit圧縮とディスク検索', hint: '開発事例', run: go('/ja/work/epzero-pro') },
    { label: 'Khonsu：AIエージェントのデバッガー', hint: '開発事例', run: go('/ja/work/khonsu') },
    { label: 'Cali：AIモデルの切り替え検証', hint: '開発事例', run: go('/ja/work/cali') },
    { label: 'このサイトについて', hint: 'ページ', run: go('/ja/colophon') },
    { label: 'English version', hint: '言語', run: go(document.querySelector<HTMLAnchorElement>('[data-language]')!.href) },
    { label: '明るい表示と暗い表示を切り替える', hint: '操作', run: toggleTheme },
    { label: 'メールアドレスをコピー', hint: '操作', run: () => void navigator.clipboard.writeText('lajatm9@gmail.com') },
  ];
  return [
    ...sections,
    { label: 'Home', hint: 'Page', run: go('/') },
    { label: 'About', hint: 'Page', run: go('/#about') },
    { label: 'Work at NEC', hint: 'Page', run: go('/#now') },
    { label: 'Projects', hint: 'Page', run: go('/#work') },
    { label: 'Contact', hint: 'Page', run: go('/#contact') },
    { label: 'Experience', hint: 'Page', run: go('/#experience') },
    { label: 'Technical strengths', hint: 'Skills', run: go('/#skills') },
    { label: 'Epzero, the vector database', hint: 'Project', run: go('/work/epzero') },
    { label: 'Epzero Pro, compression and disk storage', hint: 'Project', run: go('/work/epzero-pro') },
    { label: 'Allfather, AI code search', hint: 'Project', run: go('/work/allfather') },
    { label: 'Kairo, on-device AI for Windows', hint: 'Project', run: go('/work/kairo') },
    { label: 'Cali, LLM migration testing', hint: 'Project', run: go('/work/cali') },
    { label: 'Khonsu, the agent debugger', hint: 'Project', run: go('/work/khonsu') },
    { label: 'Maat, the payment platform', hint: 'Project', run: go('/work/maat') },
    { label: 'Résumé', hint: 'Page', run: go('/resume') },
    { label: 'How this site is built', hint: 'Page', run: go('/colophon') },
    { label: '日本語版 (Japanese version)', hint: 'Language', run: go(document.querySelector<HTMLAnchorElement>('[data-language]')!.href) },
    { label: 'Switch between dark and light', hint: 'Action', run: toggleTheme },
    { label: 'Copy my email address', hint: 'Action', run: () => void navigator.clipboard.writeText('lajatm9@gmail.com') },
  ];
}

// True when the letters of `query` appear in order in `text`.
function matches(query: string, text: string) {
  let at = 0;
  for (const char of text.toLowerCase()) if (char === query[at]) at++;
  return at === query.length;
}

export function create(toggleTheme: () => void) {
  const dialog = document.createElement('dialog');
  dialog.className = 'palette';
  dialog.setAttribute('aria-label', t('Command palette', 'サイト内検索'));
  dialog.innerHTML = `
    <input type="text" placeholder="${t('Go to a page, or run a command', 'ページや操作を検索')}" aria-label="${t('Filter commands', 'ページや操作を絞り込む')}" autocomplete="off" spellcheck="false" />
    <ul role="listbox"></ul>
    <p>${t('Arrow keys to move, Enter to run, Esc to close', '矢印キーで選択、Enterで実行、Escで閉じる')}</p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input')!;
  const list = dialog.querySelector('ul')!;
  const all = commands(toggleTheme);
  let shown = all;
  let active = 0;

  function render() {
    const query = input.value.toLowerCase().replace(/\s/g, '');
    shown = all.filter((command) => matches(query, command.label));
    active = Math.min(active, Math.max(0, shown.length - 1));
    list.replaceChildren(
      ...shown.map((command, index) => {
        const item = document.createElement('li');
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
    list.children[active]?.scrollIntoView({ block: 'nearest' });
  }

  function run(index: number) {
    dialog.close();
    shown[index]?.run();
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
      const step = event.key === 'ArrowDown' ? 1 : -1;
      active = (active + step + shown.length) % Math.max(shown.length, 1);
      render();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(active);
    }
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  return {
    open() {
      input.value = '';
      active = 0;
      render();
      dialog.showModal();
      input.focus();
    },
  };
}
