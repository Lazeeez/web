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
  note: '',
  role: 'Associate Software Engineer (promoted from Intern)',
  location: 'Pune, India',
  dates: 'Jan 2022 – Jan 2023',
};

export const hydrastor = { label: 'HYDRAstor', detail: 'scale-out backup storage, rated to 350 PB' };
export const ngs = { label: 'NGS', detail: 'NEC’s in-house generative AI platform, 20,000 users' };

// Each bullet is written once, so the three versions can't drift apart.
export const did = {
  pipeline:
    'Rebuilt the backend’s CI/CD test pipeline from scratch to run across 10+ servers in parallel. Coverage reached 90%, manual testing fell by 40% and deployments got 20% faster for every team.',
  performance: 'Found and removed lock contention in critical backend paths, improving system performance by 20%.',
  bugs: 'Fixed more than 100 bugs and shipped the fixes as module patch releases.',
  incidents: 'Worked with the support team to cut incident response time by 30% on systems running at 99.9% uptime.',
  features: 'Shipped new backend features from requirements through to release.',
  award: 'Received NEC’s Value Engineering (VE) President’s Award.',
  gateway: 'Built backend services for the gateway, which holds 500 concurrent streams with 25 ms of p99 overhead.',
  availability: 'Kept availability at 99.9% with rate limiting, circuit breakers and automatic inference failover.',
  gatewayShort: 'Built backend services for the gateway, which holds 500 concurrent streams at 99.9% availability.',
  retrieval: 'Added BM25 hybrid search and a cross-encoder reranker, raising retrieval recall@10 from 0.71 to 0.89.',
  firstToken: 'Cut p95 time to first token by 35% with semantic caching and pooled inference connections.',
  batching: 'Added dynamic request batching, raising GPU utilization by 30% and cutting inference cost by 25%.',
  inference: 'Cut p95 time to first token by 35% with semantic caching and inference cost by 25% with GPU batching.',
  logins: 'Co-led the Central Authentication Service optimization that made peak-hour logins about 10× faster.',
  sms: 'Designed a multi-provider SMS routing service that stayed about 99% available during outages.',
  automation: 'Built a cloud automation and change management platform for operations across Kubernetes clusters.',
  compatibility: 'Wrote a MySQL compatibility layer for a MariaDB-based framework ahead of its migration to TiDB.',
  shipment: 'Co-led performance work on a high-volume shipment application, tuning its APIs and database.',
};

export const careerBreak = {
  line: 'Career break',
  text: 'moved to Japan and learned Japanese from scratch (NAT-TEST N3)',
  dates: 'Jan 2023 – Feb 2024',
};

export const built = {
  epzeroEngine:
    'Wrote the whole engine myself, including the HNSW index, hand-written AVX-512 distance kernels, lock-free reads, a write-ahead log and a replicated cluster behind a Go router.',
  epzeroSpeed:
    'Benchmarked it on dedicated servers against five other libraries. It answers 1.3–4.2× as many queries per second as Zilliz’s Glass (the fastest of them) and 1.12× as many as Meta’s FAISS at equal recall.',
  epzeroRelease: 'Published it on PyPI with LangChain, LlamaIndex and Haystack integrations.',
  allfatherPipeline:
    'Built a ranking pipeline that reads a bug report and returns the functions most likely to need the fix, using BM25, code embeddings, LambdaMART and a Qwen3 reranker I fine-tuned with LoRA.',
  allfatherResult:
    'Tested it on 580 recent bugs in six languages. It puts a changed function in the top 10 for 77.6% of them, level with SweRank’s retriever (76.9%) and far ahead of frontier models asked once (52.6% at best).',
  allfatherLite: 'Raised top-10 accuracy on SWE-bench Lite from 32.6% with plain BM25 to 79.4%.',
  maatPlatform: 'Built a payment platform around a double-entry ledger, in Java and Kotlin on Kafka and TiDB.',
  maatChaos: 'Wrote a chaos tool that kills services mid-payment and audits every wallet: no money lost in 13 runs.',
};

export const project = {
  epzero: { name: 'Epzero', paper: 'paper in preparation (CLEF 2027)', link: { text: 'epzero.dev', href: 'https://epzero.dev/' }, dates: '2026' },
  allfather: { name: 'Allfather', paper: 'paper in preparation (IISTA 2027)', link: { text: 'allfather.dev', href: 'https://allfather.dev/' }, dates: '2026' },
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
    'I am a software engineer with nearly four years of experience, now at NEC. On my own I built a vector database that outperforms Meta’s FAISS and a code search engine that matches the best published retriever.',
  experience: [
    {
      ...nec,
      groups: [
        { ...hydrastor, points: [did.pipeline, did.performance, did.bugs, did.award] },
        { ...ngs, points: [did.gatewayShort, did.retrieval, did.inference] },
      ],
    },
    careerBreak,
    { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms, did.automation] }] },
  ],
  projectsTitle: 'Projects',
  projects: [
    { ...project.epzero, tagline: 'vector database written from scratch in C++20', points: [built.epzeroEngine, built.epzeroSpeed, built.epzeroRelease] },
    {
      ...project.allfather,
      tagline: 'finds the function behind a bug report',
      points: [
        built.allfatherPipeline,
        built.allfatherResult,
        built.allfatherLite,
      ],
    },
    { ...project.maat, tagline: 'QR payment platform', points: [built.maatPlatform, built.maatChaos] },
  ],
  education,
  skills: [
    { label: 'Languages', items: 'C++, Python, Java, Kotlin, Go, TypeScript, SQL' },
    { label: 'Backend', items: 'Distributed Systems, Microservices, System Design, Spring Boot, gRPC, Kafka, Redis, TiDB' },
    { label: 'AI and ML', items: 'PyTorch, LLM Fine-Tuning (LoRA), RAG, Learning to Rank, Embeddings, Vector Search' },
    { label: 'Infrastructure', items: 'Linux, AWS, Azure, Docker, Kubernetes, Terraform, CI/CD, Observability, OpenTelemetry' },
    spoken,
  ],
  extras,
};
