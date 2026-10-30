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
  const q = <T extends Element>(s: string) => document.querySelector<T>(s)!;
  const wall = q<HTMLElement>('[data-wall]');
  const status = q<HTMLElement>('[data-status]');
  const readout = q<HTMLElement>('[data-readout]');
  const chips = q<HTMLElement>('[data-queries]');
  const slider = q<HTMLInputElement>('[data-ef]');
  const efLabel = q<HTMLElement>('[data-ef-label]');
  const caption = q<HTMLElement>('[data-caption]');
  const evaluation = q<HTMLElement>('[data-evaluation]');
  const config: Config = await fetch('/data/epzero/config.json').then((r) => r.json());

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
    tile.setAttribute('aria-label', `Search for photos like ${photo.title || `photo ${photo.id}`}`);
    tile.title = photo.author ? `Photo: ${photo.author}, CC BY 2.0` : '';
    tile.style.setProperty('--delay', `${delay}ms`);
    tile.classList.remove('in');
    const next = thumb(photo);
    const show = () => {
      void tile.offsetWidth;
      tile.classList.add('in');
    };
    if (image.src === next) return show();
    image.onload = show;
    image.onerror = show;
    image.src = next;
  }

  const first = config.wall.flatMap((group) => group.ids.slice(0, 3)).slice(0, TILES);
  first.forEach((id, i) => tiles[i] && paint({ id, ...config.wallPhotos[id] }, tiles[i], i * 12));

  function boot() {
    if (worker) return;
    worker = new Worker(new URL('./epzero.worker.ts', import.meta.url), { type: 'module' });
    status.textContent = 'Downloading the index';
    worker.onmessage = (event) => {
      const m = event.data;
      if (m.type === 'progress') {
        status.dataset.progress = String(m.loaded / m.total);
        status.style.setProperty('--progress', String(m.loaded / m.total));
        if (ready) status.textContent = `Sharpening: ${Math.round((m.loaded / m.total) * 100)}% of vectors loaded`;
      } else if (m.type === 'ready') {
        const firstReady = !ready;
        ready = true;
        status.textContent =
          m.dims === m.fullDim
            ? `Ready: ${m.count.toLocaleString('en-US')} photos, ${m.fullDim} dimensions, in this tab`
            : `Searching at ${m.dims} of ${m.fullDim} dimensions while the rest streams in`;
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
          evaluation.textContent = `Measured just now: ${(m.recall * 100).toFixed(1)}% recall at ${Math.round(m.qps).toLocaleString('en-US')} queries a second, on your machine, single-threaded.`;
        }
      } else if (m.type === 'result') {
        if (m.seq === seq) show(m);
      } else if (m.type === 'error') {
        status.textContent = 'This browser could not start the engine.';
      }
    };
    worker.onerror = () => {
      status.textContent = 'This browser could not start the engine.';
    };
    worker.postMessage({ type: 'load' });
  }

  function measure() {
    if (fullyLoaded) worker?.postMessage({ type: 'evaluate', ef: ef() });
  }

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
    item(m.micros >= 1 ? `${Math.round(m.micros).toLocaleString('en-US')} µs` : 'under 100 µs', 'average search time, on your CPU', true);
    item(`${m.compared.toLocaleString('en-US')}`, `of ${config.count.toLocaleString('en-US')} photos compared`);
    item(`${m.overlap} / ${TILES}`, 'same results as an exact scan');
    item(`${ratio.toFixed(0)}×`, `faster than that scan (${(m.exactMicros / 1000).toFixed(1)} ms)`);
    caption.textContent = last?.label ?? '';
  }

  wall.addEventListener('click', (event) => {
    const tile = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!tile?.dataset.id) return;
    run({ id: Number(tile.dataset.id), label: 'Nearest neighbours of the photo you clicked' });
  });

  Object.keys(config.queries).forEach((text) => {
    const chip = document.createElement('button');
    chip.className = 'chip';
    chip.type = 'button';
    chip.textContent = text;
    chip.addEventListener('click', () => {
      chips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      chip.setAttribute('aria-pressed', 'true');
      run({ vector: decode(config.queries[text]), label: `Results for “${text}”, using its precomputed CLIP text vector` });
    });
    chips.append(chip);
  });

  slider.addEventListener('input', () => {
    efLabel.textContent = String(ef());
    if (last) run(last);
    measure();
  });

  for (const type of ['pointerdown', 'keydown', 'touchstart', 'pointermove'] as const) {
    root.addEventListener(type, boot, { once: true, passive: true });
  }
  slider.addEventListener('pointerdown', boot, { once: true });
}
