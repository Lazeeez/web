// What the design documents, decision records and journals of each project add to its story.
import type { Section, Item } from './stories';
import type { Table } from './projects';

export interface Deep {
  how: Section[];
  tables: Table[];
  rejectedTitle: string;
  rejectedIntro: string;
  rejected: { idea: string; result: string; why: string }[];
  broke: Item[];
}

export const deep: Record<string, Deep> = {
  epzero: {
    how: [
      {
        title: 'Reading the fastest library’s source',
        paragraphs: [
          'When I first benchmarked Epzero against five other libraries, Glass, from Zilliz, was clearly ahead. I assumed it had better memory tricks, so I read its search loop. Its prefetching turned out close to mine. The real differences were elsewhere.',
          'First, Glass re-scored only a few candidates with full vectors, while Epzero re-scored the whole beam and paid for a full vector read on each one. Re-scoring a small multiple of k kept the recall. Second, its distances were integer arithmetic. Once 8-bit codes shrink a node, arithmetic shows up again, so I round each query’s weights to integers once per query. That lets one VNNI instruction multiply and add 32 or 64 dimensions at a time.',
          'The thesis needed a footnote: vector search is a memory problem until you shrink the bytes. Then instruction counts matter again. Later work went further. Long embeddings walk the graph on their top principal directions, every node reconnects in a second build pass and prefetching is timed per CPU.',
        ],
      },
      {
        title: 'It configures itself',
        paragraphs: [
          'Tuning an approximate index usually means sweeping knobs by hand. Calling epzero.build(vectors) does it from the data and the machine: it chooses the code width, whether to walk on principal directions, the build passes, the re-rank and the beam width that reaches a recall target. It calibrates on rows held out of the graph, because rows already in it are linked to their own neighbors and make recall look better than it is.',
          'It saves every choice with its reason inside the index. Any of them can be overridden. health() reports growth, deletes and drift in the codes. auto_maintain() runs only the repairs it calls for. A dry run lists them with their sizes first. A query that falls outside the learned directions switches to an exact full-dimension walk on its own.',
          'Growth was the gap 1.3 closed. A beam calibrated on a small index misses more as the graph grows: CC-News built at 2,000 rows and grown to 262,000 by insertion reached 0.853 recall against a 0.95 target. Index.add now recalibrates on held-back rows once a batch takes the index past twice its calibrated size. The same stream reached 0.957.',
        ],
      },
      {
        title: 'Benchmarks pinned to releases',
        paragraphs: [
          'My early comparisons ran on development builds, chose settings on the queries they measured and spread across many rounds and machines. For a release I wanted numbers anyone can check against the exact code they install. So the published comparison uses only the released OSS 1.3.0 and Pro 1.4.0 wheels against Glass, hnswlib and FAISS HNSW, with three fresh builds per method, rotated method order, a fresh process for each method and a recall floor every build has to clear.',
          'The result is less flattering in places, which is the point. Epzero’s automatic build beat hnswlib and FAISS HNSW in all six dataset and depth combinations at a 95% floor. On GIST it served 3,078 queries per second, against 282 for hnswlib and 210 for FAISS HNSW. Glass led at 100 neighbors on COCO and GooAQ. On GooAQ at 10 neighbors, Glass’s 4-bit mode and Pro SAH4 were within 2% of each other.',
          'All 1,432 settings and 7,160 timed batches are published, with a script that recomputes every summary from them. I also wrote Epzero’s adapter for VIBE, a public benchmark of modern embeddings. I submitted it upstream. Its results won’t be a ranking until VIBE’s maintainers publish them.',
        ],
      },
      {
        title: 'Epzero Pro and a new 4-bit code',
        paragraphs: [
          'Epzero Pro is the commercial edition. Its core is SAH-SQ4, a 4-bit quantization I designed. It projects vectors onto a subspace chosen from both the data and a sample of queries, so text queries searching image vectors keep the directions they need. A randomized Hadamard rotation, folded into the codes ahead of time, then gives every coordinate the same variance at no cost per query.',
          'In the release runs it was the fastest configuration on GIST at 100 neighbors: 1,560 queries per second, against 1,110 for the open-source build and 458 for Glass. At 10 neighbors it built the GIST index in 29 seconds, against 58. It isn’t a universal win. On COCO at 100 neighbors it trailed both automatic modes, 656 against 1,073. Pro also maps vectors from disk and takes live writes through an overlay with its own write-ahead log. The method is written up as a paper draft.',
        ],
      },
      {
        id: 'research',
        title: 'Does the index matter over time?',
        paragraphs: [
          'Epzero also anchors a research study that compares several indexes, including FAISS, hnswlib and DiskANN. Its manuscript targets the SIGIR 2027 reproducibility track. LongEval evaluates retrieval over successive snapshots of a growing collection, but its dense baselines use exact search. Real deployments run an approximate index that’s built once and updated in place. I measured whether conclusions drawn with exact search still hold, on three snapshots of up to 1.66 million documents, comparing Epzero, FAISS HNSW and FAISS IVF with exact search under a protocol frozen before any test query ran.',
          'So far the answer is mostly yes. The approximate-minus-exact nDCG@10 gap stays below 0.012 at every snapshot. An index maintained in place is bit-identical to a rebuild from the same history in all 27 comparisons. For Epzero the change over time was inconclusive, because its calibration never widened the search while recall drifted from 94.5% to 93.5%. I reran the whole frozen protocol on Epzero 1.0.1: 99.5% of the rankings were identical and no conclusion changed.',
          'The finding I didn’t expect: HNSW misses documents inserted later 1.5 to 1.6 times as often as older ones at the same exact rank. Building all 1.66 million documents in reversed arrival order brings that ratio for the latest arrivals from 1.60–1.75 down to 0.97–0.98, so it’s an insertion-order effect. Reordering doesn’t fix effectiveness, though. A wider search does: at about 98% recall the gap falls to 0.002–0.003, at about 9 ms per query.',
          'I’m studying this effect across three HNSW and two Vamana implementations in a follow-up draft. In Epzero 1.4.0, I added a way to spot the problem without running queries. The engine counts incoming links to recent vectors and can repair weak connections within the existing graph capacity, without rebuilding the index.',
        ],
      },
    ],
    tables: [
      {
        title: 'A small pilot where Glass leads',
        note: 'Fashion-MNIST, 60,000 vectors of 784 dimensions, on a private Core i5-13420H machine under WSL2, one search thread, 12 December 2026. Median of three builds at the fastest setting reaching 95% recall. At 100 neighbors the other libraries reached about 0.99 recall and Epzero about 0.95, so those are different operating points.',
        columns: ['Configuration', 'QPS, 10', 'Recall', 'QPS, 100', 'Recall'],
        rows: [
          ['OSS auto', '23,969', '0.952', '6,834', '0.952'],
          ['Pro auto', '23,628', '0.952', '6,967', '0.952'],
          ['Pro SAH4, 16-bit re-rank', '44,950', '0.955', '11,045', '0.952'],
          ['Glass', '48,532', '0.951', '9,034', '0.994'],
          ['Glass SQ4', '53,711', '0.952', '10,553', '0.994'],
          ['hnswlib', '15,266', '0.951', '3,773', '0.994'],
          ['FAISS HNSW', '17,215', '0.969', '4,374', '0.993'],
        ],
      },
      {
        title: 'What 1.3 changed, measured',
        columns: ['Case', 'Before', 'After'],
        rows: [
          ['CC-News grown from 2,000 to 262,000 rows, target recall 0.95', '0.853 at the old beam width', '0.957 after automatic recalibration'],
          ['LAION, text queries against image vectors', '0.71–0.78 when calibrated on image rows', '0.939 on held-out text queries, calibrated on sample queries'],
          ['Index built from 1 vector and grown to 2,000', 'A vector’s own nearest neighbor found 28% of the time', 'Full precision below 1,000 rows'],
          ['Memory estimate for a planned index', 'None', 'Within 5% of filled indexes in five layouts'],
        ],
      },
    ],
    rejectedTitle: 'Measured and removed',
    rejectedIntro: 'A change stayed only if an interleaved A/B test showed a real gain. These sounded right and didn’t.',
    rejected: [
      { idea: 'BFS graph reordering', result: 'No gain', why: 'A record is too big for neighbors to share a cache line. A query’s nodes don’t fit in L3 in any order.' },
      { idea: 'Exact early abandoning', result: 'Slower', why: 'The horizontal sum at each checkpoint breaks the FMA pipeline. The prefetcher already fetched what it would skip.' },
      { idea: 'LTO and PGO', result: 'Within noise', why: 'Better branch layout doesn’t shorten DRAM latency.' },
      { idea: 'Walking several queries side by side', result: 'No gain or slower', why: 'Prefetching already kept the miss buffers full. The working sets evicted each other.' },
      { idea: 'RaBitQ neighbor codes', result: 'Less work, same speed', why: 'A 1-bit estimate costs about what it saves once an exact distance is a few dozen instructions.' },
      { idea: 'Searching on more principal directions', result: 'Failed its test', why: 'I predicted the gain in advance. It didn’t hold on datasets the rule wasn’t fitted on.' },
      { idea: '16-bit full vectors by default', result: 'Lost recall', why: 'They save memory, but close text embeddings swap places at 10 neighbors. They stay opt-in.' },
      { idea: 'Rotating 8-bit walks', result: 'No gain', why: 'Rotation fixes 4-bit codes, but 8-bit codes have almost no error to fix.' },
      { idea: 'Each node’s full norm in the walk', result: 'Broke AG News', why: 'It helped text queries searching image vectors but hurt neighbors from the data’s own distribution.' },
      { idea: '4-bit codes whenever the walk uses every dimension', result: 'Reversed in 1.3', why: 'On LAION they were slower than 8 bits. Both widths are now timed on the graph. Four bits stay only if they’re at least 3% faster.' },
    ],
    broke: [
      { title: 'A retried write applied twice', body: 'When a write timed out, the router sent it again. But a timeout doesn’t mean failure: on a lossy link the primary had often applied it and only the reply was lost. A key went 4 → 2 → 4 with nobody writing 4 twice. The router now retries only writes it knows weren’t applied. Anything else comes back as outcome unknown.' },
      { title: 'A replica that served stale reads forever', body: 'If a forward was lost, the primary marked the replica out of sync, but the replica never heard. It kept answering reads. The router now reads a replica only when the primary agrees it’s in sync. It also re-assigns the replica so it can catch up.' },
      { title: 'Recall that stalled on OpenAI embeddings', body: 'The integer kernel rounds a query’s weights on one scale. A few outlier dimensions dwarfed the rest, so nearly everything else rounded to 0 or ±1. Keeping the largest few weights exact in float fixed it, only for queries that need it.' },
      { title: 'A recall guard that reacted to noise', body: 'An early version widened the beam whenever the confidence bound fell short, which reacted to small samples rather than recall and over-provisioned. The rule became asymmetric: widen on measured shortfall, narrow only on confident surplus.' },
      { title: 'A sampler that saw one kind of query', body: 'The recall monitor took every n-th query. With traffic where every 10th query was of one kind, 10% sampling saw only that kind. It now samples by a hash of each query’s arrival number and reports how many queries it observed, checked and dropped.' },
      { title: 'A walk that failed text-to-image search', body: 'On COCO, where text queries search image vectors, walking on the data’s principal directions barely found anything. Given sample queries, the build now checks whether that walk works for them and falls back to a full walk if it doesn’t.' },
      { title: 'New vectors nobody could reach', body: 'LangChain’s own test suite found it: once every existing vector had been deleted, newly added ones were unreachable from the entry point. It’s fixed. That suite runs in CI on every push.' },
    ],
  },
  allfather: {
    how: [
      {
        title: 'Getting a whole repository into a tab',
        paragraphs: [
          'Fetching files one by one took about a minute for transformers. A small Cloudflare Worker now relays GitHub’s own archive, which the browser streams and unpacks in 5.8 seconds. Django is ready in 3.5 s instead of 13.8 s. Parsing runs on worker threads. Large repositories are searchable while they load.',
          'Semantic search had to fit too. A 16.8 MB Model2Vec static model needs no neural network at encode time, so it embeds 3,300 to 4,200 functions a second per thread. Parsed repositories are cached in IndexedDB by git tree hash, which can’t go stale.',
        ],
      },
      {
        title: 'Rules written before the result',
        paragraphs: [
          'Each new language had to pass a rule fixed before training: the learned ranker is used only if it beats keywords and meaning by 2 points in cross-validation. All six passed, by 12 to 24 points. The sealed holdout works the same way. The system was frozen, every model hashed and every metric declared, then scored exactly once.',
          'I also audited my own work. A script recomputed 267 README numbers from the result files with no mismatch. It now runs in CI. Four rows were re-run and matched ranking for ranking. The audit also found problems: results weren’t in the repository for a reviewer to check, five claims were stale or imprecise and one decision record overstated test-set discipline. All were fixed. The log now records all 92 evaluations on Lite.',
        ],
      },
    ],
    tables: [
      {
        title: 'Project by project',
        note: 'Share of fix locations in the top 10. Projects whose reports rarely name the code, like SymPy and pytest, gain most from the later stages.',
        columns: ['Project', 'Issues', 'Keywords', 'Code-aware', '+ Meaning', 'Learned', 'Reranker'],
        rows: [
          ['django', '108', '0.30', '0.59', '0.67', '0.76', '0.80'],
          ['sympy', '75', '0.26', '0.37', '0.59', '0.67', '0.71'],
          ['matplotlib', '23', '0.27', '0.45', '0.53', '0.60', '0.69'],
          ['scikit-learn', '23', '0.46', '0.61', '0.70', '0.85', '0.80'],
          ['pytest', '16', '0.21', '0.30', '0.56', '0.69', '0.75'],
          ['sphinx', '16', '0.25', '0.66', '0.75', '0.72', '0.82'],
        ],
      },
      {
        title: 'Five more languages, in the browser',
        note: 'Bugs from projects the rankers never trained on. The p-value is an exact paired test, adjusted with Holm’s method across all eight rows. After that adjustment, only the PolyBench gains are significant.',
        columns: ['Language', 'Test set', 'Bugs', 'Allfather', 'Keywords + meaning', 'Holm p'],
        rows: [
          ['JavaScript', 'PolyBench', '115', '79.1%', '55.6%', '<0.001'],
          ['Java', 'PolyBench', '125', '71.2%', '55.2%', '<0.001'],
          ['TypeScript', 'PolyBench', '100', '60.0%', '44.0%', '0.002'],
          ['Java', 'Multilingual', '43', '81.4%', '67.4%', '0.281'],
          ['Go', 'Multilingual', '37', '64.9%', '46.0%', '0.196'],
          ['Rust', 'Multilingual', '41', '65.8%', '53.7%', '0.375'],
          ['JavaScript', 'Multilingual', '26', '57.7%', '50.0%', '0.625'],
          ['TypeScript', 'Multilingual', '14', '50.0%', '21.4%', '0.375'],
        ],
      },
      {
        title: 'Nightly evaluation · 22 December 2026',
        note: 'A nightly job scores bugs that popular projects fixed that week, in six languages. Nothing is tuned on them. This snapshot covers fixes merged from 8 October to 21 December 2026.',
        columns: ['Bugs', 'Count', 'Function in top 10', 'File in top 10'],
        rows: [
          ['All, from 46 projects', '1,880', '70.7%', '89.0%'],
          ['28 projects unseen during training', '1,020', '71.9%', '88.2%'],
          ['18 projects represented in training', '860', '69.3%', '90.0%'],
        ],
        highlight: 0,
      },
    ],
    rejectedTitle: 'Tried and rejected',
    rejectedIntro: 'Every change was tested on held-out bugs before it shipped. Negative results explain the design as much as the wins do.',
    rejected: [
      { idea: 'Following the call graph', result: '+0.3 points', why: 'Only 15% of misses were one call from a top hit, so the ceiling was low. Not significant.' },
      { idea: 'Off-the-shelf rerankers', result: 'No gain', why: 'Matched the existing ranking. Fine-tuning on hard negatives is what made the reranker work.' },
      { idea: 'A learned query projection', result: 'MRR 0.287 → 0.220', why: 'Worse in every fold on held-out projects.' },
      { idea: 'One distilled reranker', result: 'File top-1 0.690 → 0.660', why: 'Better on validation, worse on Lite, so I kept the two adapters.' },
      { idea: 'A tiny browser reranker', result: '+0.5 points', why: 'Within noise, for a 23 MB download.' },
      { idea: 'A reranker that reads the whole report', result: '+1.3 points', why: 'Real but below the 2-point bar set in advance, so the site keeps the current adapter.' },
      { idea: 'Choosing the next step per bug', result: 'No gain', why: 'On a 47-bug pilot, reranking the top 50 every time already found everything the best per-bug choice would have.' },
      { idea: 'Reading the start and end of long texts', result: '+1 bug, −1 bug', why: 'Helped one bug on the projects it was designed on and lost one on the validation projects.' },
      { idea: 'Building the candidate list differently', result: 'No coverage gain', why: 'Full-report BM25, field fusion and following the names a report mentions added nothing on more than one project.' },
      { idea: 'Hyperparameter tuning', result: 'Within noise', why: 'Every LightGBM variant matched the defaults.' },
    ],
    broke: [
      { title: 'A corrupted embedding store', body: 'After an unrelated change, the hybrid baseline fell from 0.571 to 0.103, which couldn’t be a modeling effect. A batch containing the same key twice advanced the row counter by one but wrote two rows, so later batches overwrote other keys. I caught it because every rebuild prints the baseline beside the new model. I repaired the store from the first bad row, added a regression test and superseded the affected results.' },
      { title: 'A comparison I had to correct', body: 'My first fresh-2026 analysis showed Allfather significantly ahead of SweRank. An audit found that SweRank’s saved predictions weren’t being matched to functions the same way as Allfather’s. I rescored every system against the full list of declarations in each bug’s code, without consulting the answer key. The lead shrank to 0.7 points, with an interval from −2.7 to +4.0, so I withdrew the claim.' },
      { title: 'A leak-prone benchmark, by default', body: 'Searching at HEAD leaks the fix. Git-history features can leak too. Retrieval at the wrong commit is treated as a bug, history uses strict ancestors only and both boundaries have tests.' },
      { title: 'Rust tests polluting results', body: 'Rust keeps tests in the same file as code, so excluding test files wasn’t enough. Modules named tests or marked cfg(test) are now skipped by the parser.' },
      { title: 'A failed large-repository search', body: 'The site broke on big repositories once GitHub’s API limit was hit. The audit caught it. The loader now reads the commit and file list from the archive, with no API call.' },
    ],
  },

  khonsu: {
    how: [
      {
        title: 'Correcting my own first design',
        paragraphs: [
          'Before writing the code, I reviewed my first design as a hostile senior reviewer would. Several central claims didn’t survive. Copying a page-table file system isn’t O(1): it’s one heap allocation per file and one atomic increment per page. “Reset to genesis and replay” makes every seek O(N). And you can’t fork an in-flight coroutine or a live WebAssembly instance, so fork only works if all agent state is data.',
          'Those corrections became the architecture: state lives in a persistent tree where fork copies one handle, every step keeps its root so seek is O(1) and fork points are boundaries where no in-flight state exists.',
        ],
      },
      {
        title: 'Forking a running program',
        paragraphs: [
          'Recording forks an agent between model calls. To go further I built Lune, a small deterministic stack VM with its own language, whose whole state lives in the same Merkle store. You can fork it at any instruction. Both copies continue. Forking at random instructions must reproduce the uninterrupted run. One write after a fork must copy exactly one page. Both are property tests.',
        ],
      },
      {
        title: 'What the design costs',
        paragraphs: [
          'Nothing is free. Khonsu pays on the write path: path-copying about four interior nodes plus one 4 KiB page, around 1 to 2 µs, against under 300 ns for a page table. That trade makes fork, seek and snapshot retention free, which is what matters with thousands of speculative branches and every step retained.',
        ],
      },
    ],
    tables: [
      {
        title: 'The study, task by task',
        note: 'Each task was recorded once, re-run live twice, then replayed three times with Ollama stopped. A replay counts as identical when its code, summary and test outcome all equal the recording’s.',
        columns: ['Task', 'Recorded', 'Live 1', 'Live 2', 'Replays, model off'],
        rows: [
          ['fizzbuzz', 'fail', 'pass', 'fail', '3 / 3 identical'],
          ['palindrome', 'pass', 'pass', 'fail', '3 / 3 identical'],
          ['roman', 'fail', 'fail', 'fail', '3 / 3 identical'],
          ['anagrams', 'fail', 'fail', 'fail', '3 / 3 identical'],
          ['flatten', 'pass', 'fail', 'fail', '3 / 3 identical'],
          ['wordcount', 'fail', 'fail', 'fail', '3 / 3 identical'],
          ['brackets', 'pass', 'pass', 'fail', '3 / 3 identical'],
          ['intervals', 'fail', 'fail', 'pass', '3 / 3 identical'],
        ],
      },
      {
        title: 'Fork and first write, as state grows',
        note: 'Khonsu’s fork stays flat because it copies one handle. Page-table and deep-copy forks grow with state.',
        columns: ['State', 'Khonsu fork', 'Page-table fork', 'Deep copy', 'Khonsu first write'],
        rows: [
          ['1 MiB', '1.5 ns', '3.69 µs', '44.3 µs', '1.78 µs'],
          ['4 MiB', '1.3 ns', '6.66 µs', '189.5 µs', '1.16 µs'],
          ['16 MiB', '1.3 ns', '32.5 µs', '1.36 ms', '1.13 µs'],
          ['64 MiB', '1.3 ns', '134.2 µs', '8.54 ms', '1.95 µs'],
        ],
        highlight: 3,
      },
    ],
    rejectedTitle: 'Claims I rejected from my first design',
    rejectedIntro: 'The review of version one is part of the repository. These are the ideas that changed.',
    rejected: [
      { idea: '“Fork is O(1)” with copy-on-write tables', result: 'Actually O(pages)', why: 'Replaced with a persistent HAMT, where fork copies one root handle.' },
      { idea: 'Time travel by replaying from genesis', result: 'Seek was O(N)', why: 'Every step now keeps its state root, so seek is O(1).' },
      { idea: 'Forking in-flight agent state', result: 'Impossible', why: 'You can’t copy a live coroutine, so agents became reducers forked at step boundaries.' },
      { idea: 'Gas metering in a host loop', result: 'Doesn’t exist', why: 'JIT-compiled WebAssembly has no host loop to decorate.' },
      { idea: 'Threads on GitHub Pages', result: 'Blocked', why: 'Pages can’t set the isolation headers, so the build needs a single-threaded path.' },
    ],
    broke: [
      { title: 'A durability window of a few hundred microseconds', body: 'I held back the HTTP terminating chunk until the frame was on disk. Under CPU load, the kill -9 test showed an agent could still see an undurable response: the OpenAI SDK finishes on data: [DONE], just before that chunk. The terminal event itself is now held, while earlier chunks flow, so token latency doesn’t change.' },
      { title: 'A replay bug found by the study', body: 'Tools marked rerun returned fresh output, so pytest’s “passed in 0.03s” made 11 of 24 replays miss. Replay now returns the recorded result and reports any difference. The real-model study found this, not the unit tests.' },
      { title: 'A listener shutdown race', body: 'ThreadSanitizer caught it. Every suite now runs under ASan, UBSan and TSan on every push.' },
    ],
  },

  maat: {
    how: [
      {
        title: 'Settlement as an exact set',
        paragraphs: [
          'Daily payouts aren’t “everything before midnight”. The ledger closes a batch by claiming exactly the postings that exist at that instant, in the same transaction as the payout. The worker then pays through the bank and reconciles three ways: events against ledger batches, payouts against ledger entries and the bank’s statement against clearing accounts. Any disagreement is stored, alerted and shown in the console.',
          'Refunds use the same care. A refund reserves its amount on the payment’s own row, so ten at once can’t return more than was paid. The fee comes back computed on the running total, so any series of partial refunds returns exactly the original fee.',
        ],
      },
      {
        title: 'Approval bound to one transaction',
        paragraphs: [
          'Being signed in lets a device look, not spend. Entering a PIN buys a two-minute token that names one idempotency key. The payment service refuses money that moves under any other. That design was cheap only because the key already existed before the first attempt. A changed PIN can’t spend for 24 hours, so a leaked password can’t replace it.',
        ],
      },
      {
        title: 'Fraud checks that can’t block payments',
        paragraphs: [
          'A Python risk service scores payments in real time, trained on 239,113 simulated payments with a split by time, so it’s only tested on the future. The engineering is the point: one function computes features for training and serving to prevent skew, a payment is shown not to appear in its own features and a shadow mode reports without acting. On simulated data it caught 97.3% of fraud at 0.09% false positives.',
        ],
      },
      {
        title: 'Running it for almost nothing',
        paragraphs: [
          'The public demo is one small VM that stops when idle. A Cloudflare Worker serves the site while it sleeps and shows a “Wake up the wallet” button, which starts the VM and opens the wallet when the payment service itself reports ready, about 90 seconds later. Only a person pressing that button wakes it. Crawlers can’t.',
        ],
      },
    ],
    tables: [
      {
        title: 'How each dependency fails',
        columns: ['What fails', 'What happens', 'Why'],
        rows: [
          ['Ledger', 'Fail fast, recovery finishes in-flight payments', 'Money can’t move without it'],
          ['Kafka', 'Payments continue, events wait in the outbox', 'Nothing on the request path writes to Kafka'],
          ['DynamoDB', 'New payments refused', 'A retry could charge twice'],
          ['Redis', 'QR codes stop, everything else works', 'Only QR codes live there'],
          ['Bank', 'Top-ups and payouts wait', 'The bank is idempotent on Maat’s id'],
          ['Risk service', 'Proceeds after 80 ms', 'Fraud can be reversed'],
        ],
      },
      {
        title: 'How it’s tested',
        columns: ['Level', 'What it does'],
        rows: [
          ['Property tests', 'Random operations compared with a reference model'],
          ['Concurrency tests', '1,000 debits on ¥300; capture, void and expiry racing one hold'],
          ['Fault tests', 'The ledger connection cut at each step of a payment'],
          ['Edge probes', '133 attempts to bypass auth, edit tokens or replay requests'],
          ['Browser tests', 'About 400 checks in three engines, as desktop, phones and tablet'],
          ['Load and chaos', 'Services killed and frozen, then every intent verified'],
        ],
      },
    ],
    rejectedTitle: 'Decisions that changed',
    rejectedIntro: 'The design was written before the code. Building it changed these.',
    rejected: [
      { idea: 'Consume QR codes by deleting from Redis', result: 'Replaced', why: 'A crash after the delete spent the code with nothing to show. A unique key on the payment now spends it.' },
      { idea: 'A shared operator secret', result: 'Replaced', why: 'Operators became accounts with a second factor and an audit trail.' },
      { idea: 'Publishing service ports locally', result: 'Removed', why: 'It left a way around every edge check on the stack people actually run.' },
      { idea: 'A leader for the outbox relay', result: 'Not needed', why: 'Locking the rows being published gives real mutual exclusion.' },
      { idea: 'Guest wallets', result: 'Removed', why: 'Whoever held the phone held the money.' },
    ],
    broke: [
      { title: 'Twenty refunds through a limit of five', body: 'The limit was checked under a lock, but each request still read the account as it stood when its own transaction began. In TiDB, holding a lock doesn’t mean seeing what the last holder wrote. Every sequential test had passed. The read became a locking read.' },
      { title: 'A request paid eight times by eight taps', body: 'Checking that a request was unpaid and paying it were two steps. The transfer now takes the request in the same transaction: one statement moves it from waiting to paying. Only one can.' },
      { title: 'A request refused as a duplicate of itself', body: 'A slow first attempt did write its claim, then the client library’s own retry found “someone else’s” claim. A claim now carries a token chosen before the first attempt.' },
      { title: 'The same cold-start bug three times', body: 'gRPC, Redis and DynamoDB each opened their connection lazily, inside a tight deadline, so the first request after a deploy failed. Connections now open at startup. A throwaway round trip runs before the service reports ready.' },
      { title: 'Money arrived and the wallet didn’t notice', body: 'My first real user reported it. Every test reloaded the page before checking. Polling fixed it badly. Now the service keeps a stream open and says one word, “changed”. The wallet reads its balance the usual way, so a lost message can’t show a wrong number.' },
      { title: 'A test that never ran', body: 'A Kotlin test written as an expression returns a value. JUnit silently skips those. The suite stayed green with its most important property test missing. I noticed because the summary was one class short.' },
      { title: 'A deploy that changed nothing', body: 'New proxy configuration was copied to the server, but nothing restarts a container when a mounted file changes. The browser test runs against the live site after every deploy. That test caught it.' },
    ],
  },
};
