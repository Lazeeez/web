// Shared content for the web résumé, the public download and the role-specific PDFs.
import { audit, lite } from './evidence.ts';

const github = 'https://github.com/Lazeeez';

// Emphasize only a few results. Keep plain text free of markup.
export function splitOutcome(point: string) {
  const metric = /71% to 89%|500 concurrent streams|3,078 queries\/s|\d+ of \d+ SWE-bench Lite bugs|10× faster|inference cost per request by 25%|4,005 unresolved operations|200 of 200 wallets|79\.7% hit@10|two replication bugs|9 hours to about 15 minutes|85\.3% to 95\.7%/;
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
export const ngs = { label: 'NEC Generative AI Service (NGS)', detail: 'Internal AI platform' };

export const did = {
  ngsScope: 'Owned retrieval, LLM inference and the API gateway. Helped train and refine NGS.',
  retrieval: 'Raised recall@10 from 71% to 89% across 2 million documents by combining BM25 and vector search, then reranking results with a cross-encoder.',
  batching: 'Added dynamic batching, cutting inference cost per request by 25% and raising GPU utilization by 30%.',
  firstToken: 'Cut p95 time to first token by 35% with semantic caching and pooled connections to inference servers.',
  gateway: 'Owned the gateway for LLM inference, serving 500 concurrent streams with 25 ms of p99 overhead. Added rate limits, circuit breakers and automatic failover between inference servers.',
  gatewayShort: 'Built an API gateway that handled 500 concurrent streams with 25 ms of p99 overhead.',
  storage: 'Identified and eliminated lock contention in HYDRAstor’s backend, improving performance by 20%.',
  pipeline: 'Parallelized CI/CD tests across 10+ servers, cutting manual testing by 40% and deployment time by 20%.',
  operations: 'Worked with support engineers to cut incident response time by 30% and shipped patches for over 100 bugs.',
  mentor: 'Led 20+ technical sessions for NEC’s Japanese-speaking engineering team.',
  logins: 'Co-led improvements to central authentication that made peak-hour logins about 10× faster.',
  sms: 'Designed routing across SMS providers to keep delivery available during individual provider outages.',
  compatibility: 'Built a MySQL compatibility layer to prepare a MariaDB-based application framework for migration to TiDB.',
  platform: 'Owned the application framework and built tools to manage changes across Kubernetes clusters.',
};

export const built = {
  epzeroEngine: 'Built an HNSW index with lock-free graph traversal in C++20. Stored each vector next to its neighbor list and prefetched candidates in parallel to reduce time spent waiting on memory.',
  epzeroSpeed: 'On GIST, Epzero served 3,078 queries/s on one CPU thread, versus 282 for hnswlib, both at about 95% recall (k=10).',
  epzeroStudy: 'Found that HNSW missed later insertions 1.3–1.4× as often within the same query and exact rank on LongEval. Reversing insertion order across 1.66 million documents eliminated the gap.',
  epzeroRepair: 'Shipped tools in Epzero 1.4 to detect and repair weak graph connections without rebuilding the index.',
  epzeroCluster: 'Built a Go router for sharded C++20 nodes with quorum writes. Used epoch fencing to prevent stale primaries from accepting writes after failover.',
  epzeroSafety: 'Found and fixed two replication bugs by checking linearizability across roughly 68,000 simulated operations under crashes, partitions and packet loss.',
  epzeroFix: 'Stopped the router from replaying writes after ambiguous timeouts and required the primary to confirm a replica was in sync before routing reads to it.',
  allfatherPipeline: 'Trained a LambdaMART ranker and fine-tuned a Qwen3 reranker with LoRA on hard negatives to locate functions from bug reports.',
  allfatherLite: `Ranked a changed function in the top 10 for ${lite.final} of ${lite.total} SWE-bench Lite bugs, up from ${lite.baseline} with BM25.`,
  allfatherHoldout: 'Reached 79.7% hit@10 on a held-out set of 311 bugs from 184 projects excluded from training.',
  allfatherCompute: 'Cached embeddings by content hash across Git snapshots, reducing 6.67 million inputs to 185,000 unique texts and cutting GPU time from 9 hours to about 15 minutes.',
  maatPlatform: 'Built a double-entry ledger in Kotlin and Java. Recorded payment intent before calling the ledger so retries could reuse the original idempotency key after a lost response.',
  maatChaos: `Reconciled every wallet after ${audit.attempts} simulated transaction attempts across ${audit.runs} load and failure tests.`,
  maatCrash: 'Recovered all 4,005 unresolved operations after two simulated ledger crashes by replaying each request under its original key.',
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
  { school: 'Georgia Institute of Technology', degree: 'MS in Computer Science (AI specialization), GPA 3.66', dates: 'Expected Fall 2027' },
  { school: 'Vishwakarma Institute of Technology, Pune', degree: 'B.Tech in Computer Science', dates: 'Aug 2018 – Jul 2022' },
];

export const spoken = { label: 'Languages at work', items: 'English, Japanese (NAT-TEST N3)' };

export const extras = {
  title: 'Recognition',
  items: [
    { text: 'NEC Value Engineering (VE) President’s Award', detail: '' },
    { text: 'Google Summer of Code 2023', detail: 'Selected as one of six MariaDB contributors (ColumnStore fuzzing).', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
  ],
};

export const resume = {
  ...contact,
  title: 'Backend Software Engineer',
  focus: 'AI Infrastructure & Distributed Systems',
  experience: [
    {
      ...nec,
      groups: [
        {
          ...ngs,
          points: [
            'Owned retrieval, LLM inference and the API gateway. Helped build NGS from scratch and train its models.',
            'Raised RAG recall@10 from 71% to 89% on 2 million documents with BM25, vector search and reranking.',
            did.batching,
            did.firstToken,
            'Served 500 concurrent streams at 25 ms p99 gateway overhead with rate limits, circuit breakers and failover.',
          ],
        },
        {
          ...hydrastor,
          points: [
            did.storage,
            did.pipeline,
            'Shipped patches for 100+ bugs and worked with support engineers to cut incident response time by 30%.',
            did.mentor,
          ],
        },
      ],
    },
    {
      ...elasticrun,
      groups: [{
        label: '',
        detail: '',
        points: [
          did.logins,
          'Designed multi-provider SMS routing that maintained about 99% availability during provider outages.',
          'Automated changes across Kubernetes clusters and built the MySQL layer for a MariaDB-to-TiDB migration.',
        ],
      }],
    },
  ],
  projectsTitle: 'Selected projects',
  projects: [
    {
      ...project.epzero,
      tagline: 'Replicated vector database in C++20',
      points: [
        'Built an HNSW index with lock-free graph traversal, SIMD kernels and a Go router with quorum writes and epoch fencing.',
        'Served 3,078 queries/s on GIST vs. 282 for hnswlib, both at about 95% recall (one thread, k=10).',
        'Restored recall from 85.3% to 95.7% on a growing index. Built a 4-bit compression planner for Epzero Pro.',
        'Found and fixed two replication bugs by checking linearizability across 68,000 simulated operations.',
      ],
    },
    {
      ...project.allfather,
      tagline: 'Code intelligence for developers and AI agents',
      points: [
        'Trained LambdaMART and fine-tuned Qwen3 with LoRA on hard negatives to rank functions for bug reports.',
        built.allfatherLite,
        'Built a persistent multi-repository index with SQLite caching, Epzero vector search and ten MCP tools.',
        'Cached embeddings by Git content hash, cutting GPU time from 9 hours to about 15 minutes.',
      ],
    },
    {
      name: 'Kairo', source: github + '/kairo', dates: '2026',
      link: { text: 'github.com/Lazeeez/kairo', href: github + '/kairo' },
      evidence: { text: 'Benchmarks', href: github + '/kairo/blob/main/docs/BENCHMARKS.md' },
      tagline: 'On-device AI runtime for Windows',
      points: [
        'Averaged 91.9 tokens/s with Qwen2.5-1.5B on an RTX 4050 Laptop GPU using ONNX Runtime and DirectML.',
        'Reused the KV cache to cut CPU time to first token on a follow-up prompt from 3,396 ms to 424 ms.',
      ],
    },
    {
      ...project.maat,
      tagline: 'Payment microservices and crash recovery',
      points: [
        'Built a double-entry ledger and retry-safe payment services with Kotlin, Java, Spring Boot, Kafka and TiDB.',
        'Replayed 4,005 unresolved operations with their original idempotency keys after two simulated ledger crashes.',
        built.maatChaos,
      ],
    },
  ],
  research: [
    {
      text: 'LongEval | Approximate nearest neighbor search',
      href: 'https://lajatbeinga.dev/work/epzero#research',
      detail: 'For the same query and exact-search rank, HNSW missed newer documents 1.3–1.4× as often as older ones. Reversing the insertion order of 1.66 million documents erased the gap.',
    },
    {
      text: 'Allfather | Bug localization',
      href: 'https://lajatbeinga.dev/work/allfather#research',
      detail: 'Built a benchmark of 580 bugs across 74 projects in six languages. Froze the evaluation protocol before testing. Allfather scored 77.6% function hit@10, level with SweRankEmbed-Large (76.9%).',
    },
  ],
  education,
  skills: [
    { label: 'Programming', items: 'C++, Python, Java, Kotlin, Go, C#, TypeScript, SQL' },
    { label: 'Machine learning', items: 'PyTorch, Transformers, CUDA, LoRA, RAG, hybrid search, embeddings, LLM inference, ONNX Runtime' },
    { label: 'Backend', items: 'Spring Boot, REST APIs, gRPC, Kafka, Redis, MySQL, TiDB, concurrency, replication, fault tolerance' },
    { label: 'Infrastructure', items: 'Linux, AWS, Docker, Kubernetes, Terraform, CI/CD, Prometheus, OpenTelemetry' },
    spoken,
  ],
  extras: {
    title: 'Recognition and open source',
    items: [
      ...extras.items,
      {
        text: 'TheAlgorithms/C-Plus-Plus',
        detail: 'Six merged contributions, including Graham scan and tree traversals.',
        href: 'https://github.com/TheAlgorithms/C-Plus-Plus/commits/master/?author=Lazeeez',
      },
    ],
  },
};
