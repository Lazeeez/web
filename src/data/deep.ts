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
          'When I benchmarked five other libraries on four more datasets, Epzero’s 8-bit mode came second on all four. Glass, from Zilliz, led by 1.5 to 2.1×. I assumed it had better memory tricks, so I read its search loop. It didn’t. Its prefetching ended up close to mine. The real differences were elsewhere.',
          'First, Glass re-scored 15 candidates with full vectors, while Epzero re-scored the whole beam: at ef 400 on GIST, that was 400 extra reads of a 3.8 KB vector per query. Re-scoring only 2 × k gave the same recall. Second, its distances were integer arithmetic. Once 8-bit codes shrink a node, arithmetic becomes visible again, so I rounded each query’s weights to integers once per query, which lets one VNNI vpdpbusd instruction multiply and add 32 or 64 dimensions at a time.',
          'Together that made Epzero 1.95× faster on GIST. Back on the server, it went from 1.5× behind Glass to 1.08× ahead. The original thesis needed a footnote: vector search is a memory problem until you shrink the bytes. Then instruction counts matter again.',
          'Later rounds widened the lead. Long embeddings now walk the graph on their top principal directions, every node reconnects in a second build pass and memory prefetching is timed per CPU. On three CPUs Epzero now serves 1.3–4.2× Glass’s queries per second at equal recall.',
        ],
      },
      {
        title: 'It configures itself',
        paragraphs: [
          'Tuning an approximate index usually means sweeping knobs by hand. Calling epzero.build(vectors) does it from the data and the machine: it chooses 8-bit compression, whether to walk on principal directions, the build passes, the re-rank and the beam width that reaches a recall target. It calibrates on rows held out of the graph, because rows already in it made GloVe look like 0.95 recall when it was 0.87.',
          'It saves every choice with its reason inside the index. Any of them can be overridden. On two CPUs it matched hand-tuned settings and held recall 0.949–0.957 against a 0.95 target. After the build, health() reports growth, deletes and drift in the 8-bit codes. Its recalibrate() and requantize() methods fix them in place.',
          'Since 1.2 it also looks after itself. auto_maintain() runs only the repairs health() calls for. A query that falls outside the learned directions switches to an exact full-dimension walk on its own, using a projection the search already computes.',
        ],
      },
      {
        title: 'Correcting my own lead',
        paragraphs: [
          'Glass has two modes. My harness ran only its 8-bit walk, but its best results in VIBE come from a 4-bit walk with a 16-bit re-rank. Once round 14 ran both, the lead held on the classic benchmarks, on text-to-image search and at recall 0.98–0.99 on most text embeddings. At recall 0.90–0.95 on most text embeddings and at 100 neighbors, Glass’s 4-bit walk is faster, by up to 2× on arXiv. My earlier ratios on text embeddings had overstated the lead, so the scoreboard now ranks both modes.',
          'That gap is what 1.1 went after. Rotating the principal directions made 4-bit walks 1.03–1.17× faster on the four datasets that walk on them. It also let GIST1M reach recall 0.97, where plain 4-bit codes stopped at 0.93. On GooAQ, 4-bit codes on every dimension moved Epzero from 0.65× of Glass’s 4-bit walk to 0.92×.',
        ],
      },
      {
        title: 'Epzero Pro and a new 4-bit code',
        paragraphs: [
          'Epzero Pro is the commercial edition. Its core is SAH-SQ4, a 4-bit quantization I designed. It projects vectors onto a subspace chosen from both the data and a sample of queries, so text queries searching image vectors keep the directions they need. A randomized Hadamard rotation, folded into the codes ahead of time, then gives every coordinate the same variance at no cost per query.',
          'In its first server runs, against Epzero 1.0 at recall 0.95, it served 1.06–1.20× the queries per second on four text-embedding sets and 1.61–1.89× on two text-to-image sets. It was even on ImageNet-ALIGN and slower on DBpedia, GIST1M and ImageNet-CLIP, so Pro 1.3 sends data with a flat spectrum to 8-bit codes and can time both widths on a sample before it builds. Its server runs are pending. The method is written up as a paper draft.',
        ],
      },
      {
        title: 'The benchmark that flattered me',
        paragraphs: [
          'My first comparison said Epzero served 1.46× hnswlib’s throughput. On a dedicated server with the clock fixed and search pinned to one socket, it was 1.08×. The difference was huge pages: on my laptop they’re opt-in, Epzero asked for them and the other libraries didn’t. Both numbers are real, but the like-for-like comparison is on equal pages, so that’s the one I lead with.',
          'All benchmarks now run from one process, in interleaved rounds, on a Slurm-exclusive node where repeated runs agree within 0.5%. Search changes are measured on an identical saved graph, so recall is identical by construction.',
        ],
      },
      {
        title: 'On someone else’s benchmark',
        paragraphs: [
          'My own comparisons run my harness, so I also ran Epzero through VIBE, a public benchmark for modern embeddings, with VIBE’s own runner, containers and parameter sweeps. Against 11 methods on the same dedicated Xeon nodes, Epzero ranked first on LAION at every recall level and first on ImageNet-CLIP at 0.99 recall. It was within 13% of the leader on AG News.',
          'VIBE asks for 100 neighbors instead of 10. That exposed a limit. Epzero re-ranked at most 300 candidates with full vectors, which capped recall on GIST1M at 0.91. Raising the cap to match the search width took it to 0.995, so the build now does that by default.',
          'I write down what each change should do before it runs. Two rules for how many principal directions to search on failed those tests on datasets they weren’t fitted on, so the automatic build kept its original rule. Both runs are logged with the losses.',
        ],
      },
      {
        title: 'Research: does the index matter over time?',
        paragraphs: [
          'Epzero also anchors a research study that compares several indexes, including FAISS, hnswlib and DiskANN. Its manuscript targets the SIGIR 2027 reproducibility track.LongEval evaluates retrieval over successive snapshots of a growing collection, but its dense baselines use exact search. Real deployments run an approximate index that’s built once and updated in place. I measured whether conclusions drawn with exact search still hold, on three snapshots of up to 1.66 million documents, comparing Epzero, FAISS HNSW and FAISS IVF with exact search under a protocol frozen before any test query ran.',
          'So far the answer is mostly yes. The approximate-minus-exact nDCG@10 gap stays below 0.012 at every snapshot. An index maintained in place is bit-identical to a rebuild from the same history in all 27 comparisons. For Epzero the change over time was inconclusive, because its calibration never widened the search while recall drifted from 94.5% to 93.5%. I reran the whole frozen protocol on Epzero 1.0.1: 99.5% of the rankings were identical and no conclusion changed.',
          'The finding I didn’t expect: HNSW misses documents inserted later 1.5 to 1.6 times as often as older ones at the same exact rank. Building all 1.66 million documents in reversed arrival order brings that ratio for the latest arrivals from 1.60–1.75 down to 0.97–0.98, so it’s an insertion-order effect. Reordering doesn’t fix effectiveness, though. A wider search does: at about 98% recall the gap falls to 0.002–0.003, at about 9 ms per query.',
          'That effect became a second paper, in draft, on how incrementally built graph indexes treat their newest vectors across three HNSW and two Vamana implementations.',
        ],
      },
    ],
    tables: [
      {
        title: 'Where the 31% came from',
        note: 'QPS on SIFT1M, one thread, development laptop. Median of 7 interleaved runs on the same graph, recall 0.9744 at every step. The lock-free and visited-tag steps are within the 3% noise floor.',
        columns: ['Change', 'QPS', 'Against baseline'],
        rows: [
          ['Baseline', '7,706', ''],
          ['Lock-free reads', '7,879', '+2%'],
          ['Batched prefetch', '9,052', '+17%'],
          ['2 MiB huge pages', '10,189', '+32%'],
          ['8-bit visited tags', '10,069', '+31%'],
        ],
      },
      {
        title: 'Against Glass on three CPUs',
        note: 'QPS as a multiple of Glass’s 8-bit walk at equal recall, one search thread, median of three interleaved rounds. Gold 6226 and Threadripper use epzero.build with no settings; EPYC uses hand-tuned settings.',
        columns: ['Dataset', 'Recall', 'Xeon Gold 6226', 'Threadripper 9985WX', 'EPYC 7513'],
        rows: [
          ['GIST1M, 960-D', '0.90 / 0.95', '2.97× / 4.12×', '2.23× / 3.02×', '3.01× / 4.16×'],
          ['DBpedia OpenAI, 1,536-D', '0.90 / 0.95 / 0.98', '1.59× / 1.82× / 2.28×', '1.94× / 2.21× / 2.68×', '1.80× / 1.98× / 2.41×'],
          ['DEEP10M, 96-D', '0.90 / 0.95 / 0.98', '1.40× / 1.32× / 1.39×', '1.31× / 1.29× / 1.44×', '1.42× / 1.38× / 1.51×'],
          ['GloVe-100', '0.80 / 0.90 / 0.93', '0.97× / 1.08× / 1.16×', '1.29× / 1.43× / 1.52×', '1.08× / 1.25× / 1.34×'],
        ],
      },
      {
        title: 'Against Glass at its best',
        note: 'Round 14 on a Xeon Gold 6226: epzero.build’s 8-bit path against the faster of Glass’s 8-bit and 4-bit walks. QPS as a multiple of Glass’s at recall 0.90 / 0.95 / 0.99. “Only”: Epzero reaches that recall and Glass doesn’t. “None”: neither does.',
        columns: ['Dataset', '10 neighbors', '100 neighbors'],
        rows: [
          ['GIST1M, 960-D', '3.07× / 3.91× / only', '1.45× / 1.93× / only'],
          ['DEEP10M, 96-D', '1.45× / 1.38× / 1.57×', '1.22× / 1.18× / 1.19×'],
          ['DBpedia OpenAI, 1,536-D', '1.04× / 1.17× / 1.64×', '0.90× / 0.82× / 0.95×'],
          ['AG News, mxbai, 1,024-D', '0.89× / 0.95× / 1.26×', '0.83× / 0.66× / 0.79×'],
          ['arXiv, Nomic, 768-D', '0.77× / 0.84× / 1.11×', '0.63× / 0.51× / 0.70×'],
          ['GooAQ, DistilRoBERTa, 768-D', '0.67× / 0.64× / 0.66×', '0.66× / 0.66× / 0.68×'],
          ['ImageNet, CLIP, 512-D', '0.78× / 0.98× / 1.48×', '0.76× / 0.81× / 1.04×'],
          ['LAION, CLIP, 512-D (text queries)', '2.43× / only / none', '1.19× / only / none'],
          ['ImageNet, ALIGN, 640-D (text queries)', '1.80× / only / none', '1.10× / 1.31× / none'],
        ],
      },
      {
        title: 'Epzero Pro’s SAH-SQ4 against Epzero 1.0',
        note: 'An early SAH-SQ4 build with 16-bit re-ranking against Epzero 1.0’s automatic configuration, Xeon Gold 6226, 10 neighbors. QPS as a multiple at recall 0.95.',
        columns: ['Dataset', 'Queries', 'SAH-SQ4 / Epzero 1.0'],
        rows: [
          ['LAION, CLIP', 'Text against images', '1.89×'],
          ['COCO, Nomic', 'Text against images', '1.61×'],
          ['Yahoo, MiniLM', 'Like the data', '1.20×'],
          ['GooAQ, DistilRoBERTa', 'Like the data', '1.20×'],
          ['arXiv, Nomic', 'Like the data', '1.13×'],
          ['AG News, mxbai', 'Like the data', '1.06×'],
          ['ImageNet, ALIGN', 'Text against images', '0.98×'],
          ['GIST1M', 'Like the data', '0.83×'],
          ['DBpedia OpenAI', 'Like the data', '0.67×'],
          ['ImageNet, CLIP', 'Like the data', '0.38×'],
        ],
        highlight: 0,
      },
      {
        title: 'VIBE: 11 methods, 100 neighbors per query',
        note: 'VIBE’s own runner, containers and parameter sweeps on dedicated Xeon Gold 6226 nodes, with the released Epzero 0.5.0 and single-threaded builds. Rank by the best queries per second at each recall level.',
        columns: ['Dataset', 'Recall ≥ 0.90', 'Recall ≥ 0.95', 'Recall ≥ 0.99'],
        rows: [
          ['LAION, CLIP, 512-D', '1st (2,945 QPS)', '1st (2,130 QPS)', '1st (902 QPS)'],
          ['ImageNet, CLIP, 512-D (text queries)', '3rd (0.69× the leader)', '2nd (0.80× Glass)', '1st (4,115 QPS)'],
          ['AG News, mxbai, 1,024-D', '3rd (0.87× Glass)', '4th (0.93× the leader)', 'Not reached (0.988)'],
        ],
        highlight: 0,
      },
      {
        title: 'What huge pages did to the comparison',
        columns: ['Setup, equal recall', 'vs hnswlib', 'vs FAISS'],
        rows: [
          ['Laptop: only Epzero requests huge pages', '1.44–1.55×', '1.39–1.55×'],
          ['Laptop: no library on huge pages', '1.18–1.25×', '1.21–1.35×'],
          ['Server: huge pages for every program', '1.06–1.08×', '1.12–1.18×'],
        ],
        highlight: 2,
      },
    ],
    rejectedTitle: 'Measured and removed',
    rejectedIntro: 'A change stayed only if an interleaved A/B test showed a gain beyond the 3% noise floor. These sounded right and didn’t.',
    rejected: [
      { idea: 'BFS graph reordering', result: '0%', why: 'Records are 704 bytes, so neighbors never share a cache line. A query’s nodes don’t fit in L3 in any order.' },
      { idea: 'Exact early abandoning', result: '−10%', why: 'The horizontal sum at each checkpoint breaks the FMA pipeline. The prefetcher already fetched what it would skip.' },
      { idea: 'LTO and PGO', result: '±2%', why: 'Better branch layout doesn’t shorten DRAM latency.' },
      { idea: 'Walking 4–8 queries side by side', result: '0 to −39%', why: 'Prefetching already kept the miss buffers full. The working sets evicted each other.' },
      { idea: 'RaBitQ neighbor codes', result: 'Skips 60%, ~1.0× speed', why: 'A 1-bit estimate costs about what it saves once an exact distance is ~30 instructions.' },
      { idea: 'AVX2 kernels by default on the older Xeon', result: '1 of 4 datasets', why: 'Faster only on Yandex. As fast or slower on AG News, arXiv and LAION, so the default stays.' },
      { idea: 'Searching on more principal directions', result: 'Failed its test', why: 'Predicted in advance, then wrong: DBpedia’s best was 512 directions rather than 384. GIST1M lost 3–13% at 10 neighbors.' },
      { idea: 'A 90%-of-variance rule for 100 neighbors', result: '2 of 4 fresh datasets', why: 'It had to win on at least three datasets it wasn’t fitted on. Yahoo lost two thirds of its speed.' },
      { idea: '16-bit full vectors by default', result: 'Recall up to −0.006', why: 'They save up to half the memory, but at 10 neighbors close text embeddings swap places. They stay opt-in.' },
      { idea: 'Rotating 8-bit walks too', result: '0.81–1.01×', why: 'Rotation fixes 4-bit codes, but 8-bit codes have almost no error to fix. GIST1M lost 19% at recall 0.98.' },
      { idea: 'Each node’s full norm in the walk', result: 'Recall 0.938 → 0.715', why: 'It lifted text-to-image recall on COCO from 0.06 to 0.37 but broke AG News, where neighbors from the data’s own distribution rank better without it.' },
    ],
    broke: [
      { title: 'A retried write applied twice', body: 'When a write timed out, the router sent it again. But a timeout doesn’t mean failure: on a lossy link the primary had often applied it and only the reply was lost. A key went 4 → 2 → 4 with nobody writing 4 twice. The router now retries only writes it knows weren’t applied. Anything else comes back as outcome unknown.' },
      { title: 'A replica that served stale reads forever', body: 'If a forward was lost, the primary marked the replica out of sync, but the replica never heard. It kept answering reads. The router now reads a replica only when the primary agrees it’s in sync. It also re-assigns the replica so it can catch up.' },
      { title: 'Recall capped at 0.93 on OpenAI embeddings', body: 'The integer kernel rounds weights on one scale. A few outlier dimensions made a query’s largest weight about 300× its median, so nearly everything else rounded to 0 or ±1. Keeping up to 8 of the largest weights exact in float fixed it, applied only to queries that need it.' },
      { title: 'A recall guard that reacted to noise', body: 'An early version widened the beam whenever the confidence bound fell short, which reacted to small samples rather than recall and over-provisioned. The rule became asymmetric: widen on measured shortfall, narrow only on confident surplus.' },
      { title: 'Four crash bugs in the loaders', body: 'libFuzzer found them in the code that parses untrusted index files. All are fixed and kept as regression cases. Fuzzing runs in CI.' },
      { title: 'A walk that failed text-to-image search', body: 'On COCO, where text queries search image vectors, walking on the data’s principal directions reached recall 0.06 at ef 100. With check_walk on, the build times that walk against a full one whenever sample queries look unlike the data. COCO then reaches recall 0.996.' },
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
        title: 'On bugs fixed since mid-October',
        note: 'A nightly job scores bugs that popular projects fixed that week, in six languages. Nothing is tuned on them. Bugs fixed up to 7 December 2026.',
        columns: ['Bugs', 'Count', 'Function in top 10', 'File in top 10'],
        rows: [
          ['All, from 46 projects', '1,534', '70.6%', '88.7%'],
          ['Projects the rankers never trained on', '804', '72.0%', '87.6%'],
          ['Projects the rankers trained on', '730', '69.0%', '89.9%'],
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
