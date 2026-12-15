/**
 * Authoritative project catalog, synced from react-portfolio-new
 * public/data/sections/projects.json.
 *
 * Single source of truth for the homepage featured showcase and the
 * /projects page. Every GitHub (`repo`) and demo (`demo`) URL below is
 * verified against the source catalog — no guessed addresses.
 */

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
    highlight: true,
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
    highlight: true,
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
