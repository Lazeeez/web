// The résumé's content. Every bullet is something I did, written the way I'd say it, with the
// result where there is one. This file holds the version on the website and the pieces the
// role-specific versions in resumes.ts share. Plain data only, so the LaTeX build can import it.

export const contact = {
  name: 'Lajat Manekar',
  location: 'Tokyo, Japan',
  links: [
    { text: 'lajatm9@gmail.com', href: 'mailto:lajatm9@gmail.com' },
    { text: 'lajatbeinga.dev', href: 'https://lajatbeinga.dev' },
    { text: 'GitHub', href: 'https://github.com/Lazeeez' },
    { text: 'LinkedIn', href: 'https://www.linkedin.com/in/lajat-manekar-50137317a/' },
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
  note: 'unicorn startup; promoted from Intern',
  role: 'Associate Software Engineer',
  location: 'Pune, India',
  dates: 'Jan 2022 – Jan 2023',
};

export const hydrastor = { label: 'HYDRAstor', detail: 'scale-out backup storage, rated to 350 PB and 5 PB per hour' };
export const ngs = { label: 'NGS', detail: 'NEC’s in-house generative AI platform, 20,000 users' };

// Each bullet is written once, so the three versions can't drift apart.
export const did = {
  pipeline:
    'Rebuilt the backend’s CI/CD test pipeline from scratch to run across 10+ servers in parallel. Coverage reached 90%, manual testing fell by 40% and deployments got 20% faster for every team.',
  performance: 'Found and removed lock contention in critical backend paths, which improved system performance by 20%.',
  bugs: 'Fixed more than 100 bugs and shipped the fixes as module patch releases. Worked with the support team to cut incident response time by 30% on systems running at 99.9% uptime.',
  ship: 'Shipped new backend modules and product features from requirements through to release. Along the way I refactored more than 5,000 lines of legacy code so that critical areas are safe to change.',
  shipShort: 'Shipped new backend features from requirements to release and refactored 5,000+ lines of legacy code.',
  mentor: 'Led more than 20 knowledge-transfer sessions for the team, working day to day in Japanese.',
  award: 'Received NEC’s Value Engineering (VE) President’s Award.',
  gateway:
    'Built backend services for the gateway, which holds 500 concurrent streams with 25 ms of p99 overhead. Kept availability at 99.9% with rate limiting, circuit breakers and automatic failover between inference servers.',
  retrieval: 'Added BM25 hybrid search and a cross-encoder reranker for RAG, raising recall@10 from 0.71 to 0.89 across 2M documents.',
  inference:
    'Cut p95 time to first token by 35% with semantic caching and pooled connections to the inference servers. Added dynamic request batching, which raised GPU utilization by 30% and cut inference cost per request by 25%.',
  firstToken: 'Cut p95 time to first token by 35% with semantic caching and pooled connections to the inference servers.',
  batching: 'Added dynamic request batching, which raised GPU utilization by 30% and cut inference cost per request by 25%.',
  logins: 'Co-led the Central Authentication Service optimization that made peak-hour logins about 10× faster.',
  sms: 'Designed a multi-provider SMS routing service that stayed about 99% available during provider outages.',
  shipment: 'Co-led performance work on a high-volume shipment application, tuning its APIs and its database.',
  automation: 'Built a cloud automation and change management platform for operations across Kubernetes clusters.',
  compatibility: 'Wrote a MySQL compatibility layer for a MariaDB-based framework ahead of its migration to TiDB.',
  framework: 'Owned the core application framework, turning product requirements into reusable platform features.',
  etl: 'Built backend services and Kettle ETL workflows that track bank statements and handle balance requests.',
};

export const careerBreak = {
  line: 'Career break',
  text: 'moved to Japan and learned Japanese from scratch (NAT-TEST N3)',
  dates: 'Jan 2023 – Feb 2024',
};

export const built = {
  epzeroEngine:
    'Wrote the whole engine myself: the HNSW index, hand-written AVX-512 and NEON kernels, lock-free reads, a crash-safe write-ahead log, a replicated cluster behind a Go router and an optional CUDA backend.',
  epzeroSpeed:
    'Benchmarked it on dedicated servers against five other libraries. It answers 1.3–4.2× as many queries per second as Zilliz’s Glass (the fastest of them) on GIST1M and DEEP10M and 1.12× as many as Meta’s FAISS at equal recall.',
  epzeroVibe: 'Ran VIBE, a public benchmark, with its own harness: Epzero ranked 1st of 11 methods on LAION at every recall level.',
  epzeroPro:
    'Designed SAH-SQ4, a query-aware 4-bit quantization for Epzero Pro: 1.6–1.9× Epzero 1.0’s throughput on LAION and COCO.',
  epzeroModal: 'Released 1.2.1 on PyPI with sparse, ColBERT and binary indexes, plus LangChain, LlamaIndex and Haystack stores.',
  epzeroServer:
    'Shipped a REST server with OpenAPI, token auth, TLS and metrics, on a write-ahead log with group commit.',
  epzeroMemory:
    'Profiled search and found it bound by memory latency, not arithmetic. Batched prefetching and huge pages made it 31% faster; 8-bit quantization added 48% more at the same recall.',
  epzeroScale: 'Scaled it to 109,186 queries per second on one two-socket server, with lock-free reads that scale 10× on 12 cores.',
  epzeroSafety:
    'Tested it like a database. A simulation checks strong reads for linearizability under crashes and partitions, failover tests lose no acknowledged writes and fuzzing every file parser found four crash bugs.',
  epzeroRelease: 'Released 1.2.1 on PyPI for Linux, macOS and Windows with a REST server and LangChain, LlamaIndex and Haystack integrations.',
  allfatherPipeline:
    'Built a ranking pipeline that reads a bug report and returns the functions most likely to need the fix, using BM25, code embeddings, LambdaMART and a Qwen3 reranker I fine-tuned with LoRA.',
  allfatherResult:
    'Tested it on 580 recent bugs in six languages. It puts a changed function in the top 10 for 77.6% of them, level with SweRank’s retriever (76.9%) and far ahead of frontier models asked once (52.6% at best).',
  allfatherLite: 'Raised top-10 accuracy on SWE-bench Lite from 32.6% (plain BM25) to 79.4%, with 79.7% on a sealed holdout.',
  allfatherBrowser:
    'Ported the ranker to TypeScript so it runs in the browser for six languages, with Tree-sitter compiled to WebAssembly and a test suite that holds it to the Python version value for value.',
  maatPlatform: 'Built a payment platform around a double-entry ledger in Java and Kotlin (Spring Boot, Kafka, TiDB), covered by 415 tests.',
  maatChaos:
    'Wrote a chaos tool that kills services in the middle of payments and then audits every wallet. Across 13 runs, including six faults in 90 seconds, no money was lost or duplicated.',
  maatChaosShort: 'Wrote a chaos tool that kills services mid-payment and audits every wallet. No money was lost in 13 runs.',
  maatLoad: 'Measured 150 payments per second at 63 ms p99 latency on one machine, with no failed requests.',
};

export const project = {
<<<<<<< HEAD
  epzero: { name: 'Epzero', paper: 'paper in preparation (SIGIR 2027)', link: { text: 'epzero.dev', href: 'https://epzero.dev/' }, dates: '2026' },
  allfather: { name: 'Allfather', paper: 'paper in preparation (IISTA 2027)', link: { text: 'allfather.dev', href: 'https://allfather.dev/' }, dates: '2026' },
=======
  epzero: { name: 'Epzero', paper: 'paper in preparation (CLEF 2027)', link: { text: 'epzero.dev', href: 'https://epzero.dev/' }, dates: '2026' },
  allfather: { name: 'Allfather', paper: 'paper in preparation (ISSTA 2027)', link: { text: 'allfather.dev', href: 'https://allfather.dev/' }, dates: '2026' },
>>>>>>> c3940748b67f955a41f805d075c50187308f7787
  maat: { name: 'Maat', paper: '', link: { text: 'maatwallet.app', href: 'https://maatwallet.app/' }, dates: '2026' },
  khonsu: { name: 'Khonsu', paper: '', link: { text: 'lazeeez.github.io/Khonsu', href: 'https://lazeeez.github.io/Khonsu/' }, dates: '2026' },
};

export const education = [
  { school: 'Georgia Institute of Technology', degree: 'MS in Computer Science (AI specialization), GPA 3.66', dates: 'Expected Fall 2027' },
  { school: 'Vishwakarma Institute of Technology, Pune', degree: 'B.Tech in Computer Science', dates: 'Aug 2018 – Jul 2022' },
];

export const spoken = { label: 'Spoken Languages', items: 'English, Japanese (JLPT N3 equivalent / NAT-TEST), German (currently learning)' };

export const extras = {
  title: 'Open Source',
  items: [
    { text: 'One of the 50 most active contributors to TheAlgorithms/C-Plus-Plus (34,800+ GitHub stars).', href: 'https://github.com/TheAlgorithms/C-Plus-Plus/graphs/contributors' },
    { text: 'Selected as one of six MariaDB contributors for Google Summer of Code 2023 (ColumnStore fuzzing).', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
  ],
};

export const resume = {
  ...contact,
  title: 'Software Engineer, Backend and AI',
  summary:
    'I am a software engineer at NEC with nearly four years of experience in backend systems. On my own I built a vector database that outperforms Meta’s FAISS and a code search engine that matches the best published retriever.',
  experience: [
    {
      ...nec,
      groups: [
        { ...hydrastor, points: [did.pipeline, did.performance, did.bugs, did.shipShort, did.award] },
        { ...ngs, points: [did.gateway, did.retrieval, did.inference] },
      ],
    },
    careerBreak,
    { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms, did.automation, did.compatibility] }] },
  ],
  projectsTitle: 'Projects',
  projects: [
    {
      ...project.epzero,
      tagline: 'vector database written from scratch in C++20',
      points: [built.epzeroEngine, built.epzeroSpeed, built.epzeroVibe, built.epzeroPro, built.epzeroSafety, built.epzeroRelease],
    },
    { ...project.allfather, tagline: 'finds the function behind a bug report', points: [built.allfatherPipeline, built.allfatherResult, built.allfatherLite] },
    { ...project.maat, tagline: 'QR payment platform', points: [built.maatPlatform, built.maatChaosShort, built.maatLoad] },
  ],
  education,
  skills: [
    { label: 'Languages', items: 'C++, Python, Java, Kotlin, Go, TypeScript, CUDA, SQL, Shell' },
    { label: 'Backend', items: 'Distributed Systems, Microservices, System Design, Concurrency, Spring Boot, gRPC, Kafka, Redis, TiDB, MySQL' },
    { label: 'AI and ML', items: 'PyTorch, LLM Fine-Tuning (LoRA), RAG, Hybrid Retrieval, Learning to Rank, Embeddings, Vector Search, Quantization' },
    { label: 'Infrastructure', items: 'Linux, AWS, Azure, Docker, Kubernetes, Terraform, CI/CD, Prometheus, OpenTelemetry, Observability, Fuzzing' },
    spoken,
  ],
  extras,
};
