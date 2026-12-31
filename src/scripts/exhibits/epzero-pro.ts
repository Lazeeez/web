// Interactive throughput switcher + SAH-SQ4 / MmapOverlay memory calculator for Epzero Pro.
import { t } from '../text';

type Mode = 'fp32' | 'sq8' | 'sah4' | 'mmap';

function formatBytes(bytes: number): string {
  const gib = 1024 ** 3;
  const mib = 1024 ** 2;
  if (bytes >= gib) return `${(bytes / gib).toFixed(2)} GiB`;
  return `${(bytes / mib).toFixed(1)} MiB`;
}

export async function mount(root: HTMLElement) {
  // 1. Verified dataset QPS bar switcher
  const sampleBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-sample]')];
  const captionEl = root.querySelector<HTMLElement>('[data-ep-caption]')!;
  const barSpans = [...root.querySelectorAll<HTMLElement>('[data-comparison] dd span')];
  const barVals = [...root.querySelectorAll<HTMLElement>('[data-comparison] dd b')];

  for (const btn of sampleBtns) {
    btn.addEventListener('click', () => {
      const payload = JSON.parse(btn.dataset.sample!) as {
        caption: string;
        bars: Array<{ value: string; share: string }>;
      };
      for (const b of sampleBtns) b.setAttribute('aria-pressed', String(b === btn));
      captionEl.textContent = payload.caption;
      payload.bars.forEach((bar, i) => {
        if (barSpans[i]) barSpans[i].style.setProperty('--w', bar.share);
        if (barVals[i]) barVals[i].textContent = bar.value;
      });
    });
  }

  // 2. SAH-SQ4 / MmapOverlay memory footprint calculator
  const scaleBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-ep-scale]')];
  const dimBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-ep-dim]')];
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-ep-mode]')];
  const outTotal = root.querySelector<HTMLElement>('[data-ep-out="total"]')!;
  const outRam = root.querySelector<HTMLElement>('[data-ep-out="ram"]')!;
  const outSavings = root.querySelector<HTMLElement>('[data-ep-out="savings"]')!;
  const outBpv = root.querySelector<HTMLElement>('[data-ep-out="bpv"]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-ep-note]')!;

  let count = 10_000_000;
  let dim = 768;
  let mode: Mode = 'mmap';

  // HNSW M=16 average graph adjacency + metadata overhead (~136 B/vector)
  const GRAPH_BYTES = 136;

  function renderCalc() {
    for (const b of scaleBtns) b.setAttribute('aria-pressed', String(Number(b.dataset.epScale) === count));
    for (const b of dimBtns) b.setAttribute('aria-pressed', String(Number(b.dataset.epDim) === dim));
    for (const b of modeBtns) b.setAttribute('aria-pressed', String(b.dataset.epMode === mode));

    const fp32Vec = dim * 4;
    const fp32Total = count * (fp32Vec + GRAPH_BYTES);

    let vecBytes: number;
    let ramFactor = 1;
    let note: string;

    if (mode === 'fp32') {
      vecBytes = dim * 4;
      note = t(
        'Uncompressed FP32 vectors resident in RAM alongside the M=16 HNSW graph. Best choice when memory is abundant.',
        '非圧縮FP32ベクトルとM=16 HNSWグラフをすべてRAMに常駐させます。メモリに余裕がある場合の基準構成です。',
      );
    } else if (mode === 'sq8') {
      vecBytes = dim + 8;
      note = t(
        '8-bit scalar quantization cuts vector payload by ~4× with minimal recall impact on AVX2/AVX-512 CPUs.',
        '8bitスカラー量子化でベクトル容量を約4分の1に圧縮し、AVX2/AVX-512上で再現率への影響を抑えます。',
      );
    } else if (mode === 'sah4') {
      vecBytes = Math.ceil(dim / 2) + 16;
      note = t(
        '4-bit SAH-SQ4 asymmetric codes fit ~8× more vectors in RAM while preserving high-recall graph navigation.',
        '4bit非対称符号SAH-SQ4によりRAM効率を約8倍へ高めつつ、高再現率なグラフ探索を維持します。',
      );
    } else {
      vecBytes = Math.ceil(dim / 2) + 16;
      ramFactor = 0.2;
      note = t(
        'MmapOverlay keeps the base SAH-SQ4 graph on disk via mmap (~20% hot working set in RAM) and auto-promotes pending overlay deltas once writes exceed 2,048.',
        'MmapOverlayはSAH-SQ4基盤をmmapでディスク配置（ホット領域約20%のみRAM常駐）し、更新が2,048件を超えると差分を自動で量子化昇格します。',
      );
    }

    const bpv = vecBytes + GRAPH_BYTES;
    const total = count * bpv;
    const ram = total * ramFactor;
    const savings = Math.max(0, (1 - ram / fp32Total) * 100);

    outTotal.textContent = formatBytes(total);
    outRam.textContent = formatBytes(ram);
    outSavings.textContent = `${savings.toFixed(1)}%`;
    outBpv.textContent = `${bpv.toLocaleString('en-US')} B`;
    noteEl.textContent = note;
  }

  for (const b of scaleBtns) {
    b.addEventListener('click', () => {
      count = Number(b.dataset.epScale);
      renderCalc();
    });
  }
  for (const b of dimBtns) {
    b.addEventListener('click', () => {
      dim = Number(b.dataset.epDim);
      renderCalc();
    });
  }
  for (const b of modeBtns) {
    b.addEventListener('click', () => {
      mode = (b.dataset.epMode as Mode) || 'mmap';
      renderCalc();
    });
  }

  renderCalc();
}
