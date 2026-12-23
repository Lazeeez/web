// Interactive architecture walkthroughs. Each scenario is a request moving through the real
// system, one explained step at a time.

export interface FlowNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  tone?: 'hot' | 'store';
  info: string;
}

export interface FlowStep {
  from: string;
  to: string;
  title: string;
  body: string;
  fail?: boolean;
}

export interface Flow {
  width: number;
  height: number;
  zones: { label: string; x: number; y: number; w: number; h: number }[];
  nodes: FlowNode[];
  links: [string, string][];
  scenarios: { name: string; intro: string; steps: FlowStep[] }[];
}


// Two groups of three nodes, read across the top and back along the bottom.
// The pathway and the step list come from the same ordered stages.
type Stage = [label: string, sub: string, explanation: string];
function sequence(
  phases: [string, string], name: string, intro: string,
  stages: [Stage, Stage, Stage, Stage, Stage, Stage],
): Flow {
  const links: Flow['links'] = stages.slice(1).map((_, i) => [String(i), String(i + 1)]);
  return {
    width: 880, height: 400,
    zones: phases.map((label, i) => ({ label, x: 12, y: 14 + 204 * i, w: 856, h: 168 })),
    nodes: stages.map(([label, sub, info], i) => ({
      id: String(i), label, sub, info,
      x: 40 + (i < 3 ? i : 5 - i) * 294, y: i < 3 ? 60 : 264, w: 212, h: 78,
      tone: i === 0 || i === 5 ? 'store' : i === 3 ? 'hot' : undefined,
    })),
    links,
    scenarios: [{ name, intro, steps: links.map(([from, to], i) => ({
      from, to, title: stages[i + 1][0], body: stages[i + 1][2],
    })) }],
  };
}

export const flows: Record<string, Flow> = {
  kairo: sequence(
    ['Build a private knowledge base', 'Answer a question locally'], 'Search a meeting',
    'Follow a meeting from audio capture to an answer on a Windows laptop.',
    [
      ['Audio inputs', 'WASAPI + microphone', 'System audio and microphone input travel on separate channels so the transcript can distinguish the user from the meeting.'],
      ['Transcribe speech', 'Silero + Whisper', 'Voice activity detection separates speech from pauses. Whisper transcribes each utterance on the device.'],
      ['Index the transcript', 'Multilingual E5', 'The user chooses which meetings to index. I split the transcript into chunks and encode them as 384-dimensional vectors.'],
      ['Find passages', 'Epzero + BM25', 'A question triggers semantic and keyword search. Combining ranks lets an exact identifier and a paraphrase both contribute.'],
      ['Generate locally', 'ONNX Runtime · DirectML', 'Kairo sends the question and matching passages to the resident model. Only one language model occupies GPU memory at a time.'],
      ['Stream the answer', 'Named pipe · WPF', 'The command bar displays tokens as they arrive. Cancelling the request interrupts generation, and the idle watchdog can reclaim GPU memory later.'],
    ],
  ),
  'epzero-pro': sequence(
    ['Prepare the index', 'Search a changing collection'], 'Search a mapped index',
    'Follow a query over an index that has received updates since its last build.',
    [
      ['Input vectors', 'Embedding collection', 'The distribution of the input affects how much information a shorter code can retain.'],
      ['Choose an encoding', '4-bit planner', 'Pro 1.5 can select a projected code or a full-dimensional transform before building the index.'],
      ['Map the base', 'Immutable files', 'The operating system pages in stored data as needed. The original files are left intact while the application accepts updates.'],
      ['Apply live changes', 'Writable overlay', 'The overlay records insertions, replacements and deletions that have arrived since the base was mapped.'],
      ['Merge candidates', 'Base + overlay', 'The search checks both sources and respects updates so a stale base record cannot override its replacement.'],
      ['Return neighbors', 'Ranked results', 'The application sees the current results through the overlay. A reader that opened only the base would miss the pending changes.'],
    ],
  ),
  cali: sequence(
    ['Discover a possible regression', 'Confirm it on fresh trials'], 'Test a model change',
    'Follow a candidate tool-call regression through the evaluation harness.',
    [
      ['Tool contract', 'Expected action', 'An incident policy specifies the required tool call, permitted severity and forbidden actions.'],
      ['Vary the input', 'Coverage-guided search', 'The search changes a prompt, tool return or budget constraint, then records which parts of the contract it exercised.'],
      ['Compare actions', 'Baseline and candidate', 'Both models see the same task. A valid tool call with the wrong severity can fail even when the JSON is well formed.'],
      ['Repeat the test', 'Fresh paired trials', 'After grouping duplicates, the harness draws new responses from both models. Trials used to discover a failure stay out of confirmation.'],
      ['Check the evidence', 'Exact McNemar test', 'The test weighs failures introduced by the candidate against failures it fixed. The harness adjusts for testing multiple cases.'],
      ['Record the outcome', 'Report and replay data', 'The report keeps candidate failures separate from confirmed regressions and records the cost of each search method.'],
    ],
  ),
  maat: {
    width: 880,
    height: 430,
    zones: [
      { label: 'Outside', x: 10, y: 130, w: 130, h: 120 },
      { label: 'Request path', x: 160, y: 130, w: 500, h: 120 },
      { label: 'Fast paths', x: 160, y: 14, w: 300, h: 100 },
      { label: 'The money', x: 480, y: 14, w: 180, h: 100 },
      { label: 'After the request', x: 160, y: 266, w: 500, h: 150 },
      { label: 'Simulated', x: 680, y: 266, w: 190, h: 150 },
    ],
    nodes: [
      { id: 'wallet', x: 22, y: 160, w: 106, h: 70, label: 'Wallet', sub: 'phone or till', info: 'The client chooses an idempotency key when it shows “Pay ¥1,200”, before the first attempt. A double-tap or a retry sends the same key, so it can only ever be one payment.' },
      { id: 'edge', x: 172, y: 160, w: 120, h: 70, label: 'Envoy edge', sub: 'identity', info: 'The only way in. It verifies RS256 tokens and HMAC-signed shop requests, strips any identity a client claims and applies rate limits. No service publishes its own port.' },
      { id: 'pay', x: 330, y: 160, w: 150, h: 70, label: 'Payment service', sub: 'Java', tone: 'hot', info: 'Owns the life of every payment. It writes down what it’s about to ask the ledger before asking, so a crash or a lost answer leaves a record a recovery job can finish.' },
      { id: 'ledger', x: 520, y: 160, w: 128, h: 70, label: 'Ledger', sub: 'Kotlin, mTLS gRPC', info: 'The only place a balance exists. It makes no outbound calls. Its database user can’t update or delete history. Every entry’s debits must equal its credits.' },
      { id: 'dyn', x: 172, y: 40, w: 130, h: 62, label: 'DynamoDB', sub: 'idempotency keys', tone: 'store', info: 'One record per client request, with the stored answer. Conditional writes make a retry recognizable. If this store is down, payments stop, because a retry could charge twice.' },
      { id: 'redis', x: 318, y: 40, w: 130, h: 62, label: 'Redis', sub: 'QR codes, 5 min', tone: 'store', info: 'Holds QR codes while they’re valid. It’s only a fast path: the code is really spent by a unique key in TiDB, not by deleting it here.' },
      { id: 'tidb', x: 492, y: 40, w: 156, h: 62, label: 'TiDB', sub: 'ledger, payments', tone: 'store', info: 'Everything that must be right. Each service has its own schema and database user. Unique keys and conditional updates here are what make the system correct.' },
      { id: 'relay', x: 172, y: 296, w: 130, h: 62, label: 'Outbox relay', sub: 'row → event', info: 'Events are written in the same transaction as the change they describe, then published afterwards. There’s no moment when a payment is captured and its event doesn’t exist.' },
      { id: 'kafka', x: 330, y: 296, w: 130, h: 62, label: 'Kafka', sub: 'events', tone: 'store', info: 'Everything downstream learns of changes here. A payment never waits for it. If Kafka freezes, payments keep succeeding and events queue in the outbox.' },
      { id: 'settle', x: 490, y: 296, w: 158, h: 62, label: 'Settlement', sub: 'daily payouts', info: 'Pays merchants their net and reconciles three ways: events against ledger batches, payouts against entries and the bank statement against clearing accounts.' },
      { id: 'bank', x: 700, y: 296, w: 150, h: 62, label: 'Bank stub', sub: 'scripted failures', info: 'A simulated bank with scripted latency, errors and timeouts, so failure paths can be tested on demand. All money in Maat is play money.' },
    ],
    links: [['wallet', 'edge'], ['edge', 'pay'], ['pay', 'ledger'], ['pay', 'dyn'], ['pay', 'redis'], ['ledger', 'tidb'], ['pay', 'relay'], ['relay', 'kafka'], ['kafka', 'settle'], ['settle', 'ledger'], ['settle', 'bank']],
    scenarios: [
      {
        name: 'A normal payment',
        intro: 'You scan a shop’s code and press Pay. Here’s everything that happens in about 44 ms.',
        steps: [
          { from: 'wallet', to: 'edge', title: 'The wallet picks a key first', body: 'Before the first attempt, the wallet chooses an idempotency key for this payment. It sends the request with your PIN approval, bound to that one key.' },
          { from: 'edge', to: 'pay', title: 'The edge decides who you are', body: 'Envoy verifies your signed token, throws away any identity headers you claimed and sets its own. The service behind it trusts only that.' },
          { from: 'pay', to: 'dyn', title: 'Claim the key', body: 'A conditional write records this request. If the same key arrives again, the service finds this record and returns the original answer.' },
          { from: 'pay', to: 'tidb', title: 'Spend the QR code', body: 'Inserting the payment under a unique key on the QR code is what spends it. A second attempt on the same code fails on the key, so a cache can’t be wrong here.' },
          { from: 'pay', to: 'ledger', title: 'Reserve the money', body: 'The payment records AUTHORIZING, then asks the ledger to hold the amount. One conditional UPDATE does it. The row count is the verdict.' },
          { from: 'ledger', to: 'tidb', title: 'Write balanced postings', body: 'On capture, ¥1,200 leaves the wallet, ¥1,164 is owed to the shop and ¥36 is fee revenue. Debits equal credits. The journal is append-only.' },
          { from: 'pay', to: 'relay', title: 'State and event are one write', body: 'The result and a PaymentCaptured event are written in one transaction. The customer gets their answer now. Nothing has touched Kafka yet.' },
          { from: 'relay', to: 'kafka', title: 'Publish afterwards', body: 'A relay publishes the event later, carrying the original trace with it, so one payment is one trace from the edge to settlement.' },
          { from: 'kafka', to: 'settle', title: 'Settle at the end of the day', body: 'The settlement worker consumes the event. At payout, the ledger claims an exact set of postings. Three independent records must agree.' },
        ],
      },
      {
        name: 'The ledger’s answer is lost',
        intro: 'This is the case the whole design is built around: the money may or may not have moved and nobody knows which.',
        steps: [
          { from: 'pay', to: 'tidb', title: 'Write down the intent', body: 'The payment records CAPTURING before asking the ledger. This write-ahead state is what makes the next steps safe.' },
          { from: 'pay', to: 'ledger', title: 'Ask the ledger to capture', body: 'The request carries a key derived from the payment’s id, such as capture:{id}.' },
          { from: 'ledger', to: 'pay', title: 'The answer never arrives', body: 'The ledger did the work and committed it, but the response is lost on the network. The payment service sees a timeout.', fail: true },
          { from: 'edge', to: 'wallet', title: 'The API doesn’t guess', body: 'It answers 202 Accepted: “we don’t know yet”. Claiming success or failure here is how real systems lose money.' },
          { from: 'pay', to: 'ledger', title: 'Recovery re-drives the call', body: 'Every few seconds a recovery job finds work stuck in a write-ahead state and repeats the call with the same key.' },
          { from: 'ledger', to: 'pay', title: 'The ledger recognizes the repeat', body: 'A unique index finds the existing entry, so it returns what it already did instead of doing it again. The money moved exactly once.' },
          { from: 'pay', to: 'relay', title: 'Finish normally', body: 'The payment completes. After two ledger crashes, 4,005 operations still had unknown outcomes at the end of the test. Replaying the original keys resolved each one.' },
        ],
      },
      {
        name: 'A client retries',
        intro: 'Your connection drops after you press Pay, so the wallet tries again. The customer must not be charged twice.',
        steps: [
          { from: 'wallet', to: 'edge', title: 'The same request, again', body: 'The wallet resends with the same idempotency key. It doesn’t know the first attempt worked.' },
          { from: 'edge', to: 'pay', title: 'Through the edge as usual', body: 'Nothing about the retry is special at this point.' },
          { from: 'pay', to: 'dyn', title: 'The key is already claimed', body: 'The conditional write fails, because this key has a stored answer.' },
          { from: 'dyn', to: 'wallet', title: 'Same answer, no money moved', body: 'The original result is returned and the ledger is never called. I planted a bug that ignored these keys to prove the audit catches it: 200 of 200 wallets came out wrong.' },
        ],
      },
      {
        name: 'Kafka freezes',
        intro: 'A dependency goes down. Each one has a decided failure mode. This one shouldn’t affect customers at all.',
        steps: [
          { from: 'wallet', to: 'pay', title: 'Payments keep arriving', body: 'Nothing on the request path writes to Kafka, so customers can’t tell anything is wrong.' },
          { from: 'pay', to: 'ledger', title: 'Money still moves', body: 'The payment completes as normal. In the Kafka-frozen run, no request failed and p99 was 80 ms.' },
          { from: 'pay', to: 'relay', title: 'Events wait in the outbox', body: 'Each event is safely in the database, in the same transaction as its payment. The alert watches how old the oldest unpublished event is.' },
          { from: 'relay', to: 'kafka', title: 'The relay can’t publish', body: 'Publishing fails and the rows stay put. Nothing is lost, because nothing has left the database.', fail: true },
          { from: 'relay', to: 'kafka', title: 'Kafka returns', body: 'The relay drains the backlog in order. Settlement catches up and the audit passes.' },
        ],
      },
    ],
  },

  epzero: {
    width: 880,
    height: 400,
    zones: [
      { label: 'Cluster', x: 10, y: 14, w: 440, h: 372 },
      { label: 'Inside one engine', x: 470, y: 14, w: 400, h: 372 },
    ],
    nodes: [
      { id: 'client', x: 24, y: 160, w: 100, h: 66, label: 'Client', sub: 'HTTP or gRPC', info: 'Applications send vectors to search or store. Each search can choose strong or eventual consistency.' },
      { id: 'router', x: 160, y: 160, w: 110, h: 66, label: 'Go router', sub: 'shards, failover', info: 'Owns the shard map, health-checks nodes, hashes writes to a primary, fans searches out with hedging and merges top-k results.' },
      { id: 'primary', x: 306, y: 70, w: 126, h: 66, label: 'Primary', sub: 'C++ node', tone: 'hot', info: 'Takes all writes for a shard. A write goes to its log, then its in-sync replica, before it’s acknowledged. An epoch fences any stale writer.' },
      { id: 'replica', x: 306, y: 250, w: 126, h: 66, label: 'Replica', sub: 'C++ node', info: 'A second copy on another node. It answers reads only while both copies report it’s in sync and is promoted if the primary dies.' },
      { id: 'wal', x: 490, y: 44, w: 160, h: 62, label: 'Write-ahead log', sub: 'CRC32C frames', tone: 'store', info: 'Group-committed, checksummed records and atomic checkpoints. Recovery keeps the longest valid prefix, tested with a torn write at every byte offset.' },
      { id: 'upper', x: 490, y: 150, w: 160, h: 62, label: 'Upper layers', sub: 'sparse express lanes', info: 'Sparse graph layers with long links. A search descends greedily from one entry point, covering most of the distance in a few hops.' },
      { id: 'base', x: 490, y: 256, w: 160, h: 62, label: 'Base layer', sub: 'all vectors, beam ef', tone: 'hot', info: 'The dense bottom layer, on 2 MiB huge pages with each vector beside its neighbor list. A beam of ef candidates finds the answer here.' },
      { id: 'simd', x: 694, y: 256, w: 160, h: 62, label: 'SIMD kernels', sub: 'AVX-512, NEON, WASM', info: 'Hand-written distance kernels, picked at runtime. With 8-bit codes, one VNNI instruction handles up to 64 dimensions.' },
      { id: 'guard', x: 694, y: 100, w: 160, h: 62, label: 'Recall guard', sub: 'live recall', info: 'Re-answers a sample of real queries on its own thread and reports recall with a Wilson interval. It widens the beam on a measured shortfall.' },
    ],
    links: [['client', 'router'], ['router', 'primary'], ['router', 'replica'], ['primary', 'replica'], ['primary', 'wal'], ['primary', 'upper'], ['upper', 'base'], ['base', 'simd'], ['guard', 'base']],
    scenarios: [
      {
        name: 'A search',
        intro: 'One query, from the router down to the bottom layer of the graph and back.',
        steps: [
          { from: 'client', to: 'router', title: 'A query arrives', body: 'The router fans it out to one live copy of every shard. If one copy is slow, it hedges to the other.' },
          { from: 'router', to: 'primary', title: 'Into the index', body: 'Reads take no locks, so a search never waits behind an insert.' },
          { from: 'primary', to: 'upper', title: 'Take the express lanes', body: 'Starting from one entry point, the search hops greedily through sparse layers. A few long hops cover most of the distance.' },
          { from: 'upper', to: 'base', title: 'Drop to the dense layer', body: 'A beam of the ef best candidates expands the closest unexplored node until nothing left can beat the beam.' },
          { from: 'base', to: 'simd', title: 'Overlap the cache misses', body: 'Instead of scoring neighbors one at a time, it prefetches them all first. Search waits mostly on DRAM, so overlapping the misses is the biggest win.' },
          { from: 'simd', to: 'base', title: 'Score with SIMD', body: 'Hand-written kernels score compact 8-bit or 4-bit codes, then re-rank the best few on full vectors. The search touches only a small fraction of the vectors, which is why it beats an exact scan.' },
          { from: 'primary', to: 'router', title: 'Merge and return', body: 'The router merges each shard’s top-k and returns the answer.' },
        ],
      },
      {
        name: 'A write',
        intro: 'A vector must survive a crash the moment it’s acknowledged.',
        steps: [
          { from: 'client', to: 'router', title: 'The router picks a shard', body: 'The label is hashed to a shard. The write goes to that shard’s primary with its current epoch.' },
          { from: 'router', to: 'primary', title: 'Epoch check', body: 'A node refuses writes from an older epoch, which fences off a router or primary that doesn’t know it’s been replaced.' },
          { from: 'primary', to: 'wal', title: 'Log it first', body: 'The record is appended to the write-ahead log with a CRC32C, using group commit.' },
          { from: 'primary', to: 'replica', title: 'Forward to the replica', body: 'If the replica is in sync, the primary forwards the write and waits for it.' },
          { from: 'primary', to: 'upper', title: 'Insert into the graph', body: 'Neighbor slots are published with release stores, so a concurrent reader that sees a node also sees its vector.' },
          { from: 'primary', to: 'client', title: 'Tell the truth about durability', body: 'The response says whether both copies have it. Writes stay available with one copy down. The client is told so.' },
        ],
      },
      {
        name: 'The primary dies',
        intro: 'A node crashes under traffic. CI kills a primary on every push and checks that nothing is lost.',
        steps: [
          { from: 'router', to: 'primary', title: 'Health checks start failing', body: 'After three missed checks, the router declares the node down.', fail: true },
          { from: 'router', to: 'replica', title: 'Promote the replica', body: 'The router raises the shard’s epoch and makes the replica primary. The old epoch is now fenced.' },
          { from: 'client', to: 'replica', title: 'Traffic continues', body: 'Strong reads resume on the new primary. Searches keep answering from the live copies.' },
          { from: 'primary', to: 'replica', title: 'The old primary returns', body: 'It can’t just resume: it may hold writes that were never replicated. It rejoins as a replica from a snapshot.' },
          { from: 'router', to: 'client', title: 'Proven, not assumed', body: 'A simulation checks histories with Porcupine under crashes and partitions. It found a retried write applied twice and a replica serving stale reads. Both are fixed.' },
        ],
      },
      {
        name: 'Recall drifts',
        intro: 'Accuracy quietly drops in production. Almost nobody measures this. Epzero does.',
        steps: [
          { from: 'client', to: 'base', title: 'Real traffic flows', body: 'Deletes, filters and new query patterns change recall. No error is raised.' },
          { from: 'base', to: 'guard', title: 'Sample without slowing search', body: 'A hash of each query’s arrival number picks the sample, so regular traffic patterns can’t hide from it. Samples go to a bounded queue. When it’s full, they’re dropped rather than waited for.' },
          { from: 'guard', to: 'base', title: 'Answer it a better way', body: 'The guard re-answers the sample exactly, then compares results to estimate recall with a confidence interval.' },
          { from: 'guard', to: 'base', title: 'Move the beam', body: 'It widens the beam as soon as measured recall falls short and narrows it only on confident surplus. After every change it measures afresh.' },
        ],
      },
    ],
  },

  allfather: {
    width: 880,
    height: 410,
    zones: [
      { label: 'Indexing the repository', x: 10, y: 14, w: 860, h: 118 },
      { label: 'Ranking a bug report', x: 10, y: 148, w: 860, h: 248 },
    ],
    nodes: [
      { id: 'github', x: 26, y: 46, w: 130, h: 66, label: 'Repository', sub: 'commit or folder', tone: 'store', info: 'The local engine follows edits in the working tree. Research runs use the exact commit from the report so a later fix cannot leak into the search.' },
      { id: 'parse', x: 196, y: 46, w: 150, h: 66, label: 'Tree-sitter', sub: 'splits into functions', info: 'Parses every file into functions and classes, memoized by git blob id, so 188,880 files cost only 26,159 parses.' },
      { id: 'index', x: 386, y: 46, w: 150, h: 66, label: 'BM25 index', sub: 'code-aware words', info: 'Splits get_queryset into words and keeps the whole name, so prose and exact mentions both match. Weights live in a sparse matrix.' },
      { id: 'embed', x: 576, y: 46, w: 150, h: 66, label: 'Embeddings', sub: 'keyed by content', info: 'A code embedding model, cached by content hash. 6.67 million slots became 185,000 distinct texts, about 15 minutes of GPU instead of 9 hours.' },
      { id: 'issue', x: 26, y: 240, w: 130, h: 72, label: 'Bug report', sub: 'text, stack traces', info: 'Stack frames, backticked names, paths and error strings become separate signals, not just more words.' },
      { id: 'hybrid', x: 196, y: 186, w: 150, h: 180, label: 'Retrieve', sub: '~40,000 → ~450', info: 'BM25 and dense search fail differently, so fusing them beats either alone. The pool keeps a right answer for 96.7% of issues.' },
      { id: 'ltr', x: 386, y: 206, w: 150, h: 140, label: 'LambdaMART', sub: '52 features', info: 'Gradient-boosted trees weigh retrieval scores, tracebacks, mentions, git history and past fixes. History only uses commits before the bug.' },
      { id: 'ce', x: 576, y: 226, w: 150, h: 100, label: 'Reranker', sub: 'optional model', tone: 'hot', info: 'A cross-encoder reads the issue and code together. Off the shelf it added nothing. Fine-tuned on hard negatives, it lifted MRR by 0.063.' },
      { id: 'out', x: 766, y: 240, w: 90, h: 72, label: 'Top 10', sub: 'functions', info: 'Scored against the functions the maintainers’ real fix changed and never tuned on the test set.' },
    ],
    links: [['github', 'parse'], ['parse', 'index'], ['index', 'embed'], ['issue', 'hybrid'], ['index', 'hybrid'], ['embed', 'hybrid'], ['hybrid', 'ltr'], ['ltr', 'ce'], ['ce', 'out']],
    scenarios: [
      {
        name: 'A real Django bug',
        intro: 'django-11019: merging three media objects throws a false warning. The report never names the function that needs fixing. Watch where it ranks at each stage.',
        steps: [
          { from: 'github', to: 'parse', title: 'Load Django at the right commit', body: 'The repository is read at the commit where the bug was filed, then split into every function and method.' },
          { from: 'issue', to: 'hybrid', title: 'Plain keywords: not in the top 10', body: 'The report talks about MediaOrderConflictWarning. Simple word matching can’t find the merge code that causes it.', fail: true },
          { from: 'index', to: 'hybrid', title: 'Code-aware keywords: still missing', body: 'Splitting identifiers and excluding test files helps across the benchmark, taking 95 bugs to 159, but not on this one.', fail: true },
          { from: 'embed', to: 'hybrid', title: 'Adding meaning: rank #10', body: 'Embeddings match what the report means, not just its words. A function the real fix changed enters the top 10 for the first time.' },
          { from: 'hybrid', to: 'ltr', title: 'Learned ranking: rank #3', body: 'LambdaMART combines dozens of weak signals. The fix climbs seven places.' },
          { from: 'ltr', to: 'ce', title: 'The reranker reads the code: rank #1', body: 'A fine-tuned model reads the issue and each function together and puts a function the real fix changed first.' },
          { from: 'ce', to: 'out', title: 'Checked against the real fix', body: 'Across 291 bugs, this cascade finds a right function in the top 10 for 79.4% and ranks one first for 45.0%.' },
        ],
      },
      {
        name: 'Search a local repo',
        intro: 'A developer edits a file and an agent asks the local daemon to locate a bug.',
        steps: [
          { from: 'github', to: 'parse', title: 'Refresh the working tree', body: 'On the local path, a watcher reports file changes. SQLite caches previous parses and a compiled snapshot speeds up reopening an unchanged repository.' },
          { from: 'parse', to: 'index', title: 'Index words and identifiers', body: 'BM25 handles code-aware keywords. A separate trigram index narrows literal and regular-expression searches.' },
          { from: 'index', to: 'embed', title: 'Choose a vector backend', body: 'The default automatic policy considers Epzero at 4,096 code units. Smaller repositories and systems without Epzero can use exact search.' },
          { from: 'embed', to: 'hybrid', title: 'Find candidates', body: 'The daemon can serve the CLI, browser bridge and editor workflows. An agent can request likely functions using the local MCP server.' },
          { from: 'hybrid', to: 'ltr', title: 'Score the shortlist', body: 'The ranker uses the report and source structure. Developers can inspect callers, recent changes and files that tend to change together.' },
          { from: 'ltr', to: 'ce', title: 'Optionally rerank', body: 'A model can read individual candidates, or an optional listwise stage can compare candidates together. The latter is evaluated separately.' },
          { from: 'ce', to: 'out', title: 'Return context to the editor', body: 'The caller receives ranked locations and can request a context pack, check symbols and inspect a diff before changing code.' },
        ],
      },
      {
        name: 'Search in your browser',
        intro: 'Follow a public repository from the GitHub archive to in-browser ranking and optional GPU reranking.',
        steps: [
          { from: 'github', to: 'parse', title: 'One archive, streamed', body: 'A small Worker relays GitHub’s own archive, which the browser unpacks. Transformers loads in 5.8 s instead of about a minute.' },
          { from: 'parse', to: 'index', title: 'Parse on worker threads', body: 'Tree-sitter in WebAssembly runs on up to four threads. A partial index is published every 2.5 s, so large repositories are searchable while loading.' },
          { from: 'index', to: 'embed', title: 'Embed with a 16.8 MB model', body: 'A static model needs no neural network at encode time, so it handles thousands of functions a second per thread.' },
          { from: 'issue', to: 'hybrid', title: 'Rank instantly', body: 'A LambdaMART model, shipped as JSON trees, ranks 33 features in milliseconds, with no server involved.' },
          { from: 'hybrid', to: 'ce', title: 'An opt-in GPU reads the top 50', body: 'If the visitor switches it on, a reranker on Modal scores the top 50, adding 2.7 points on held-out projects. The browser’s order stays if it doesn’t answer.' },
          { from: 'ce', to: 'out', title: 'Same results as the Python engine', body: 'Parity tests require identical units, scores and ranker inputs, so the browser inherits the measured accuracy.' },
        ],
      },
    ],
  },

  khonsu: {
    width: 880,
    height: 380,
    zones: [
      { label: 'Your program', x: 10, y: 14, w: 190, h: 352 },
      { label: 'Khonsu', x: 220, y: 14, w: 400, h: 352 },
      { label: 'Outside', x: 640, y: 14, w: 230, h: 352 },
    ],
    nodes: [
      { id: 'agent', x: 28, y: 70, w: 154, h: 70, label: 'Your agent', sub: 'any framework', info: 'Runs unchanged. One environment variable points it at the local proxy, so it works with any language or framework.' },
      { id: 'sdk', x: 28, y: 240, w: 154, h: 70, label: 'Tools', sub: 'email, refunds, files', info: 'Functions marked with @khonsu.tool. Their results are recorded, so replay never sends the email or issues the refund twice.' },
      { id: 'proxy', x: 250, y: 150, w: 150, h: 84, label: 'Local proxy', sub: 'canonical JSON', tone: 'hot', info: 'Sits at the HTTP boundary. It canonicalizes each request and matches on a hash plus an occurrence count, so parallel calls replay in any order.' },
      { id: 'log', x: 444, y: 70, w: 160, h: 70, label: 'recording.khn', sub: 'CRC frames, hash chain', tone: 'store', info: 'An append-only log. Each frame has a CRC32C. The end frame commits to a hash chain, so a flipped bit or a rewritten history is detected.' },
      { id: 'snap', x: 444, y: 240, w: 160, h: 70, label: 'Merkle snapshots', sub: 'files before each call', tone: 'store', info: 'A content-addressed tree of the workspace before every call. Unchanged files are stored once and .env files are never captured.' },
      { id: 'model', x: 662, y: 150, w: 186, h: 84, label: 'Model API', sub: 'OpenAI, Anthropic, Ollama', info: 'Only contacted when recording or going live. On replay it can be switched off completely.' },
    ],
    links: [['agent', 'proxy'], ['sdk', 'proxy'], ['proxy', 'log'], ['proxy', 'snap'], ['proxy', 'model']],
    scenarios: [
      {
        name: 'Record a run',
        intro: 'You run your agent once through Khonsu. Nothing about your code changes.',
        steps: [
          { from: 'proxy', to: 'snap', title: 'Snapshot the workspace', body: 'Before each call, the files are captured as a Merkle tree. Only new content is stored, so a later snapshot of a 20,000-file repository takes 34 ms.' },
          { from: 'agent', to: 'proxy', title: 'The agent calls the model', body: 'It thinks it’s talking to OpenAI. The proxy records the exact request.' },
          { from: 'proxy', to: 'model', title: 'Forward to the real model', body: 'Requests pass straight through. Tokens stream back with no added latency.' },
          { from: 'model', to: 'proxy', title: 'The answer comes back', body: 'Every chunk is forwarded immediately, except the very last one.' },
          { from: 'proxy', to: 'log', title: 'Durable before observable', body: 'The final chunk is held until the frame is fdatasync’d. If the agent saw a response, it’s in the recording, even through kill -9.' },
          { from: 'proxy', to: 'agent', title: 'Now the agent can see it', body: 'Only then does the terminal event go out. API keys never reach the disk: the recording holds only <redacted>.' },
          { from: 'sdk', to: 'proxy', title: 'Tools are recorded too', body: 'A real refund runs once and its result goes in the recording.' },
        ],
      },
      {
        name: 'Replay it',
        intro: 'Same run, zero tokens, with the model server switched off.',
        steps: [
          { from: 'agent', to: 'proxy', title: 'The agent runs again', body: 'It sends the same requests. It has no idea anything is different.' },
          { from: 'proxy', to: 'log', title: 'Match by content', body: 'The proxy hashes the canonical request and finds the recorded response. Parallel calls can arrive in any order.' },
          { from: 'log', to: 'proxy', title: 'Answer from the file', body: 'The response comes back with the original chunks and timing available.' },
          { from: 'proxy', to: 'model', title: 'The model is never called', body: 'No tokens, no network, no cost. In my study, 24 of 24 replays were identical with the model server stopped.', fail: true },
          { from: 'sdk', to: 'proxy', title: 'Side effects don’t repeat', body: 'The tool returns its recorded result, so the customer doesn’t get a second refund.' },
          { from: 'proxy', to: 'agent', title: 'Bit-exact', body: 'The run ends exactly as it did. The workspace is checked against each snapshot.' },
        ],
      },
      {
        name: 'Fork from a call',
        intro: 'The agent went wrong at call 4. Go back and try a different future, paying only for what changes.',
        steps: [
          { from: 'snap', to: 'proxy', title: 'Restore the world', body: 'The files are put back exactly as they were before call 4.' },
          { from: 'log', to: 'proxy', title: 'Replay calls 0 to 3', body: 'Everything before the fork comes from the recording, with no tokens and no repeated side effects.' },
          { from: 'proxy', to: 'model', title: 'Go live from call 4', body: 'From here the model is real again. After editing a prompt, 76% of tokens were served from the recording.' },
          { from: 'proxy', to: 'log', title: 'A new recording, with a parent', body: 'The fork is saved linked to its parent. Forking the engine’s state costs one handle copy, 1.3 ns for 64 MiB.' },
        ],
      },
      {
        name: 'The run drifts',
        intro: 'Someone edits a prompt and a test that replays a recording suddenly has a different request.',
        steps: [
          { from: 'agent', to: 'proxy', title: 'A changed request', body: 'The agent sends something that isn’t in the recording.' },
          { from: 'proxy', to: 'log', title: 'No match found', body: 'The content hash has no entry, so this is a divergence.', fail: true },
          { from: 'proxy', to: 'agent', title: 'Name the exact difference', body: 'Instead of a vague failure, Khonsu reports the first JSON field that changed, such as messages[0].content. In CI, the pytest fails with that message.' },
        ],
      },
    ],
  },
};
