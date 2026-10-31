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
    'Software engineer with about four years of experience across enterprise storage, generative AI platforms and high-performance retrieval. At NEC, works on HYDRAstor, a backup platform rated to 350 PB, and NGS, a generative AI platform for 20,000 users. Solo-built a vector database that beats Meta’s FAISS, and is pursuing an MS in Computer Science (AI) at Georgia Tech.',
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
            'Fixed a production backend issue for major clients by shipping a rolling update during peak hours.',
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
            'Accepted an offer in Tokyo, learned Japanese from scratch to NAT-TEST N3, and was selected for Google Summer of Code.',
          ],
        },
      ],
    },
    {
      role: 'Associate Software Engineer, promoted from Intern',
      company: 'ElasticRun (unicorn)',
      location: 'Pune, India',
      dates: 'Jan 2022 – Jan 2023',
      groups: [
        {
          points: [
            'Made peak-period logins about **10x faster** by co-leading optimization of the Central Authentication Service.',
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
      name: 'Epzero, a vector database built from scratch',
      links: [{ text: 'epzero.dev', href: 'https://epzero.dev/' }],
      stack: 'C++20, AVX-512, WebAssembly, Go, gRPC',
      dates: '2026',
      points: [
        'Beat **Meta’s FAISS by 12%** and hnswlib by 8% in QPS at 0.95 recall with SIMD kernels and acquire/release lock-free reads.',
        'Reached 109,186 QPS on 24 threads, and 175 µs p50 latency at 0.974 recall on a single thread.',
        'Lost zero writes when killing the primary under traffic, with a crash-safe WAL, replication and linearizable strong reads.',
      ],
    },
    {
      name: 'Allfather, AI bug localization',
      links: [{ text: 'allfather.dev', href: 'https://allfather.dev/' }],
      stack: 'Python, PyTorch, LightGBM, Qwen3, Jina Code',
      dates: '2026',
      points: [
        'Put the function to fix in the top 10 for **79.4%** of 291 SWE-bench bugs with LambdaMART and a LoRA-tuned Qwen3 reranker.',
        'Held 79.7% on a sealed holdout of 184 unseen projects, and reached 93.0% at file level on 300 SWE-bench Lite issues.',
        'Ranks up to 45,000 functions in 0.44 s, scoring 76% vs 77% for the best Claude 3.5 agent at about 1/2,300 of the cost.',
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
        'Guaranteed no overdrafts under contention, and built a verifier that flagged all 200 wallets corrupted by a planted bug.',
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
