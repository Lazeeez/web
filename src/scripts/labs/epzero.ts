// The recall/effort trade-off of HNSW, measured live on a real index in this tab.
import { Hnsw, makePoints, rng, type Point } from '../hnsw';

const COUNT = 1400;
const K = 10;
const EFS = [1, 2, 3, 4, 6, 8, 10, 16, 32, 64];

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

export async function mount(root: HTMLElement) {
  root.innerHTML = `
    <div class="lab-top">
      <div>
        <p class="lab-title">Tune the search yourself.</p>
        <p class="lab-note">A real HNSW index of ${COUNT.toLocaleString('en-US')} points, built in this tab. Click the map to search, then narrow the beam until it starts missing neighbours. Each search is checked against an exact scan.</p>
      </div>
      <div class="lab-score" data-recall><span>--</span><small>recall@${K} for this query</small></div>
    </div>
    <div class="ez-grid">
      <canvas class="ez-map" data-map aria-label="Map of indexed points. Click to search from a position."></canvas>
      <div class="ez-side">
        <label class="ez-slider">
          <span>Beam width <b data-ef-label></b></span>
          <input type="range" min="0" max="${EFS.length - 1}" value="3" step="1" data-ef aria-label="Beam width" />
        </label>
        <dl class="lab-stats ez-stats">
          <div><dt data-compared>--</dt><dd>distances computed</dd></div>
          <div><dt data-speedup>--</dt><dd>fewer than an exact scan</dd></div>
          <div><dt data-time>--</dt><dd>search time here</dd></div>
        </dl>
        <figure>
          <figcaption class="eyebrow">Mean recall against effort, measured just now</figcaption>
          <svg class="ez-curve" data-curve viewBox="0 0 300 130" role="img" aria-label="Recall rises with distance computations."></svg>
        </figure>
      </div>
    </div>`;

  const q = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const canvas = q<HTMLCanvasElement>('[data-map]');
  const ctx = canvas.getContext('2d')!;
  const slider = q<HTMLInputElement>('[data-ef]');
  const random = rng(29825);
  const points = makePoints(random, COUNT);
  const index = new Hnsw(points, random);
  const base = document.createElement('canvas');
  let query: Point = { x: 0.62, y: 0.42 };
  let width = 0;
  let height = 0;
  let dpr = 1;
  let curve: { compared: number; recall: number }[] = [];

  const px = (p: Point) => ({ x: p.x * width, y: p.y * height });

  function paintBase() {
    base.width = canvas.width;
    base.height = canvas.height;
    const b = base.getContext('2d')!;
    b.scale(dpr, dpr);
    b.strokeStyle = 'rgba(255,255,255,.05)';
    b.lineWidth = 0.6;
    b.beginPath();
    index.links.forEach((layers, id) => {
      const a = px(points[id]);
      for (const next of layers[0] ?? []) {
        if (next < id) continue;
        const c = px(points[next]);
        b.moveTo(a.x, a.y);
        b.lineTo(c.x, c.y);
      }
    });
    b.stroke();
    b.fillStyle = 'rgba(239,236,230,.42)';
    for (const p of points) {
      const c = px(p);
      b.fillRect(c.x - 0.8, c.y - 0.8, 1.6, 1.6);
    }
  }

  function run() {
    const ef = EFS[Number(slider.value)];
    const started = performance.now();
    const result = index.search(query, ef, K);
    const elapsed = performance.now() - started;
    const exact = index.exactTop(query, K);
    const hits = result.top.filter((id) => exact.includes(id)).length;

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(base, 0, 0, width, height);
    ctx.strokeStyle = 'rgba(255,90,54,.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    result.hops.forEach((hop, i) => {
      const a = px(points[hop.from]);
      const c = px(points[hop.to]);
      if (i === 0) ctx.moveTo(a.x, a.y);
      ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();
    for (const id of exact) {
      const p = px(points[id]);
      const found = result.top.includes(id);
      ctx.strokeStyle = found ? '#ff5a36' : 'rgba(239,236,230,.85)';
      ctx.setLineDash(found ? [] : [3, 3]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const c = px(query);
    ctx.strokeStyle = '#efece6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(c.x - 9, c.y);
    ctx.lineTo(c.x + 9, c.y);
    ctx.moveTo(c.x, c.y - 9);
    ctx.lineTo(c.x, c.y + 9);
    ctx.stroke();

    q('[data-ef-label]').textContent = `ef = ${ef}`;
    q('[data-recall] span').textContent = `${hits} / ${K}`;
    q('[data-recall]').classList.toggle('is-bad', hits < K);
    q('[data-compared]').textContent = String(result.compared);
    q('[data-speedup]').textContent = `${(COUNT / result.compared).toFixed(1)}×`;
    q('[data-time]').textContent = `${Math.max(elapsed, 0.01).toFixed(2)} ms`;
    drawCurve();
  }

  async function measureCurve() {
    const r = rng(7);
    const queries = Array.from({ length: 60 }, () => ({ x: r(), y: r() }));
    const exact: number[][] = [];
    for (const qy of queries) {
      exact.push(index.exactTop(qy, K));
      if (exact.length % 10 === 0) await nextFrame();
    }
    const measured: typeof curve = [];
    for (const ef of EFS) {
      let hits = 0;
      let compared = 0;
      queries.forEach((qy, i) => {
        const found = index.search(qy, ef, K);
        compared += found.compared;
        hits += found.top.filter((id) => exact[i].includes(id)).length;
      });
      measured.push({ compared: compared / queries.length, recall: hits / (queries.length * K) });
      await nextFrame();
    }
    curve = measured;
  }

  function drawCurve() {
    if (!curve.length) return;
    const W = 300;
    const H = 130;
    const maxX = curve[curve.length - 1].compared;
    const minY = Math.min(...curve.map((c) => c.recall), 0.8);
    const x = (v: number) => 34 + (v / maxX) * (W - 46);
    const y = (v: number) => 10 + ((1 - v) / (1 - minY)) * (H - 34);
    const line = curve.map((c, i) => `${i ? 'L' : 'M'}${x(c.compared).toFixed(1)} ${y(c.recall).toFixed(1)}`).join(' ');
    const now = curve[Number(slider.value)];
    q('[data-curve]').innerHTML = `
      <line x1="34" x2="${W - 12}" y1="${H - 24}" y2="${H - 24}" class="ez-axis"></line>
      <text x="0" y="14" class="ez-tick">1.00</text>
      <text x="0" y="${H - 24}" class="ez-tick">${minY.toFixed(2)}</text>
      <text x="${W - 12}" y="${H - 8}" text-anchor="end" class="ez-tick">${Math.round(maxX)} distances</text>
      <path d="${line}" class="ez-line"></path>
      <circle cx="${x(now.compared)}" cy="${y(now.recall)}" r="5" class="ez-dot"></circle>
      <text x="${Math.min(x(now.compared) + 8, W - 44)}" y="${y(now.recall) + 18}" class="ez-val">${now.recall.toFixed(3)}</text>`;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    width = rect.width;
    height = rect.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBase();
    run();
  }

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    query = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
    run();
  });
  slider.addEventListener('input', run);

  const label = q('[data-recall] small');
  label.textContent = 'building the index';
  while (index.buildSlice(60)) await nextFrame();
  label.textContent = `recall@${K} for this query`;
  new ResizeObserver(resize).observe(canvas);
  await measureCurve();
  drawCurve();
  return null;
}
