// Interactive Paper A arrival-order Mantel-Haenszel miss-rate explorer.
import { t } from '../text';

type DatasetKey = 'full' | 'x1';
type OrderKey = 'arrived' | 'shuffled' | 'reversed';

interface SliceRow {
  name: string;
  arrived: number;
  shuffled: number;
  reversed: number;
}

const DATASETS: Record<DatasetKey, SliceRow[]> = {
  full: [
    { name: 'FAISS HNSW (M=16)', arrived: 1.28, shuffled: 1.03, reversed: 0.82 },
    { name: 'Epzero (M=16)', arrived: 1.42, shuffled: 1.0, reversed: 0.82 },
  ],
  x1: [
    { name: 'hnswlib (300K)', arrived: 1.34, shuffled: 1.0, reversed: 0.77 },
    { name: 'FAISS HNSW (300K)', arrived: 1.27, shuffled: 0.98, reversed: 0.76 },
    { name: 'Epzero (300K)', arrived: 1.32, shuffled: 1.0, reversed: 0.76 },
  ],
};

export async function mount(root: HTMLElement) {
  const dsBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-res-dataset]')];
  const orderBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-res-order]')];
  const barsEl = root.querySelector<HTMLElement>('[data-res-bars]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-res-note]')!;

  let dataset: DatasetKey = 'full';
  let order: OrderKey = 'arrived';

  function render() {
    for (const b of dsBtns) b.setAttribute('aria-pressed', String(b.dataset.resDataset === dataset));
    for (const b of orderBtns) b.setAttribute('aria-pressed', String(b.dataset.resOrder === order));

    const rows = DATASETS[dataset];
    const fillClass = order === 'arrived' ? 'bad' : order === 'shuffled' ? 'ok' : 'inv';

    const nodes = rows.map((row) => {
      const value = row[order];
      const div = document.createElement('div');
      div.className = 'res-row';

      const nameWrap = document.createElement('span');
      nameWrap.className = 'res-name';
      const code = document.createElement('code');
      code.textContent = row.name;
      nameWrap.append(code);

      const track = document.createElement('div');
      track.className = 'res-track';
      const fair = document.createElement('span');
      fair.className = 'res-fair';
      fair.style.left = '62.5%';
      fair.setAttribute('aria-hidden', 'true');
      const fill = document.createElement('span');
      fill.className = `res-fill ${fillClass}`;
      fill.style.setProperty('--w', `${Math.min(100, (value / 1.6) * 100).toFixed(1)}%`);
      track.append(fair, fill);

      const val = document.createElement('b');
      val.className = 'res-val';
      val.textContent = `${value.toFixed(2)}×`;

      div.append(nameWrap, track, val);
      return div;
    });
    barsEl.replaceChildren(...nodes);

    if (order === 'arrived') {
      noteEl.textContent = t(
        'As arrived (chronological): late-arriving vectors miss 1.27×–1.42× more often than early arrivals across libraries (dashed line = 1.00× parity).',
        '到着順（時系列）：各実装で後期挿入ベクトルは初期より1.27倍〜1.42倍多く見落とされます（破線が1.00倍の公平線）。',
      );
    } else if (order === 'shuffled') {
      noteEl.textContent = t(
        'Shuffled insertion: miss-rate ratio collapses to ~1.00× (0.98×–1.03×), confirming the effect is driven by insertion order.',
        'ランダム順で挿入：見落とし率比はほぼ1.00倍（0.98倍〜1.03倍）へ収束し、原因が挿入順であることを裏付けます。',
      );
    } else {
      noteEl.textContent = t(
        'Reversed insertion: the ratio flips below 0.83× (0.76×–0.82×), proving early-inserted vectors enjoy structural hub advantage.',
        '逆順で挿入：比率が0.83倍未満（0.76倍〜0.82倍）へ反転し、先に挿入されたベクトルが構造的優位を持つことを実証します。',
      );
    }
  }

  for (const b of dsBtns) {
    b.addEventListener('click', () => {
      dataset = b.dataset.resDataset === 'x1' ? 'x1' : 'full';
      render();
    });
  }
  for (const b of orderBtns) {
    b.addEventListener('click', () => {
      order = (b.dataset.resOrder as OrderKey) || 'arrived';
      render();
    });
  }

  render();
}
