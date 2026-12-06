/**
 * Canonical professional profile and portfolio content.
 *
 * This module is the single source of truth for the public site, the CV page,
 * and the retrieval corpus used by the "Chat with My CV" pipeline.
 */

export const PROFILE = {
  name: "Ongun Akay",
  title: "Senior Cloud, DevSecOps & AI Systems Architect / Engineer",
  shortTitle: "Cloud · DevSecOps · AI Systems",
  tagline:
    "I design secure, resilient Google Cloud platforms and governed production AI systems — from Terraform foundations and zero-trust CI/CD to deterministic retrieval and measured Gemini workloads.",
  summary:
    "Over a decade building and operating cloud platforms, secure software supply chains, and AI-enabled systems for high-traffic and regulated environments. I connect architecture, security, and economics: GCP landing zones, Terraform and policy-as-code foundations, zero-trust delivery, Kubernetes platforms, FinOps discipline, and governed LLM systems with measurable quality, cost, and latency.",
  location: "Remote · Europe / Global",
  availability: "Open to senior architecture, platform security, and AI engineering engagements",
  email: "info@ongunakay.com",
  website: "https://ongunakay.com",
  github: "https://github.com/ongunakaycom",
  linkedin: "https://linkedin.com/in/ongunakay",
  knowsAbout: [
    "Google Cloud Platform",
    "Cloud Architecture",
    "DevSecOps",
    "Platform Engineering",
    "AI Systems Engineering",
    "Terraform",
    "FinOps",
    "Zero-Trust CI/CD",
    "Kubernetes",
    "Software Supply Chain Security",
    "AI Governance",
    "Deterministic Retrieval",
    "Google Gemini",
    "Observability",
    "TypeScript",
  ],
} as const;

export const IMPACT_METRICS = [
  {
    value: "10+",
    label: "Years across cloud, platform, and software engineering",
  },
  {
    value: "34%",
    label: "Cloud run-cost reduction through FinOps and rightsizing",
  },
  {
    value: "60%",
    label: "Lower change-failure rate with policy-gated delivery",
  },
  {
    value: "99.95%",
    label: "Availability target for multi-region production platforms",
  },
] as const;

export const CAPABILITY_GROUPS = [
  {
    title: "Cloud & Platform Architecture",
    icon: "cloud",
    items: [
      "Google Cloud landing zones, org policies, and VPC Service Controls",
      "GKE platform engineering with workload identity and network policy",
      "Terraform, OpenTofu, Helm, and GitOps delivery",
      "FinOps: unit economics, budgets, rightsizing, and commitment planning",
      "Multi-region resilience, disaster recovery, and cost governance",
    ],
  },
  {
    title: "DevSecOps & Security Engineering",
    icon: "shield",
    items: [
      "Zero-trust identity, network segmentation, and least privilege",
      "Zero-trust CI/CD with OIDC federation and short-lived credentials",
      "SAST, DAST, SCA, IaC scanning, SBOM, and SLSA provenance",
      "Policy-as-code with OPA, Conftest, and Kyverno",
      "Threat modelling, incident response, and audit readiness",
    ],
  },
  {
    title: "AI Systems Engineering",
    icon: "spark",
    items: [
      "Gemini API and Vertex AI integration patterns",
      "Deterministic retrieval with citation-enforced grounding",
      "Evaluation harnesses, guardrails, and prompt versioning",
      "Governed model routing, token budgets, and per-user quotas",
    ],
  },
  {
    title: "Software & Reliability",
    icon: "code",
    items: [
      "TypeScript, Node.js, Python, and React/Next.js",
      "Event-driven and API-first service design",
      "SLOs, distributed tracing, and actionable observability",
      "Test strategy: unit, integration, contract, and load",
    ],
  },
] as const;

export interface Project {
  slug: string;
  name: string;
  description: string;
  stack: readonly string[];
  demo?: string;
  repo?: string;
  highlight?: boolean;
}

export const PROJECTS: Project[] = [
  {
    slug: "chat-with-my-cv",
    name: "Chat with My CV",
    description:
      "A governed Gemini assistant grounded deterministically in this CV. Authenticated sessions, a strict three-question daily quota, disposable-email blocking, verified-email onboarding, and citation-enforced answers.",
    stack: ["Next.js", "Fastify", "Gemini", "SQLite", "TypeScript"],
    demo: "/chat",
    repo: "https://github.com/ongunakaycom/ai-engineer-portfolio",
    highlight: true,
  },
  {
    slug: "secure-landing-zone",
    name: "Secure GCP Landing Zone",
    description:
      "Terraform and policy-as-code foundation for regulated workloads on Google Cloud: project vending, org policies, VPC Service Controls, centralized logging, and break-glass access with full audit trails.",
    stack: ["Google Cloud", "Terraform", "OPA", "GKE", "GitHub Actions"],
    repo: "https://github.com/ongunakaycom",
    highlight: true,
  },
  {
    slug: "ai-gateway",
    name: "Governed AI Gateway",
    description:
      "A provider-agnostic gateway for production LLM traffic with authentication, quotas, prompt-injection controls, redaction, evaluation hooks, and per-tenant cost attribution.",
    stack: ["TypeScript", "Fastify", "Redis", "OpenTelemetry", "Gemini"],
    repo: "https://github.com/ongunakaycom",
    highlight: true,
  },
  {
    slug: "mcp-toolkit",
    name: "MCP Server Toolkit",
    description:
      "Model Context Protocol servers that expose curated, permission-scoped tools to AI clients with structured logging and deterministic evaluation.",
    stack: ["TypeScript", "MCP SDK", "Node.js", "Zod"],
    repo: "https://github.com/ongunakaycom/mcp-server",
  },
];

export const PRINCIPLES = [
  {
    title: "Security is a design constraint",
    body: "Threat models, least privilege, and supply-chain integrity are part of the architecture — not a review gate bolted on at the end.",
  },
  {
    title: "Operate what you build",
    body: "Every system ships with SLOs, dashboards, runbooks, and a clear failure model. Production behaviour is part of the design.",
  },
  {
    title: "Measure AI like software",
    body: "Grounding, citation quality, latency, token cost, and refusal behaviour are evaluated continuously, not judged by demos.",
  },
  {
    title: "Make the safe path the fast path",
    body: "Golden paths, reusable modules, and automated policy checks let teams move quickly without weakening controls.",
  },
] as const;

export const AI_SYSTEM_FLOW = [
  {
    step: "01",
    title: "Authenticate & verify",
    body: "Opaque session cookies, hashed tokens, verified email required, and disposable domains rejected at registration.",
  },
  {
    step: "02",
    title: "Enforce quota",
    body: "A server-side atomic counter limits each user to three CV questions per UTC day, with refunds on provider failure.",
  },
  {
    step: "03",
    title: "Retrieve grounding",
    body: "The CV is chunked and ranked with a local TF-IDF retriever so answers stay tied to verifiable source sections.",
  },
  {
    step: "04",
    title: "Generate with Gemini",
    body: "Gemini receives a strict system instruction, retrieved context, and output limits; citations are returned with the answer.",
  },
] as const;
