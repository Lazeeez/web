// The résumé's content, chosen for one page. Everything here is plain text, because applicant
// tracking systems read text in order and drop anything decorative.

export const resume = {
  name: 'Lajat Manekar',
  title: 'Backend and AI Engineer',
  location: 'Tokyo, Japan',
  contact: [
    { text: 'lajatm9@gmail.com', href: 'mailto:lajatm9@gmail.com' },
    { text: 'lajatbeinga.dev', href: 'https://lajatbeinga.dev' },
    { text: 'github.com/Lazeeez', href: 'https://github.com/Lazeeez' },
    { text: 'linkedin.com/in/lajat-manekar-50137317a', href: 'https://www.linkedin.com/in/lajat-manekar-50137317a/' },
  ],
  summary:
    'Backend and AI engineer with nearly 4 years of experience across enterprise storage, distributed systems and information retrieval. Built a vector database that outperforms FAISS and hnswlib, and a payment platform that lost no money under chaos testing.',
  experience: [
    {
      role: 'Backend Engineer',
      company: 'Human Resocia (NEC HYDRAstor and NEC Generative AI Service)',
      location: 'Tokyo, Japan',
      dates: 'Feb 2024 – Present',
      points: [
        'Engineered the backend of NEC HYDRAstor, a scale-out enterprise backup system rated to 350 PB, raising system performance by 20% through algorithm and code optimization.',
        'Rebuilt the entire backend CI/CD testing pipeline, reaching 90% test coverage, cutting manual testing by 40% and speeding up deployments by 20%.',
        'Reduced incident response time by 30% with support and engineering teams, on systems running at 99.9% uptime.',
        'Shipped new product features and refactored 5,000+ lines of legacy code on a mature enterprise codebase.',
        'Engineered on NGS, NEC’s in-house generative AI platform, reported by NEC at 20,000 users.',
      ],
    },
    {
      role: 'Associate Software Engineer (promoted from Intern)',
      company: 'ElasticRun',
      location: 'Pune, India',
      dates: 'Jan 2022 – Jan 2023',
      points: [
        'Led a 20,000+ line migration from Angular to Flutter, improving app performance and reducing critical defects.',
        'Designed a containerized cloud development environment, raising team development speed by about 20%.',
        'Increased module throughput by 12% through targeted optimization.',
      ],
    },
  ],
  projects: [
    {
      name: 'Epzero, a vector database built from scratch',
      links: [{ text: 'epzero.dev', href: 'https://epzero.dev/' }, { text: 'lajatbeinga.dev/work/epzero', href: 'https://lajatbeinga.dev/work/epzero' }],
      stack: 'C++20, AVX-512, WebAssembly, Go, gRPC',
      points: [
        'Built an HNSW engine with hand-written SIMD and lock-free reads, beating hnswlib by 1.08x and FAISS by 1.12x at 0.95 recall.',
        'Added a crash-safe write-ahead log and replication, with strong reads verified linearizable under crashes and partitions.',
      ],
    },
    {
      name: 'Allfather, AI bug localization',
      links: [{ text: 'allfather.dev', href: 'https://allfather.dev/' }, { text: 'lajatbeinga.dev/work/allfather', href: 'https://lajatbeinga.dev/work/allfather' }],
      stack: 'Python, PyTorch, LightGBM, TypeScript, WebAssembly',
      points: [
        'Built a ranking cascade (BM25, embeddings, LambdaMART, fine-tuned cross-encoder) that found the changed function in the top 10 for 79.4% of 291 SWE-bench bugs.',
        'Scored 79.7% on a sealed holdout of 184 unseen projects, at about $0.0002 per issue against $0.46+ for LLM agents.',
      ],
    },
    {
      name: 'Khonsu, a time-travel debugger for AI agents',
      links: [{ text: 'lazeeez.github.io/Khonsu', href: 'https://lazeeez.github.io/Khonsu/' }, { text: 'lajatbeinga.dev/work/khonsu', href: 'https://lajatbeinga.dev/work/khonsu' }],
      stack: 'C++23, Python, TypeScript, WebAssembly',
      points: [
        'Built a recording proxy that replays any agent run bit-exactly with no model: 24 of 24 replays identical, 16 of 16 live re-runs not.',
        'Designed a persistent Merkle state store with O(1) fork, and published Python and JavaScript SDKs to PyPI and npm.',
      ],
    },
    {
      name: 'Maat, a QR payment platform',
      links: [{ text: 'maatwallet.app', href: 'https://maatwallet.app/' }, { text: 'lajatbeinga.dev/work/maat', href: 'https://lajatbeinga.dev/work/maat' }],
      stack: 'Java, Kotlin, gRPC, Kafka, TiDB, Redis, DynamoDB, Envoy, Kubernetes',
      points: [
        'Built a double-entry ledger with idempotency keys, a transactional outbox and crash recovery, losing no money across 13 load and chaos runs.',
        'Sustained 150 payments per second at 63 ms p99 on one machine, verified with a custom chaos testing tool.',
      ],
    },
  ],
  education: [
    { degree: 'Master of Science in Computer Science (AI Specialization)', school: 'Georgia Institute of Technology', dates: 'Jan 2026 – Present' },
    { degree: 'Bachelor of Technology', school: 'Vishwakarma Institute of Technology, Pune', dates: 'Aug 2018 – Jul 2022' },
  ],
  skills: [
    { label: 'Languages', items: 'C++, Python, Java, Kotlin, Go, TypeScript, SQL, Shell' },
    { label: 'Backend and Systems', items: 'Distributed Systems, Concurrency, gRPC, Kafka, Redis, TiDB, DynamoDB, PostgreSQL, WebAssembly' },
    { label: 'AI and Machine Learning', items: 'PyTorch, LightGBM, Learning to Rank, Embeddings, Vector Search, Hybrid Retrieval, LLM Fine-Tuning' },
    { label: 'Infrastructure', items: 'AWS, GCP, Docker, Kubernetes, Helm, Terraform, CI/CD, Jenkins, Prometheus, Grafana, OpenTelemetry' },
    { label: 'Spoken Languages', items: 'English, Japanese (NAT-TEST N3)' },
  ],
  openSource: [
    { text: 'Top 50 all-time contributor to TheAlgorithms/C-Plus-Plus (34,800+ GitHub stars), adding Graham scan, partition problem and tree traversal algorithms and reworking core search and sort implementations.', href: 'https://github.com/TheAlgorithms/C-Plus-Plus/graphs/contributors' },
    { text: 'Selected as one of six MariaDB contributors for Google Summer of Code 2023, assigned the fuzzing pipeline for the distributed ColumnStore engine.', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
    { text: 'Created a Hacktoberfest 2021 mentorship initiative that guided first-time open-source contributors, forked 65 times.', href: 'https://github.com/Lazeeez/HacktoberFest-21' },
  ],
};
