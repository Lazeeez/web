export const profile = {
  name: 'Lajat Manekar',
  role: 'Backend and AI engineer',
  location: 'Tokyo, Japan',
  email: 'lajatm9@gmail.com',
  github: 'https://github.com/Lazeeez',
  linkedin: 'https://www.linkedin.com/in/lajat-manekar-50137317a/',
  resume: '/Lajat_Manekar_Resume.pdf',
  description:
    'Backend and AI engineer in Tokyo. Backend of NEC HYDRAstor, plus a vector database, a learned code search engine, a time-travel debugger for AI agents and a payment core.',
};

export const experience = [
  {
    period: 'Feb 2024 – Present',
    title: 'Backend Engineer',
    org: 'Human Resocia · NEC HYDRAstor and NGS',
    place: 'Tokyo, Japan',
    stack: '',
    points: [
      'Backend engineer on NEC HYDRAstor, a scale-out storage grid rated to 350 PB of effective capacity and 5 PB/hr of backup throughput.',
      'Rebuilt the entire backend CI/CD testing pipeline.',
      'Optimized backend code and shipped new product features.',
      'Engineer on NGS, the NEC Generative AI Service: NEC’s in-house LLM platform, which NEC reports at 20,000 users.',
    ],
  },
  {
    period: '2023',
    title: 'Relocation to Japan',
    org: 'Offer from a Tokyo employer',
    place: 'Pune, India',
    stack: '',
    points: [
      'Accepted an offer from a Japanese company and began Japanese classes in April, later passing the NAT-TEST at N3.',
      'Selected for Google Summer of Code with MariaDB in the same year.',
    ],
  },
  {
    period: 'Jan 2022 – Jan 2023',
    title: 'Intern, then Associate Software Engineer',
    org: 'ElasticRun',
    place: 'Pune, India',
    stack: 'Python, TypeScript, Dart, Flutter, Angular, AWS, MongoDB, Docker, Jenkins',
    points: [
      'Led a 20,000+ line migration from Angular to Flutter.',
      'Designed the team’s containerised cloud dev environment, raising development speed by about 20%.',
      'Mentored interns across 10+ legacy projects.',
    ],
  },
];

export const education = [
  {
    period: 'Jan 2026 – Present',
    title: 'MS in Computer Science, Artificial Intelligence',
    org: 'Georgia Institute of Technology',
  },
  {
    period: '2018 – 2022',
    title: 'B.Tech',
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
    body: 'Every Allfather improvement ships with a paired significance test. Every Epzero optimisation had to win an interleaved A/B test or be deleted.',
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
    body: 'Six merged pull requests to the open-source C++ algorithms collection.',
    links: [
      {
        label: 'Merged PRs',
        href: 'https://github.com/TheAlgorithms/C-Plus-Plus/pulls?q=is%3Apr+is%3Amerged+author%3ALazeeez',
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
