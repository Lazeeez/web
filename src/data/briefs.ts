import { audit } from './evidence';
import { profile } from './profile';
import type { PortfolioProject } from './portfolio';

type Brief = {
  field: string;
  edition: string;
  source: string;
  evidence: [value: string, explanation: string, href: string][];
};

const github = profile.github + '/';
const epzeroReport = github + 'Epzero/blob/main/docs/server-cpu-20261213.md';
const allfather = github + 'Allfather/blob/main/';
const kairo = github + 'kairo/blob/main/';
const khonsu = github + 'Khonsu/blob/main/';
const maat = github + 'Maat/blob/main/docs/results/';
const cali = github + 'cali/blob/main/';

// Each figure links to the experiment, implementation or design it describes.
// Epzero's public measurements predate the versions available for download.
export const briefs = {
  epzero: {
    field: 'Vector database',
    edition: 'Open source · v1.4.0',
    source: github + 'Epzero',
    evidence: [
      ['3,078', 'queries/s on GIST with one thread, k=10 and a 95% recall floor in OSS 1.3', epzeroReport],
      ['95.7%', 'recall after recalibrating a growing index, up from 85.3% at 262,000 vectors', '#achieved'],
      ['~68k', 'operations checked for linearizability under simulated failures', github + 'Epzero/blob/main/cluster/sim/linearizability_test.go'],
    ],
  },
  allfather: {
    field: 'Code intelligence',
    edition: 'Open source · v0.2.0',
    source: github + 'Allfather',
    evidence: [
      ['77.6%', 'of 580 recent bugs had a changed function in the top 10 with GPU reranking', allfather + 'README.md#headline-results'],
      ['83.2%', 'function hit@10 on a separate 95-issue test across five additional languages', allfather + 'results/research/tier2_gpu_7877509_univ_ce_blended.json'],
      ['1,880', 'bugs across 46 projects in the December 22 nightly evaluation', github + 'Allfather/blob/9bbd07f8/results/live/summary.json'],
    ],
  },
  kairo: {
    field: 'On-device inference',
    edition: 'Windows 11 · v4.1.0',
    source: github + 'kairo',
    evidence: [
      ['95.9', 'tokens/s across three Qwen2.5-1.5B tasks on an RTX 4050 Laptop GPU', kairo + 'eval/results/csharp_directml_bench.json'],
      ['406 ms', 'to the first token on a CPU follow-up with a reused cache, down from 3,477 ms', kairo + 'docs/BENCHMARKS.md'],
      ['0.624 ms', 'p95 vector search over 25,000 chunks at 94.3% recall@10', kairo + 'docs/epzero_benchmark.json'],
    ],
  },
  maat: {
    field: 'Payment infrastructure',
    edition: 'Payment simulator',
    source: github + 'Maat',
    evidence: [
      [audit.attempts, 'simulated payment, top-up, refund and transfer intents across ' + audit.runs + ' verified runs', maat + 'README.md'],
      ['4,005', 'operations with unknown outcomes recovered after killing the ledger twice', maat + 'chaos-ledger-kill.md'],
      ['200 / 200', 'incorrect wallet balances caught when I deliberately bypassed duplicate checks', '#live'],
    ],
  },
  'epzero-pro': {
    field: 'Compression & storage',
    edition: 'Commercial · v1.5.0',
    source: 'https://epzero.dev/download#editions',
    evidence: [
      ['4 bits', 'per encoded dimension, with a choice of projected or full-dimensional codes', 'https://epzero.dev/download#editions'],
      ['1,560', 'queries/s for Pro 1.4 on GIST at k=100, compared with 1,110 for OSS 1.3', epzeroReport],
      ['656', 'queries/s on COCO at the same depth, where OSS reached 1,073', epzeroReport],
    ],
  },
  khonsu: {
    field: 'Agent debugging',
    edition: 'Open source · v0.3.0',
    source: github + 'Khonsu',
    evidence: [
      ['24 / 24', 'offline replays reproduced their recordings across eight coding tasks', khonsu + 'docs/RESULTS.md'],
      ['76%', 'of tokens reused from recordings after editing the final prompt', khonsu + 'study/results.json'],
      ['1.12 ms', 'median replay per call, compared with 3.77 ms for vcrpy', khonsu + 'bench/results/vcr.json'],
    ],
  },
  cali: {
    field: 'Model evaluation',
    edition: 'Research prototype',
    source: github + 'cali',
    evidence: [
      ['5 suites', 'cover repository operations, billing, databases, incident response and files', github + 'cali/tree/main/benchmarks/killtest_mcp_v1'],
      ['35%', 'of each token budget reserved for discovery before testing candidate failures again', cali + 'src/cali/killtest.py'],
      ['Up to 12', 'fresh pairs of confirmation trials per candidate under the default settings', cali + 'src/cali/killtest.py'],
    ],
  },
} satisfies Record<PortfolioProject['slug'], Brief>;
