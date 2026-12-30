/// <reference lib="webworker" />
export {};

// Runs the production Epzero WebAssembly build. Vectors stream in by principal-axis blocks, so
// search starts after the first block and sharpens as the rest arrives.

interface Trace {
  results: Uint32Array;
  exact: Uint32Array;
  micros: number;
  exactMicros: number;
  distanceComputations: number;
}

interface Collection {
  load(codes: Int8Array, scales: Float32Array, dim: number): void;
  loadGraph(bytes: Uint8Array, M: number, efConstruction: number): void;
  search(query: Float32Array, k: number, ef: number): Trace;
  searchById(id: number, k: number, ef: number): Trace;
  evaluate(samples: number, k: number, ef: number, threads: number): { recall: number; qps: number; distancesPerQuery: number };
}

interface Config {
  count: number;
  dim: number;
  stages: number[];
  M: number;
  efConstruction: number;
}

interface Photos {
  host: number[];
  path: string[];
  title: string[];
  author: string[];
  owner: string[];
  labels: number[][];
  labelNames: string[];
}

const BASE = '/data/epzero/';
let collection: Collection | null = null;
let photos: Photos | null = null;
let codes = new Int8Array(0);
let scales = new Float32Array(0);
let axes = new Float32Array(0);
let dim = 0;
let fullDim = 0;
let count = 0;

function half(h: number) {
  const exponent = (h >> 10) & 0x1f;
  const fraction = h & 0x3ff;
  const sign = h & 0x8000 ? -1 : 1;
  if (exponent === 0) return sign * fraction * 2 ** -24;
  if (exponent === 31) return fraction ? NaN : sign * Infinity;
  return sign * (1 + fraction / 1024) * 2 ** (exponent - 15);
}

function addBlock(file: Uint8Array, offset: number, lo: number, hi: number) {
  const w = hi - lo;
  scales.set(new Float32Array(file.buffer, offset, w), lo);
  const rotation = new Uint16Array(file.buffer, offset + 4 * w, w * fullDim);
  for (let i = 0; i < rotation.length; i++) axes[lo * fullDim + i] = half(rotation[i]);
  const block = new Int8Array(file.buffer, offset + 4 * w + 2 * w * fullDim, count * w);
  const next = new Int8Array(count * hi);
  for (let i = 0; i < count; i++) {
    if (lo) next.set(codes.subarray(i * lo, (i + 1) * lo), i * hi);
    next.set(block.subarray(i * w, (i + 1) * w), i * hi + lo);
  }
  codes = next;
  dim = hi;
}

function rotate(query: Float32Array) {
  const out = new Float32Array(dim);
  for (let j = 0; j < dim; j++) {
    let sum = 0;
    for (let i = 0, row = j * fullDim; i < fullDim; i++) sum += axes[row + i] * query[i];
    out[j] = sum;
  }
  return out;
}

// The prebuilt graph records its dimension; the links are valid for any prefix of the vectors.
function graphFor(graph: Uint8Array, dims: number) {
  const copy = graph.slice();
  new DataView(copy.buffer).setBigUint64(12, BigInt(dims), true);
  return copy;
}

async function load() {
  const started = performance.now();
  const config: Config = await fetch(`${BASE}config.json`).then((r) => {
    if (!r.ok) throw new Error('Config unavailable');
    return r.json();
  });
  fullDim = config.dim;
  count = config.count;
  axes = new Float32Array(fullDim * fullDim);
  scales = new Float32Array(fullDim);

  // A result needs both the graph and the photo metadata. Download them
  // alongside the vectors, but never advertise a searchable index without them.
  const [module, graph, metadata, response] = await Promise.all([
    import(/* @vite-ignore */ `${BASE}epzero.js`).then(m => m.default()),
    fetch(`${BASE}graph.bin`).then(async r => {
      if (!r.ok) throw new Error('Graph unavailable');
      return new Uint8Array(await r.arrayBuffer());
    }),
    fetch(`${BASE}photos.json`).then(r => {
      if (!r.ok) throw new Error('Photo metadata unavailable');
      return r.json() as Promise<Photos>;
    }),
    fetch(`${BASE}vectors.v2.bin`),
  ]);
  if (!response.ok || !response.body || metadata.path.length !== count) throw new Error('Incomplete photo index');
  photos = metadata;

  let end = 0;
  let lo = 0;
  const ends = config.stages.map((dims) => {
    const w = dims - lo;
    end += 4 * w + 2 * w * fullDim + count * w;
    lo = dims;
    return end;
  });
  const total = ends[ends.length - 1];
  const reader = response.body.getReader();
  const file = new Uint8Array(total);
  let length = 0;
  let stage = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    file.set(value, length);
    length += value.length;
    postMessage({ type: 'progress', loaded: length, total });
    while (stage < config.stages.length && length >= ends[stage]) {
      addBlock(file, stage === 0 ? 0 : ends[stage - 1], stage === 0 ? 0 : config.stages[stage - 1], config.stages[stage]);
      // load() resets the native graph and reuses the vector storage.
      const next: Collection = collection ?? new module.Collection();
      next.load(codes, scales.subarray(0, dim), dim);
      next.loadGraph(graphFor(graph, dim), config.M, config.efConstruction);
      collection = next;
      postMessage({ type: 'ready', dims: dim, fullDim, count, ms: performance.now() - started });
      stage++;
    }
  }
  if (length !== total) throw new Error('Vector download interrupted');
  // Release the staged int8 buffer once the full index is loaded inside WASM.
  codes = new Int8Array(0);
}

function describe(id: number) {
  if (!photos) return { id, host: 0, path: '', title: '', author: '', owner: '' };
  const labels = photos.labels[id].slice(0, 3).map((label) => photos!.labelNames[label]).join(' · ');
  return { id, host: photos.host[id], path: photos.path[id], title: photos.title[id] || labels, author: photos.author[id], owner: photos.owner[id] };
}

self.onmessage = (event: MessageEvent) => {
  const message = event.data;
  if (message.type === 'load') {
    load().catch((error) => postMessage({ type: 'error', message: String(error) }));
    return;
  }
  if (!collection) return;
  if (message.type === 'evaluate') {
    postMessage({ type: 'evaluation', ef: message.ef, ...collection.evaluate(48, 10, message.ef, 1) });
    return;
  }
  if (message.type !== 'search') return;
  const { k, ef, seq } = message;
  const query = message.id === undefined ? rotate(new Float32Array(message.vector)) : null;
  const once = () => (query ? collection!.search(query, k, ef) : collection!.searchById(message.id, k, ef));
  // WASM traced() already averages 5 HNSW runs and 3 exact scans internally.
  const trace = once();
  const exact = new Set(trace.exact);
  const ids = [...trace.results];
  postMessage({
    type: 'result',
    seq,
    ids,
    photos: ids.map(describe),
    micros: trace.micros,
    exactMicros: trace.exactMicros,
    compared: trace.distanceComputations,
    overlap: ids.filter((id) => exact.has(id)).length,
    dims: dim,
  });
};
