// The long-form account of each project: why it exists, what was built and how it works.
// Measured results live in projects.ts, next to the tables they fill.

export interface Item {
  title: string;
  body: string;
}

export interface Section {
  title: string;
  paragraphs: string[];
}

export interface Story {
  summary: string;
  glance: { label: string; value: string }[];
  idea: string[];
  built: Item[];
  how: Section[];
  exhibitIntro: string;
  achieved: string[];
}

export const stories: Record<string, Story> = {
  epzero: {
    summary:
      'A C++20 vector database I wrote from scratch. It configures itself, ships on PyPI as 1.2.1 and serves 1.3–4.2× Glass’s queries per second at equal recall on GIST1M and DEEP10M.',
    glance: [
      { label: 'Role', value: 'Sole engineer' },
      { label: 'Research', value: 'Paper in preparation, SIGIR 2027' },
      { label: 'Ships as', value: 'pip install epzero (MIT) and a commercial Pro edition' },
      { label: 'Runs on', value: 'Linux, macOS, Windows, ARM64, WebAssembly, CUDA GPUs' },
    ],
    idea: [
      'Every semantic search, recommendation feed and RAG system depends on the same operation: embed everything as vectors, then find the vectors nearest to a query. The exact answer means comparing against every vector, which is far too slow at scale, so every vector database answers approximately. The engineering is in how close and how fast.',
      'Most engineers only meet this through a library call. I wanted to understand every layer, so I built all of it: the graph algorithm, the distance kernels, lock-free concurrency, quantization, a crash-safe storage engine, replication with failover and a browser build. The rule was that every design choice had to be measured against the best existing libraries. Anything that didn’t pay off had to be removed.',
      'Along the way I found a gap worth solving. Approximate search makes a silent trade: recall depends on the data, the filters, the deletes and the queries. In production almost nobody measures it. When recall drifts, a RAG system answers from the wrong documents and nothing reports it. So Epzero also makes recall visible and holds it on target.',
    ],
    built: [
      { title: 'The HNSW engine', body: 'A layered proximity graph with the paper’s diversity heuristic, lock-free search and an 8-bit quantized mode with exact re-ranking.' },
      { title: 'Hand-written SIMD', body: 'Distance kernels for AVX2, AVX-512, NEON and WebAssembly SIMD128, compiled separately and selected at runtime by CPU detection.' },
      { title: 'A storage engine', body: 'A write-ahead log and snapshots, proven by fault injection: a torn write at every byte offset, mid-log corruption and random kill -9s.' },
      { title: 'The recall guard', body: 'Re-answers a sample of real queries exactly, reports live recall with a confidence interval and moves search effort to hold a target. It can also explain why a document wasn’t returned.' },
      { title: 'Filtered and hybrid search', body: 'A cost model picks between exact scan, inline filtering and a two-hop walk per query. Metadata filters run in the engine, with arrays, geo radius and substring search. Stemmed BM25 keywords merge with vectors by reciprocal rank fusion.' },
      { title: 'Multi-modal retrieval', body: 'Sparse vectors searched by Block-Max WAND (SPLADE, BGE-M3), ColBERT and ColPali late interaction and 1-bit codes searched by Hamming distance, all in one collection beside the dense index.' },
      { title: 'A replicated cluster', body: 'C++ data nodes behind a Go router, with sharding, epoch-fenced replication, quorum writes, failover and TLS with token auth end to end. Strong reads are checked for linearizability.' },
      { title: 'An optional GPU backend', body: 'A CUDA build adds exact search on Tensor Cores and a warp-cooperative HNSW walk on 8-bit codes, re-ranked exactly on the GPU. It can shard an index across several GPUs. CPU builds need no CUDA.' },
      { title: 'Self-configuring builds', body: 'epzero.build(vectors) picks the compression, the graph build and the search effort for your data and recall target. It saves each choice with its reason in the index.' },
      { title: 'Upkeep after the build', body: 'health() reports drift and growth with plain advice. auto_maintain() runs only the repairs it calls for. A query unlike the data switches to an exact full-dimension walk on its own. Indexes grow without a rebuild.' },
      { title: 'A Python package', body: 'pip install epzero on Linux, macOS and Windows, under a 1.0 compatibility contract. LangChain, LlamaIndex and Haystack stores pass each framework’s own test suite. Its epzero.ir module scores retrieval exactly as trec_eval does.' },
      { title: 'A REST server', body: 'epzero-serve puts a collection behind HTTP with an OpenAPI 3.0 schema, token auth, TLS and Prometheus metrics. Writes go through a write-ahead log whose group commit shares one fsync among concurrent writers.' },
      { title: 'A browser build', body: 'The same engine compiled to WebAssembly, with CLIP in the browser and a site that loads a prebuilt index of 29,825 photos.' },
      { title: 'Epzero Pro', body: 'A commercial edition built on SAH-SQ4, a 4-bit quantization I designed for long embeddings and text-to-image search, with memory-mapped indexes that take live writes through a crash-safe overlay.' },
    ],
    how: [
      {
        title: 'Search turned out to be a memory problem',
        paragraphs: [
          'On paper, the hot loop is arithmetic: a 128-dimensional distance is a handful of SIMD instructions. The first profile told a different story. Dividing kernel time by distances computed gave about 63 nanoseconds per distance, when the arithmetic takes a few. The rest was waiting on DRAM. A query touches about 1,500 nodes scattered across a 765 MB graph. Almost every one is a cache miss.',
          'Once I saw search as a chain of dependent memory accesses, the useful work changed. Batched prefetching filters a node’s neighbors first, then issues prefetches for all of them, so up to 32 misses overlap instead of running in sequence: +15%. Huge pages shrink 190,000 pages to about 380 and remove most page-table walks: +13% throughput and −16% p99. Eight-bit quantization shrinks a node’s record from 704 to 320 bytes: +48% at identical recall.',
        ],
      },
      {
        title: 'Reads never wait for writes',
        paragraphs: [
          'Neighbor lists are atomics written with release stores and read with acquire loads, so a reader that sees a node id also sees that node’s vector. Writers are serialized per node. A thread never holds two node locks, which makes lock-order deadlocks impossible. ThreadSanitizer checks this with 8 writers and a concurrent reader. The result: 4,049 writes a second cost readers 9% of their throughput.',
        ],
      },
      {
        title: 'Keeping recall honest',
        paragraphs: [
          'The recall monitor re-answers a small sample of real queries exactly in the background and reports recall@k with a confidence interval. The guard widens the beam as soon as measured recall falls short and narrows it only on confident surplus. Under drift on SIFT1M it held 0.95 where a fixed setting fell to 0.948, at 6–15% less cost than over-provisioning, with estimates within 0.011 of the truth.',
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
      '1.3–4.2× Glass’s queries per second at equal recall on GIST1M and DEEP10M, on Intel and AMD. Glass was the fastest of five other libraries.',
      'Ranked first of 11 methods on the public VIBE benchmark’s LAION dataset at every recall level, in my run of VIBE’s own harness.',
      '1.8–2.4× Glass at its best on text-to-image search at recall 0.90, where Glass stops short of 0.91–0.94.',
      'Designed SAH-SQ4 for Epzero Pro. In its first server runs it served 1.61–1.89× Epzero 1.0’s queries per second on two text-to-image sets and 1.06–1.20× on four text-embedding sets.',
      '1.08× hnswlib and 1.12× FAISS throughput at recall 0.95 on SIFT1M, with every library on huge pages.',
      'Index builds up to 5× faster than Glass, in less memory on the larger datasets.',
      'Automatic configuration that matched hand-tuned settings and held recall 0.949–0.957 against a 0.95 target.',
      'Released 1.2.1 on PyPI for Linux, macOS and Windows, with sparse, ColBERT and binary indexes, a REST server and an optional CUDA backend. Its LangChain, LlamaIndex and Haystack stores pass each framework’s own test suite.',
      'Hybrid search reached nDCG@10 0.713 on BEIR SciFact, scored exactly as trec_eval scores it.',
      'A step-by-step guide reproduces every published benchmark. The head-to-head against five libraries reruns in two minutes from pip install.',
      '10× scaling on 12 cores and 109,186 QPS on a two-socket node.',
      'Linearizable strong reads under crashes, partitions and lossy links, with zero lost writes when a primary is killed mid-traffic.',
      'Four crash bugs found by libFuzzer and two replication bugs found by simulation, all fixed and kept as regression tests.',
    ],
  },

  allfather: {
    summary:
      'A learning-to-rank engine that finds the function a bug report needs changed. On 580 recent bugs it matched SweRank and beat every frontier model asked once.',
    glance: [
      { label: 'Role', value: 'Sole engineer and researcher' },
      { label: 'Research', value: 'Paper in preparation, IISTA 2027' },
      { label: 'Tests', value: '341 Python, 97 unit and 71 end-to-end' },
      { label: 'Ships as', value: 'Website, GitHub Action, research pipeline' },
    ],
    idea: [
      'A bug report says what went wrong, not where. In a large repository the answer is one of tens of thousands of functions. The report may name it, quote a stack trace through it or only describe a symptom. AI agents can find it by exploring, but the published ones cost tens of cents per bug and take minutes.',
      'My question was how far a cheap, well-measured retrieval cascade could go. So I started with the evaluation, not the search engine. The query is the real issue text. The answer key is the set of functions the maintainers’ actual fix changed. Every issue is searched at the commit where it was reported, because searching at HEAD leaks the fix.',
      'That harness shaped everything after it. Each idea had to beat the previous system on data it hadn’t seen, with a paired significance test, or it was dropped. Several ideas that sounded right were dropped.',
    ],
    built: [
      { title: 'An evaluation harness', body: 'Runs every retriever over SWE-bench at the right commit, with bootstrap intervals, per-repository breakdowns and a log of every test-set evaluation.' },
      { title: 'A code-aware index', body: 'Tree-sitter chunks every function. The tokenizer splits get_queryset and HTTPServerError while keeping the whole identifier too.' },
      { title: 'Hybrid retrieval', body: 'BM25 and code embeddings fail differently, so z-score fusion beats either one alone.' },
      { title: 'A learned ranker', body: 'LambdaMART over 52 features: retrieval scores, traceback frames, mentioned names, git history and fixes of similar earlier issues.' },
      { title: 'A fine-tuned reranker', body: 'A cross-encoder with LoRA adapters trained on in-domain hard negatives, running on the top 20 with a shared-prefix KV cache.' },
      { title: 'A browser pipeline', body: 'A TypeScript port of the engine running in Web Workers, with Tree-sitter in WebAssembly and static embeddings on the device.' },
      { title: 'A GitHub Action', body: 'Comments on new issues with the functions most likely to need the fix.' },
      { title: 'A nightly accuracy job', body: 'Collects bugs that popular projects fixed that week, runs the website’s pipeline at the commit before each fix and publishes the score.' },
    ],
    how: [
      {
        title: 'On recent bugs, against published retrievers and frontier AI',
        paragraphs: [
          'I built fresh-2026 to test Allfather on bugs newer than the models it’s compared with: 580 bugs from 74 projects in six languages, all reported between 1 August and 2 November 2026. I sealed the answer keys by hash and wrote the comparison down before anything ran. Every answer is matched against the full list of declarations in the bug’s code, the same way for every system.',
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
          'I also didn’t use HNSW, despite having written a vector database. Each snapshot answers one query, so an index would need about 10,000 queries to repay its build. Exact search is faster here and lossless.',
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
      '77.6% function hit@10 on 580 recent bugs in six languages, level with SweRank’s retriever (76.9%) and far ahead of every frontier model asked once (52.6% at best).',
      'In the browser alone, 76.3% on the 198-bug agent subset, just ahead of the free gpt-6-luna coding agent (75.3%).',
      '79.4% of 291 SWE-bench Lite bugs had a changed function in the top 10, out of up to 30,836 candidates, up from 32.6% for plain BM25.',
      '79.7% on a sealed holdout of 311 bugs from 184 projects outside its training data, scored once after freezing the system with every model hashed.',
      'A public nightly score on real new bugs: 70.6% on 1,534 bugs from 46 projects since mid-October.',
    ],
  },

  khonsu: {
    summary:
      'A time-travel debugger for AI agents. It records any agent run, replays it bit-exactly with no model and forks a new future from any call.',
    glance: [
      { label: 'Role', value: 'Sole engineer' },
      { label: 'Code', value: '28,000 lines: C++23, TypeScript, Python' },
      { label: 'Ships as', value: 'CLI, PyPI and npm SDKs, browser viewer' },
    ],
    idea: [
      'AI agents are hard to debug because they never do the same thing twice. In a study on a real coding agent, the same task with the same prompt produced different code in 16 of 16 live re-runs. Tests flipped between pass and fail on 5 of 8 tasks. A bug you saw once is gone on the next run.',
      'They’re also expensive to iterate on and dangerous to re-run. Editing step 15 of a run means paying for steps 1 to 14 again. Running it again re-sends the email and re-charges the card. Existing tools each cover a piece: tracing products show runs but can’t re-execute them, HTTP cassettes break on any prompt change and framework checkpointers are tied to one framework and ignore the file system.',
      'The idea behind Khonsu comes from operating systems. If every source of non-determinism passes through one recorded door, then a run becomes data. You can replay it, seek to any moment and fork it, the way a debugger or a database treats history.',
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
      'A complete QR-payment platform built to one promise: it never loses or duplicates a yen, even when its services are killed in the middle of payments.',
    glance: [
      { label: 'Role', value: 'Sole engineer' },
      { label: 'Code', value: '56,500 lines: Java, Kotlin, JavaScript, Python' },
      { label: 'Tests', value: '415 JVM tests, 133 edge attack probes' },
    ],
    idea: [
      'Payment systems rarely fail in the happy path. They fail in the gaps: a response that never arrives, a retry after a timeout, a crash between two writes. If a ledger call times out, the money may or may not have moved. The system has to behave correctly without knowing which.',
      'I wanted to build the real thing, not a CRUD demo with a balance column. So Maat is a complete wallet: an installable app, a till for shops, an operator console and behind them the services that move money on the stack production payment platforms use. All the money is play money, because holding real money takes a license, not software, but everything else is built to a production standard.',
      'Its one promise is that it never loses or duplicates a yen. That promise isn’t asserted. It’s attacked: tests race a thousand payments against one wallet, a load tool kills services mid-payment and a verifier compares what every client asked for with what the ledger did.',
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
      'These receipts are generated from the reports my load tool wrote after each run. Pick a failure and read what was left behind. Look at “Ledger killed twice”: when the load stopped, 4,005 payments had no known outcome. Every one resolved to exactly one result. The last receipt is the planted bug, to prove this audit can fail.',
    achieved: [
      '¥0 lost or double-charged across 13 verified load and failure runs, including six faults in 90 seconds.',
      '150 payments a second sustained with no failed requests, at 44 ms p50 and 63 ms p99, on one machine.',
      'Exactly 300 of 1,000 concurrent debits succeed on a ¥300 wallet.',
      'A verifier proven by a planted bug, which flagged 200 of 200 wallets.',
      'One payment traced as a single trace from the edge through Kafka to settlement, across the outbox’s thread hop.',
      'A live public product with passkeys, an Android app, ten currencies and 133 security probes against the edge.',
    ],
  },
};
