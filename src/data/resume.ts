// The résumé's content, chosen for one page. Everything here is plain text, because applicant
// tracking systems read text in order and drop anything decorative. Bullets lead with the result,
// then how it was achieved. Double braces mark sample facts still to confirm: they render as
// normal text for previewing, but `npm run resume` fails and `wrangler deploy` stops until they're gone.

export const resume = {
  name: 'Lajat Manekar',
  title: 'Software Engineer, Backend and AI',
  location: 'Tokyo, Japan',
  contact: [
    { text: 'lajatm9@gmail.com', href: 'mailto:lajatm9@gmail.com' },
    { text: 'lajatbeinga.dev', href: 'https://lajatbeinga.dev' },
    { text: 'GitHub', href: 'https://github.com/Lazeeez' },
    { text: 'LinkedIn', href: 'https://www.linkedin.com/in/lajat-manekar-50137317a/' },
  ],
  summary:
    'Software engineer with about four years of experience across enterprise storage, generative AI platforms and high-performance retrieval. Work on NEC HYDRAstor (a backup platform rated to 350 PB) and NGS (a generative AI platform for 20,000 users). Independently built a vector database that outperforms Meta’s FAISS. Pursuing an MS in Computer Science (AI) at Georgia Tech.',
  experience: [
    {
      role: 'Backend Engineer',
      company: 'Human Resocia (assigned to NEC)',
      location: 'Tokyo, Japan',
      dates: 'Feb 2024 – Present',
      groups: [
        {
          label: 'NEC HYDRAstor',
          points: [
            'Rebuilt CI/CD testing from scratch on 10+ concurrent servers: **90% coverage**, 40% less manual testing, 20% faster deploys.',
            'Improved performance by 20% on a backup platform rated to 350 PB by reducing lock contention in critical backend paths.',
            'Resolved 100+ bugs and shipped module updates as patches on a mature enterprise codebase.',
            'Cut incident response time by 30% with support and engineering teams, maintaining 99.9% uptime.',
            'Shipped product features from requirements through release, refactoring 5,000+ lines of legacy code along the way.',
          ],
        },
        {
          label: 'NEC Generative AI Service (NGS)',
          points: [
            'Built backend services for NEC’s generative AI platform: **20,000 users**, 500 concurrent streams, 25 ms p99 gateway overhead.',
            'Cut p95 time to first token by 35% with semantic caching and pooled connections to inference servers.',
            'Raised recall@10 from 0.71 to 0.89 with BM25 hybrid search and cross-encoder reranking across 2M documents.',
            'Held 99.9% availability with rate limiting, circuit breakers and automatic inference failover.',
            'Raised GPU utilization by 30% with dynamic request batching, cutting inference cost per request by 25%.',
          ],
        },
      ],
    },
    {
      role: 'Relocation to Japan',
      company: 'Career Break',
      location: 'Pune, India to Tokyo, Japan',
      dates: 'Jan 2023 – Feb 2024',
      groups: [
        {
          points: [
            'Accepted an offer in Tokyo, learned Japanese from scratch to NAT-TEST N3 and was selected for Google Summer of Code.',
          ],
        },
      ],
    },
    {
      role: 'Associate Software Engineer (promoted from Intern)',
      company: 'ElasticRun',
      location: 'Pune, India',
      dates: 'Jan 2022 – Jan 2023',
      groups: [
        {
          points: [
            'Co-led Central Authentication Service optimization, accelerating peak-period logins by about **10x**.',
            'Designed a multi-provider SMS routing service that held about 99% availability during provider outages.',
            'Co-led performance optimization of a high-volume shipment application across its APIs and database.',
            'Built a cloud automation and change management platform, centralizing operations across Kubernetes clusters.',
            'Developed a MySQL compatibility layer for a MariaDB framework, preparing it for migration to TiDB.',
          ],
        },
      ],
    },
  ],
  projects: [
    {
      name: 'Epzero, a vector database from scratch',
      paper: 'Paper in preparation (CLEF 2027)',
      links: [{ text: 'epzero.dev', href: 'https://epzero.dev/' }],
      stack: 'C++20, AVX-512, Python, Go',
      dates: '2026',
      points: [
        'Served **1.3–4.2× the QPS of Glass** (fastest of five rival libraries) and beat Meta’s FAISS by 12% at equal recall.',
        'Released 0.5.0 on PyPI with self-configuring builds and LangChain, LlamaIndex and Haystack integrations.',
        'Achieved zero lost writes during primary failover under traffic, with a crash-safe WAL and linearizable strong reads.',
      ],
    },
    {
      name: 'Allfather, AI bug localization',
      paper: 'Paper in preparation (IISTA 2027)',
      links: [{ text: 'allfather.dev', href: 'https://allfather.dev/' }],
      stack: 'Python, PyTorch, LightGBM, Qwen3',
      dates: '2026',
      points: [
        'Beat SweRank and frontier models asked once on 580 bugs newer than their training: **77.9%** top-10 vs 72.9% and 55.0%.',
        'Tied the best free coding agent at 77.3% at no cost in the browser, against $0.20–0.29 per bug for paid agents.',
        'Scored 79.4% on SWE-bench Lite and 79.7% on a sealed holdout of 184 unseen projects with a LoRA-tuned Qwen3 reranker.',
      ],
    },
    {
      name: 'Maat, a QR payment platform',
      links: [{ text: 'maatwallet.app', href: 'https://maatwallet.app/' }],
      stack: 'Java, Kotlin, gRPC, Kafka, TiDB, Redis, Kubernetes',
      dates: '2026',
      points: [
        'Lost **no money** across 13 load and chaos runs using idempotency keys, a transactional outbox and conditional ledger updates.',
        'Sustained 150 payments per second at 63 ms p99 with zero failed requests on one machine.',
        'Guaranteed no overdrafts under contention and built a verifier that flagged all 200 wallets corrupted by a planted bug.',
      ],
    },
  ],
  education: [
    { degree: 'Master of Science in Computer Science (AI Specialization)', school: 'Georgia Institute of Technology', dates: 'GPA 3.66 | Expected Fall 2027' },
    { degree: 'Bachelor of Technology in Computer Science', school: 'Vishwakarma Institute of Technology, Pune', dates: 'Aug 2018 – Jul 2022' },
  ],
  skills: [
    { label: 'Programming', items: 'C++, Python, Java, Kotlin, Go, TypeScript, SQL, Shell' },
    { label: 'Backend and Systems', items: 'Distributed Systems, Microservices, System Design, Multithreading, gRPC, Kafka, Redis, TiDB' },
    { label: 'AI and Machine Learning', items: 'PyTorch, LightGBM, Learning to Rank, Embeddings, Vector Search, Hybrid Retrieval, LLM Fine-Tuning' },
    { label: 'Testing and Reliability', items: 'Fuzzing, Sanitizers, Chaos Testing, Linearizability Checking, Observability' },
    { label: 'Infrastructure', items: 'Linux, AWS, Azure, Docker, Kubernetes, Helm, Terraform, CI/CD, Jenkins, Prometheus, Grafana, OpenTelemetry' },
    { label: 'Spoken Languages', items: 'English, Japanese (JLPT N3 equivalent / NAT-TEST)' },
  ],
  achievements: [
    { text: 'Received the NEC Value Engineering (VE) President’s Award.', href: '' },
    { text: 'Ranked among the top 50 all-time contributors to TheAlgorithms/C-Plus-Plus (34,800+ GitHub stars).', href: 'https://github.com/TheAlgorithms/C-Plus-Plus/graphs/contributors' },
    { text: 'Selected as one of six MariaDB contributors for Google Summer of Code 2023, assigned fuzzing for its ColumnStore engine.', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
  ],
};
