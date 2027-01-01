import { projects, type Project } from './projects';
import releases from './releases.json';

interface Entry<Slug extends string> {
  slug: Slug;
  name: string;
  kicker: string;
  claim: string;
  evidence: string;
  result: { value: string; label: string };
  demo: string;
  title: string;
  description: string;
  status: string;
  live?: { label: string; url: string };
  stack: string[];
}

export const pro: Entry<'epzero-pro'> = {
  slug: 'epzero-pro',
  name: 'Epzero Pro',
  kicker: 'Storage engines · Commercial edition',
  claim: 'How much of a vector can you discard?',
  evidence: 'I built 4-bit search for large indexes and a writable layer over memory-mapped vectors.',
  result: { value: '1,560', label: 'queries/s on GIST at k=100 for Pro 1.4, compared with 1,110 for OSS 1.3 on one CPU thread' },
  demo: 'Compare editions',
  title: 'Epzero Pro · 4-bit vector search and disk-backed indexes',
  description: 'Compare Epzero Pro and OSS on three datasets. Explore 4-bit search, memory-mapped storage and updates to a live vector index.',
  status: 'Commercial · v1.5.0',
  stack: ['C++20', 'Quantization', 'SIMD', 'Memory mapping', 'Python'],
};

export const kairo: Entry<'kairo'> = {
  slug: 'kairo',
  name: 'Kairo',
  kicker: 'On-device AI · Windows 11',
  claim: 'A private AI assistant on a 6 GB laptop GPU',
  evidence: 'I built a Windows runtime that transcribes meetings, searches local documents with Epzero and streams answers with DirectML. It gives GPU memory back when other apps need it.',
  result: { value: '91.9', label: 'tokens/s on an RTX 4050 Laptop GPU, averaged across three Qwen2.5-1.5B tasks' },
  demo: 'Compare runtimes',
  title: 'Kairo · On-device AI for Windows',
  description: 'Explore a Windows AI assistant built with ONNX Runtime, DirectML and Epzero. Compare CPU and GPU inference and see how caching changes follow-up latency.',
  status: `v${releases.kairo}`,
  stack: ['C#', '.NET 8', 'WPF', 'ONNX Runtime', 'DirectML', 'C++20'],
};

export const cali: Entry<'cali'> = {
  slug: 'cali',
  name: 'Cali',
  kicker: `LLM evaluation · v${releases.cali}`,
  claim: 'Will a model upgrade break a tool call?',
  evidence: 'I built a harness that checks whether a replacement model still calls the right tools with the right arguments. Paired trials on real models separate repeatable failures from sampling noise.',
  result: { value: '21', label: 'regressions confirmed by rephrasing requests on 30 held-out contracts, moving from GPT-4.1 to GPT-6 Luna' },
  demo: 'Check a tool call',
  title: 'Cali · Testing LLM migrations',
  description: 'Try an incident response example and see what Cali found when it compared real models on 30 held-out tool contracts.',
  status: `v${releases.cali}`,
  live: { label: 'Cali Studio', url: 'https://lazeeez.github.io/cali/' },
  stack: ['Python', 'MCP', 'JSON Schema', 'Differential testing', 'Slurm'],
};

export type Study = typeof kairo | typeof cali | typeof pro;
export type PortfolioProject = Project | Study;
const bySlug = (slug: Project['slug']) => projects.find(p => p.slug === slug)!;
export const portfolio: PortfolioProject[] = [
  bySlug('epzero'), bySlug('allfather'), kairo, bySlug('maat'), pro, bySlug('khonsu'), cali,
];

export function nextProject(slug: string) {
  return portfolio[(portfolio.findIndex(p => p.slug === slug) + 1) % portfolio.length];
}

// Summarization benchmark on the same input and Qwen2.5-1.5B INT4 model.
// The third pair measures a second CPU turn with and without KV reuse.
export const runtimes = [
  { label: 'Decode', caption: 'Summary · tokens/s · higher is faster', devices: ['RTX 4050', 'Core i5'], values: [98.9, 7.9], note: 'The GPU generated the summary at about 12 times the CPU rate using the same quantized model.' },
  { label: 'First token', caption: 'Summary · ms to first token · lower is faster', devices: ['RTX 4050', 'Core i5'], values: [186.6, 709.7], note: 'The first token arrived in 187 ms on the GPU. The complete response took 874 ms, against 6.6 seconds on the CPU.' },
  { label: 'Follow-up', caption: 'CPU · ms to first token · lower is faster', devices: ['Reuse cache', 'Cold cache'], values: [423.7, 3395.8], note: 'Reusing the conversation prefix reduced the CPU prefill from 317 tokens to 18. The first token arrived 8 times faster.' },
];
