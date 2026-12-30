import { ja, t } from '../text';

// Exhibit B: all 291 benchmark bugs, shown stage by stage from the real per-issue results.

interface Bug {
  id: string;
  repo: string;
  pr: string;
  gold: string[];
  top: string[];
  ranks: (number | null)[];
}

interface Data {
  stages: { key: string; label: string; hit10: number; hit1: number; recall10: number }[];
  bugs: Bug[];
}

const STAGES: Record<string, string> = {
  'bm25-naive': '単純な検索',
  'bm25-code': 'コード用の単語分割',
  'bm25-code-notests': 'テスト用コードを除外',
  'hybrid-notests': '意味の検索を追加',
  'ltr-notests': '順位付けを学習',
  'ltr-ce-notests': 'コードを読むモデル',
};
const short = (name: string) => name.split('::').pop() ?? name;

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const grid = q<HTMLElement>('[data-grid]');
  const stages = q<HTMLElement>('[data-stages]');
  const count = q<HTMLElement>('[data-count]');
  const first = q<HTMLElement>('[data-first]');
  const label = q<HTMLElement>('[data-label]');
  const card = q<HTMLElement>('[data-card]');
  let data: Data;
  try {
    const response = await fetch('/data/allfather/bugs.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
  } catch (error) {
    root.classList.add('failed');
    label.textContent = t('Could not load the bug results. Reload to retry.', 'バグの評価データを読み込めませんでした。再読み込みしてもう一度お試しください。');
    throw error;
  }
  if (ja) data.stages.forEach((s) => (s.label = STAGES[s.key] ?? s.label));
  let stage = 0;
  let timer = 0;
  let selected = -1;

  // Group by project, biggest first, so each block reads as one codebase.
  const groups = new Map<string, number[]>();
  data.bugs.forEach((bug, i) => groups.set(bug.repo, [...(groups.get(bug.repo) ?? []), i]));
  const ordered = [...groups].sort((a, b) => b[1].length - a[1].length);
  const cells: HTMLButtonElement[] = [];
  const fragment = document.createDocumentFragment();
  for (const [repo, ids] of ordered) {
    const block = document.createElement('div');
    block.className = 'af-block';
    const name = document.createElement('span');
    name.textContent = repo.split('/')[1];
    const row = document.createElement('div');
    row.className = 'af-cells';
    for (const id of ids) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.tabIndex = -1;
      cell.dataset.i = String(id);
      cell.setAttribute('aria-label', data.bugs[id].id);
      cells[id] = cell;
      row.append(cell);
    }
    block.append(name, row);
    fragment.append(block);
  }
  grid.replaceChildren(fragment);
  // Keep the grid to one tab stop. Move in display order, grouped by repository.
  const displayed = [...grid.querySelectorAll<HTMLButtonElement>('[data-i]')];
  grid.addEventListener('keydown', (event) => {
    const current = displayed.indexOf(event.target as HTMLButtonElement);
    if (current === -1) return;
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (!(event.key in offsets)) return;
    event.preventDefault();
    clearInterval(timer);
    card.setAttribute('aria-live', 'polite');
    const target = displayed[(current + offsets[event.key] + displayed.length) % displayed.length];
    detail(Number(target.dataset.i));
    target.focus();
  });

  function paint() {
    data.bugs.forEach((bug, i) => {
      const rank = bug.ranks[stage];
      cells[i].className = rank === 1 ? 'first' : rank && rank <= 10 ? 'found' : '';
    });
    const s = data.stages[stage];
    count.textContent = String(s.hit10);
    first.textContent = String(s.hit1);
    label.textContent = s.label;
    stages.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === stage)));
    if (selected >= 0) detail(selected);
  }

  function detail(i: number) {
    selected = i;
    cells.forEach((cell, index) => {
      cell.tabIndex = index === i ? 0 : -1;
      cell.classList.toggle('picked', index === i);
      cell.setAttribute('aria-pressed', String(index === i));
    });
    const bug = data.bugs[i];
    const row = (rank: number | null, index: number) => `<li class="${index === stage ? 'now' : ''}"><span>${data.stages[index].label}</span><b>${rank && rank <= 10 ? t(`#${rank}`, `${rank}位`) : t('not in top 10', '10位に入らず')}</b></li>`;
    card.hidden = false;
    card.innerHTML = '';
    const head = document.createElement('p');
    head.className = 'af-id';
    head.textContent = bug.id;
    const gold = document.createElement('p');
    gold.className = 'af-gold';
    gold.textContent = t('Fix changed ', '修正された関数：') + bug.gold.map(short).join(t(', ', '、'));
    const list = document.createElement('ul');
    list.innerHTML = bug.ranks.map(row).join('');
    const link = document.createElement('a');
    link.className = 'text-link';
    link.href = bug.pr;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = t('Open the real pull request', '実際の修正を見る（GitHub）');
    card.append(head, gold, list, link);
  }

  function go(next: number) {
    stage = next;
    paint();
  }

  function autoplay() {
    clearInterval(timer);
    card.setAttribute('aria-live', 'off');
    go(0);
    timer = window.setInterval(() => {
      if (stage >= data.stages.length - 1) clearInterval(timer);
      else go(stage + 1);
    }, 1100);
  }

  data.stages.forEach((s, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.textContent = `${i + 1}. ${s.label}`;
    button.addEventListener('click', () => {
      clearInterval(timer);
      card.setAttribute('aria-live', 'polite');
      go(i);
    });
    stages.append(button);
  });

  grid.addEventListener('click', (event) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (!cell) return;
    clearInterval(timer);
    card.setAttribute('aria-live', 'polite');
    detail(Number(cell.dataset.i));
  });

  const start = data.bugs.findIndex((bug) => bug.id === 'django__django-11099');
  paint();
  detail(start >= 0 ? start : 0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) go(data.stages.length - 1);
  else {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        watch.disconnect();
        autoplay();
      }
    }, { threshold: 0.4 });
    watch.observe(grid);
  }
}
