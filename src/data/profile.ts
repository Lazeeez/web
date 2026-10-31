export const profile = {
  name: 'Lajat Manekar',
  role: 'Backend and AI engineer',
  location: 'Tokyo, Japan',
  email: 'lajatm9@gmail.com',
  github: 'https://github.com/Lazeeez',
  linkedin: 'https://www.linkedin.com/in/lajat-manekar-50137317a/',
  resume: '/resume',
  description:
    'Lajat Manekar is a backend and AI engineer in Tokyo, working on NEC HYDRAstor and NGS. Solo builder of a vector database, AI code search and a payment platform.',
};

export const experience = [
  {
    period: 'Feb 2024 – Present',
    title: 'Backend Engineer',
    org: 'Human Resocia, assigned to NEC · HYDRAstor and NGS',
    place: 'Tokyo, Japan',
    stack: '',
    points: [
      'Engineer the backend of NEC HYDRAstor, a scale-out storage grid rated to 350 PB and 5 PB/hr, where every change has to stay correct on systems customers rely on to recover.',
      'Received the NEC Value Engineering (VE) President’s Award.',
      'Rebuilt the entire backend CI/CD testing pipeline from scratch on 10+ concurrent servers, reaching 90% test coverage.',
      'Cut manual testing by 40% and made deployments 20% faster through that automation.',
      'Raised overall system performance by 20% with better algorithms, modern libraries and new high-performance modules.',
      'Fixed a production backend issue for major clients by shipping a rolling update during peak hours.',
      'Shipped new backend modules and product features from requirements through to release.',
      'Refactored 5,000+ lines of legacy code to make critical areas maintainable and safe to change.',
      'Worked with support and engineering teams to cut incident response time by 30%, on systems running at 99.9% uptime.',
      'Engineer on NGS, the NEC Generative AI Service: NEC’s in-house LLM platform, which NEC reports at 20,000 users.',
      'Led 20+ knowledge-transfer sessions, spreading system knowledge across the team.',
      'Work day to day in a Japanese engineering environment, after learning the language from scratch to join it.',
    ],
  },
  {
    period: '2023',
    title: 'Relocation to Japan',
    org: 'Offer from a Tokyo employer',
    place: 'Pune, India',
    stack: '',
    points: [
      'Accepted an offer from a company in Japan, and began learning Japanese from scratch in April.',
      'Passed the NAT-TEST at N3 and moved to Tokyo in February 2024.',
      'Selected as one of MariaDB’s six Google Summer of Code contributors, assigned the ColumnStore fuzzing pipeline.',
    ],
  },
  {
    period: 'Jan 2022 – Jan 2023',
    title: 'Intern, then Associate Software Engineer',
    org: 'ElasticRun',
    place: 'Pune, India',
    stack: 'Angular, MySQL, MariaDB, TiDB, Kettle, Electron, Kubernetes',
    points: [
      'Co-led the optimization of the Central Authentication Service, achieving approximately 10x faster peak-period logins.',
      'Designed a multi-provider SMS routing service, achieving approximately 99% availability during outages.',
      'Co-led performance optimization for a high-volume shipment application, enhancing API and database efficiency.',
      'Developed a cloud automation and change management platform, centralizing operations across Kubernetes clusters.',
      'Developed a MySQL compatibility layer for a MariaDB framework, facilitating TiDB migration readiness.',
      'Owned the evolution of the core application framework, translating requirements into reusable platform capabilities.',
      'Engineered backend and Kettle ETL workflows for efficient bank statement tracking and balance requests.',
      'Strengthened an inherited Electron-based application, enhancing security and compliance across multiple operating systems.',
      'Developed a comprehensive Angular application, focusing on reusable core modules and real-time backend integration.',
      'Streamlined travel and expense workflows for internal operations, enhancing employee request and reimbursement processes.',
    ],
  },
];

// The day job, told in the detail the public record and confidentiality allow.
export const workstreams = [
  {
    title: 'Backend engineering on NEC HYDRAstor',
    summary: 'Engineer on the backend of a scale-out storage grid rated to 350 PB, optimizing core code and raising system performance by 20%.',
    body: 'HYDRAstor is a grid of storage nodes that backs up enterprise data. It deduplicates inline across the whole grid and erasure-codes data for resilience, so a change in the backend has to stay correct on systems customers rely on to recover. I work inside that backend, finding where it spends its time and rewriting the code that matters. That work raised system performance by about 20%.',
    stat: '+20%',
    statLabel: 'system performance',
  },
  {
    title: 'Rebuilt the backend CI/CD testing pipeline',
    summary: 'Rebuilt the entire backend CI/CD testing pipeline, reaching 90% coverage, cutting manual testing by 40% and speeding deployments by 20%.',
    body: 'When a storage system’s tests are slow or manual, every release is a risk. I rebuilt the entire backend CI/CD testing pipeline from scratch, on 10+ concurrent servers. It reached 90% test coverage, cut manual testing by 40% and made deployments 20% faster, so the team could ship with more confidence and less ceremony.',
    stat: '90%',
    statLabel: 'test coverage',
  },
  {
    title: 'Shipped features into a production platform',
    summary: 'Shipped new product features end to end, and refactored 5,000+ lines of legacy code to make them safe to change.',
    body: 'I’ve taken new product features from requirements through to release on a mature enterprise codebase. Much of that work is making old code safe to change first, so I refactored more than 5,000 lines of legacy code for maintainability along the way.',
    stat: '5,000+',
    statLabel: 'legacy lines refactored',
  },
  {
    title: 'Keeping enterprise systems healthy',
    summary: 'Worked with support and engineering to cut incident response time by 30%, on systems running at 99.9% uptime.',
    body: 'Enterprise systems don’t get to be down. I work with support and engineering teams on production issues, and we cut incident response time by 30% on systems running at 99.9% uptime.',
    stat: '−30%',
    statLabel: 'incident response time',
  },
  {
    title: 'Generative AI at NEC',
    summary: 'Engineer on NGS, the NEC Generative AI Service: NEC’s in-house LLM platform, which NEC reports at 20,000 users.',
    body: 'NGS, the NEC Generative AI Service, is the in-house LLM platform NEC built for its own employees, which NEC reports at 20,000 users. I engineer on it, which puts me at the point where backend reliability meets production AI.',
    stat: '20,000',
    statLabel: 'NGS users, reported by NEC',
  },
  {
    title: 'Raising the team around me',
    summary: 'Led 20+ knowledge-transfer sessions, spreading system knowledge across the team.',
    body: 'Large systems live or die on shared understanding. I’ve led more than 20 knowledge-transfer sessions, working in a Japanese engineering environment after learning the language from scratch to join it.',
    stat: '20+',
    statLabel: 'knowledge-transfer sessions',
  },
];

export const education = [
  {
    period: 'Expected Fall 2027',
    title: 'MS in Computer Science, Artificial Intelligence',
    org: 'Georgia Institute of Technology',
  },
  {
    period: '2018 – 2022',
    title: 'B.Tech in Computer Science',
    org: 'Vishwakarma Institute of Technology, Pune',
  },
];

// Every group names the work that proves it, so a skill is never just a word on a list.
export const skills = [
  {
    area: 'Systems and performance',
    items: ['C++20/23', 'SIMD: AVX2, AVX-512, NEON', 'Lock-free concurrency', 'WebAssembly', 'Sanitizers', 'libFuzzer'],
    proof: [
      { label: 'Epzero', href: '/work/epzero' },
      { label: 'Khonsu', href: '/work/khonsu' },
    ],
  },
  {
    area: 'Backend and distributed systems',
    items: ['Java', 'Kotlin', 'Go', 'Python', 'gRPC', 'Kafka', 'Redis', 'TiDB', 'DynamoDB', 'Envoy'],
    proof: [
      { label: 'Maat', href: '/work/maat' },
      { label: 'Epzero cluster', href: '/work/epzero' },
    ],
  },
  {
    area: 'AI and retrieval',
    items: ['PyTorch', 'LambdaMART', 'LoRA fine-tuning', 'Embeddings', 'Hybrid search', 'HNSW', 'ONNX Runtime', 'Offline evaluation'],
    proof: [
      { label: 'Allfather', href: '/work/allfather' },
      { label: 'Epzero', href: '/work/epzero' },
    ],
  },
  {
    area: 'Infrastructure and operations',
    items: ['CI/CD', 'Kubernetes', 'Helm', 'Terraform', 'AWS', 'Cloudflare Workers', 'Prometheus', 'Grafana', 'OpenTelemetry', 'Ansible', 'Jenkins'],
    proof: [
      { label: 'Maat', href: '/work/maat' },
    ],
  },
];

export const principles = [
  {
    title: 'If it isn’t measured, it didn’t happen',
    body: 'Every Allfather improvement ships with a paired significance test. Every Epzero optimization had to win an interleaved A/B test or be deleted.',
  },
  {
    title: 'Kill your darlings in public',
    body: 'Graph reordering, LTO and call-graph expansion all sounded right. The numbers disagreed, so they’re gone, and the write-ups say why.',
  },
  {
    title: 'Break it before production does',
    body: 'I plant bugs to test the tests. I kill -9 mid-write. I check reads for linearizability under partitions. A guarantee that has never been attacked is only a hope.',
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
    body: 'Top 50 all-time contributor to this 34,800-star project, adding Graham scan, partition problem and tree traversal algorithms.',
    links: [
      {
        label: 'Contributors',
        href: 'https://github.com/TheAlgorithms/C-Plus-Plus/graphs/contributors',
      },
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
