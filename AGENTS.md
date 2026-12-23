# AGENTS.md — ai-engineer-portfolio Monorepo

## Project Overview

Production TypeScript monorepo for **Ongun Akay — Senior Cloud, DevSecOps & AI Systems Architect / Engineer**, featuring a public portfolio and an authenticated, quota-enforced **Chat with My CV** RAG platform.

## Workspace Layout

- `shared/` (`@portfolio/shared`): Single source of truth for Zod/TypeScript API contracts, structured CV sections, profile metadata, and project definitions. Update here first before modifying `frontend` or `backend`.
- `frontend/`: Next.js 16 (App Router, React 19, Tailwind CSS 4). Proxies `/api/*` server-side to `BACKEND_URL` so session cookies remain first-party (`HttpOnly`, `SameSite=Lax`).
- `backend/`: Fastify 5 API (Node.js 22+), MongoDB persistence (`ai-engineer-portfolio`), deterministic TF-IDF CV retrieval, Groq LLM client, atomic UTC daily quotas, and SMTP email verification.
- `infra/`: Dockerfiles and Docker Compose stack.
- `scripts/`: Custom tracked-file secret scanner (`npm run secret:scan`).

## Git & Pull Request Workflow (Hard Rule)

Enterprise branch protection is active on `main`: direct pushes and force pushes are rejected for everyone, including admins/repository owners.

1. **Never commit or push directly to `main`.** Create a feature/fix branch (`feat/...`, `fix/...`, `chore/...`, `docs/...`).
2. **Open a pull request** for every change, including docs, metadata, and CI tweaks.
3. **Wait for all required checks to pass** — `Frontend CI (root)`, `Backend CI (/backend)`, and `CodeQL analysis (javascript-typescript)` — plus run `npm run verify` locally.
4. **Merge only through the PR** (merge, squash, or rebase) once green. Do not bypass checks, dismiss failures, or use admin overrides; the ruleset has no bypass actors.
5. Keep PR scope focused and fill in `.github/PULL_REQUEST_TEMPLATE.md`.

## Mandatory Verification Gate

Before finishing any task or opening a PR, run the full verification pipeline from the root:

```bash
npm run verify
```

This executes in order:

1. `npm run secret:scan` — zero secrets/tokens in tracked files
2. `npm run lint` — ESLint across all workspaces
3. `npm run typecheck` — strict TypeScript across workspaces
4. `npm run test` — backend Fastify `inject()` tests + frontend Vitest tests
5. `npm run build` — `tsup` backend + Next.js production build

## Security & Architectural Invariants (Do Not Break)

- **No Cross-Origin Browser Calls:** Keep `/api/*` proxied via Next.js server-side rewrites. Do not move session tokens to `localStorage` or weaken CSP / `X-Frame-Options: DENY`.
- **Atomic Quota & Refund:** Keep quota reservation prior to Groq generation and ensure provider failures (`502 AI_PROVIDER_ERROR`) refund the user's daily question.
- **Privacy & Location Policy:** Respect country-only location granularity (`Spain` / `ES`) in public profile, metadata, and schema. Do not expose city-level coordinates or store chat history or log raw passwords, cookies, or verification tokens.
- **Plain-Text Grounded RAG:** `/api/chat` answers must stay grounded in `@portfolio/shared` CV chunks with citation IDs.

## SEO / GEO / Agent Discovery

- Canonical origin derives from `NEXT_PUBLIC_SITE_URL` (fallback `https://ai-engineer-portfolio-plum.vercel.app`), normalized without a trailing slash in `frontend/lib/seo.ts`.
- `/llms.txt`, `/llms-full.txt`, `/robots.txt`, `/sitemap.xml`, and the JSON-LD `@graph` are generated from `@portfolio/shared` through `frontend/lib/seo.ts`. Update the shared data, not hard-coded copies.
- Keep auth utility routes (`/login`, `/register`, `/verify`, `/forgot-password`, `/reset-password`) `noindex`; keep `GET /api/cv` indexable and `/api/auth/*` + `/api/chat*` `noindex, nofollow`.

See `frontend/AGENTS.md` and `backend/AGENTS.md` for workspace-specific rules.
