import { audit } from './evidence';
import releases from './releases.json';
import { allfatherLive } from './live';
import { profile } from './profile';
import type { PortfolioProject } from './portfolio';

export type Brief = {
  field: string;
  edition: string;
  source: string;
  method: string;
  limit: string;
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
    edition: `Open source · v${releases.epzero}`,
    source: github + 'Epzero',
    method: 'I timed batches of 1,000 queries on a single CPU thread. For each build, I took the fastest configuration that met the recall target.',
    limit: 'I used the same queries to choose settings and measure speed. A service handling concurrent requests needs a separate load test.',
    evidence: [
      ['3,078', 'queries/s on GIST with one thread, k=10 and a 95% recall floor in OSS 1.3', epzeroReport],
      ['95.7%', 'recall after recalibrating a growing index, up from 85.3% at 262,000 vectors', '#achieved'],
      ['~68k', 'operations checked for linearizability under simulated failures', github + 'Epzero/blob/main/cluster/sim/linearizability_test.go'],
    ],
  },
  allfather: {
    field: 'Code intelligence',
    edition: `Open source · v${releases.allfather}`,
    source: github + 'Allfather',
    method: 'For each bug, I searched the code as it stood before the fix. A hit means at least one of the first 10 functions appeared in the patch.',
    limit: 'A patch can touch several functions. Finding one tells us where to start reading, but the rest of the fix may still be missing.',
    evidence: [
      ['77.6%', 'of 580 recent bugs had a changed function in the top 10 with GPU reranking', allfather + 'README.md#headline-results'],
      ['83.2%', 'function hit@10 on a separate 95-issue test across five additional languages', allfather + 'results/research/tier2_gpu_7877509_univ_ce_blended.json'],
      [allfatherLive.bugs, `real bugs from ${allfatherLive.projects} projects in the nightly evaluation through ${allfatherLive.through}`, allfather + 'results/live/summary.json'],
    ],
  },
  kairo: {
    field: 'On-device inference',
    edition: `Windows 11 · v${releases.kairo}`,
    source: github + 'kairo',
    method: 'I averaged generation speeds for summarizing text, writing C# and translating English to Japanese with DirectML.',
    limit: 'Generation speed measures how fast the answer appears once it starts. The CPU follow-up test measures the wait before it starts, with the conversation already cached.',
    evidence: [
      ['91.9', 'tokens/s across three Qwen2.5-1.5B tasks on an RTX 4050 Laptop GPU', kairo + 'eval/results/csharp_directml_bench.json'],
      ['424 ms', 'to the first token on a CPU follow-up with a reused cache, down from 3,396 ms', kairo + 'docs/BENCHMARKS.md'],
      ['2.9 ms', 'p95 search over 25,000 random vectors at 99% recall@10, with the settings Kairo uses', kairo + 'docs/epzero_benchmark.json'],
    ],
  },
  maat: {
    field: 'Payment infrastructure',
    edition: 'Payment simulator',
    source: github + 'Maat',
    method: 'After each run, I replayed the original requests with their original keys and checked every wallet against the ledger, settlement records and simulated bank.',
    limit: 'Duplicate transfers can leave total debits and credits equal. Checking individual wallets exposed the error when I disabled duplicate detection.',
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
    method: 'I compared both editions on one CPU thread, requesting 100 neighbors per query with a minimum recall of 95%.',
    limit: 'The faster edition changed between GIST and COCO. The bit count covers the vector codes alone. Budget additional memory for graph links and per-vector data.',
    evidence: [
      ['4 bits', 'per encoded dimension in the compact search codes', 'https://epzero.dev/download#editions'],
      ['1,560', 'queries/s for Pro 1.4 on GIST at k=100, compared with 1,110 for OSS 1.3', epzeroReport],
      ['656', 'queries/s on COCO at the same depth, where OSS reached 1,073', epzeroReport],
    ],
  },
  khonsu: {
    field: 'Agent debugging',
    edition: 'Open source · v0.3.0',
    source: github + 'Khonsu',
    method: 'With the model stopped, I replayed recorded model and tool responses and compared the resulting code with the original run.',
    limit: 'Replay checks whether a recorded run can be reproduced. In all 16 fresh runs with the model online, the code changed.',
    evidence: [
      ['24 / 24', 'offline replays reproduced their recordings across eight coding tasks', khonsu + 'docs/RESULTS.md'],
      ['76%', 'of tokens reused from recordings after editing the final prompt', khonsu + 'study/results.json'],
      ['1.12 ms', 'median replay per call, compared with 3.77 ms for vcrpy', khonsu + 'bench/results/vcr.json'],
    ],
  },
  cali: {
    field: 'Model evaluation',
    edition: `Open source · v${releases.cali}`,
    source: github + 'cali',
    method: 'I kept the tool contracts fixed and rephrased the requests. I compared confirmed failures with static tests and ran the same model on both sides as a control.',
    limit: 'The control covers this sample of contracts. The separate simulation shows how easily a small drop in tool use can go undetected.',
    evidence: [
      ['21', 'regressions confirmed on 30 held-out contracts by rephrasing requests, against 4 for static tests', cali + 'docs/research_findings.md'],
      ['0 / 30', 'contracts raised a false alarm when both sides ran the same model', cali + 'docs/research_findings.md'],
      ['98%', 'of simulated sweeps caught a model that drops 30% of its tool calls. At 10%, only 1% did', cali + 'README.md#what-a-verdict-means'],
    ],
  },
} satisfies Record<PortfolioProject['slug'], Brief>;
