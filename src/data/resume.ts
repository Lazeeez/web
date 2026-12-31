// Shared content for the web résumé, the public download and the role-specific PDFs.
import { audit, lite } from './evidence.ts';

const github = 'https://github.com/Lazeeez';

// Emphasize only a few results. Keep plain text free of markup.
export function splitOutcome(point: string) {
  const metric = /71% to 89%|500 concurrent streams|3,078 queries\/s|\d+ of \d+ SWE-bench Lite bugs|10× faster|inference cost per request by 25%|4,005 unresolved operations|200 of 200 wallets|79\.7% hit@10|two replication bugs|9 hours to about 15 minutes|85\.3% to 95\.7%|20\+ technical sessions|580 bugs/;
  const match = metric.exec(point);
  if (!match) return [point];
  return [point.slice(0, match.index), match[0], point.slice(match.index + match[0].length)];
}

export const contact = {
  name: 'Lajat Manekar',
  location: 'Tokyo, Japan',
  links: [
    { text: 'lajatm9@gmail.com', href: 'mailto:lajatm9@gmail.com' },
    { text: 'lajatbeinga.dev', href: 'https://lajatbeinga.dev' },
    { text: 'github.com/Lazeeez', href: github },
    { text: 'linkedin.com/in/lajat-manekar-50137317a', href: 'https://www.linkedin.com/in/lajat-manekar-50137317a/' },
  ],
};

export const nec = {
  company: 'NEC Corporation',
  note: 'via Human Resocia',
  role: 'Backend Engineer',
  location: 'Tokyo, Japan',
  dates: 'Feb 2024 – Present',
};

export const elasticrun = {
  company: 'ElasticRun',
  note: 'promoted from intern',
  role: 'Associate Software Engineer',
  location: 'Pune, India',
  dates: 'Jan 2022 – Jan 2023',
};

export const hydrastor = { label: 'HYDRAstor', detail: 'Distributed backup storage' };
export const ngs = { label: 'NEC Generative AI Service (NGS)', detail: 'Internal AI platform, 200,000 users as of December 2026' };

// What I owned or led comes first, then what I built and what changed.
export const did = {
  ngsScope: 'Owned three services: retrieval, LLM inference and the API gateway. Helped build NGS from scratch and train its models.',
  retrieval: 'Raised recall@10 from 71% to 89% on 2 million documents with BM25, vector search and cross-encoder reranking.',
  batching: 'Added dynamic batching, cutting inference cost per request by 25% and raising GPU utilization by 30%.',
  firstToken: 'Cut p95 time to first token by 35% with semantic caching and pooled connections to inference servers.',
  gateway: 'Built gateway failover, rate limits and circuit breakers. Served 500 concurrent streams with 25 ms of p99 overhead.',
  storageScope: 'Own backend features from design through release for a distributed backup system running at 99.9% uptime.',
  storage: 'Traced a bottleneck to threads waiting on locks and removed the contention, improving system performance by 20%.',
  pipeline: 'Rebuilt CI/CD to test in parallel on 10+ servers: 90% coverage, 40% less manual testing and 20% faster deployments.',
  legacy: 'Refactored 5,000+ lines of legacy code while delivering new modules and patches for more than 100 bugs.',
  operations: 'Worked with support engineers to cut incident response time by 30%.',
  mentor: 'Led 20+ technical sessions for NEC’s Japanese-speaking engineering team.',
  logins: 'Co-led performance work on the central authentication service that made peak-hour logins about 10× faster.',
  sms: 'Designed SMS routing across several providers that kept availability near 99% during provider outages.',
  compatibility: 'Built the MySQL compatibility layer that prepared a MariaDB-based framework for migration to TiDB.',
  platform: 'Owned the core application framework and built a platform for managing changes across Kubernetes clusters.',
};

export const built = {
  epzeroEngine: 'Built an HNSW index with lock-free graph traversal, SIMD kernels and a layout that cuts time spent waiting on memory.',
  epzeroSpeed: 'Served 3,078 queries/s on GIST with one CPU thread, versus 282 for hnswlib, both at about 95% recall (k=10).',
  epzeroGrowth: 'Restored recall from 85.3% to 95.7% on an index grown from 2,000 to 262,000 vectors with automatic recalibration.',
  epzeroRepair: 'Shipped tools in Epzero 1.4 to detect and repair weak graph connections without rebuilding the index.',
  epzeroRelease: 'Released Python packages for three operating systems, a stable C11 ABI with Go and Rust bindings, a REST server and a WebAssembly build for in-browser search.',
  epzeroCluster: 'Built a Go router with quorum writes and epoch fencing, so a stale primary cannot accept writes after failover.',
  epzeroSafety: 'Found and fixed two replication bugs by checking linearizability across about 68,000 simulated operations under crashes, network partitions and packet loss.',
  epzeroFix: 'Stopped the router from replaying writes after ambiguous timeouts and required the primary to confirm a replica was in sync before routing reads to it.',
  allfatherPipeline: 'Trained a LambdaMART ranker and fine-tuned Qwen3 with LoRA on hard negatives to find functions from bug reports.',
  allfatherLite: `Ranked a changed function in the top 10 for ${lite.final} of ${lite.total} SWE-bench Lite bugs, up from ${lite.baseline} with BM25.`,
  allfatherHoldout: 'Reached 79.7% hit@10 on a held-out set of 311 bugs from 184 projects excluded from training.',
  allfatherBenchmark: 'Built a benchmark of 580 bugs from 74 projects in six languages and fixed the evaluation rules before testing. Allfather reached 77.6% hit@10, level with SweRankEmbed-Large at 76.9%.',
  allfatherLocal: 'Built a persistent index across repositories and ten MCP tools that let coding agents query it.',
  allfatherCompute: 'Cached embeddings by content hash across Git snapshots, reducing 6.67 million inputs to 185,000 unique texts and cutting GPU time from 9 hours to about 15 minutes.',
  kairoSpeed: 'Averaged 91.9 tokens/s with Qwen2.5-1.5B on an RTX 4050 Laptop GPU using ONNX Runtime and DirectML.',
  kairoCache: 'Reused the KV cache to cut CPU time to first token on a follow-up prompt from 3,396 ms to 424 ms.',
  kairoMemory: 'Released GPU memory for games and other apps, and moved work to the CPU when memory, heat or battery required it.',
  kairoMeetings: 'Transcribed meetings on the device with separate channels for the user and the call, indexed them in-process with Epzero C11 P/Invoke (100% recall@5 on EN/JA queries) and exposed local search over stdio MCP.',
  maatPlatform: 'Built a double-entry ledger in Kotlin and Java with Spring Boot, Kafka and TiDB. Recorded payment intent before calling the ledger so retries could reuse the original idempotency key after a lost response.',
  maatChaos: `Reconciled every wallet after ${audit.attempts} simulated transaction attempts across ${audit.runs} load and failure tests.`,
  maatCrash: 'Recovered all 4,005 unresolved operations after two simulated ledger crashes by replaying each under its original key.',
  maatControl: 'Injected a retry bug that duplicated payments while the ledger still balanced. An audit comparing balances with payment intents caught the error in 200 of 200 wallets.',
};

function entry(name: string, domain: string) {
  return {
    name, source: `${github}/${name}`, dates: '2026',
    link: { text: domain, href: `https://${domain}/` },
    evidence: { text: 'Benchmarks', href: `https://lajatbeinga.dev/work/${name.toLowerCase()}#benchmarks` },
  };
}

export const project = {
  epzero: entry('Epzero', 'epzero.dev'),
  allfather: entry('Allfather', 'allfather.dev'),
  maat: entry('Maat', 'maatwallet.app'),
};

export const education = [
  { school: 'Georgia Institute of Technology', degree: 'MS in Computer Science (AI specialization), GPA 3.81' },
  { school: 'Vishwakarma Institute of Technology, Pune', degree: 'B.Tech in Computer Science' },
];

export const spoken = { label: 'Languages at work', items: 'English, Japanese (NAT-TEST N3)' };

// Every project the general résumé can use, with its strongest points first.
const catalog = {
  epzero: {
    ...project.epzero,
    tagline: 'Replicated vector database in C++20',
    points: [built.epzeroEngine, built.epzeroSpeed, built.epzeroGrowth, built.epzeroCluster, built.epzeroSafety, built.epzeroRelease],
  },
  allfather: {
    ...project.allfather,
    tagline: 'Code search for developers and AI agents',
    points: [built.allfatherPipeline, built.allfatherLite, built.allfatherBenchmark, built.allfatherLocal, built.allfatherCompute],
  },
  maat: {
    ...project.maat,
    tagline: 'Payment microservices and crash recovery',
    points: [built.maatPlatform, built.maatCrash, built.maatChaos, built.maatControl],
  },
  kairo: {
    name: 'Kairo', source: github + '/kairo', dates: '2026',
    link: { text: 'github.com/Lazeeez/kairo', href: github + '/kairo' },
    evidence: { text: 'Benchmarks', href: github + '/kairo/blob/main/docs/BENCHMARKS.md' },
    tagline: 'On-device AI assistant for Windows',
    points: [built.kairoSpeed, built.kairoCache, built.kairoMemory, built.kairoMeetings],
  },
};

// The three projects on the public résumé. Change this list to suit a job description.
const featured: (keyof typeof catalog)[] = ['epzero', 'allfather', 'maat'];

export const resume = {
  ...contact,
  title: 'Backend Software Engineer',
  focus: 'AI Infrastructure & Distributed Systems',
  experience: [
    {
      ...nec,
      groups: [
        { ...ngs, points: [did.ngsScope, did.retrieval, did.batching, did.firstToken, did.gateway] },
        { ...hydrastor, points: [did.storageScope, did.mentor, did.storage, did.pipeline, did.legacy, did.operations] },
      ],
    },
    { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.platform, did.sms, did.compatibility] }] },
  ],
  projectsTitle: 'Selected projects',
  projects: featured.map((name) => catalog[name]),
  education,
  skills: [
    { label: 'Programming', items: 'C++, Python, Java, Kotlin, Go, C#, TypeScript, SQL' },
    { label: 'Machine learning', items: 'PyTorch, Transformers, CUDA, LoRA, RAG, hybrid search, embeddings, LLM inference, ONNX Runtime' },
    { label: 'Backend', items: 'Spring Boot, REST APIs, gRPC, Kafka, Redis, MySQL, TiDB, concurrency, replication, fault tolerance' },
    { label: 'Infrastructure', items: 'Linux, AWS, Docker, Kubernetes, Terraform, CI/CD, Prometheus, OpenTelemetry' },
    spoken,
  ],
};
