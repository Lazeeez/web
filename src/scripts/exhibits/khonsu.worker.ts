/// <reference lib="webworker" />
export {};

// Hosts the real Khonsu kernel, compiled from C++ to WebAssembly.

interface Kernel {
  ccall(name: string, ret: string | null, types: string[], args: unknown[]): unknown;
  HEAPU8: Uint8Array;
  _malloc(n: number): number;
  _free(p: number): void;
}

let kernel: Kernel | null = null;

async function start() {
  const url = '/data/khonsu/khonsu.mjs';
  kernel ??= await (await import(/* @vite-ignore */ url)).default();
  return kernel!;
}

function read(k: Kernel, name: string, types: string[], args: unknown[]) {
  return JSON.parse(k.ccall(name, 'string', types, args) as string);
}

function load(k: Kernel, bytes: Uint8Array) {
  const pointer = k._malloc(bytes.length);
  try {
    k.HEAPU8.set(bytes, pointer);
    return read(k, 'kh_rec_load', ['number', 'number'], [pointer, bytes.length]);
  } finally {
    k._free(pointer);
  }
}

self.onmessage = async (event: MessageEvent) => {
  const { seq, op, bytes, handle, index, a, b } = event.data;
  try {
    const k = await start();
    let value: unknown;
    if (op === 'load') {
      const started = performance.now();
      const recording = load(k, bytes);
      recording.parseMs = performance.now() - started;
      value = recording;
    } else if (op === 'call') value = read(k, 'kh_rec_call', ['number', 'number'], [handle, index]);
    else if (op === 'diff') value = read(k, 'kh_rec_diff', ['number', 'number'], [a, b]);
    else if (op === 'close') {
      if (typeof handle === 'number') k.ccall('kh_rec_close', null, ['number'], [handle]);
      value = null;
    }
    postMessage({ seq, value });
  } catch (error) {
    postMessage({ seq, error: String(error) });
  }
};
