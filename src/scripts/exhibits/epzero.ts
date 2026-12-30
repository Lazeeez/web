import { t } from '../text';

// Exhibit A: clicking a photo runs the production engine in a worker and shows what it did.

interface Photo {
  id: number;
  host: number;
  path: string;
  title: string;
  author: string;
  owner: string;
}

interface Config {
  count: number;
  queries: Record<string, string>;
  wall: { query: string; ids: number[] }[];
  wallPhotos: Record<string, Omit<Photo, 'id' | 'owner'>>;
}

const TILES = 18;
const QUERIES: Record<string, string> = {
  'a dog on the beach': '浜辺の犬',
  'snowy mountains': '雪山',
  'city lights at night': '夜の街の明かり',
  'a bowl of fruit': '果物の盛り合わせ',
  'vintage black and white photo': '昔の白黒写真',
  'a red sports car': '赤いスポーツカー',
};

interface Query {
  id?: number;
  vector?: Float32Array;
  label: string;
}

function decode(base64: string) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return new Float32Array(bytes.buffer);
}

const thumb = (p: { host: number; path: string }) => `https://c${p.host}.staticflickr.com/${p.path}_n.jpg`;

export async function mount(root: HTMLElement) {
  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const wall = q<HTMLElement>('[data-wall]');
  const status = q<HTMLElement>('[data-status]');
  const readout = q<HTMLElement>('[data-readout]');
  const chips = q<HTMLElement>('[data-queries]');
  const slider = q<HTMLInputElement>('[data-ef]');
  const efLabel = q<HTMLElement>('[data-ef-label]');
  const caption = q<HTMLElement>('[data-caption]');
  const evaluation = q<HTMLElement>('[data-evaluation]');
  let config: Config;
  try {
    const response = await fetch('/data/epzero/config.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    config = await response.json();
  } catch (error) {
    root.classList.add('failed');
    slider.disabled = true;
    status.textContent = t('Could not load the photo index. Reload to retry.', '写真の索引を読み込めませんでした。再読み込みしてもう一度お試しください。');
    throw error;
  }

  const tiles = [...wall.querySelectorAll<HTMLButtonElement>('button')];
  let worker: Worker | null = null;
  let ready = false;
  let fullyLoaded = false;
  let seq = 0;
  let last: Query | null = null;
  let pending: Query | null = null;

  const efs = [10, 12, 16, 24, 32, 64, 128, 256];
  const ef = () => efs[Number(slider.value)];

  function paint(photo: { id: number; host: number; path: string; title: string; author: string }, tile: HTMLButtonElement, delay: number) {
    const image = tile.querySelector('img')!;
    tile.dataset.id = String(photo.id);
    tile.setAttribute('aria-label', t(`Search for photos like ${photo.title || `photo ${photo.id}`}`, `この写真に似た写真を検索（${photo.title || photo.id}）`));
    tile.title = photo.author ? t(`Photo: ${photo.author}, CC BY 2.0`, `撮影：${photo.author}、CC BY 2.0`) : '';
    tile.style.setProperty('--delay', `${delay}ms`);
    const next = thumb(photo);
    const show = () => tile.classList.add('in');
    if (image.src === next) return show();
    tile.classList.remove('in');
    image.onload = show;
    image.onerror = show;
    image.src = next;
  }

  const first = config.wall.flatMap((group) => group.ids.slice(0, 3)).slice(0, TILES);
  first.forEach((id, i) => tiles[i] && paint({ id, ...config.wallPhotos[id] }, tiles[i], i * 12));

  function loadFailed() {
    worker?.terminate();
    worker = null;
    ready = fullyLoaded = false;
    delete status.dataset.progress;
    status.style.removeProperty('--progress');
    root.classList.add('failed');
    status.textContent = t('Search could not load. Select a photo or query to retry.', '読み込めませんでした。写真か言葉をもう一度選んでください。');
  }

  function boot() {
    if (worker) return;
    root.classList.remove('failed');
    worker = new Worker(new URL('./epzero.worker.ts', import.meta.url), { type: 'module' });
    status.dataset.progress = '0';
    status.style.setProperty('--progress', '0');
    status.textContent = t('Downloading the index: 0%', '索引を読み込んでいます：0%');
    worker.onmessage = (event) => {
      const m = event.data;
      if (m.type === 'progress') {
        const fraction = Math.min(1, m.loaded / m.total);
        const pct = Math.round(fraction * 100);
        status.dataset.progress = String(fraction);
        status.style.setProperty('--progress', String(fraction));
        status.textContent = ready
          ? t(`Sharpening: ${pct}% of vectors loaded`, `精度を上げています：${pct}%`)
          : t(`Downloading the index: ${pct}%`, `索引を読み込んでいます：${pct}%`);
      } else if (m.type === 'ready') {
        const firstReady = !ready;
        ready = true;
        if (m.dims === m.fullDim) {
          delete status.dataset.progress;
          status.style.removeProperty('--progress');
        }
        status.textContent =
          m.dims === m.fullDim
            ? t(`Ready: ${m.count.toLocaleString('en-US')} photos, ${m.fullDim} dimensions, in this tab`, `準備完了：${m.count.toLocaleString('en-US')}枚をこの端末の中で検索できます`)
            : t(`Searching at ${m.dims} of ${m.fullDim} dimensions while the rest streams in`, '検索できます。残りのデータを読み込み中です');
        if (firstReady && pending) {
          run(pending);
          pending = null;
        } else if (last && m.dims === m.fullDim) run(last);
        if (m.dims === m.fullDim) {
          fullyLoaded = true;
          measure();
        }
      } else if (m.type === 'evaluation') {
        if (m.ef === ef()) {
          evaluation.textContent = t(`Measured just now: ${(m.recall * 100).toFixed(1)}% recall at ${Math.round(m.qps).toLocaleString('en-US')} queries a second, on your machine, single-threaded.`, `お使いの端末での実測：再現率${(m.recall * 100).toFixed(1)}%、毎秒${Math.round(m.qps).toLocaleString('en-US')}件（1スレッド）`);
        }
      } else if (m.type === 'result') {
        if (m.seq === seq) show(m);
      } else if (m.type === 'error') {
        loadFailed();
      }
    };
    worker.onerror = loadFailed;
    worker.postMessage({ type: 'load' });
  }

  function measure() {
    if (fullyLoaded) worker?.postMessage({ type: 'evaluate', ef: ef() });
  }

  // Only an explicit search should start the nearly 16 MB index download.
  function run(query: Query) {
    last = query;
    if (!ready) {
      pending = query;
      boot();
      return;
    }
    seq++;
    worker!.postMessage({ type: 'search', seq, id: query.id, vector: query.vector ? [...query.vector] : undefined, k: TILES, ef: ef() });
  }

  function show(m: { ids: number[]; photos: Photo[]; micros: number; exactMicros: number; compared: number; overlap: number; dims: number }) {
    m.photos.forEach((photo, i) => tiles[i] && photo.path && paint(photo, tiles[i], i * 14));
    tiles.slice(m.photos.length).forEach((tile) => tile.classList.remove('in'));
    wall.classList.toggle('queried', last?.id !== undefined);
    const ratio = m.exactMicros / Math.max(m.micros, m.micros >= 1 ? 1 : 100);
    readout.innerHTML = '';
    const item = (value: string, label: string, hot = false) => {
      const box = document.createElement('div');
      const v = document.createElement('dt');
      v.textContent = value;
      if (hot) v.className = 'hot';
      const l = document.createElement('dd');
      l.textContent = label;
      box.append(v, l);
      readout.append(box);
    };
    item(m.micros >= 1 ? `${Math.round(m.micros).toLocaleString('en-US')} µs` : t('under 100 µs', '100 µs未満'), t('average search time, on your CPU', '1回の検索時間（お使いの端末）'), true);
    item(`${m.compared.toLocaleString('en-US')}`, t(`of ${config.count.toLocaleString('en-US')} photos compared`, `枚だけを比較（全${config.count.toLocaleString('en-US')}枚中）`));
    item(`${m.overlap} / ${TILES}`, t('same results as an exact scan', '枚がすべて比べた場合と一致'));
    item(t(`${ratio.toFixed(0)}×`, `${ratio.toFixed(0)}倍`), t(`faster than that scan (${(m.exactMicros / 1000).toFixed(1)} ms)`, `の速さ。すべて比べると${(m.exactMicros / 1000).toFixed(1)}ミリ秒`));
    caption.textContent = last?.label ?? '';
  }

  wall.addEventListener('click', (event) => {
    const tile = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!tile?.dataset.id) return;
    run({ id: Number(tile.dataset.id), label: t('Nearest neighbors of the photo you clicked', '選んだ写真に近い写真') });
  });

  Object.keys(config.queries).forEach((text) => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    chip.textContent = t(text, QUERIES[text] ?? text);
    chip.addEventListener('click', () => {
      chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      chip.setAttribute('aria-pressed', 'true');
      run({ vector: decode(config.queries[text]), label: t(`Results for “${text}”, using its precomputed CLIP text vector`, `「${QUERIES[text] ?? text}」の検索結果`) });
    });
    chips.append(chip);
  });

  let searchTimer = 0;
  let evalTimer = 0;
  slider.addEventListener('input', () => {
    efLabel.textContent = String(ef());
    clearTimeout(searchTimer);
    clearTimeout(evalTimer);
    if (last) searchTimer = window.setTimeout(() => run(last!), 80);
    evalTimer = window.setTimeout(() => measure(), 300);
  });
  slider.addEventListener('change', () => {
    clearTimeout(evalTimer);
    measure();
  });
}
