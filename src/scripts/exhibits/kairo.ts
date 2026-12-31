// Interactive bilingual workspace RAG explorer for Kairo's native epzero_c.dll eval.
import { ja, t } from '../text';

interface ModeStats {
  recall_at_1: number;
  recall_at_5: number;
  mrr_at_10: number;
  p50_ms: number;
  p95_ms: number;
}

interface QueryRun {
  rank: number;
  latency_ms: number;
  top5: string[];
}

interface ShowcaseItem {
  id: string;
  lang: string;
  label_en: string;
  label_ja: string;
  query: string;
  expected: string;
  note_en: string;
  note_ja: string;
  dense: QueryRun;
  hybrid: QueryRun;
}

interface EvalPayload {
  modes: { hybrid: ModeStats; dense: ModeStats };
  showcase: ShowcaseItem[];
}

export async function mount(root: HTMLElement) {
  const url = root.dataset.evalUrl || '/data/kairo/rag-eval.json';
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = (await response.json()) as EvalPayload;

  const modeButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-kairo-mode]')];
  const queryTabs = [...root.querySelectorAll<HTMLButtonElement>('[data-kairo-query]')];
  const kpiR5 = root.querySelector<HTMLElement>('[data-kairo-kpi="r5"]')!;
  const kpiMrr = root.querySelector<HTMLElement>('[data-kairo-kpi="mrr"]')!;
  const kpiP95 = root.querySelector<HTMLElement>('[data-kairo-kpi="p95"]')!;
  const queryText = root.querySelector<HTMLElement>('[data-kairo-query-text]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-kairo-note]')!;
  const expectedEl = root.querySelector<HTMLElement>('[data-kairo-expected]')!;
  const rankEl = root.querySelector<HTMLElement>('[data-kairo-rank]')!;
  const listEl = root.querySelector<HTMLElement>('[data-kairo-list]')!;

  let mode: 'hybrid' | 'dense' = 'hybrid';
  let queryId = data.showcase[0].id;

  function render() {
    const stats = data.modes[mode];
    kpiR5.textContent = `${(stats.recall_at_5 * 100).toFixed(1)}%`;
    kpiMrr.textContent = stats.mrr_at_10.toFixed(3);
    kpiP95.textContent = `${stats.p95_ms.toFixed(3)} ms`;

    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.kairoMode === mode));
    }
    for (const tab of queryTabs) {
      const active = tab.dataset.kairoQuery === queryId;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }

    const item = data.showcase.find((q) => q.id === queryId) ?? data.showcase[0];
    const run = item[mode];
    const inTop5 = run.rank <= 5;

    queryText.textContent = item.query;
    noteEl.textContent = ja ? item.note_ja : item.note_en;
    expectedEl.textContent = item.expected;

    rankEl.classList.toggle('ok', inTop5);
    rankEl.classList.toggle('bad', !inTop5);
    rankEl.dataset.kairoHit = inTop5 ? 'hit' : 'miss';
    rankEl.textContent = inTop5
      ? t(
          `Expected hit at rank #${run.rank} · ${run.latency_ms.toFixed(3)} ms`,
          `正解ファイルは${run.rank}位 · ${run.latency_ms.toFixed(3)} ms`,
        )
      : t(
          `Missed Top-5 (rank #${run.rank}) · ${run.latency_ms.toFixed(3)} ms`,
          `上位5件圏外（${run.rank}位）· ${run.latency_ms.toFixed(3)} ms`,
        );

    const rows = run.top5.map((src, idx) => {
      const hit = src === item.expected;
      const li = document.createElement('li');
      if (hit) li.className = 'hit';

      const pos = document.createElement('span');
      pos.className = 'k-pos';
      pos.textContent = `#${idx + 1}`;

      const code = document.createElement('code');
      code.textContent = src;

      const badge = document.createElement('span');
      badge.className = 'k-badge';
      badge.textContent = hit ? t('Expected', '正解') : t('Context', '候補');

      li.append(pos, code, badge);
      return li;
    });
    listEl.replaceChildren(...rows);
  }

  for (const btn of modeButtons) {
    btn.addEventListener('click', () => {
      mode = btn.dataset.kairoMode === 'dense' ? 'dense' : 'hybrid';
      render();
    });
  }

  queryTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      queryId = tab.dataset.kairoQuery!;
      render();
    });
    tab.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const next = queryTabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + queryTabs.length) % queryTabs.length];
      queryId = next.dataset.kairoQuery!;
      render();
      next.focus();
    });
  });

  render();
}
