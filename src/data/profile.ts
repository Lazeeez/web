export const profile = {
  name: 'Lajat Manekar',
  role: 'Backend and AI infrastructure engineer',
  location: 'Tokyo, Japan',
  email: 'lajatm9@gmail.com',
  github: 'https://github.com/Lazeeez',
  linkedin: 'https://www.linkedin.com/in/lajat-manekar-50137317a/',
  resume: '/resume',
  description:
    'Lajat Manekar builds backend systems and AI infrastructure in Tokyo. Explore his work at NEC, on-device inference, vector search and code search.',
};

export const experience = [
  {
    period: 'Feb 2024 – Present',
    title: 'Backend Engineer',
    org: 'NEC Corporation',
    place: 'Tokyo, Japan',
    note: 'via Human Resocia',
    groups: [
      {
        id: 'ngs',
        label: 'Generative AI',
        reference: { label: 'NEC’s technical overview of NGS', href: 'https://www.nec.com/en/global/techrep/journal/g23/n02/230208.html' },
        name: 'NEC Generative AI Service',
        intro: 'I helped build NGS from scratch. It had 200,000 users as of December 2026. I owned the retrieval, inference and API gateway services and worked with the team on model training and refinement.',
        points: [
          'Improved retrieval across **2 million documents**. Combining BM25 and vector search with a cross-encoder reranker raised recall@10 from **71% to 89%**.',
          'Introduced dynamic batching to serve more requests together. GPU utilization rose 30% and **inference cost per request fell 25%**.',
          'Reduced **p95 time to first token by 35%** with semantic caching and pooled connections to inference servers.',
          'Built gateway services that handled **500 concurrent streams** with 25 ms of p99 overhead. Added automatic failover, rate limits and circuit breakers.',
        ],
      },
      {
        id: 'hydrastor',
        label: 'Storage infrastructure',
        name: 'NEC HYDRAstor',
        intro: 'I take backend features from design through release for NEC’s distributed backup system. My work spans concurrency, automated testing and incident response.',
        points: [
          'Traced a performance bottleneck to threads waiting on locks. Removing that contention improved **system performance by 20%**.',
          'Rebuilt the CI/CD pipeline to run tests in parallel across **10+ servers**. Coverage reached **90%**, manual testing fell 40% and deployments became 20% faster.',
          'Refactored **5,000+ lines** of legacy code while delivering new modules and releasing patches for more than 100 bugs.',
          'Worked with support engineers to cut **incident response time by 30%** on systems running at 99.9% uptime.',
        ],
      },
    ],
  },
  {
    period: 'Jan 2022 – Jan 2023',
    title: 'Associate Software Engineer',
    org: 'ElasticRun',
    place: 'Pune, India',
    note: 'promoted from intern',
    groups: [
      {
        id: 'authentication',
        label: 'Backend services',
        name: 'Authentication and messaging',
        intro: '',
        points: [
          'Co-led performance work on the central authentication service. Peak-hour logins became **about 10× faster**.',
          'Designed SMS routing across multiple providers, keeping availability near **99%** during provider outages.',
        ],
      },
      {
        id: 'platform',
        label: 'Platform engineering',
        name: 'Databases and cloud automation',
        intro: '',
        points: [
          'Built the MySQL compatibility layer that prepared a MariaDB-based framework for migration to **TiDB**.',
          'Owned the core application framework and built a platform for managing changes across **Kubernetes clusters**.',
        ],
      },
    ],
  },
];

export const education = [
  {
    title: 'MS in Computer Science, Artificial Intelligence',
    org: 'Georgia Institute of Technology',
  },
  {
    title: 'B.Tech in Computer Science',
    org: 'Vishwakarma Institute of Technology, Pune',
  },
];

// Every group names the work that proves it, so a skill is never just a word on a list.
export const skills = [
  {
    area: 'AI infrastructure',
    example: 'At NEC I batched requests to reduce inference costs. In Kairo I managed GPU memory so a local assistant could share a laptop with other apps.',
    items: ['Python', 'C#', 'ONNX Runtime', 'DirectML', 'CUDA', 'LLM serving'],
    proof: [
      { label: 'NEC NGS', href: '/#ngs' },
      { label: 'Kairo', href: '/work/kairo#runtime' },
    ],
  },
  {
    area: 'Backend and distributed systems',
    example: 'I traced lock contention in a backup system and tested whether a payment ledger could recover from crashes without charging anyone twice.',
    items: ['Java', 'Kotlin', 'Go', 'gRPC', 'Kafka', 'Redis', 'TiDB', 'Kubernetes', 'OpenTelemetry'],
    proof: [
      { label: 'HYDRAstor', href: '/#hydrastor' },
      { label: 'Maat', href: '/work/maat#idea' },
      { label: 'Epzero cluster', href: '/work/epzero#how' },
    ],
  },
  {
    area: 'Storage and performance',
    example: 'I built a vector index and measured how compression, memory layout and search depth affect both throughput and the quality of the results.',
    items: ['C++20/23', 'SIMD', 'AVX2', 'AVX-512', 'NEON', 'HNSW', 'Quantization', 'WebAssembly'],
    proof: [
      { label: 'Epzero', href: '/work/epzero#benchmarks' },
      { label: 'Epzero Pro', href: '/work/epzero-pro#compression' },
    ],
  },
  {
    area: 'Retrieval and model evaluation',
    example: 'I tested code search against real bug fixes, built a debugger that replays agent runs offline and designed paired trials to catch tool errors after a model change.',
    items: ['Hybrid search', 'RAG', 'PyTorch', 'LambdaMART', 'LoRA', 'MCP', 'Differential testing'],
    proof: [
      { label: 'Allfather', href: '/work/allfather#benchmarks' },
      { label: 'Khonsu', href: '/work/khonsu#how' },
      { label: 'Cali', href: '/work/cali#confirmation' },
    ],
  },
];

export const openSource = [
  {
    title: 'Google Summer of Code 2023, MariaDB',
    body: 'One of six contributors MariaDB selected, assigned a fuzzing pipeline for its distributed ColumnStore engine.',
    links: [
      { label: 'MariaDB announcement', href: 'https://mariadb.org/mariadb-is-part-of-google-summer-of-code-2023/' },
      { label: 'GSoC project', href: 'https://summerofcode.withgoogle.com/programs/2023/projects/LoXFeRXL' },
    ],
  },
  {
    title: 'TheAlgorithms/C-Plus-Plus',
    body: 'Six merged contributions, including Graham scan, recursive tree traversals and a solution to the partition problem.',
    links: [
      {
        label: 'All six contributions',
        href: 'https://github.com/TheAlgorithms/C-Plus-Plus/commits/master/?author=Lazeeez',
      },
      { label: 'Graham scan', href: 'https://github.com/TheAlgorithms/C-Plus-Plus/pull/1836' },
      { label: 'Tree traversals', href: 'https://github.com/TheAlgorithms/C-Plus-Plus/pull/1865' },
    ],
  },
];

export const earlierWork = [
  {
    title: 'Comprehensive AR Dictionary',
    year: '2021',
    body: 'Overlays word meanings on the camera view.',
    stack: 'ARCore, Unity, C#, GCP',
    href: 'https://github.com/Lazeeez/Comprehensive-AR-Dictionary',
  },
  {
    title: 'Review Categorizer',
    year: '2020',
    body: 'Classifies e-commerce reviews as constructive or destructive.',
    stack: 'Python, PyTorch',
    href: 'https://github.com/Lazeeez/Review-categorizer',
  },
  {
    title: 'ETL Batch Processing',
    year: '2020',
    body: 'Batch data integration on Hadoop.',
    stack: 'Sqoop, Hue, Bash, MySQL',
    href: 'https://github.com/Lazeeez/ETL-Batch-Processing',
  },
];

export const about = [
  'I grew up in Nagpur, studied computer science in Pune and started my career at ElasticRun. In 2023, MariaDB selected me for Google Summer of Code to work on fuzz testing for ColumnStore.',
  'I learned Japanese from scratch, passed NAT-TEST N3 and moved to Tokyo in February 2024. I work in Japanese, speak English and am learning German. Outside engineering, I skate and surf.',
  'I’m pursuing an MS in Computer Science at Georgia Tech, specializing in artificial intelligence.',
];
