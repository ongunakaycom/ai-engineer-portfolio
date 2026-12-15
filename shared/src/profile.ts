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
    "I design secure, resilient Google Cloud platforms and governed production AI systems — from Terraform foundations and zero-trust CI/CD to deterministic retrieval and measured LLM workloads.",
  summary:
    "Over a decade building and operating cloud platforms, secure software supply chains, and AI-enabled systems for high-traffic and regulated environments. I connect architecture, security, and economics: GCP landing zones, Terraform and policy-as-code foundations, zero-trust delivery, Kubernetes platforms, FinOps discipline, and governed LLM systems with measurable quality, cost, and latency.",
  location: "Valladolid, Spain",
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
    "Groq",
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
      "Groq and OpenAI-compatible LLM integration patterns",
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
  category?: string;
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
    category: "AI Systems",
    name: "Chat with My CV",
    description:
      "A governed AI assistant grounded deterministically in this CV. Authenticated sessions, a strict three-question daily quota, disposable-email blocking, verified-email onboarding, and citation-enforced answers.",
    stack: ["Next.js", "Fastify", "Groq", "SQLite", "TypeScript"],
    demo: "/chat",
    repo: "https://github.com/ongunakaycom/ai-engineer-portfolio",
    highlight: true,
  },
  {
    slug: "secure-landing-zone",
    category: "Cloud & IaC",
    name: "Secure GCP Landing Zone",
    description:
      "Terraform and policy-as-code foundation for regulated workloads on Google Cloud: project vending, org policies, VPC Service Controls, centralized logging, and break-glass access with full audit trails.",
    stack: ["Google Cloud", "Terraform", "OPA", "GKE", "GitHub Actions"],
    repo: "https://github.com/ongunakaycom",
    highlight: true,
  },
  {
    slug: "ai-gateway",
    category: "AI Systems",
    name: "Governed AI Gateway",
    description:
      "A provider-agnostic gateway for production LLM traffic with authentication, quotas, prompt-injection controls, redaction, evaluation hooks, and per-tenant cost attribution.",
    stack: ["TypeScript", "Fastify", "Redis", "OpenTelemetry", "Groq"],
    repo: "https://github.com/ongunakaycom",
    highlight: true,
  },
  {
    slug: "mcp-toolkit",
    category: "AI Systems",
    name: "MCP Server Toolkit",
    description:
      "Model Context Protocol servers that expose curated, permission-scoped tools to AI clients with structured logging and deterministic evaluation.",
    stack: ["TypeScript", "MCP SDK", "Node.js", "Zod"],
    repo: "https://github.com/ongunakaycom/mcp-server",
  },
  {
    slug: "workspace-provisioning-demo",
    category: "DevSecOps",
    name: "Workspace Provisioning Demo",
    description:
      "A declarative, idempotent Joiner-Mover-Leaver engine for Google Workspace: a pure Python planner, dry-run-first IAM automation, a hardened Docker container, and resilient Admin SDK execution.",
    stack: ["Google Workspace", "IAM", "Python"],
    demo: "https://ongunakaycom.github.io/google-workspace-provisioning/",
    repo: "https://github.com/ongunakaycom/google-workspace-provisioning",
  },
  {
    slug: "dataproc-spark-infrastructure",
    category: "Cloud & IaC",
    name: "Dataproc Spark Infrastructure",
    description:
      "A production-minded reference project that provisions Managed Service for Apache Spark (Dataproc) on Google Cloud with Terraform and submits a Spark job through a repeatable shell script.",
    stack: ["GCP", "Terraform", "Dataproc"],
    demo: "https://ongunakaycom.github.io/gcp-dataproc-spark-infra/",
    repo: "https://github.com/ongunakaycom/gcp-dataproc-spark-infra",
  },
  {
    slug: "oracle-cloud-enterprise-infrastructure",
    category: "Cloud & IaC",
    name: "Oracle Cloud Enterprise Infrastructure",
    description:
      "Production-oriented infrastructure as code on Oracle Cloud Always Free: Terraform provisions and protects the compute instance, remote state lives in OCI Object Storage with native locking, SSH is routed through OCI Bastion, and GitHub Actions validates every change and deploys the React frontend over rsync.",
    stack: ["Terraform", "Oracle Cloud", "Security"],
    demo: "https://oracle-infra.duckdns.org/",
    repo: "https://github.com/ongunakaycom/oracle-infra",
  },
  {
    slug: "custom-crm-quoting-ai-agent",
    category: "AI Systems",
    name: "Custom CRM Quoting AI Agent",
    description:
      "Human-in-the-loop AI quoting agent with tool calling, SQLite audit logs, approval-gated CRM sync, and a React review UI.",
    stack: ["AI Agents", "Tool Calling", "React"],
    demo: "https://custom-crm-quoting-frontend.netlify.app/",
    repo: "https://github.com/ongunakaycom/custom-crm-quoting-ai-agent",
  },
  {
    slug: "gcp-live-rag-agent",
    category: "AI Systems",
    name: "GCP Live RAG Agent",
    description:
      "Google ADK-based RAG assistant that keeps GCP and GKE documentation current and answers infrastructure questions with source-grounded context.",
    stack: ["Google ADK", "RAG", "GKE"],
    demo: "https://frontend-cyan-two-33.vercel.app",
    repo: "https://github.com/ongunakaycom/gcp-live-rag-agent",
  },
  {
    slug: "ml-trading-validator",
    category: "AI Systems",
    name: "ML Trading Validator",
    description:
      "Production real-time signal engine with a deterministic multi-gate core, ML failure prediction (XGBoost/RandomForest/MLP), and LLM risk validation as a veto layer. Async Python pipeline on Coinbase Advanced Spot API with fail-safe defaults and read-only config.",
    stack: ["XGBoost", "Gemini", "Coinbase"],
    demo: "https://msv-signal-validator.pages.dev/",
    repo: "https://github.com/ongunakaycom/ml-assisted-trading-signal-validator",
  },
  {
    slug: "cloud-ai-systems-portfolio",
    category: "AI Systems",
    name: "Cloud & AI Systems Portfolio",
    description:
      "A Next.js 15 portfolio for a cloud, DevSecOps & AI systems architect, built with the Vercel AI SDK and a RAG-powered chat that answers questions about the projects and systems behind them.",
    stack: ["Next.js", "Vercel AI SDK", "RAG"],
    demo: "https://ai-engineer-portfolio-plum.vercel.app",
    repo: "https://github.com/ongunakaycom/ai-engineer-portfolio",
    highlight: true,
  },
  {
    slug: "crypto-rag-assistant",
    category: "AI Systems",
    name: "Crypto RAG Assistant",
    description:
      "Retrieval-augmented generation bot for querying crypto whitepapers, DeFi protocols, and live blockchain documentation with source-grounded answers.",
    stack: ["RAG", "LLM", "Crypto"],
    demo: "https://frontend-5vw5.vercel.app",
    repo: "https://github.com/ongunakaycom/crypto-rag-assistant",
  },
  {
    slug: "user-data-api",
    category: "Full-Stack",
    name: "User Data API",
    description:
      "A TypeScript and Express REST API for user data with caching, rate limiting, and queue processing, built around enterprise-grade back-end patterns.",
    stack: ["TypeScript", "Express", "Queues"],
    repo: "https://github.com/ongunakaycom/user-data-api",
  },
  {
    slug: "angular-go-ssr-media-platform",
    category: "Full-Stack",
    name: "Angular Go SSR Media Platform",
    description:
      "A modern media discovery platform combining Angular Universal (SSR) on Firebase Hosting with a stateless Go REST API on Vercel. Built for SEO, low-latency delivery, and automated split-deployment CI/CD.",
    stack: ["Angular", "Go", "Firebase"],
    demo: "https://angular-go-ssr-media.web.app/",
    repo: "https://github.com/ongunakaycom/angular-go-ssr-media-platform",
  },
  {
    slug: "aya-matchmaker",
    category: "AI Systems",
    name: "Aya Matchmaker",
    description:
      "A matchmaking chatbot built with a React frontend and React Bootstrap, powered by a Gemini AI backend that handles the conversational logic.",
    stack: ["React", "Firebase", "GoogleCloud"],
    demo: "https://aya-matchmaker.web.app/",
    repo: "https://github.com/ongunakaycom/aya-matchmaker-architecture",
  },
  {
    slug: "interactive-event-seating-map",
    category: "Full-Stack",
    name: "Interactive Event Seating Map",
    description:
      "A React 18 + TypeScript seating map with absolute seat coordinates, an 8-seat selection limit, live price tiers, and a Zustand store that survives reloads. Built with Vite, Bootstrap 5, CSS Modules, and keyboard/ARIA support for mobile, tablet, and desktop.",
    stack: ["React 18", "TypeScript", "Zustand"],
    demo: "https://event-seating-map-frontend.vercel.app",
    repo: "https://github.com/ongunakaycom/event-seating-map-frontend",
  },
  {
    slug: "reactops-container-pipeline",
    category: "DevSecOps",
    name: "ReactOps Container Pipeline",
    description:
      "A production-grade React 18 pipeline featuring multi-stage Docker builds, a hardened non-root Nginx runtime, Trivy vulnerability scanning, and keyless CI/CD publishing to GitHub Container Registry. Final image size: 52 MB.",
    stack: ["Docker", "GitHub Actions", "GHCR"],
    demo: "https://docker-react-rosy.vercel.app",
    repo: "https://github.com/ongunakaycom/cloud-native-react-pipeline",
  },
  {
    slug: "duobingo-full-stack-ai-language-platform",
    category: "AI Systems",
    name: "Duobingo — Full-Stack AI Language Platform",
    description:
      "Decoupled Vue 3 and serverless Node.js/MongoDB language platform featuring vector-assisted AI answer grading, token-verified auth, 4-locale i18n, and secret-scanned CI/CD.",
    stack: ["Vue 3", "Serverless", "Vector AI"],
    demo: "https://duobingo-is-a-duolingo-inspired-web-application.vercel.app/",
    repo: "https://github.com/ongunakaycom/duobingo-ai-language-app",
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
    title: "Generate with Groq",
    body: "The model receives a strict system instruction, retrieved context, and output limits; citations are returned with the answer.",
  },
] as const;
