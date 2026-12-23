// The long-form account of each project: why it exists, what was built and how it works.
// Measured results live in projects.ts, next to the tables they fill.

export interface Item {
  title: string;
  body: string;
}

export interface Section {
  id?: string;
  title: string;
  paragraphs: string[];
}

export interface Story {
  summary: string;
  idea: string[];
  built: Item[];
  how: Section[];
  exhibitIntro: string;
  achieved: string[];
}

export const stories: Record<string, Story> = {
  epzero: {
    summary:
      'I built a C++20 vector database with lock-free reads, SIMD distance kernels and a replicated storage layer. It powers local code search in Allfather and document retrieval in Kairo.',
    idea: [
      'The index worked well on launch day. Then I grew it from 2,000 to 262,000 vectors and recall fell to 85.3%. I added a monitor that checks sample queries against exact answers and adjusts the search effort. Recall recovered to 95.7% against a 95% target.',
      'I wanted a way to spot a second problem even before queries arrive. Later insertions can have too few incoming links for a graph walk to reach them reliably. Version 1.4 adds a connectivity check and targeted repair through Python and the REST API.',
    ],
    built: [
      { title: 'The HNSW engine', body: 'A layered proximity graph with the paper’s diversity heuristic, lock-free search and 8-bit or 4-bit codes with exact re-ranking.' },
      { title: 'Hand-written SIMD', body: 'Distance kernels for AVX2, AVX-512 VNNI, ARM NEON with SDOT and WebAssembly SIMD128, compiled separately and picked at runtime by CPU detection.' },
      { title: 'A storage engine', body: 'A write-ahead log and snapshots, proven by fault injection: a torn write at every byte offset, mid-log corruption and random kill -9s.' },
      { title: 'The recall guard', body: 'Re-answers a sample of real queries exactly, reports live recall with a confidence interval and moves search effort to hold a target. It can also explain why a document wasn’t returned.' },
      { title: 'Filtered and hybrid search', body: 'Each filtered query picks between an exact scan and a graph walk by estimated cost. Metadata filters run in the engine, with arrays, geo radius and substring search. Stemmed BM25 keywords merge with vectors by reciprocal rank fusion.' },
      { title: 'Multi-modal retrieval', body: 'Sparse vectors searched by Block-Max WAND (SPLADE, BGE-M3), ColBERT and ColPali late interaction and 1-bit codes searched by Hamming distance, all in one collection beside the dense index.' },
      { title: 'A replicated cluster', body: 'C++ data nodes behind a Go router, with sharding, epoch-fenced replication, quorum writes, failover and TLS with token auth end to end. Strong reads are checked for linearizability.' },
      { title: 'An optional GPU backend', body: 'A CUDA build adds exact search on Tensor Cores and a warp-cooperative HNSW walk on 8-bit codes, re-ranked exactly on the GPU. It can shard an index across several GPUs. CPU builds need no CUDA.' },
      { title: 'Self-configuring builds', body: 'epzero.build(vectors) picks the compression, the graph build and the search effort for your data and recall target. It saves each choice with its reason in the index.' },
      { title: 'Graph repair', body: 'In 1.4.0, in_degree_stats() counts incoming links without issuing queries. repair_tail() reconnects weakly linked vectors within the existing graph capacity. I exposed repair through Python and the REST server.' },
      { title: 'Upkeep after the build', body: 'health() reports drift and growth with plain advice. auto_maintain() runs only the repairs it calls for. A dry run lists them first. A growing index recalibrates itself. A query unlike the data switches to an exact full-dimension walk.' },
      { title: 'A Python package', body: 'pip install epzero on Linux, macOS and Windows, under a 1.0 compatibility contract. LangChain, LlamaIndex and Haystack stores pass each framework’s own test suite. Retried imports apply once. An embedding fingerprint stops a collection from mixing two models.' },
      { title: 'A REST server', body: 'epzero-serve puts a collection behind HTTP with an OpenAPI 3.0 schema, token auth, TLS, request ids, idempotency keys and Prometheus metrics. Past its concurrency limit it answers 503 with Retry-After instead of queuing.' },
      { title: 'A browser build', body: 'The same engine compiled to WebAssembly, with CLIP in the browser and a site that loads a prebuilt index of 29,825 photos.' },
      { title: 'Epzero Pro', body: 'A commercial edition built on SAH-SQ4, a 4-bit quantization I designed for long embeddings and text-to-image search, with memory-mapped indexes that take live writes through a crash-safe overlay.' },
    ],
    how: [
      {
        id: 'deployments',
        title: 'The same engine in two applications',
        paragraphs: [
          'In Allfather, repeated searches across a large repository can amortize the cost of a graph index. I made Epzero an optional backend and kept exact search for small collections and one-off evaluation snapshots.',
          'In Kairo, I needed to match both natural-language questions and identifiers from source files. I combined vector results with BM25 keyword results and ran the index locally, alongside the inference process.',
        ],
      },
      {
        title: 'Search turned out to be a memory problem',
        paragraphs: [
          'On paper, the hot loop is arithmetic: a distance is a handful of SIMD instructions. Profiling told a different story. Most of the time went to waiting on DRAM, because a query touches nodes scattered across a graph far bigger than the cache. Almost every one is a miss.',
          'So the work targeted the memory system. Each vector sits beside its neighbor list. Prefetching filters a node’s neighbors first and then requests all of them, so the misses overlap instead of running in sequence. Huge pages remove most page-table walks. Compact 8-bit and 4-bit codes shrink each record, with the best few candidates re-ranked on full vectors.',
        ],
      },
      {
        title: 'Reads never wait for writes',
        paragraphs: [
          'Neighbor lists are atomics written with release stores and read with acquire loads, so a reader that sees a node id also sees that node’s vector. Inserts wire the bottom layer first, so a reader descending from the top never reaches a node before its base links exist. Writers are serialized per node. A thread never holds two node locks, which makes lock-order deadlocks impossible. ThreadSanitizer checks all of this in CI.',
        ],
      },
      {
        title: 'Keeping recall honest',
        paragraphs: [
          'The recall monitor re-answers a sample of real queries exactly in the background and reports recall@k with a confidence interval that stays meaningful near 1. It samples by a hash of each query’s arrival number, so traffic with a regular pattern can’t hide from it. The guard widens the beam as soon as measured recall falls short and narrows it only on confident surplus.',
          'The miss explainer answers a question production teams actually ask: why wasn’t this document returned? It separates documents that were filtered out, weren’t near enough or were missed by the walk. It then reports which beam width finds them.',
        ],
      },
      {
        title: 'A cluster you can test in a second',
        paragraphs: [
          'Each shard has a primary and a replica. An epoch fences stale writers. Writes report whether both copies have them, so a client knows what it can lose. The real router runs against simulated nodes on a virtual clock, so a minute of crashes, partitions and lossy links takes under a second. Porcupine then checks each history for linearizability. Across about 68,000 operations, strong reads held. The simulation found two real replication bugs along the way.',
        ],
      },
      {
        title: 'Streaming an index into a browser',
        paragraphs: [
          'The exhibit above loads 15.8 MB of vectors, but search starts after the first 2 MB. Vectors are stored as blocks along their principal axes, so the leading 64 dimensions already navigate the graph. Results sharpen as the remaining dimensions stream in. The prebuilt graph is reused at every stage.',
        ],
      },
    ],
    exhibitIntro:
      'This is the real engine, not a recording: 195 KB of WebAssembly built from the same C++, searching 29,825 CLIP embeddings on your CPU. Click any photo. Every search also runs as an exact scan so you can check the answer.',
    achieved: [
      'Beat hnswlib and FAISS HNSW in all six release comparisons at a 95% recall floor, across three datasets and two search depths.',
      'On GIST at 10 neighbors, served 3,078 queries per second at a 95% recall floor, against 282 for hnswlib, 210 for FAISS HNSW and 467 for Glass. It built the index in 58 seconds, against their 167 to 223.',
      'Designed SAH-SQ4 for Epzero Pro. It was the fastest configuration on GIST at 100 neighbors: 1,560 queries per second, against 1,110 for the open-source build.',
      'Shipped a Python library for Linux, macOS and Windows, with sparse, ColBERT and binary indexes, a REST server and an optional CUDA backend. Its LangChain, LlamaIndex and Haystack stores pass each framework’s own test suite.',
      'Published all 1,432 benchmark settings and 7,160 timed batches, with a script that recomputes every summary from them.',
      'Kept a growing index on target: grown from 2,000 to 262,000 rows, it now reaches 0.957 recall against a 0.95 target, up from 0.853.',
      'Hybrid search reached nDCG@10 0.713 on BEIR SciFact, scored exactly as trec_eval scores it.',
      'Linearizable strong reads under crashes, partitions and lossy links across about 68,000 simulated operations, with no acknowledged write lost when a primary is killed mid-traffic.',
      'Two replication bugs found by simulation, both fixed and kept as regression tests. libFuzzer runs on every file parser in CI.',
    ],
  },
  allfather: {
    summary:
      'I built a code search engine that takes a bug report and ranks the functions likely to need a fix. Developers can use it from a terminal, an editor or a browser. Coding agents can query the same local index through ten MCP tools.',
    idea: [
      'A traceback often names the code that noticed the error. The fix may belong several calls away. I combined identifiers, embeddings, traceback frames and Git history, then trained a ranker to order the candidates.',
      'On 291 SWE-bench Lite bugs with function-level fixes, plain BM25 retrieved a changed function in the first ten results for 95 bugs. The full pipeline reached 231. You can inspect each prediction against the actual patch below.',
    ],
    built: [
      { title: 'Incremental indexing', body: 'I parallelized cold parsing, cached file-level work in SQLite and saved compiled BM25 and call-graph snapshots. Filesystem events refresh changed files while the daemon keeps multiple repositories in memory.' },
      { title: 'Code and symbol search', body: 'A trigram index narrows literal and regular-expression searches before matching. Developers can combine language, path and symbol filters with semantic search.' },
      { title: 'Editor and agent tools', body: 'The VS Code and Cursor extension registers the MCP server. Neovim can open results through Telescope or Quickfix. Agents can request references, call neighbors, Git co-changes and a compact context pack.' },
      { title: 'Browser access to local code', body: 'Developers can open a folder directly or connect the browser to the local daemon. They can inspect a traceback, follow call edges and export a shortlist with source context.' },
      { title: 'An evaluation harness', body: 'Runs every retriever over SWE-bench at the right commit, with bootstrap intervals, per-repository breakdowns and a log of every test-set evaluation.' },
      { title: 'A code-aware index', body: 'Tree-sitter chunks every function. The tokenizer splits get_queryset and HTTPServerError while keeping the whole identifier too.' },
      { title: 'Hybrid retrieval', body: 'BM25 and code embeddings fail differently, so z-score fusion beats either one alone.' },
      { title: 'A learned ranker', body: 'LambdaMART over 52 features: retrieval scores, traceback frames, mentioned names, git history and fixes of similar earlier issues.' },
      { title: 'A fine-tuned reranker', body: 'A cross-encoder with LoRA adapters trained on in-domain hard negatives, running on the top 20 with a shared-prefix KV cache.' },
      { title: 'A browser pipeline', body: 'A TypeScript port of the engine running in Web Workers, with Tree-sitter in WebAssembly and static embeddings on the device.' },
      { title: 'GitHub integration', body: 'A GitHub Action comments on new issues with likely functions. A browser extension opens Allfather directly from a repository, issue or pull request.' },
      { title: 'A nightly accuracy job', body: 'Collects bugs that popular projects fixed that week, runs the website’s pipeline at the commit before each fix and publishes the score.' },
    ],
    how: [
      {
        id: 'local-search',
        title: 'When a vector index earns its build time',
        paragraphs: [
          'The benchmark searched each commit once. I measured a break-even point around 10,000 queries on the same snapshot, so I kept exact search for that workload. A local development session can revisit the same repository for days.',
          'In automatic mode the local engine considers Epzero at 4,096 indexed code units by default. It can reuse a saved HNSW index on later runs. Small indexes and installations without Epzero can still use exact search. Developers can force either path for comparisons.',
          'The local runtime supports an offline int8 embedding model and optional ONNX embeddings. A resident process handles repeated CLI and browser requests so each query does not have to rebuild the repository.',
        ],
      },
      {
        id: 'agent-tools',
        title: 'Giving a coding agent a way to check the ranking',
        paragraphs: [
          'I added read-only diagnostic probes so an agent can check a symbol, reference or caller before committing to the first suggestion. Git co-change history and diff impact analysis give it other ways to identify files that might need a coordinated edit.',
          'An optional fourth stage considers multiple candidates together, with call-graph clustering available to group related code. It can use Ollama, vLLM or a configured provider. This path is separate from the GPU cross-encoder that produced the published 580-bug score.',
          'I built paired evaluation runners to test listwise ranking and retrieval anchoring. The question is whether a suggested location helps an agent find a fix or distracts it when the first result is wrong. Those experiments are ongoing.',
        ],
      },
      {
        title: 'Searching unfamiliar languages',
        paragraphs: [
          'I kept dedicated parsers for six languages and added structural parsing for at least 45 others. When a grammar is available for C++, C#, Ruby or PHP, the engine can use its syntax tree. Remaining text files fall back to blocks of code.',
          'To measure how the ranker transfers, I evaluated 95 issues across C++, C#, Kotlin, PHP and Ruby. A shared reranker with clustering found a changed function in the top ten on 79 cases and a changed file on 85. I flag lower-tier results as uncalibrated when their scores lack the same evidence as the dedicated parsers.',
        ],
      },
      {
        id: 'research',
        title: 'Locating bugs across six languages',
        paragraphs: [
          'I built fresh-2026 to compare retrievers on recent issues. It covers 580 bugs from 74 projects in six languages, all reported between 1 August and 2 November 2026. I sealed the answer keys by hash and wrote the comparison down before anything ran. Every answer is matched against the full list of declarations in the bug’s code, the same way for every system.',
          'With the GPU reranker, Allfather found a changed function in its top 10 for 77.6% of them. SweRank’s retriever reached 76.9%, so neither is ahead. Both are far ahead of frontier models asked once, which reached 52.6% at best.',
          'Coding agents that read the code do better. On the 198 bugs where agents ran, the paid gpt-6-astra agent reached 86.4%. Allfather in the browser reached 76.3%, just ahead of the free gpt-6-luna agent at 75.3%. It answers in seconds on the visitor’s own device.',
        ],
      },
      {
        title: 'Tokenizing code like a developer reads it',
        paragraphs: [
          'Naive BM25 reached 0.308 function recall@10. Simply splitting identifiers while keeping them whole added 0.121, because prose like “query set” now matches get_queryset. Excluding test files added 0.091, because test methods reuse every identifier in an issue and crowd out the source. These two cheap changes did more than most of the machine learning that followed.',
        ],
      },
      {
        title: 'Two retrievers that fail differently',
        paragraphs: [
          'Dense embeddings alone were barely better than BM25, but fusing them gained 12.3 points over BM25, because they miss different bugs. The biggest gains came where issues aren’t written in identifiers: sympy recall rose from 0.37 to 0.59 and pytest from 0.30 to 0.56.',
        ],
      },
      {
        title: 'Turning weak signals into one order',
        paragraphs: [
          'After hybrid retrieval, the candidate pool already held a right answer for 96.7% of issues, so the remaining problem was ordering. LambdaMART learns that order from 52 features. To prevent leakage, git history only uses strict ancestors of the base commit. Earlier-issue features only see issues at least 30 days older. Both boundaries have tests.',
          'A cross-encoder then reads the issue and code together. Out of the box it added nothing. After one LoRA epoch on in-domain hard negatives it lifted the top ranks, with function MRR up 0.063.',
        ],
      },
      {
        title: 'Making it fast enough to matter',
        paragraphs: [
          'Most files in a snapshot are byte-identical to a file already indexed, so work is memoized by git blob id: 188,880 files cost 26,159 parses. Embeddings are keyed by content hash, so 6.67 million unit slots became 185,000 distinct texts, about 15 minutes of GPU instead of 9 hours. BM25 weights live in a sparse matrix, so a query is a column slice and one mat-vec at 0.4 ms.',
        ],
      },
      {
        title: 'The same engine, twice',
        paragraphs: [
          'The website runs a TypeScript port in Web Workers, so the visitor’s browser does the ranking and a search costs no server time. Parity tests run both versions on the same code and require identical units, scores and ranker inputs, so the browser inherits the measured accuracy instead of assuming it.',
          'A GPU reranker on Modal scores the top 50 for the website, but only after a pre-registered test showed +2.6 points. A second test then showed the browser’s own language model added nothing on top in Python, which saved visitors a 50 MB download.',
          'Since November 2026 the GPU runs one adapter trained on all six languages. It lifts function hit@10 in every one, from Python (79.3% to 83.6%) to Rust (73.3% to 83.3%). It stays off until a visitor switches it on, because it sends the report and the top 50 functions off the device.',
        ],
      },
    ],
    exhibitIntro:
      'These are the real per-issue results from my evaluation logs. Each square is one bug, filled when the function the maintainers changed reached the top 10. Press through the stages to see what each idea bought, then click a square to audit it against the real pull request.',
    achieved: [
      '77.6% function hit@10 on 580 recent bugs in six languages, statistically comparable with SweRank’s retriever at 76.9%.',
      'In the browser alone, 76.3% on the 198-bug agent subset, just ahead of the free gpt-6-luna coding agent (75.3%).',
      '79.4% of 291 SWE-bench Lite bugs had a changed function in the top 10, out of up to 30,836 candidates, up from 32.6% for plain BM25.',
      '79.7% on a sealed holdout of 311 bugs from 184 projects outside its training data, scored once after freezing the system with every model hashed.',
      'The 22 December nightly report covered 1,880 bugs from 46 projects. Allfather put a changed function in the top ten on 70.7% of bugs and a changed file on 89.0%.',
    ],
  },

  khonsu: {
    summary:
      'I built a C++23 debugger that records an AI agent’s model calls, tool outputs and workspace changes. Developers can replay the failure offline, edit one step and resume from that point.',
    idea: [
      'I gave a coding agent eight tasks. On five, the tests switched between passing and failing across live runs. To debug a specific failure I needed to preserve exactly what the agent saw, including tool responses.',
      'My first implementation reproduced only 13 of 24 replays. A test runner printed a slightly different elapsed time on every run, changing the next model request. I separated the effect of re-running a tool from the response shown to the agent. Khonsu reports differences but feeds the recorded output back into the conversation.',
      'With that fix, all 24 replays matched their recordings with the model server stopped. The study used one model and eight tasks.',
    ],
    built: [
      { title: 'A recording proxy', body: 'One environment variable points any agent at a local proxy. No code changes. It works with any language or framework that speaks an OpenAI-compatible or Anthropic API.' },
      { title: 'A bit-exact replay engine', body: 'Serves every call from the recording with the model offline and names the exact JSON field that differs when a run drifts.' },
      { title: 'Workspace time travel', body: 'A content-addressed Merkle snapshot of the working directory before every call, stored inside the recording.' },
      { title: 'O(1) fork', body: 'A persistent Merkle state store where forking copies one root handle, regardless of how much state exists.' },
      { title: 'Tool SDKs', body: 'Python and JavaScript decorators that record tool results, so replay never repeats a side effect.' },
      { title: 'Deterministic tests', body: 'A pytest plugin that replays a committed recording: offline, free and failing with a field-level report when behavior changes.' },
      { title: 'Sync without a coordinator', body: 'Merkle anti-entropy moves only what differs. Notes merge as CRDTs, so any gossip order converges.' },
      { title: 'A browser viewer', body: 'The same C++ kernel in WebAssembly, so a recording is parsed and verified identically in a terminal and a browser.' },
    ],
    how: [
      {
        title: 'Why the HTTP boundary',
        paragraphs: [
          'Instrumenting frameworks one by one would never keep up, but they all end in an HTTP call to a model. Recording there makes Khonsu framework-agnostic by construction. The agent’s code doesn’t change.',
        ],
      },
      {
        title: 'Matching requests without being fragile',
        paragraphs: [
          'Replay has to find the right recorded response for each request. Khonsu canonicalizes the JSON, keeping numbers’ original lexemes so 0.10 is never rewritten as 0.1, then matches on XXH3 of the method, path and body plus an occurrence count. Parallel calls therefore replay correctly in any order. A change is reported as a precise path such as messages[3].content.',
        ],
      },
      {
        title: 'Durable before observable',
        paragraphs: [
          'If the agent saw a response, it must be in the recording, even through kill -9. Every response is fdatasync’d before the agent can observe it. The streaming terminal event is held back until it’s on disk. Frames carry a CRC32C. The final frame commits to a hash chain over all of them, so a flipped bit fails verification and even a CRC-valid rewrite breaks the chain. You can try that in the exhibit above.',
        ],
      },
      {
        title: 'Forking in constant time',
        paragraphs: [
          'A naive copy-on-write file system isn’t really O(1): copying its page tables is linear in the number of pages. Khonsu’s state is a persistent 32-way hash array mapped trie over 4 KiB pages, with lazy XXH3 digests. A fork copies one root handle. Later writes copy only the path they touch. In the benchmark that’s 1.3 ns to fork 64 MiB, against 134 µs for a page table and 8.5 ms for a deep copy.',
          'The handle copy is the honest headline, but the full kernel-level fork, including the timeline and a CRC’d log frame, takes 0.63 µs. The first write afterward takes about 2 µs.',
        ],
      },
      {
        title: 'One kernel, two platforms',
        paragraphs: [
          'The kernel is platform-free C++23: the log, recording format, canonical JSON, snapshots, diff, sync and CRDTs. The native platform adds sockets, TLS, files and processes for the CLI. The web platform compiles the same kernel to WebAssembly in a Web Worker, which is what opened the recording above.',
        ],
      },
    ],
    exhibitIntro:
      'This is a real recording of a real model handling a refund, opened by the real C++ kernel in your browser. Step through what the agent saw and did. Then flip one random bit in the file and watch the kernel reject it.',
    achieved: [
      '24 of 24 replays identical to the recording with the model server switched off, against 16 of 16 live re-runs that differed.',
      '76% of tokens served from the recording after editing the last prompt.',
      'Every observed response survived randomized kill -9 trials. Torn writes at about 400 offsets all recovered the valid prefix.',
      'Against vcrpy: 3.4× faster replay, recordings 2.4× smaller and 30 calls kept after kill -9 where vcrpy kept 0.',
      'Against LangGraph: 1 outcome from 10 mid-run resumes instead of 10 and 171 KiB at 40 turns instead of 2.1 MiB.',
      'Published to PyPI and npm with OIDC trusted publishing and tested under ASan, UBSan and TSan on every push.',
    ],
  },

  maat: {
    summary:
      'I built a QR wallet, merchant till and payment backend with a double-entry ledger. I tested how the system recovers when a payment commits but its confirmation never arrives.',
    idea: [
      'After I killed the ledger twice during a load test, 4,005 of 6,194 requests to move money had no known outcome. I replayed the intents with their original idempotency keys. All 200 wallets and ten merchant settlements matched the expected outcomes.',
      'I deliberately disabled duplicate detection in a separate control. The books still balanced because a duplicate transfer has both a debit and a credit. An independent verifier compared each wallet with the original payment intents and caught all 200 incorrect balances.',
      'These tests used simulated money and a single Docker Compose host. They measure correctness during outages. Some requests failed while services restarted.',
    ],
    built: [
      { title: 'A double-entry ledger', body: 'Append-only postings in Kotlin. It’s the only place a balance exists, it makes no outbound calls and its database user has no permission to update or delete history.' },
      { title: 'The payment engine', body: 'QR payments, refunds, transfers, top-ups and conversions in ten currencies, with write-ahead states and crash recovery.' },
      { title: 'Settlement', body: 'Daily merchant payouts with three-way reconciliation across events, ledger batches and the bank’s statement.' },
      { title: 'An Envoy edge', body: 'The only way in. It verifies RS256 tokens and HMAC-signed requests, strips claimed identities and applies per-caller rate limits.' },
      { title: 'A real product', body: 'An installable wallet with passkeys, an Android app, a merchant till and an operator console with an audit trail.' },
      { title: 'A chaos and verification tool', body: 'Generates load at a fixed arrival rate, injects faults into the running stack, then proves every intent has exactly one outcome.' },
      { title: 'Observability', body: 'Prometheus, Grafana, Loki and OpenTelemetry, with burn-rate alerts and a runbook for each way the system can fail.' },
      { title: 'Deployment', body: 'A Helm chart with network policies, GitOps through ArgoCD and a small VM that sleeps when idle and wakes on demand.' },
    ],
    how: [
      {
        title: 'Exactly once, built from at least once',
        paragraphs: [
          'Networks lose messages and processes die, so every step may run more than once. Maat makes every receiver recognize a repeat. The wallet chooses an idempotency key when it shows “Pay ¥1,200”, before the first attempt, so a double-tap or a retry is the same payment. The same idea repeats at three layers: a conditional write at the API, a unique index on the ledger entry and a row inserted with each event’s effect.',
        ],
      },
      {
        title: 'Making the unknown outcome explicit',
        paragraphs: [
          'This is the case the design is built around. A payment records what it’s about to ask the ledger before asking, in a write-ahead state. If the answer is lost, the API returns 202 and never guesses. A recovery job re-drives the call with the same key. The ledger either returns what it already did or does it now. An abandoned authorization is canceled with a tombstone, so a late arrival can never reserve money for a payment that was given up.',
        ],
      },
      {
        title: 'Rules that live in the database',
        paragraphs: [
          'A debit is one conditional UPDATE. The row count is the verdict, so there’s no read-then-write for two requests to get between. A QR code is spent by a unique key, not a cache. Postings to a busy merchant insert a delta row instead of contending on one balance row. A roll-up folds them later. One rule runs through the design: every fast path has a durable guard in the money database.',
        ],
      },
      {
        title: 'Deciding how each dependency fails',
        paragraphs: [
          'Every dependency has a timeout and a decided failure mode. Without DynamoDB, new payments stop, because a retry could charge twice. Without Kafka, payments continue, because events wait in a transactional outbox. Without the fraud model, a payment proceeds after 80 ms, because fraud can be reversed. Nothing that guards money fails open.',
        ],
      },
      {
        title: 'Proving it',
        paragraphs: [
          'After each run, the verifier replays every intent under its original key and demands the original outcome. Every wallet must hold exactly what those outcomes add up to, the ledger must pass its invariant check, every merchant must be paid exactly its net and the ledger, settlement and bank must agree.',
          'A verifier that has never failed proves nothing, so I planted a bug that ignored idempotency keys. The audit flagged 200 of 200 wallets, while the ledger still balanced. That’s the important part: each duplicate was a perfectly balanced movement of money nobody asked for. Only comparing outcomes with intents can catch it.',
        ],
      },
    ],
    exhibitIntro:
      'These receipts are generated from the reports my load tool wrote after each run. Pick a failure and read what was left behind. Look at “Ledger killed twice”: when the load stopped, 4,005 operations still had no known outcome. The audit replayed the original requests and verified every wallet. The last receipt is the planted bug, to prove this audit can fail.',
    achieved: [
      '¥0 lost or double-charged across 13 verified load and failure runs, including six faults in 90 seconds.',
      'Sustained 150 operations per second with no failed requests on one machine. Payment latency was 44 ms at p50 and 63 ms at p99.',
      'Exactly 300 of 1,000 concurrent debits succeed on a ¥300 wallet.',
      'A verifier proven by a planted bug, which flagged 200 of 200 wallets.',
      'One payment traced as a single trace from the edge through Kafka to settlement, across the outbox’s thread hop.',
      'A live public product with passkeys, an Android app, ten currencies and 133 security probes against the edge.',
    ],
  },
};
