// Role-specific versions are generated locally by npm run resumes.
import { built, contact, did, education, elasticrun, extras, hydrastor, nec, ngs, project, spoken } from './resume.ts';

export const variants = {
  ai: {
    ...contact,
    title: 'Machine Learning Engineer',
    focus: 'Search, Ranking & LLM Inference',
    experience: [
      {
        ...nec,
        groups: [
          { ...ngs, points: [did.ngsScope, did.retrieval, did.batching, did.firstToken, did.gatewayShort] },
          { ...hydrastor, points: [did.storage, did.pipeline] },
        ],
      },
      { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.sms] }] },
    ],
    projectsTitle: 'Independent research and open source',
    projects: [
      {
        ...project.allfather,
        tagline: 'Learning to rank for bug localization',
        points: [built.allfatherPipeline, built.allfatherLite, built.allfatherHoldout, built.allfatherCompute],
      },
      {
        ...project.epzero,
        tagline: 'Vector search and index maintenance',
        points: [built.epzeroEngine, built.epzeroSpeed, built.epzeroStudy, built.epzeroRepair],
      },
    ],
    education,
    skills: [
      { label: 'Programming', items: 'Python, C++, CUDA, SQL, TypeScript, Java, Go' },
      { label: 'Machine learning', items: 'PyTorch, Transformers, LoRA, LightGBM, vLLM, RAG, embeddings, quantization' },
      { label: 'Evaluation', items: 'Benchmark design, ablation studies, bootstrap intervals, SWE-bench, BEIR, LongEval' },
      spoken,
    ],
    extras,
  },
  backend: {
    ...contact,
    title: 'Backend Software Engineer',
    focus: 'Distributed Systems & Storage',
    experience: [
      {
        ...nec,
        groups: [
          { ...hydrastor, points: [did.storage, did.pipeline, did.operations, did.mentor] },
          { ...ngs, points: [did.gateway, did.batching, did.firstToken] },
        ],
      },
      { ...elasticrun, groups: [{ label: '', detail: '', points: [did.logins, did.platform, did.compatibility] }] },
    ],
    projectsTitle: 'Independent projects',
    projects: [
      {
        ...project.epzero,
        tagline: 'Replicated vector database',
        points: [built.epzeroCluster, built.epzeroSafety, built.epzeroFix, built.epzeroSpeed],
      },
      {
        ...project.maat,
        tagline: 'Payment processing and recovery',
        points: [built.maatPlatform, built.maatCrash, built.maatChaos, built.maatControl],
      },
    ],
    education,
    skills: [
      { label: 'Programming', items: 'Java, Kotlin, C++, Go, Python, SQL' },
      { label: 'Services and data', items: 'Spring Boot, gRPC, Kafka, TiDB, MySQL, DynamoDB, Redis, Testcontainers' },
      { label: 'Infrastructure', items: 'Linux, AWS, Docker, Kubernetes, Terraform, Helm, Prometheus, OpenTelemetry' },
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
