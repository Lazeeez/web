// Role-specific versions of the résumé, built locally by `npm run resumes` and never published.
// Each one shares my contact details, education and open-source work with the public résumé and
// gives its space to the experience and projects that role looks for.
import { built, careerBreak, contact, did, education, elasticrun, extras, hydrastor, nec, ngs, project, spoken } from './resume.ts';

export const variants = {
  ai: {
    ...contact,
    title: 'AI and Machine Learning Engineer',
    summary:
      'I build retrieval, ranking and LLM systems, at NEC and on my own. My bug localizer Allfather matches the best published retriever. I have two research papers in preparation and am pursuing an MS in AI at Georgia Tech.',
    experience: [
      {
        ...nec,
        groups: [
          { ...ngs, points: [did.retrieval, did.firstToken, did.batching, did.gatewayShort] },
          { ...hydrastor, points: [did.pipeline, did.award] },
        ],
      },
      careerBreak,
      { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms] }] },
    ],
    projectsTitle: 'Projects and Research',
    projects: [
      {
        ...project.allfather,
        tagline: 'finds the function behind a bug report',
        points: [
          built.allfatherPipeline,
          'Fine-tuned the reranker on in-domain hard negatives on a university GPU cluster. Top-10 accuracy on SWE-bench Lite rose from 32.6% with plain BM25 to 79.4%.',
          'Built a benchmark of 580 recent bugs in six languages. Allfather puts a changed function in the top 10 for 77.6% of them, level with SweRank’s retriever (76.9%) and far ahead of frontier models asked once (52.6% at best).',
          'Ran coding agents and open-weight models (served with vLLM) on the same bugs. Agents that read the code still lead at 86.4%, which is the gap I am working on now.',
        ],
      },
      {
        ...project.epzero,
        tagline: 'vector database and retrieval research',
        points: [
          'Wrote a vector search engine in C++20 that answers 1.3–4.2× as many queries per second as Zilliz’s Glass and 1.12× as many as Meta’s FAISS at equal recall.',
          'Running a pre-registered study on LongEval (1.66M documents) of how approximate indexes behave as a collection grows. So far, HNSW misses newly inserted documents 1.5–1.6× as often, which I traced to insertion order.',
          built.epzeroRelease,
        ],
      },
    ],
    education,
    skills: [
      { label: 'Machine Learning', items: 'PyTorch, Hugging Face Transformers, LoRA Fine-Tuning (PEFT), Cross-Encoders, Learning to Rank' },
      { label: 'LLM Systems and NLP', items: 'RAG, Information Retrieval, Embeddings, Vector Search, Reranking, Inference Batching, vLLM' },
      { label: 'Evaluation', items: 'Benchmark Design, Pre-registered Studies, Significance Testing, SWE-bench, BEIR, LongEval' },
      { label: 'Programming', items: 'Python, C++, TypeScript, Java, Go, SQL, Linux, Docker, Kubernetes, AWS, Slurm' },
      spoken,
    ],
    extras,
  },

  backend: {
    ...contact,
    title: 'Backend Software Engineer',
    summary:
      'I am a backend engineer at NEC with nearly four years of experience. On my own I built a replicated vector database that outperforms Meta’s FAISS and a payment platform that loses no money under chaos testing.',
    experience: [
      {
        ...nec,
        groups: [
          { ...hydrastor, points: [did.pipeline, did.performance, did.bugs, did.incidents, did.award] },
          { ...ngs, points: [did.gateway, did.availability] },
        ],
      },
      careerBreak,
      { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms, did.shipment, did.compatibility] }] },
    ],
    projectsTitle: 'Projects',
    projects: [
      {
        ...project.epzero,
        tagline: 'replicated vector database in C++20',
        points: [
          built.epzeroSpeed,
          'Made reads lock-free: search scales 10× on 12 cores and heavy writes cost readers only 9% of throughput.',
          'Built a replicated cluster with a write-ahead log behind a Go router. In failover tests it loses no acknowledged writes and its strong reads pass a linearizability checker.',
          'Tested crash safety by tearing a write at every byte offset and fuzzed every file parser in CI.',
        ],
      },
      {
        ...project.maat,
        tagline: 'QR payment platform',
        points: [
          built.maatPlatform,
          built.maatChaos,
          'Made overdrafts impossible: of 1,000 concurrent debits on a ¥300 wallet, exactly 300 succeed.',
          'Measured 150 payments per second at 63 ms p99 latency on one machine, with no failed requests.',
        ],
      },
    ],
    education,
    skills: [
      { label: 'Languages', items: 'Java, Kotlin, C++, Go, Python, SQL, Shell' },
      { label: 'Frameworks and Data', items: 'Spring Boot, gRPC, REST APIs, Kafka, Redis, TiDB, MySQL, DynamoDB, JUnit, Testcontainers' },
      { label: 'Systems', items: 'Distributed Systems, Microservices, System Design, Concurrency, Replication, Fault Tolerance, Idempotency' },
      { label: 'Infrastructure', items: 'Linux, AWS, Azure, Docker, Kubernetes, Helm, Terraform, Envoy, CI/CD, Prometheus, OpenTelemetry' },
      spoken,
    ],
    extras,
  },
};

export const files = {
  mixed: 'Lajat_Manekar_Resume_Backend_and_AI',
  ai: 'Lajat_Manekar_Resume_AI_Engineer',
  backend: 'Lajat_Manekar_Resume_Backend_Engineer',
};
