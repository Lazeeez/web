import { projects, type Project } from './projects';

export const pro = {
  slug: 'epzero-pro',
  name: 'Epzero Pro',
  kicker: 'Storage engines · Commercial edition',
  claim: 'How much of a vector can you discard?',
  evidence: 'I designed a 4-bit representation for large indexes, added a planner to choose the encoding and built a writable layer over memory-mapped vectors.',
  result: { value: '1,560', label: 'queries/s on GIST at k=100 for Pro 1.4, compared with 1,110 for OSS 1.3 on one CPU thread' },
  demo: 'Compare editions',
  title: 'Epzero Pro · 4-bit vector search and disk-backed indexes',
  description: 'Compare Epzero Pro and OSS on three datasets. Explore 4-bit quantization, memory-mapped storage and updates to a live vector index.',
  status: 'Commercial · v1.5.0',
  stack: ['C++20', 'Quantization', 'SIMD', 'Memory mapping', 'Python'],
} as const;

export const kairo = {
  slug: 'kairo',
  name: 'Kairo',
  kicker: 'On-device AI · Windows 11',
  claim: 'A private AI assistant on a 6 GB laptop GPU',
  evidence: 'I built a Windows runtime that transcribes meetings, searches local documents with Epzero and streams answers with DirectML. It gives GPU memory back when other apps need it.',
  result: { value: '95.9', label: 'tokens/s on an RTX 4050 Laptop GPU, averaged across three Qwen2.5-1.5B tasks' },
  demo: 'Compare runtimes',
  title: 'Kairo · On-device AI for Windows',
  description: 'Explore a Windows AI assistant built with ONNX Runtime, DirectML and Epzero. Compare CPU and GPU inference and see how caching changes follow-up latency.',
  status: 'v4.1.0',
  stack: ['C#', '.NET 8', 'WPF', 'ONNX Runtime', 'DirectML', 'C++20'],
} as const;

export const cali = {
  slug: 'cali',
  name: 'Cali',
  kicker: 'LLM evaluation · Research prototype',
  claim: 'Will a model upgrade break a tool call?',
  evidence: 'I built a harness that checks whether a replacement model still calls the right tools with the right arguments. Paired trials separate repeatable failures from sampling noise.',
  result: { value: '5', label: 'MCP test suites covering GitHub, billing, databases, incident response and file operations' },
  demo: 'Check a tool call',
  title: 'Cali · Testing LLM migrations',
  description: 'Try an incident response example and see how Cali tests tool use across language models, reasoning budgets and quantization settings.',
  status: 'Research prototype',
  stack: ['Python', 'MCP', 'JSON Schema', 'Differential testing', 'Slurm'],
} as const;

export type Study = typeof kairo | typeof cali | typeof pro;
export type PortfolioProject = Project | Study;
const bySlug = (slug: Project['slug']) => projects.find(p => p.slug === slug)!;
export const portfolio: PortfolioProject[] = [
  bySlug('epzero'), bySlug('allfather'), kairo, bySlug('maat'), pro, bySlug('khonsu'), cali,
];

export const categories = [
  { label: 'All projects', slugs: portfolio.map(p => p.slug) },
  { label: 'AI infrastructure', slugs: ['epzero', 'allfather', 'kairo', 'epzero-pro', 'cali'] },
  { label: 'Backend systems', slugs: ['epzero', 'maat', 'epzero-pro'] },
  { label: 'Developer tools', slugs: ['allfather', 'khonsu', 'cali'] },
];

export function nextProject(slug: string) {
  return portfolio[(portfolio.findIndex(p => p.slug === slug) + 1) % portfolio.length];
}

// Summarization benchmark on the same input and Qwen2.5-1.5B INT4 model.
// The third pair measures a second CPU turn with and without KV reuse.
export const runtimes = [
  { label: 'Decode', caption: 'Summary · tokens/s · higher is faster', devices: ['RTX 4050', 'Core i5'], values: [93.7, 8], note: 'The GPU generated the summary at nearly 12 times the CPU rate using the same quantized model.' },
  { label: 'First token', caption: 'Summary · ms to first token · lower is faster', devices: ['RTX 4050', 'Core i5'], values: [149.2, 628.1], note: 'The first token arrived in 149 ms on the GPU. The complete response took 683 ms.' },
  { label: 'Follow-up', caption: 'CPU · ms to first token · lower is faster', devices: ['Reuse cache', 'Cold cache'], values: [406.1, 3477.2], note: 'Reusing the conversation prefix reduced the CPU prefill from 317 tokens to 18. The first token arrived 8.56 times faster.' },
];
