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
    hint: 'This page',
    run: go(link.hash),
  }));
  return [
    ...sections,
    { label: 'Home', hint: 'Page', run: go('/') },
    { label: 'About', hint: 'Page', run: go('/#about') },
    { label: 'Work at NEC', hint: 'Page', run: go('/#now') },
    { label: 'Projects', hint: 'Page', run: go('/#work') },
    { label: 'Research', hint: 'Page', run: go('/#research') },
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
  dialog.setAttribute('aria-label', 'Command palette');
  dialog.innerHTML = `
    <input type="text" placeholder="Go to a page, or run a command" aria-label="Filter commands" autocomplete="off" spellcheck="false" />
    <ul role="listbox"></ul>
    <p>Arrow keys to move, Enter to run, Esc to close</p>`;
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
