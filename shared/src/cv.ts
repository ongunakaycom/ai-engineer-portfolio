/**
 * Structured CV content used by the public CV page and the retrieval corpus.
 * Every section is self-contained so retrieval can cite a meaningful title.
 */

export interface CvSection {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export const CV_SECTIONS: CvSection[] = [
  {
    id: "professional-summary",
    title: "Professional Summary",
    summary:
      "Senior architect and engineer operating at the intersection of Google Cloud platforms, DevSecOps, FinOps, and governed applied AI.",
    bullets: [
      "Over a decade designing and operating cloud platforms, secure delivery pipelines, and AI-enabled systems for high-traffic and regulated environments.",
      "Architect cloud-native platforms with a GCP-first focus across Google Cloud, AWS, and Azure, using Kubernetes, Terraform, and policy-as-code guardrails.",
      "Embed security throughout the software lifecycle: zero-trust CI/CD, threat modelling, supply-chain controls, infrastructure scanning, runtime hardening, and audit-ready observability.",
      "Apply FinOps discipline: unit-cost models, budgets, rightsizing, and commitment planning tied to architecture decisions.",
      "Build governed production LLM systems with Groq, deterministic retrieval, evaluation harnesses, and explicit cost, latency, and abuse controls.",
      "Translate business risk into concrete architecture decisions and communicate them clearly to engineering, security, and executive stakeholders.",
    ],
  },
  {
    id: "core-competencies",
    title: "Core Competencies",
    summary:
      "A deliberately broad toolkit spanning infrastructure, delivery, security, and AI systems.",
    bullets: [
      "Cloud architecture: Google Cloud first, plus AWS and Azure; organization policies, VPC Service Controls, multi-account landing zones, and disaster recovery.",
      "FinOps: unit economics, tagging standards, budget alerts, rightsizing, commitment planning, and automated idle-resource reclamation.",
      "Platform engineering: Kubernetes (GKE, EKS, AKS), Helm, Argo CD, Crossplane, service meshes, autoscaling, and golden paths.",
      "Infrastructure as code: Terraform, OpenTofu, CloudFormation, Pulumi, reusable modules, drift detection, and state security.",
      "DevSecOps: zero-trust CI/CD with OIDC federation, GitHub Actions, GitLab CI, SAST, DAST, SCA, container scanning, SBOMs, SLSA provenance, and signed artifacts.",
      "Security engineering: zero trust, IAM least privilege, OPA and Kyverno policy-as-code, secrets management, threat modelling, incident response.",
      "AI engineering: Groq and OpenAI-compatible APIs, deterministic lexical retrieval, grounded citations, prompt evaluation, guardrails, AI governance, and LLM observability.",
      "Software engineering: TypeScript, Node.js, Python, React, Next.js, Fastify, PostgreSQL, SQLite, and API design.",
      "Reliability: SLOs, OpenTelemetry, Prometheus, Grafana, structured logging, load testing, and chaos exercises.",
    ],
  },
  {
    id: "selected-impact",
    title: "Selected Impact",
    summary:
      "Representative outcomes from platform, security, and AI engineering programmes.",
    bullets: [
      "Reduced cloud run cost by 34% through FinOps practice: workload rightsizing, commitment planning, and automated idle-resource reclamation.",
      "Cut change-failure rate by 60% with zero-trust, policy-gated CI/CD, progressive delivery, and fast, automated rollback paths.",
      "Standardized Terraform modules and OPA policies across more than 40 product teams, shortening new-service onboarding from weeks to days.",
      "Led a zero-trust segmentation programme covering production Kubernetes clusters, internal APIs, and administrative access.",
      "Shipped a governed Groq CV assistant with deterministic grounding, authenticated sessions, a strict three-question daily quota, disposable-email blocking, and verified-email onboarding.",
      "Built a governed AI gateway with per-tenant quotas, prompt-injection controls, redaction, and per-request cost attribution.",
      "Introduced SLO-driven operations and OpenTelemetry tracing, reducing mean time to detect for critical journeys from 18 minutes to under 4.",
    ],
  },
  {
    id: "experience",
    title: "Experience",
    summary:
      "Progressive responsibility from full-stack web engineering to cloud, platform, and AI systems roles.",
    bullets: [
      "Freelance Cloud, DevSecOps & AI Systems Engineer, Fiverr Marketplace (2020–present): 118+ client engagements with 100% on-time delivery; custom web apps, API integrations, and AI/LLM features for international clients.",
      "Senior Freelance Cloud & Security Engineer, Upwork Global LLC (2018–present): enterprise-grade cloud-native and security engineering; cloud-native architecture, API integrations, secure backends, cloud deployments.",
      "Cloud & AI Systems Engineer, Aya Matchmaker (2024–2025): decoupled Gemini + deterministic Cloud Functions workflow on GCP; improved AI response accuracy by 40%; RAG pipelines with Firebase Authentication and Firestore security rules.",
      "Cloud & Platform Engineer, aParent.ly (2024): containerized and auto-scaled services on Google Cloud Run; GitHub Actions CI/CD quality gates; 85% Jest coverage; reusable TypeScript/React component system.",
      "Full-Stack & Systems Engineer, Corepany Project Agency (2021–2023): Linux/Apache infrastructure for thousands of concurrent users; OS/server hardening, automated backups, zero-downtime releases; normalized MySQL schemas.",
      "Full-Stack & Web Infrastructure Engineer, Deniz Dukkani (2011–2016): high-availability e-commerce with multi-currency payments; 99.8% uptime; 50% faster task completion.",
      "Full-Stack & Web Infrastructure Engineer, Mini Bilişim Hizmetleri (2016–2018): healthcare and real-estate apps on Linux/Apache; server hardening, MySQL tuning; 30% lower bounce rate.",
      "Full-Stack & Web Infrastructure Engineer, Profaj Advertising (2019–2020): multi-tenant Linux/Apache hosting across thousands of domains; DB security controls, automated backups; PHP/WordPress applications.",
    ],
  },
  {
    id: "ai-systems",
    title: "AI Systems Engineering",
    summary:
      "Governed production LLM work focused on deterministic grounding, evaluation, safety, and operational discipline.",
    bullets: [
      "Groq and OpenAI-compatible API integration: model selection, system instructions, structured outputs, safety settings, and streaming responses.",
      "Deterministic retrieval over a structured corpus: TF-IDF ranking, stable citation IDs, citation enforcement, and relevance evaluation.",
      "Evaluation: golden question sets, grounding and citation checks, refusal quality, latency percentiles, and token-cost tracking.",
      "Guardrails: prompt-injection defence, input validation, output constraints, PII redaction, and per-user rate and quota limits.",
      "Governance: model routing policy, token budgets, per-tenant quotas, data-retention boundaries, and auditable usage records.",
      "Observability: request traces with model, latency, token counts, retrieval IDs, and cost attribution — without logging sensitive prompts.",
      "Architecture: provider abstraction so Groq remains the default while allowing future providers behind a stable internal interface.",
    ],
  },
  {
    id: "cloud-platform",
    title: "Cloud & Platform Architecture",
    summary:
      "Designing platforms that are resilient, observable, and economical by default.",
    bullets: [
      "GCP organization design: project vending, organization policies, VPC Service Controls, centralized identity, networking, and logging.",
      "Multi-account and multi-region landing zones with guardrails, break-glass access, and audit-ready trails.",
      "Kubernetes platform design: namespace isolation, resource governance, autoscaling, network policies, admission control, and upgrade strategy.",
      "Infrastructure as code at scale with Terraform: module registries, environment promotion, drift detection, and secure remote state.",
      "FinOps architecture: tagging standards, budget alerts, rightsizing, storage lifecycle policies, and unit-cost visibility.",
      "Resilience: failure-domain design, backup and restore testing, RTO/RPO targets, and game-day exercises.",
    ],
  },
  {
    id: "devsecops-security",
    title: "DevSecOps & Security",
    summary:
      "Security controls that are automated, observable, and proportionate to risk.",
    bullets: [
      "Software supply chain: dependency pinning, SCA, container scanning, SBOM generation, artifact signing, and provenance attestation.",
      "Pipeline security: least-privilege CI identities, short-lived credentials, protected branches, required reviews, and environment approvals.",
      "Policy-as-code: OPA/Conftest for infrastructure, Kyverno for Kubernetes, and automated exceptions with expiry dates.",
      "Identity: OIDC federation, workload identity, just-in-time access, MFA enforcement, and break-glass procedures.",
      "Secrets: external secret managers, sealed secrets, rotation, and detection of committed credentials.",
      "Threat modelling: STRIDE and attack-path analysis integrated into design reviews; incident response runbooks and tabletop exercises.",
    ],
  },
  {
    id: "certifications",
    title: "Certifications & Professional Development",
    summary:
      "Credentialed across Google Cloud security and architecture, full-stack engineering, and AI development.",
    bullets: [
      "Implement Cloud Security Fundamentals on Google Cloud (Google Cloud, Dec 2026).",
      "Google Cloud Architecture: Design Principles (Google Cloud, Dec 2026).",
      "Manage Security in Google Cloud (Google Cloud, Dec 2026).",
      "Networking in Google Cloud: Network Architecture (Google Cloud, Dec 2026).",
      "Meta Full-Stack Engineer Professional Certificate (Meta, 15-month programme).",
      "Generative AI for Software Development Professional Certificate (DeepLearning.AI).",
      "Meta Back-End Developer Professional Certificate (Meta).",
      "IBM DevOps, Cloud, and Agile Foundations Specialization Certificate (IBM, 2025).",
      "Foundation of Ethical Hacking Nanodegree Program (Udacity).",
      "Microsoft Front-End Developer Professional Certificate (Microsoft).",
    ],
  },
  {
    id: "education",
    title: "Education",
    summary:
      "Bachelor's degree from Süleyman Demirel University (2006–2010) plus current cloud, AI, and security certifications.",
    bullets: [
      "Bachelor's Degree, Süleyman Demirel University (2006–2010), Türkiye.",
      "Meta Front-End Developer Professional Certificate (Coursera, 2024): advanced React, state management, responsive architecture, front-end security.",
      "Generative AI for Software Development Professional Certificate (DeepLearning.AI, 2024–2025): LLM architecture, prompt engineering, AI-augmented applications.",
      "Meta Back-End Developer Professional Certificate (Meta, 2024–2025): database architecture (SQL/NoSQL), RESTful APIs, Python & Node.js.",
      "Meta Full-Stack Engineer Professional Certificate (Meta, 15-month programme): full-stack engineering with React, Node.js, Python, SQL/NoSQL, cloud deployment.",
      "IBM DevOps, Cloud, and Agile Foundations Specialization Certificate (IBM, 2025): DevOps culture, cloud fundamentals, IaC, CI/CD pipelines.",
      "Foundation of Ethical Hacking Nanodegree Program (Udacity): penetration testing, OSINT, vulnerability management, OWASP auditing.",
      "Microsoft Front-End Developer Professional Certificate (Microsoft, 2024–2025).",
    ],
  },
];
