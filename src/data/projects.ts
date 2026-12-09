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
  slug: string;
  name: string;
  kicker: string;
  tagline: string;
  claim: string;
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

export const projects: Project[] = [
  {
    slug: 'epzero',
    claim: 'Faster than FAISS. Written from scratch.',
    pitch: 'A C++20 vector database with hand-written SIMD, lock-free reads and crash-safe replication. It beats hnswlib and FAISS at equal recall. It runs in your browser tab.',
    labCta: 'Tune a live index',
    name: 'Epzero',
    kicker: 'Vector database · C++20',
    tagline: 'A vector database built from scratch and faster than the libraries it was measured against.',
    summary:
      'An HNSW search engine with hand-written SIMD, lock-free reads, 8-bit and 4-bit quantization, a crash-safe write-ahead log, a replicated cluster and an optional CUDA backend. It compiles to WebAssembly, so the live demo searches 29,825 photos on the visitor’s own CPU.',
    live: { label: 'epzero.dev', url: 'https://epzero.dev/' },
    stack: ['C++20', 'AVX2', 'AVX-512', 'NEON', 'CUDA', 'WebAssembly', 'Python', 'Go', 'gRPC', 'Svelte 5', 'three.js', 'CLIP'],
    headline: { value: '1.3–4.2×', label: 'the queries per second of Glass, the fastest of five other libraries, at equal recall on GIST1M and DEEP10M, on three CPUs' },
    stats: [
      { value: '1.08×', label: 'hnswlib’s queries per second at recall 0.95 on SIFT1M' },
      { value: '1.12×', label: 'FAISS’s throughput at the same recall' },
      { value: '5×', label: 'faster index builds than Glass, at most' },
      { value: '0', label: 'writes lost when the primary is killed under traffic' },
    ],
    problem: [
      'Vector search sits under semantic search, recommendations and RAG. Most engineers only ever call it through a library. Epzero builds every layer itself: the graph, the distance kernels, the concurrency, the storage engine, replication and a browser build.',
      'It also targets a production gap. Approximate indexes trade accuracy for speed. In production almost nobody measures that accuracy. It drifts with deletes, filters and new queries. A RAG system then answers from the wrong documents without anyone noticing.',
      'Epzero’s recall guard re-answers a small sample of real queries exactly, reports live recall with a confidence interval and adjusts search effort to hold a target. It can also explain why a given document was not retrieved.',
    ],
    flow: {
      title: 'One engine, three targets',
      steps: [
        { title: 'C++20 engine', body: 'HNSW with lock-free search, SQ8 quantization and a database layer with a write-ahead log and snapshots.' },
        { title: 'Distance kernels', body: 'AVX2, AVX-512, NEON and WASM SIMD128, each compiled separately and selected at runtime.' },
        { title: 'Native', body: 'Python bindings, a REST server, benchmarks, a gRPC data node and an optional CUDA backend.' },
        { title: 'Cluster', body: 'A Go router over C++ nodes handles sharding, replication and failover.' },
        { title: 'Browser', body: 'The same engine in WebAssembly, with CLIP text and image encoders running in the tab.' },
      ],
    },
    results: [
      {
        title: 'SIFT1M, one search thread',
        note: '1M × 128-D, M=16, efConstruction=200, median of 3 runs on a dedicated Xeon Gold 6226 node. Runs agree within 0.5%.',
        columns: ['ef', 'recall@10', 'QPS', 'p50', 'p99', 'vs brute force'],
        rows: [
          ['10', '0.7052', '28,541', '34 µs', '59 µs', '1,175×'],
          ['40', '0.9266', '10,520', '96 µs', '132 µs', '433×'],
          ['80', '0.9743', '5,912', '175 µs', '220 µs', '243×'],
          ['200', '0.9954', '2,651', '392 µs', '485 µs', '109×'],
          ['400', '0.9985', '1,432', '727 µs', '911 µs', '59×'],
        ],
        highlight: 2,
      },
      {
        title: 'Against the field',
        note: 'My own runs on dedicated PACE nodes, one search thread, median of three interleaved rounds. Every library on huge pages. The Glass rows use each dataset’s best settings. “Glass at its best” is the faster of its 8-bit and 4-bit walks.',
        columns: ['Comparison', 'Result'],
        rows: [
          ['GIST1M and DEEP10M vs Glass, three CPUs', '1.3–4.2× QPS at equal recall'],
          ['GloVe-100 vs Glass, recall 0.90 and above', '1.1–1.5× QPS'],
          ['DBpedia vs Glass at its best', '1.0–1.6× QPS at 10 neighbors; 0.8–0.95× at 100'],
          ['Text-to-image search (LAION, ImageNet-ALIGN) vs Glass at its best', '1.8–2.4× QPS at recall 0.90; Glass stops short of 0.91–0.94'],
          ['Text embeddings (VIBE) vs Glass at its best', '1.0–1.8× QPS at recall 0.98–0.99; 0.64–0.96× at 0.90–0.95'],
          ['Index builds vs Glass', 'Up to 5× faster than its full-precision build'],
          ['SIFT1M at recall 0.95 vs hnswlib and FAISS', '1.08× and 1.12× QPS'],
          ['1M build time, Epzero / hnswlib / FAISS', '24.0 / 27.8 / 37.8 s'],
        ],
      },
      {
        title: 'Under load and over time',
        columns: ['Scenario', 'Result'],
        rows: [
          ['4,049 writes/s against concurrent readers', 'Reader throughput −9%, p99 236 → 262 µs'],
          ['All 24 threads, one index copy per socket', '109,186 QPS'],
          ['Recall guard under drift, SIFT1M', 'Held 0.95, where a fixed setting fell to 0.948'],
          ['Recall guard vs over-provisioning', '6–15% lower cost, estimates within 0.011'],
          ['Filtered search at recall 0.95', '39k QPS at 0.1% allowed, 5k QPS at 50%'],
        ],
      },
    ],
    decisions: [
      {
        title: 'Search is a memory problem',
        body: 'Profiling showed that search is bound by memory latency, so the work targeted the memory system: 2 MiB huge pages, each vector stored beside its neighbor list and prefetching so that up to 32 cache misses overlap instead of running in sequence.',
      },
      {
        title: 'A one-bit visited set',
        body: 'One bit per node takes 128 KiB for a million nodes, so it stays in L2. The byte-per-node version missed L2 on a share of its checks, about 8% of GloVe-100 search time. Clearing touches only the words a search marked. Nothing is allocated per query.',
      },
      {
        title: 'Lock-free reads, per-node writes',
        body: 'Neighbor slots are atomics with release stores and acquire loads, so a reader that sees a node id also sees its vector. A thread never holds two node locks, which rules out lock-order deadlocks.',
      },
      {
        title: 'Filtering picks its own strategy',
        body: 'Each query chooses between an exact scan, a graph walk that skips excluded nodes and a two-hop walk across them, using a cost model calibrated on a dedicated server.',
      },
      {
        title: 'Rejected after measurement',
        body: 'Graph reordering, early abandoning, LTO/PGO and in-memory RaBitQ were each measured, didn’t help and were removed. Every optimization had to win an interleaved A/B test on SIFT1M.',
      },
    ],
    failures: [
      {
        title: 'Four crash bugs in the index loaders',
        body: 'libFuzzer runs on every parser of untrusted bytes in CI. All four bugs were fixed and kept as regression cases.',
      },
      {
        title: 'Two replication bugs',
        body: 'Found by a deterministic simulation that checks strong reads for linearizability, with Porcupine, under crashes, partitions and lossy links.',
      },
      {
        title: 'The write-ahead log under fault injection',
        body: 'It survives a torn write at every byte offset, mid-log corruption and random kill -9s. ThreadSanitizer checks the engine with 8 writers and a concurrent reader.',
      },
    ],
    caveats: [
      'Where huge pages are opt-in, Epzero requests them and other libraries don’t. The lead then grows to 1.46×, but the headline figure gives every library huge pages.',
      'Glass’s 4-bit walk, its fastest mode, beats Epzero on most text embeddings at recall 0.90–0.95 (Epzero 0.64–0.96×), on GooAQ at every recall (0.63–0.68×) and at 100 neighbors on most text sets (0.51–0.87× at 0.95). My earlier comparisons quoted Glass’s 8-bit walk and overstated the lead there.',
      'The Glass comparison uses each dataset’s best settings, chosen on the queries it’s measured on. The public scoreboard lists every run, losses included.',
      'Builds take 1.1–2.2× as long as Glass’s 4-bit build. On text-to-image sets they take 2.5–5.5× as long, because the build also checks the walk on sample queries. The fast preset builds 2–3× faster at a small cost in recall.',
      'These are my own runs on dedicated servers, not an independent ranking. Most server numbers predate 1.1 and are being rerun on 1.2.1. The GPU backend isn’t benchmarked on a server yet.',
      'The cluster and the browser demo are experimental, outside the 1.2 support contract. The cluster is tested in CI with a real three-node failover. Its cloud deployment is on hold.',
    ],
  },
  {
    slug: 'allfather',
    claim: 'Bug report in. Broken function out.',
    pitch: 'On 580 recent bugs it’s level with SweRank’s retriever and far ahead of frontier models asked once, ranking on the visitor’s own device.',
    labCta: 'Run the ranker',
    name: 'Allfather',
    kicker: 'AI code search · Learning to rank',
    tagline: 'Paste a bug report and get the functions most likely to need the fix.',
    summary:
      'A ranking cascade over every function in a repository: code-aware BM25 and embeddings for recall, LambdaMART and a fine-tuned reranker for precision. It works in six languages and runs in the browser. It is scored on bugs that real maintainers fixed.',
    live: { label: 'allfather.dev', url: 'https://allfather.dev/' },
    stack: ['Python', 'TypeScript', 'PyTorch', 'LightGBM', 'LoRA', 'Tree-sitter', 'WebAssembly', 'Cloudflare Workers', 'Modal'],
    headline: { value: '77.6%', label: 'of 580 recent bugs had a changed function in the top 10, level with SweRank and far ahead of frontier models asked once' },
    stats: [
      { value: '79.4%', label: 'function hit@10 on SWE-bench Lite' },
      { value: '79.7%', label: 'function hit@10 on a sealed holdout from 184 projects outside its training data' },
      { value: '+25', label: 'points over the best frontier model asked once, on the same 580 bugs' },
      { value: '6', label: 'languages searched in the browser, on the visitor’s own device' },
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
        title: 'SWE-bench Lite',
        note: 'Nothing was trained or tuned on these issues. Function rows exclude 9 issues whose fix is module-level only.',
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
          ['Call-graph expansion', '+0.003', '[+0.000, +0.010]', '0.72'],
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
        title: 'Exact search over HNSW',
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
      'Allfather is level with the best LocAgent agent at function level, behind SweRank and behind both at file level. Its models are about an order of magnitude smaller.',
      'The holdout and Lite differ in projects, fix size and date, so comparing them is descriptive rather than controlled.',
      'On SWE-bench Lite, the browser pipeline reaches 69.1% function hit@10 against the GPU pipeline’s 79.4%.',
      'The first nightly Python-only run scored 66.3% function hit@10 on 80 fresh bugs, lower than on benchmarks.',
    ],
  },
  {
    slug: 'khonsu',
    claim: 'Undo for AI agents.',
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
      { value: '1.3 ns', label: 'to fork 64 MiB of state, vs 8.5 ms for a deep copy' },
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
    claim: 'Kill the ledger. Lose nothing.',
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
      { value: '150/s', label: 'sustained with no failed requests, on one machine' },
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
