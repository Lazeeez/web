// Runs in a worker. Builds one position per particle for each scene, so the main thread
// never pays for it. Scenes share a buffer: [scene 0 xyz...][scene 1 xyz...]...

const TAU = Math.PI * 2;

function gaussian() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());
}

type Shape = (i: number, n: number, out: Float32Array, at: number) => void;

function put(out: Float32Array, at: number, x: number, y: number, z: number) {
  out[at] = x;
  out[at + 1] = y;
  out[at + 2] = z;
}

// A spiral of embeddings, tilted towards the viewer.
const galaxy: Shape = (_i, _n, out, at) => {
  const arm = Math.floor(Math.random() * 4);
  const r = Math.pow(Math.random(), 0.62) * 1.5;
  const angle = (arm / 4) * TAU + r * 3.1 + gaussian() * 0.34 * (1.1 - r * 0.4);
  const spread = 0.05 + r * 0.05;
  put(out, at, Math.cos(angle) * r + gaussian() * spread, gaussian() * (0.11 - r * 0.05), Math.sin(angle) * r + gaussian() * spread);
};

// HNSW: sparse layers above a dense base, joined by the links a search descends.
const layers: Shape = (i, _n, out, at) => {
  const roll = Math.random();
  const hub = Math.floor(Math.random() * 14);
  const hubAngle = hub * 2.399;
  const hubR = 0.2 + (hub / 14) * 0.85;
  if (roll < 0.12) {
    const y = -0.72 + Math.random() * 1.44;
    put(out, at, Math.cos(hubAngle) * hubR, y, Math.sin(hubAngle) * hubR);
    return;
  }
  const level = roll < 0.62 ? 0 : roll < 0.84 ? 1 : roll < 0.95 ? 2 : 3;
  const r = Math.sqrt(Math.random()) * (1.3 - level * 0.1);
  const a = i * 2.399963;
  const snap = level > 1 && Math.random() < 0.7;
  const x = snap ? Math.cos(hubAngle) * hubR + gaussian() * 0.05 : Math.cos(a) * r;
  const z = snap ? Math.sin(hubAngle) * hubR + gaussian() * 0.05 : Math.sin(a) * r;
  put(out, at, x, -0.72 + level * 0.48 + gaussian() * 0.012, z);
};

// The ranking cascade: every function at the top, one answer at the tip.
const funnel: Shape = (_i, _n, out, at) => {
  const v = Math.pow(Math.random(), 1.5);
  const ring = Math.round(v * 22) / 22;
  const r = 0.03 + Math.pow(1 - ring, 1.7) * 1.25;
  const a = Math.random() * TAU;
  const y = 0.9 - ring * 1.85 + gaussian() * 0.008;
  put(out, at, Math.cos(a) * r, y, Math.sin(a) * r);
};

// A moon, and one timeline that forks into possible futures.
const moon: Shape = (_i, _n, out, at) => {
  if (Math.random() < 0.68) {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * TAU;
    const s = Math.sqrt(1 - u * u);
    const craters = 1 + 0.03 * Math.sin(a * 7 + u * 5) * Math.sin(u * 9);
    const r = 0.78 * craters;
    put(out, at, s * Math.cos(a) * r, u * r, s * Math.sin(a) * r);
    return;
  }
  const branch = Math.floor(Math.random() * 7) - 3;
  const t = Math.random();
  const fork = Math.max(0, t - 0.34);
  const angle = t * TAU * 1.15;
  const r = 1.02 + fork * 0.42 + branch * fork * 0.12;
  put(out, at, Math.cos(angle) * r, branch * fork * 0.3 + gaussian() * 0.006, Math.sin(angle) * r);
};

// Double entry: two identical blocks on a level beam.
const scales: Shape = (_i, _n, out, at) => {
  const roll = Math.random();
  if (roll < 0.09) {
    put(out, at, (Math.random() - 0.5) * 2.1, 0.46 + gaussian() * 0.006, gaussian() * 0.006);
    return;
  }
  if (roll < 0.17) {
    put(out, at, gaussian() * 0.008, -0.9 + Math.random() * 1.36, gaussian() * 0.008);
    return;
  }
  const side = Math.random() < 0.5 ? -1 : 1;
  const size = 0.3;
  const face = Math.floor(Math.random() * 3);
  const sign = Math.random() < 0.5 ? -1 : 1;
  const grid = () => (Math.round(Math.random() * 12) / 12 - 0.5) * 2;
  const c = [grid(), grid(), grid()];
  c[face] = sign;
  put(out, at, side * 0.88 + c[0] * size, -0.2 + c[1] * size, c[2] * size);
};

// A skyline of racks: the enterprise systems, and Tokyo.
const skyline: Shape = (_i, _n, out, at) => {
  const cell = (n: number) => (Math.floor(Math.random() * n) / (n - 1) - 0.5) * 2.5;
  const x = cell(20);
  const z = cell(14);
  const seed = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  const h = 0.12 + Math.pow(seed - Math.floor(seed), 3) * 1.45;
  const side = Math.random();
  const w = 0.045;
  const y = Math.pow(Math.random(), 1.2) * h;
  put(out, at, x + (side < 0.5 ? (side < 0.25 ? -w : w) : (Math.random() - 0.5) * 2 * w), y - 0.74, z + (side >= 0.5 ? (side < 0.75 ? -w : w) : (Math.random() - 0.5) * 2 * w));
};

// The final scene spells the name, sampled from rendered type.
function nameShape(): Shape {
  const pixels: number[] = [];
  const width = 900;
  const height = 240;
  try {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d')!;
    ctx.font = '900 210px Arial Black, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('LAJAT', width / 2, height / 2 + 8);
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) if (data[(y * width + x) * 4 + 3] > 128) pixels.push(x, y);
    }
  } catch {
    // Without OffscreenCanvas the scene falls back to a ring.
  }
  return (_i, _n, out, at) => {
    if (!pixels.length) {
      const a = Math.random() * TAU;
      put(out, at, Math.cos(a), Math.sin(a), gaussian() * 0.02);
      return;
    }
    const pick = Math.floor(Math.random() * (pixels.length / 2)) * 2;
    put(out, at, (pixels[pick] / width - 0.5) * 3, (0.5 - pixels[pick + 1] / height) * 0.8, gaussian() * 0.025);
  };
}

self.onmessage = (event: MessageEvent<{ count: number }>) => {
  const { count } = event.data;
  const shapes = [galaxy, layers, funnel, moon, scales, skyline, nameShape()];
  const data = new Float32Array(count * 3 * shapes.length);
  shapes.forEach((shape, s) => {
    for (let i = 0; i < count; i++) shape(i, count, data, (s * count + i) * 3);
  });
  (self as unknown as Worker).postMessage({ data, scenes: shapes.length }, [data.buffer]);
};
