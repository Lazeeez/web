// Role-specific versions of the résumé, built locally by `npm run resumes` and never published.
// Each one shares my contact details, education and open-source work with the public résumé and
// gives its space to the experience and projects that role looks for.
import { built, careerBreak, contact, did, education, elasticrun, extras, hydrastor, nec, ngs, project, spoken } from './resume.ts';

export const variants = {
  ai: {
    ...contact,
    title: 'AI and Machine Learning Engineer',
    summary:
      'I build retrieval, ranking and LLM systems, at NEC and on my own, with nearly four years of engineering experience. My bug localizer Allfather matches the best published retriever on 580 recent bugs. I have two research papers in preparation and am pursuing an MS in Computer Science (AI) at Georgia Tech.',
    experience: [
      {
        ...nec,
        groups: [
          { ...ngs, points: [did.retrieval, did.inference, did.gateway] },
          { ...hydrastor, points: [did.pipeline, did.performance, did.award] },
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
          'Fine-tuned the reranker on in-domain hard negatives on a university GPU cluster (L40S, A100, H100). Top-10 accuracy on SWE-bench Lite rose from 32.6% with plain BM25 to 79.4%, with 79.7% on a sealed holdout of 184 projects kept out of training.',
          'Built a benchmark of 580 recent bugs in six languages from 9,270 GitHub issues. Allfather puts a changed function in the top 10 for 77.6% of them, level with SweRank’s retriever (76.9%) and far ahead of frontier models asked once (52.6% at best).',
          'Ran coding agents and open-weight models (served with vLLM) on the same bugs; agents still lead at 86.4%.',
          'Trained its browser rankers on 7,843 issues from 192 projects and shipped it as a website and a GitHub Action.',
          'Checked every change with a paired significance test and logged every test-set run. When an audit showed my SweRank comparison was scored unevenly, I rescored every system and withdrew the claim.',
        ],
      },
      {
        ...project.epzero,
        tagline: 'vector database and retrieval research',
        points: [
          'Wrote a vector search engine in C++20 with hand-written SIMD kernels and lock-free reads. It answers 1.3–4.2× as many queries per second as Zilliz’s Glass and 1.12× as many as Meta’s FAISS at equal recall.',
          built.epzeroVibe,
          'Running a pre-registered study on LongEval (1.66M documents) of how approximate indexes behave as a collection grows. So far, HNSW misses newly inserted documents 1.5–1.6× as often, which I traced to insertion order.',
          'Added a recall guard that re-answers a sample of live queries exactly and adjusts search effort. It holds a 0.95 recall target under drift at 6–15% less cost than over-provisioning.',
          built.epzeroRelease,
        ],
      },
      {
        ...project.khonsu,
        tagline: 'time-travel debugger for AI agents',
        points: [
          'Built a debugger that records an AI agent’s run, replays it exactly with the model switched off and forks it from any call. All 24 replays matched the recording, while all 16 live re-runs differed.',
        ],
      },
    ],
    education,
    skills: [
      { label: 'Machine Learning', items: 'PyTorch, Hugging Face Transformers, LoRA Fine-Tuning (PEFT), Cross-Encoders, Learning to Rank, LightGBM' },
      { label: 'LLM Systems and NLP', items: 'RAG, Information Retrieval, Embeddings, Vector Search, Reranking, Inference Batching, Agents, vLLM' },
      { label: 'Evaluation', items: 'Benchmark Design, Pre-registered Studies, Significance Testing, SWE-bench, BEIR, LongEval' },
      { label: 'Programming', items: 'Python, C++, TypeScript, Java, Go, SQL, Linux, Docker, Kubernetes, AWS, Slurm GPU Clusters' },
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
          { ...hydrastor, points: [did.pipeline, did.performance, did.ship, did.bugs, did.award] },
          { ...ngs, points: [did.gateway, did.firstToken] },
        ],
      },
      careerBreak,
      { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms, did.shipment, did.automation, did.compatibility, did.framework] }] },
    ],
    projectsTitle: 'Projects',
    projects: [
      {
        ...project.epzero,
        tagline: 'replicated vector database in C++20',
        points: [
          built.epzeroSpeed,
          built.epzeroVibe,
          built.epzeroMemory,
          'Built a sharded, replicated cluster of C++ nodes behind a Go router, with epochs that fence stale writers. Failover tests lose no acknowledged writes and strong reads pass a linearizability checker.',
          'Tested the write-ahead log by tearing a write at every byte offset; fuzzing every file parser found four crash bugs.',
        ],
      },
      {
        ...project.maat,
        tagline: 'QR payment platform',
        points: [
          'Built a payment platform around a double-entry ledger: Java and Kotlin services on Spring Boot and gRPC, with Kafka, TiDB, Redis and DynamoDB behind an Envoy edge, covered by 415 tests and 133 attack probes.',
          built.maatChaos,
          'Made every step safe to retry with idempotency keys, a transactional outbox and a recovery job. In one run 4,005 payments had no known outcome when the load stopped; each resolved to exactly one result.',
          built.maatLoad,
        ],
      },
    ],
    education,
    skills: [
      { label: 'Languages', items: 'Java, Kotlin, C++, Go, Python, SQL, Shell' },
      { label: 'Frameworks and Data', items: 'Spring Boot, gRPC, REST APIs, Kafka, Redis, TiDB, MySQL, DynamoDB, JUnit, Testcontainers' },
      { label: 'Systems', items: 'Distributed Systems, Microservices, System Design, Concurrency, Caching, Replication, Fault Tolerance, Idempotency' },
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
