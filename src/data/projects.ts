import { audit, lite } from './evidence';

export interface Stat {
  value: string;
  label: string;
}

export interface Table {
  title: string;
  note?: string;
  columns: string[];
  rows: string[][];
  // Index of the row to emphasise.
  highlight?: number;
}

export interface Item {
  title: string;
  body: string;
}

export interface Project {
  slug: 'epzero' | 'allfather' | 'khonsu' | 'maat';
  name: string;
  kicker: string;
  tagline: string;
  claim: string;
  evidence: string;
  result: Stat;
  report: string;
  demo: string;
  pitch: string;
  labCta: string;
  summary: string;
  live: { label: string; url: string };
  stack: string[];
  headline: Stat;
  stats: Stat[];
  problem: string[];
  flow: { title: string; steps: Item[] };
  results: Table[];
  decisions: Item[];
  failures: Item[];
  caveats: string[];
}

// Resolve benchmark series by their headers so editorial reordering cannot change a chart.
export function benchmark(project: Project, key: string, ...columns: string[]) {
  const table = project.results.find(t => t.columns[0] === key && columns.every(c => t.columns.includes(c)));
  if (!table) throw Error(`Missing ${project.name} results for ${[key, ...columns].join(', ')}`);
  return table;
}

export const projects: Project[] = [
  {
    slug: 'epzero',
    claim: 'Vector search that adapts as data grows',
    evidence: 'I built the graph index, SIMD kernels and replication layer. When new vectors became harder to find, I added automatic recalibration and in-place graph repair.',
    result: { value: '3,078', label: 'queries/s vs. 282 for hnswlib on GIST at k=10 and about 95% recall, on one CPU thread' },
    report: 'docs/server-cpu-20261213.md',
    demo: 'Search photos',
    pitch: 'A C++20 vector database with hand-written SIMD, lock-free graph traversal and a crash-safe log. In its release benchmarks it beat hnswlib and FAISS HNSW on every dataset and depth. Glass was faster on some. It runs in your browser tab.',
    labCta: 'Tune a live index',
    name: 'Epzero',
    kicker: 'Vector database · C++20',
    tagline: 'A vector database built from scratch and measured, release by release, against the libraries it competes with.',
    summary:
      'An HNSW search engine with hand-written SIMD, lock-free graph traversal, 8-bit and 4-bit quantization, a crash-safe write-ahead log, a replicated cluster and an optional CUDA backend. It compiles to WebAssembly, so the live demo searches 29,825 photos on the visitor’s own CPU.',
    live: { label: 'epzero.dev', url: 'https://epzero.dev/' },
    stack: ['C++20', 'AVX2', 'AVX-512', 'NEON', 'CUDA', 'WebAssembly', 'Python', 'Go', 'gRPC', 'Svelte 5', 'three.js', 'CLIP'],
    headline: { value: '6 of 6', label: 'comparisons ahead of hnswlib and FAISS HNSW at a 95% recall floor' },
    stats: [
      { value: '3,078', label: 'queries/s on GIST at k=10 and 0.954 recall, versus 282 for hnswlib at 0.952' },
      { value: '1,560', label: 'queries per second for Pro 4-bit on GIST at 100 neighbors, the fastest configuration tested' },
      { value: '1,432', label: 'benchmark settings published, with a script that recomputes every summary' },
      { value: '0', label: 'fully replicated writes lost when a primary is killed under traffic, in tests' },
    ],
    problem: [
      'Vector search sits under semantic search, recommendations and RAG. Most engineers only ever call it through a library. Epzero builds every layer itself: the graph, the distance kernels, the concurrency, the storage engine, replication and a browser build.',
      'It also targets a production gap. Approximate indexes trade accuracy for speed. In production almost nobody measures that accuracy. It drifts with deletes, filters, growth and new queries. A RAG system then answers from the wrong documents without anyone noticing.',
      'Epzero’s recall guard re-answers a small sample of real queries exactly, reports live recall with a confidence interval and adjusts search effort to hold a target. It can also explain why a given document was not retrieved.',
    ],
    flow: {
      title: 'One engine, three targets',
      steps: [
        { title: 'C++20 engine', body: 'HNSW with lock-free graph traversal, 8-bit and 4-bit codes and a database layer with a write-ahead log and snapshots.' },
        { title: 'Distance kernels', body: 'AVX2, AVX-512, NEON and WASM SIMD128, each compiled separately and selected at runtime.' },
        { title: 'Native', body: 'Python bindings, a REST server, benchmarks, a gRPC data node and an optional CUDA backend.' },
        { title: 'Cluster', body: 'A Go router over C++ nodes handles sharding, replication and failover.' },
        { title: 'Browser', body: 'The same engine in WebAssembly, with CLIP text and image encoders running in the tab.' },
      ],
    },
    results: [
      {
        title: 'Release comparison at a 95% recall floor',
        note: 'OSS 1.3.0 and Pro 1.4.0 on a dedicated Intel Xeon Gold 6226, one search thread, 13 December 2026. Queries per second: the median across three fresh builds, each at its fastest setting that reached 95% recall, chosen on the measured queries. k is the number of neighbors returned. A dash means fewer than three builds qualified. Glass is its faster mode in each row. Pro’s automatic mode stayed within 6% of the open-source one.',
        columns: ['Dataset, k', 'OSS auto', 'Pro 4-bit', 'Glass', 'hnswlib', 'FAISS HNSW'],
        rows: [
          ['COCO, 10', '1,512', '1,290', '—', '1,103', '1,044'],
          ['COCO, 100', '1,073', '656', '1,282', '800', '746'],
          ['GIST, 10', '3,078', '3,088', '467', '282', '210'],
          ['GIST, 100', '1,110', '1,560', '458', '155', '146'],
          ['GooAQ, 10', '15,777', '16,613', '16,320', '4,685', '4,313'],
          ['GooAQ, 100', '4,475', '4,854', '5,394', '1,464', '1,753'],
        ],
        highlight: 3,
      },
      {
        title: 'GIST at 10 neighbors, in detail',
        note: 'The same runs. Throughput, recall and p99 latency are separate medians of the selected settings. Builds use 24 threads. Glass’s coarse width grid may understate it here: in its first build it reached 0.942 recall at width 400 and 0.967 at 800.',
        columns: ['Configuration', 'QPS', 'Recall', 'p99', 'Build'],
        rows: [
          ['OSS auto', '3,078', '0.954', '0.39 ms', '58 s'],
          ['Pro 4-bit, 16-bit re-rank', '3,088', '0.953', '0.37 ms', '29 s'],
          ['Glass', '467', '0.967', '2.74 ms', '223 s'],
          ['hnswlib', '282', '0.952', '4.53 ms', '167 s'],
          ['FAISS HNSW', '210', '0.969', '6.04 ms', '219 s'],
        ],
        highlight: 0,
      },
    ],
    decisions: [
      {
        title: 'Search is a memory problem',
        body: 'A graph search spends most of its time waiting on memory, not arithmetic. So each vector sits beside its neighbor list on huge pages, neighbors are prefetched before they’re scored and the walk runs on compact 8-bit or 4-bit codes, re-ranking the best few on full vectors.',
      },
      {
        title: 'A visited set that stays in cache',
        body: 'One bit per node for most indexes. Past two million nodes, a small hash set takes over. Clearing touches only the words a search marked. Nothing is allocated per query.',
      },
      {
        title: 'Lock-free traversal, per-node writes',
        body: 'Neighbor slots are atomics with release stores and acquire loads, so a reader that sees a node id also sees its vector. Inserts wire the bottom layer first. A thread never holds two node locks, which rules out lock-order deadlocks. The library around the graph still takes a shared lock per search, so growing or compacting the index can briefly make searches wait.',
      },
      {
        title: 'Filtering picks its own strategy',
        body: 'Each filtered query chooses between an exact scan of the allowed vectors and a graph walk by estimated cost. Selective categorical filters can get their own shortcut links in the graph.',
      },
      {
        title: 'Benchmarks pinned to releases',
        body: 'Published comparisons use only released wheels, three fresh builds per method, rotated method order and a recall floor every build has to clear. Every setting and timed batch ships with the repository.',
      },
    ],
    failures: [
      {
        title: 'Fuzzing every loader',
        body: 'libFuzzer runs in CI on every parser of untrusted bytes, now including the sparse, multi-vector and binary index files. Every crash it finds is fixed and kept as a regression case.',
      },
      {
        title: 'Two replication bugs',
        body: 'Found by a deterministic simulation that checks strong reads for linearizability, with Porcupine, under crashes, partitions and lossy links.',
      },
      {
        title: 'The write-ahead log under fault injection',
        body: 'It survives a torn write at every byte offset, mid-log corruption and random kill -9s. ThreadSanitizer checks the engine with concurrent writers and readers.',
      },
    ],
    caveats: [
      'These are my own measurements on one CPU family, with settings chosen on the queries they were measured on. They are not an independent ranking. They say nothing about concurrent service latency or GPUs.',
      'Glass leads in places: at 100 neighbors on COCO (1,282 against 1,073) and GooAQ (5,394 against 4,475, or 4,854 for Pro 4-bit). Glass also leads at 10 neighbors on a small Fashion-MNIST pilot.',
      'Methods cleared the 95% floor at different recall levels, so a ratio between two of them is not always a speedup at equal recall. On GIST at 10 neighbors, FAISS HNSW reached 0.969 and Glass 0.967 against Epzero’s 0.954. Epzero’s own setting at 0.983 recall still served 1,678 queries per second, 8 times FAISS HNSW and 3.6 times Glass.',
      'Pro 4-bit isn’t a universal win. It was fastest on GIST at 100 neighbors but trailed both automatic modes on COCO at that depth (656 against 1,073).',
      'In releases up to 1.4, the cluster by default acknowledges a write that reached only the primary, marked replicated: false, and it can be lost if that node dies. Quorum writes refuse it instead.',
      'The stable scope is the embedded CPU library. The cluster and the browser demo are experimental. The CUDA backend needs a separate build. GPU, browser and cluster deployments need testing on their own platforms.',
    ],
  },
  {
    slug: 'allfather',
    claim: 'Code search for developers and AI agents',
    evidence: 'I trained a ranker to locate bugs, then built an incremental index for local repositories. My CLI, editor integrations and ten MCP tools share the same search engine.',
    result: { value: `${lite.baseline} → ${lite.final}`, label: `of ${lite.total} SWE-bench Lite bugs with a changed function in the top 10, from plain BM25 to the full pipeline` },
    report: 'README.md#headline-results',
    demo: 'Inspect bug rankings',
    pitch: 'A local code search engine with optional GPU reranking. The GPU pipeline reached 77.6% function hit@10 across 580 recent bugs.',
    labCta: 'Run the ranker',
    name: 'Allfather',
    kicker: 'AI code search · Learning to rank',
    tagline: 'Paste a bug report and get the functions most likely to need the fix.',
    summary:
      'A ranking cascade over every function in a repository: code-aware BM25 and embeddings for recall, LambdaMART and a fine-tuned reranker for precision. It runs in the browser and locally through a CLI and MCP server. It is scored on bugs that real maintainers fixed.',
    live: { label: 'allfather.dev', url: 'https://allfather.dev/' },
    stack: ['Python', 'TypeScript', 'PyTorch', 'LightGBM', 'LoRA', 'Tree-sitter', 'MCP', 'WebAssembly', 'Cloudflare Workers', 'Modal'],
    headline: { value: '77.6%', label: 'of 580 recent bugs had a changed function in the top 10 with GPU reranking' },
    stats: [
      { value: '79.4%', label: `function hit@10 on SWE-bench Lite (${lite.final} of ${lite.total} bugs)` },
      { value: '79.7%', label: 'function hit@10 on a sealed holdout from 184 projects outside its training data' },
      { value: '45+', label: 'languages with structural parsing, alongside six languages with dedicated parsers' },
    ],
    problem: [
      'Before anyone can fix a bug, they have to find the code behind it. Agents can do this, but a Claude 3.5 agent costs tens of cents per issue, as their papers report. The question here was how far a cheap, measured retrieval cascade can go.',
      'The answer key is objective: the functions that the maintainers’ actual fix changed. Every issue is searched at the commit where the bug was reported, because searching at HEAD leaks the fix.',
      'Plain BM25 started at 0.308 function recall@10. The final system reaches 0.772. Each step that moved it has a paired bootstrap behind it.',
    ],
    flow: {
      title: 'The ranking cascade',
      steps: [
        { title: 'Parse', body: 'Tree-sitter splits the repository into functions. 86% of files are skipped in a run because they’re byte-identical to one already indexed.' },
        { title: 'Retrieve', body: 'Code-aware BM25 and dense embeddings cover all ~40k units. The ~450-unit pool holds a gold unit for 96.7% of dev issues.' },
        { title: 'Rank', body: 'LambdaMART weighs 52 features: retrieval scores, traceback frames, mentioned names, git history and past fixes.' },
        { title: 'Rerank', body: 'A LoRA-tuned cross-encoder reads the issue and code together for the top 20, using a shared-prefix KV cache.' },
        { title: 'Ship', body: 'A browser pipeline, a GitHub Action and a nightly job that scores bugs fixed that week.' },
      ],
    },
    results: [
      {
        title: 'fresh-2026: 580 recent bugs in six languages',
        note: 'Bugs from 74 projects, reported between August and November 2026. Answer keys were sealed by hash before anything ran. Every answer is matched against the full list of declarations in the bug’s code snapshot, the same way for every system. Agents ran on a stratified 198-bug subset with a read-only checkout and web access off.',
        columns: ['System', 'All 580 bugs', '198-bug agent subset'],
        rows: [
          ['Allfather + GPU reranker', '77.6%', '75.8%'],
          ['Allfather, browser only', '74.8%', '76.3%'],
          ['SweRankEmbed-Large', '76.9%', '75.8%'],
          ['SweRankEmbed-Small', '70.0%', '65.2%'],
          ['gpt-6-astra agent (Codex)', '–', '86.4%'],
          ['gpt-6-luna agent (Codex)', '–', '75.3%'],
          ['Qwen3-Coder-Next agent', '–', '59.6%'],
          ['gpt-oss-120b agent', '–', '49.5%'],
          ['gpt-6-astra, one call', '52.6%', '57.1%'],
          ['Gemini 3.8 Flash, one call', '51.6%', '51.5%'],
          ['gpt-6-luna, one call', '38.1%', '39.4%'],
          ['Qwen3-Coder-Next, one call', '35.3%', '39.4%'],
          ['gpt-oss-120b, one call', '23.8%', '27.8%'],
        ],
        highlight: 0,
      },
      {
        title: 'Cross-language evaluation · 95 issues',
        note: 'Separate GPU run on C++, C#, Kotlin, PHP and Ruby with a shared cross-encoder and clustering. Hit@10 means at least one changed item appeared in the first ten predictions. The 580-bug study and SWE-bench Lite use different issues.',
        columns: ['Level', 'Issues', 'Hit@1', 'Hit@5', 'Hit@10', 'MRR'],
        rows: [
          ['Function', '95', '53.7%', '74.7%', '83.2%', '0.639'],
          ['File', '95', '62.1%', '84.2%', '89.5%', '0.716'],
        ],
      },
      {
        title: 'SWE-bench Lite',
        note: 'Nothing was trained on these issues, but the rankers trained on other issues from the same 12 projects and Lite guided development, so the sealed holdout is the cleaner test. Function rows exclude 9 issues whose fix is module-level only.',
        columns: ['Level', 'Issues', 'hit@1', 'hit@5', 'hit@10', 'MRR'],
        rows: [
          ['Function', '291', '45.0%', '73.9%', '79.4%', '0.560'],
          ['File', '300', '69.0%', '89.3%', '93.0%', '0.783'],
        ],
        highlight: 0,
      },
      {
        title: 'What each step bought',
        note: 'Paired bootstrap at function level, 291 issues.',
        columns: ['Change', 'Δ recall@10', '95% CI', 'p'],
        rows: [
          ['Naive → code-aware tokenizer', '+0.121', '[+0.076, +0.166]', '<0.001'],
          ['Exclude test files', '+0.091', '[+0.058, +0.126]', '<0.001'],
          ['Call-graph expansion', '+0.003', '[+0.000, +0.010]', '1.00'],
          ['BM25 → hybrid, overall', '+0.123', '[+0.070, +0.174]', '<0.001'],
          ['Hybrid → LambdaMART', '+0.087', '[+0.049, +0.128]', '<0.001'],
          ['LambdaMART → + cross-encoder', '+0.043', '[+0.013, +0.074]', '0.005'],
        ],
      },
      {
        title: 'Next to published systems',
        note: 'Scored the LocAgent and SweRank way: 274 Lite issues, counted only if every changed location is in the top k. The other rows are copied from their papers.',
        columns: ['System', 'Models', 'File Acc@5', 'Function Acc@10'],
        rows: [
          ['OpenHands', 'Claude 3.5', '90.15', '70.07'],
          ['LocAgent', 'Claude 3.5', '94.16', '77.37'],
          ['SweRank', '7B + 32B', '95.99', '88.69'],
          ['Allfather', '0.5B + 0.6B', '90.51', '76.28'],
        ],
        highlight: 3,
      },
      {
        title: 'In the browser, on 30 projects kept out of training',
        note: '747 bugs. This is what a visitor’s new repository can expect from the on-device pipeline.',
        columns: ['Stage', 'hit@1', 'hit@10', 'MRR'],
        rows: [
          ['Keyword search only', '32.9%', '66.0%', '0.435'],
          ['Instant learned ranking', '44.2%', '74.7%', '0.542'],
          ['+ static-embedding index', '43.9%', '76.6%', '0.544'],
          ['+ MiniLM rerank of top 20', '44.0%', '76.4%', '0.549'],
          ['File ranker', '68.0%', '94.2%', '0.774'],
        ],
      },
    ],
    decisions: [
      {
        title: 'A sealed holdout, declared in advance',
        body: 'The fast configuration was frozen, with every model hashed and every metric declared, then scored once on bugs filed after its models were published. The log records all 92 times Lite has been scored.',
      },
      {
        title: 'Exact search for one-off benchmarks',
        body: 'Each snapshot answers one query, so HNSW would need about 10,000 queries on one commit to repay its build. Exact search is faster here and lossless, so the optimization went into indexing and encoding instead.',
      },
      {
        title: 'Call-graph expansion stays opt-in',
        body: 'It looked promising but gained only +0.003 and wasn’t significant. Only 15% of misses are one call from a top hit, so the ceiling was low.',
      },
      {
        title: 'Content addressing',
        body: 'Work is memoized by blob id, cutting parsing 7×. Embedding is keyed by content hash: 6.67M unit slots became 185k distinct texts, about 15 minutes of GPU instead of about 9 hours.',
      },
      {
        title: 'Skip the 50 MB download',
        body: 'With the GPU reranker on, the browser’s own language model added nothing measurable in Python (81.9% vs 81.7%, p = 0.32), so the site doesn’t fetch it when the GPU answers.',
      },
    ],
    failures: [
      {
        title: 'A corrupted embedding store',
        body: 'Earlier LTR and cross-encoder numbers were measured on a corrupted store. They were superseded and the incident was recorded.',
      },
      {
        title: 'An unverifiable baseline, removed',
        body: 'An early performance table compared against code that predated the git history. It couldn’t be re-run, so the comparison was deleted rather than kept.',
      },
      {
        title: 'A zero-shot reranker that added nothing',
        body: 'The cross-encoder only improved results after one LoRA epoch on in-domain hard negatives.',
      },
    ],
    caveats: [
      'Coding agents that read the code are more accurate. The paid gpt-6-astra agent reached 86.4% on the agent subset, 10.1 points above Allfather in the browser. Agents also put the right function first far more often.',
      'The fresh-2026 results have been examined, so they’re exploratory. A new method will be confirmed on newly sealed bugs before I claim it.',
      'The earlier SWE-bench Lite comparison used published LocAgent and SweRank results. The 580-bug study used a separate, controlled evaluation of the retrievers.',
      'The holdout and Lite differ in projects, fix size and date, so comparing them is descriptive rather than controlled.',
      'On SWE-bench Lite, the browser pipeline reaches 69.1% function hit@10 against the GPU pipeline’s 79.4%.',
      'On 1,880 bugs fixed between 8 October and 21 December 2026, the browser pipeline’s function hit@10 is 70.7%, lower than on the benchmarks. Over the last 30 days TypeScript was weakest, at 52.5% of 61 bugs.',
    ],
  },
  {
    slug: 'khonsu',
    claim: 'A time-travel debugger for AI agents',
    evidence: 'I recorded model calls, tool results and file changes. Fixing how the debugger handles nondeterministic tool output raised identical replays from 13 to 24 across 24 trials.',
    result: { value: '24 / 24', label: 'offline replays matched the original across eight coding tasks. All 16 live reruns produced different code.' },
    report: 'docs/RESULTS.md',
    demo: 'Replay a recording',
    pitch: 'Record any agent once. Replay it bit-exactly with the model switched off. Fork a new future from any call. Works with every framework and ships on PyPI and npm.',
    labCta: 'Rewind an agent',
    name: 'Khonsu',
    kicker: 'AI agent tooling · C++23',
    tagline: 'A time-travel debugger for AI agents: record once, replay exactly, fork from any call.',
    summary:
      'Khonsu records every model call, tool call and file change an agent makes. It replays the run bit-exactly with no model and no network, shows the workspace at any moment and names the exact JSON field that drifted. It works with any language and framework.',
    live: { label: 'Khonsu site', url: 'https://lazeeez.github.io/Khonsu/' },
    stack: ['C++23', 'OpenSSL', 'WebAssembly', 'Python SDK', 'TypeScript SDK', 'React 19', 'Merkle trees', 'CRDTs'],
    headline: { value: '24 / 24', label: 'replays identical to the recorded run, with the model server switched off' },
    stats: [
      { value: '1.3 ns', label: 'to copy the root handle for 64 MiB of state. A full kernel fork took 0.63 µs.' },
      { value: '76%', label: 'of tokens served from the recording after editing the last prompt' },
      { value: '34 ms', label: 'for a later workspace snapshot of a 20,000-file repo' },
      { value: '30 vs 0', label: 'calls kept after kill -9, against vcrpy' },
    ],
    problem: [
      'Agents are hard to debug because they never do the same thing twice. In a study on a real coding agent, the same task and prompt produced different code in 16 of 16 live re-runs. Tests flipped between pass and fail on 5 of 8 tasks.',
      'Existing tools cover pieces. Tracing products show runs but can’t re-execute them, HTTP cassettes break on any prompt change and framework checkpointers are tied to one framework and ignore the workspace.',
      'Khonsu records at the HTTP boundary, so any agent that calls an OpenAI-compatible or Anthropic API works without code changes.',
    ],
    flow: {
      title: 'From a run to a recording you can travel through',
      steps: [
        { title: 'Record', body: 'A local proxy captures each exchange. Every response is fdatasync’d before the agent can observe it.' },
        { title: 'Snapshot', body: 'The workspace is captured before every call as a Merkle tree. Only new objects are appended.' },
        { title: 'Match', body: 'Requests match on XXH3 of canonical JSON plus an occurrence count, so parallel calls replay in any order.' },
        { title: 'Replay or fork', body: 'Calls are served from the recording. A fork restores the files and goes live from call N.' },
        { title: 'Share', body: 'Merkle anti-entropy sync exchanges only what differs. Notes merge as CRDTs with no coordinator.' },
      ],
    },
    results: [
      {
        title: 'Real-agent study',
        note: 'A function-calling coding agent on qwen2.5:3b via Ollama, 8 tasks.',
        columns: ['Measure', 'Result'],
        rows: [
          ['Live re-runs that differed from the recording', '16 / 16'],
          ['Tasks where tests flipped between pass and fail', '5 / 8'],
          ['Replays identical with the model stopped', '24 / 24'],
          ['Tokens reused after editing the last prompt', '76%'],
        ],
        highlight: 2,
      },
      {
        title: 'Against the alternatives',
        columns: ['Comparison', 'Khonsu', 'Other'],
        rows: [
          ['vcrpy: replay p50', '1.12 ms', '3.77 ms'],
          ['vcrpy: recording size', '186 KiB', '452 KiB'],
          ['vcrpy: API key on disk', 'No', 'Yes'],
          ['vcrpy: calls kept after kill -9 at call 30', '30', '0'],
          ['LangGraph: outcomes from 10 mid-run resumes', '1', '10'],
          ['LangGraph: storage at 40 turns', '171 KiB', '2.1 MiB'],
        ],
      },
      {
        title: 'The engine',
        note: 'Reference run on Node 24, wasm32, on a laptop.',
        columns: ['Operation', 'Time'],
        rows: [
          ['fork() of 64 MiB, persistent Merkle tree', '1.3 ns'],
          ['Same fork, copy-on-write page table', '134 µs'],
          ['Same fork, deep copy', '8.5 ms'],
          ['First write to a page after a fork', '~2 µs'],
          ['Log append', '15.9 M frames/s'],
          ['Workspace snapshot of 20,000 files, first / later', '146 ms / 34 ms'],
        ],
        highlight: 0,
      },
    ],
    decisions: [
      {
        title: 'Durable before observable',
        body: 'If the agent saw a response, it’s in the recording. That includes the streaming terminal event, which is held back until it’s on disk.',
      },
      {
        title: 'Canonical JSON keeps its lexemes',
        body: 'Numbers keep their original form, so 0.10 is never rewritten as 0.1. Matching is order-independent.',
      },
      {
        title: 'One kernel, two targets',
        body: 'The same C++23 kernel powers the CLI and the website in WebAssembly, so a .khn file is parsed and verified identically in a terminal and a browser.',
      },
      {
        title: 'Secrets never reach disk',
        body: 'Authorization and API-key headers are stored only as <redacted>. Snapshots never capture .env files or credentials.',
      },
      {
        title: 'Tamper evidence',
        body: 'Every frame has a CRC32C and the end frame commits to a hash chain. One flipped bit fails verify. A CRC-valid rewrite still breaks the chain.',
      },
    ],
    failures: [
      {
        title: 'A durability window in stream endings',
        body: 'A kill -9 test exposed how the OpenAI SDK ends streams. The terminal event is now held until it’s durable.',
      },
      {
        title: 'A replay bug in Khonsu itself',
        body: 'The study found that rerun tools returned fresh output, so pytest’s “passed in 0.03s” made 11 of 24 replays miss. The fix is pinned by a regression test.',
      },
      {
        title: 'A shutdown race',
        body: 'ThreadSanitizer caught a race in listener shutdown. Every suite runs under ASan, UBSan and TSan on every push.',
      },
    ],
    caveats: [
      'Engine timings are from one reference laptop. The benchmarks page re-runs them on the visitor’s device.',
      'The study used one local model on 8 tasks, so it demonstrates the behavior without estimating it across all agents.',
      'The CLI runs on Linux or on Windows via WSL. macOS is on the roadmap.',
    ],
  },
  {
    slug: 'maat',
    claim: 'QR payments that survive retries and crashes',
    evidence: 'I built a double-entry ledger with idempotent retries. When I deliberately disabled duplicate detection, the ledger still balanced. The verifier I wrote caught errors in all 200 wallets.',
    result: { value: audit.attempts, label: `simulated transaction attempts across ${audit.runs} load and fault tests. Every wallet reconciled in those runs.` },
    report: 'docs/results/README.md',
    demo: 'Inspect the audits',
    pitch: 'A full payment platform on Kafka, TiDB, Redis, DynamoDB, Envoy and Kubernetes. Thirteen verified runs, from retry storms to six faults in 90 seconds. Not one yen lost or duplicated.',
    labCta: 'Try to lose a yen',
    name: 'Maat',
    kicker: 'Payment systems · Distributed backend',
    tagline: 'A wallet payment core that never loses or duplicates a yen, even when it’s broken on purpose.',
    summary:
      'A full QR-payment platform: double-entry ledger, payments with recovery, merchant settlement, three-way reconciliation, an Envoy edge, observability and a Kubernetes deployment. It runs live as an open beta with play money.',
    live: { label: 'maatwallet.app', url: 'https://maatwallet.app/' },
    stack: ['Java', 'Kotlin', 'gRPC', 'TiDB', 'Kafka', 'Redis', 'DynamoDB', 'Envoy', 'Kubernetes', 'Terraform', 'Prometheus'],
    headline: { value: '¥0', label: 'lost or double-charged across 13 verified load and failure runs' },
    stats: [
      { value: audit.attempts, label: 'simulated transaction attempts across all passing runs, excluding retries and setup' },
      { value: '150/s', label: 'operations at steady load on one machine with no failed requests' },
      { value: '63 ms', label: 'payment p99 at steady load (p50 44 ms)' },
      { value: '300', label: 'of 1,000 concurrent debits succeed on a ¥300 wallet, exactly' },
      { value: '200 / 200', label: 'wallets flagged wrong when a bug was planted to test the verifier' },
    ],
    problem: [
      'Payment systems fail in the gaps: a lost response, a retried request, a crash between two writes. The cost of being wrong is someone’s money.',
      'Maat treats these failures as the main design problem. Every money movement is a balanced double-entry posting, every guarantee has a test that fails when the rule is removed and the system is load-tested and broken on purpose.',
      'After each run, a verifier replays every intent under its original key. Every wallet must add up, the ledger must pass its invariant check and the ledger, settlement and bank must all agree.',
    ],
    flow: {
      title: 'The path of a payment',
      steps: [
        { title: 'Edge', body: 'Envoy is the only way in. It verifies RS256 tokens and HMAC-signed merchant requests and strips client identity headers.' },
        { title: 'Payment service', body: 'Client-chosen idempotency keys are leases with fencing tokens. A write-ahead state survives a lost ledger response.' },
        { title: 'Ledger', body: 'Append-only double-entry postings over mutual TLS, with reserve-then-capture holds and one conditional balance update.' },
        { title: 'Outbox', body: 'Events are written in the same transaction as the state change, then relayed to Kafka with their trace restored.' },
        { title: 'Settlement', body: 'Daily payouts, then three-way reconciliation across the ledger, the settlement worker and the bank.' },
      ],
    },
    results: [
      {
        title: 'All 13 runs',
        note: 'One i5 laptop in Docker Compose, one instance of each service. PASS means every intent has one outcome, every wallet adds up, the ledger balances and settlement agrees. Failed requests measure availability, which these runs don’t optimize.',
        columns: ['Run', 'Rate', 'Failed', 'p50 / p99 ms', 'Verified'],
        rows: [
          ['Steady', '149.9/s', '0%', '44 / 63', 'Pass'],
          ['Peak', '178.7/s', '92.7%', '355 / 2,923', 'Pass'],
          ['Hot merchant', '149.9/s', '0%', '56 / 173', 'Pass'],
          ['Retry storm', '99.9/s', '36.7%', '4 / 39', 'Pass'],
          ['Ledger killed', '99.9/s', '38.4%', '252 / 1,727', 'Pass'],
          ['Payment service killed', '82.2/s', '49.5%', '54 / 2,816', 'Pass'],
          ['Merchant service killed', '99.9/s', '0%', '47 / 366', 'Pass'],
          ['Kafka frozen', '99.8/s', '0%', '48 / 80', 'Pass'],
          ['DynamoDB frozen', '100.0/s', '60.9%', '48 / 2,378', 'Pass'],
          ['Redis frozen', '92.3/s', '0%', '44 / 1,411', 'Pass'],
          ['Bank frozen', '100.0/s', '0%', '50 / 191', 'Pass'],
          ['Database frozen', '99.9/s', '7.0%', '46 / 2,327', 'Pass'],
          ['Everything', '92.4/s', '40.6%', '248 / 2,634', 'Pass'],
        ],
      },
      {
        title: 'Guarantees and the test behind each',
        columns: ['Guarantee', 'Test'],
        rows: [
          ['A wallet is never overdrawn', '1,000 concurrent debits on ¥300: exactly 300 succeed'],
          ['A retried call applies once', '64 concurrent posts with one key produce one entry'],
          ['A hold has one winner', 'Capture, void, cancel and expiry race for 40 rounds'],
          ['Opposing transfers don’t deadlock', '400 transfers in both directions between two wallets'],
          ['A hot merchant doesn’t serialize writers', '8 roll-ups fold every delta exactly once'],
          ['Journal history is append-only', 'The service’s own database connection is refused'],
          ['A request can’t be altered or replayed', 'Changed body, path, timestamp and nonce are each refused'],
        ],
      },
    ],
    decisions: [
      {
        title: 'Fail closed or fail open, by risk',
        body: 'Without the idempotency store, payments stop, because the risk is a double charge. Without Kafka they continue, since events can be published later. The fraud check gets 80 ms, then fails open, because fraud can be reversed.',
      },
      {
        title: 'Rules live in the database',
        body: 'One conditional UPDATE carries the overdraft rule and the row count is the verdict. A unique key gives QR codes single use. The service’s own user has no UPDATE or DELETE on the journal.',
      },
      {
        title: 'A rate can’t create money',
        body: 'Each account is in one currency. A conversion is one entry that balances in both through a platform position. An entry whose totals agree while its currencies don’t is refused.',
      },
      {
        title: 'Keep the trace across the outbox',
        body: 'Events are published later, on another thread, where the request’s trace no longer exists. The outbox row stores the trace, so one payment is one trace from the edge to settlement.',
      },
      {
        title: 'Observability starts with the money',
        body: 'The dashboard asks in order: is the money correct, are payments fast, where is the backlog. A Watchdog alert always fires, so that silence can be told apart from a broken pager.',
      },
    ],
    failures: [
      {
        title: 'A fractional yen',
        body: '{"amount": 1.5} created a QR code for 1 yen, because the JSON library truncated decimals by default. A malformed-request test caught it.',
      },
      {
        title: 'A request refused as a duplicate of itself',
        body: 'On a fresh cluster, the DynamoDB client’s own retry collided with the original claim and returned 409 REQUEST_IN_PROGRESS.',
      },
      {
        title: 'A rounded ratio',
        body: 'Multiplying by a rounded ratio turned ¥9,900 at 150 to the dollar into $65.99. Amounts are now computed exactly from both rates and rounded once.',
      },
    ],
    caveats: [
      'All numbers come from one machine with single service instances, so they show correctness under failure and not availability. A killed service is down until it restarts.',
      'Past roughly 150 to 300 requests a second, most requests time out.',
      'Balances are play money and the bank is simulated. The public server sleeps when idle. A button wakes it in about 90 seconds.',
      'The AWS Terraform is validated but has never been applied. The fraud model is trained on simulated payments, so its accuracy says nothing about real fraud.',
    ],
  },
];
