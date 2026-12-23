# Ongun Akay — Cloud, DevSecOps & AI Systems Portfolio

Production-grade portfolio and **Chat with My CV** platform for a
**Senior Cloud, DevSecOps & AI Systems Architect / Engineer**.

Built as a TypeScript monorepo: a Next.js 16 frontend, a Fastify 5 API, a shared
domain package, Groq as the LLM provider, and CI that treats security and secret
hygiene as first-class checks.

[![CI](https://github.com/ongunakaycom/ai-engineer-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ongunakaycom/ai-engineer-portfolio/actions/workflows/ci.yml)
[![Security](https://github.com/ongunakaycom/ai-engineer-portfolio/actions/workflows/security.yml/badge.svg)](https://github.com/ongunakaycom/ai-engineer-portfolio/actions/workflows/security.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![Fastify](https://img.shields.io/badge/Fastify-5-black?logo=fastify)](https://fastify.dev)
[![Groq](https://img.shields.io/badge/AI-Groq-F55036)](https://groq.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

---

## What this repository demonstrates

- **A real monorepo split** — `/frontend`, `/backend`, `/shared` content and
  contracts, `/infra` deployment assets, and `/scripts` security tooling.
- **Production AI engineering** — Groq-backed RAG with retrieval, grounding,
  citation IDs, prompt-injection constraints, quotas, refunds on failure, and a
  provider abstraction that keeps the model swappable.
- **Serious access control** — authenticated sessions, verified email required,
  disposable-domain blocking, hashed opaque tokens, and atomic server-side
  daily quotas.
- **Security by default** — strict CSP and headers, origin validation, bcrypt,
  rate limits, redacted logs, CodeQL, gitleaks, dependency audit, and a custom
  secret scanner.
- **Verifiable quality** — 50 automated tests across both applications, full
  typecheck, lint, production builds, and live smoke checks.

---

## Architecture

```text
Browser
   │  HTTPS, same-origin, HttpOnly session cookie
   ▼
Next.js 16 frontend (App Router, React 19, Tailwind 4)
   │  /api/* rewritten server-side to the backend
   ▼
Fastify 5 backend
   ├── Auth: register · verify · login · logout · sessions
   ├── Abuse controls: disposable domains · rate limits · origin checks
   ├── Quota: 3 CV questions per user per UTC day (atomic counter)
   ├── CV RAG: TF-IDF retrieval over structured CV sections
   ├── Groq generation with citations
   ├── MongoDB for users, sessions, tokens, quota, and audit events
   └── SMTP verification email + info@ongunakay.com signup notification
```

The browser never calls the API cross-origin: Next.js rewrites `/api/*` to the
backend, so the session cookie remains first-party and CORS is unnecessary.

More detail: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and
[SECURITY.md](./SECURITY.md).

---

## Repository layout

```text
.
├── frontend/                 # Next.js 16 portfolio + authenticated chat UI
│   ├── app/                  # Pages, metadata, sitemap, robots, llms.txt, llms-full.txt
│   ├── components/           # Design system, auth-aware header, chat client, JSON-LD
│   ├── lib/                  # API client, formatting, validation, SEO/GEO builders
│   └── tests/                # Unit tests for client-side logic and SEO helpers
├── backend/                  # Fastify 5 API
│   ├── src/
│   │   ├── modules/auth/     # Registration, verification, login, sessions
│   │   ├── modules/chat/     # RAG orchestration and quota reservation
│   │   ├── modules/cv/       # Retriever and grounded prompt construction
│   │   ├── modules/ai/       # Groq client abstraction
│   │   ├── modules/quota/    # Atomic UTC daily quota
│   │   ├── security/         # Disposable domains, origin policy, email policy
│   │   ├── services/email/   # SMTP transport, templates, log mode
│   │   └── db/               # Repository interfaces, MongoDB and in-memory implementations
│   └── tests/                # Integration + unit tests (Fastify inject)
├── shared/                   # API contracts, CV content, profile, projects
├── infra/                    # Dockerfiles and compose stack
├── scripts/                  # Repository secret scanner
├── docs/                     # Architecture notes
├── .github/workflows/        # CI and security pipelines
├── .github/CODEOWNERS        # Repository ownership — Ongun Akay (@ongunakaycom)
├── AGENTS.md                 # Monorepo agent rules and verification gate
├── SECURITY.md
└── README.md
```

---

## Agent, SEO & GEO discovery

The public site is built to be readable by search and answer engines while
keeping account flows private. Content derives from `@portfolio/shared` and the
canonical origin defaults to `https://ai-engineer-portfolio-plum.vercel.app`
(override with `NEXT_PUBLIC_SITE_URL` if a custom domain is attached later).

| Surface | Purpose |
|---|---|
| `/llms.txt` | Concise Markdown profile, canonical endpoints, capabilities, and project index for LLM crawlers |
| `/llms-full.txt` | Full Markdown CV, working principles, project catalog, and contact details |
| `/api/cv` | Public structured CV JSON with `Cache-Control: public` and `X-Robots-Tag: index, follow` |
| `/robots.txt` | Allows `/`, `/llms.txt`, `/llms-full.txt`, and `/api/cv` for standard and AI crawlers; blocks `/api/auth/`, `/api/chat`, and auth screens |
| `/sitemap.xml` | Canonical public routes plus `/llms.txt` and `/llms-full.txt` (no noindex auth pages) |
| JSON-LD `@graph` | `Person`, `WebSite`, `ProfilePage`, and `SoftwareSourceCode` nodes rendered in the root layout |
| Meta | OpenGraph, Twitter card, keywords, country-only geographic tags (`geo.region: ES`, `geo.placename: Spain`) |
| HTTP headers | `Link` discovery headers on `/`; `X-Robots-Tag: noindex, nofollow` on `/api/auth/*` and `/api/chat*` |

Auth screens (`/login`, `/register`, `/verify`, `/forgot-password`,
`/reset-password`) are marked `noindex, nofollow`. Workspace-specific agent
rules live in `frontend/AGENTS.md` and `backend/AGENTS.md`; run
`npm run verify` before any PR.

---

## Chat with My CV: access control and quota

```text
POST /api/chat
  │
  ├─ No session cookie ................................ 401 UNAUTHENTICATED
  ├─ Expired/unverified session ....................... 401 UNAUTHENTICATED
  ├─ Origin header not allowed ........................ 403 FORBIDDEN_ORIGIN
  ├─ Invalid question length .......................... 400 VALIDATION_ERROR
  ├─ Fourth question today ............................ 429 QUOTA_EXCEEDED
  ├─ Groq credentials missing ......................... 503 AI_NOT_CONFIGURED
  ├─ Groq/provider failure ............................ 502 AI_PROVIDER_ERROR (quota refunded)
  └─ Success .......................................... 200 answer + citations + quota
```

**Daily quota**

- Limit: `DAILY_CV_QUESTION_LIMIT` (default **3**).
- Scope: per authenticated user, per UTC calendar day.
- Enforcement: a single conditional MongoDB update with an upsert, so
  concurrent requests cannot exceed the limit.
- Reset: `00:00 UTC`; the API returns the exact `resetAt` instant.
- Refund: a failed AI generation refunds the reserved question.

**Onboarding and abuse controls**

1. Registration validates the email shape and rejects disposable/temporary
   domains, including subdomains.
2. Passwords are bcrypt-hashed; the plaintext is never stored or logged.
3. A single-use verification token is generated, stored only as SHA-256, and
   emailed; it expires after 24 hours.
4. A new verification request invalidates all previous tokens.
5. Login is blocked until the email is verified.
6. Verification creates the session and sends a signup notification to
   `info@ongunakay.com` (configurable with `SIGNUP_NOTIFICATION_EMAIL`).
7. Onboarding, login, and chat endpoints are rate limited per IP.
8. Password reset uses a single-use SHA-256-hashed token with a one-hour expiry,
   revokes every active session on success, and returns a generic response so
   accounts cannot be enumerated.

---

## Security controls

| Area | Control |
|---|---|
| Sessions | 256-bit opaque tokens, SHA-256 at rest, `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Passwords | bcrypt cost 12 by default; 10–72 character policy; dummy hash for unknown emails |
| Email verification | Single-use hashed tokens, 24h expiry, resend invalidation, re-checked domain policy |
| Password reset | Single-use hashed tokens, 1h expiry, new request invalidates the old link, all sessions revoked |
| Disposable email | Built-in blocklist plus `DISPOSABLE_EMAIL_EXTRA_DOMAINS`; parent-domain matching |
| Quota | Atomic server-side counter; UTC reset; refunds on provider failure |
| CSRF | Origin allowlist on mutating API requests plus `SameSite` cookies |
| Transport/content | CSP, HSTS (production), `X-Frame-Options: DENY`, `nosniff`, restrictive permissions policy |
| Input validation | Zod schemas, 64 KB body limit, strict typecheck, shared length constants |
| Logging | Pino redaction for cookies, authorization headers, passwords, tokens |
| CI security | gitleaks, CodeQL, `npm audit --omit=dev`, custom secret scanner, Dependabot |
| Secrets | Environment-only configuration; no secrets in git; `.env.example` contains placeholders |

---

## Groq AI integration

Groq is the only LLM provider used by the runtime. The client calls Groq's
OpenAI-compatible chat completions endpoint over HTTPS.

```env
GROQ_API_KEY=<your-groq-api-key>
GROQ_MODEL=openai/gpt-oss-120b
AI_TEMPERATURE=0.2
AI_MAX_OUTPUT_TOKENS=900
```

`GROQ_MODEL` is configurable, so a different Groq-hosted model can be selected
without code changes. For GPT-OSS models the client sets a low reasoning effort
to keep latency and token usage predictable.

If no credentials are present, the API starts normally and `/api/chat` returns
`503 AI_NOT_CONFIGURED` instead of failing on the first user request.

The RAG layer is deterministic and local: the CV is split into structured
sections, ranked with TF-IDF, and the top five chunks are supplied to the model
with a strict system instruction. The instruction requires plain text without
Markdown, and answers include citation IDs that link back to the CV sections
used as grounding.

---

## Getting started

### Prerequisites

- Node.js **22+**
- npm **10+**
- A Groq API key from [console.groq.com](https://console.groq.com/keys)
- SMTP credentials for real verification email (optional locally)

### 1. Install

```bash
git clone https://github.com/ongunakaycom/ai-engineer-portfolio.git
cd ai-engineer-portfolio
npm install
```

### 2. Configure

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Set at minimum:

```env
# backend/.env
GROQ_API_KEY=<your-key>
APP_ORIGIN=http://localhost:3000
EMAIL_DELIVERY_MODE=log   # local: verification link is printed and returned in dev
```

For real email, set `EMAIL_DELIVERY_MODE=smtp` and provide `SMTP_HOST`,
`SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, and `SMTP_PASS`. Production must use
SMTP so users can complete verification. With Google Workspace, use
`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_SECURE=false`,
`SMTP_USER=info@ongunakay.com`, and a 16-character Google App Password as
`SMTP_PASS`; the account must have 2-Step Verification enabled before an App
Password can be created. Port 587 negotiates STARTTLS and the transport refuses
to send if the upgrade is unavailable. `EMAIL_FROM` must use the same account as
`SMTP_USER`, otherwise Google rejects the message. SMTP send failures are logged
with the server response and reported to the user through the `emailDelivered`
flag on the register response.

### 3. Run

```bash
npm run dev
```

- Frontend: <http://localhost:3000>
- Backend: <http://localhost:4000>
- Health: <http://localhost:4000/api/health>

The frontend proxies `/api/*` to `BACKEND_URL` (default `http://localhost:4000`).

### 4. Try the flow

1. Open `/register` and create an account with a durable email domain.
2. In local log mode, open the verification link returned by the API or printed
   in the backend log.
3. Ask up to three questions at `/chat`; the fourth returns `429`.

---

## Environment variables

### Backend

| Variable | Default | Purpose |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `PORT` / `HOST` | `4000` / `0.0.0.0` | API bind address |
| `MONGODB_URI` | empty | MongoDB connection string (Fly secret in production) |
| `MONGODB_DB` | `ai-engineer-portfolio` | Database name used by the application |
| `APP_ORIGIN` | `http://localhost:3000` | Verification links, CSRF origin, cookie policy |
| `ADDITIONAL_ALLOWED_ORIGINS` | empty | Extra comma-separated origins |
| `TRUST_PROXY` | `false` | Enable behind a trusted reverse proxy |
| `SESSION_COOKIE_NAME` | `portfolio_session` | Cookie name |
| `SESSION_TTL_DAYS` | `7` | Session lifetime |
| `COOKIE_SECURE` | production-derived | Force secure cookies |
| `BCRYPT_ROUNDS` | `12` | Password hashing cost |
| `VERIFICATION_TOKEN_TTL_HOURS` | `24` | Verification link lifetime |
| `PASSWORD_RESET_TOKEN_TTL_HOURS` | `1` | Password reset link lifetime |
| `DAILY_CV_QUESTION_LIMIT` | `3` | Questions per user per UTC day |
| `DISPOSABLE_EMAIL_EXTRA_DOMAINS` | empty | Extra blocked domains |
| `GROQ_API_KEY` | empty | Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Groq-hosted model ID |
| `AI_TEMPERATURE` / `AI_MAX_OUTPUT_TOKENS` | `0.2` / `900` | Generation controls |
| `EMAIL_DELIVERY_MODE` | `log` unless SMTP set | `smtp` or `log` |
| `EMAIL_FROM` | `Ongun Akay Portfolio <info@ongunakay.com>` | From address; must match `SMTP_USER` on Gmail |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | empty / `587` / `false` | SMTP transport |
| `SMTP_USER` / `SMTP_PASS` | empty | SMTP credentials |
| `SIGNUP_NOTIFICATION_EMAIL` | `info@ongunakay.com` | Verified-signup notification recipient |
| `SIGNUP_NOTIFICATIONS_ENABLED` | `true` | Toggle owner notification |
| `RATE_LIMIT_MAX` | `120` | Global requests/minute/IP |
| `AUTH_RATE_LIMIT_MAX` | `10` | Auth requests/minute/IP |
| `CHAT_RATE_LIMIT_MAX` | `10` | Chat requests/minute/IP |

### Frontend

| Variable | Default | Purpose |
|---|---|---|
| `BACKEND_URL` | `http://localhost:4000` | Server-side rewrite target |
| `NEXT_PUBLIC_SITE_URL` | `https://ai-engineer-portfolio-plum.vercel.app` | Canonical URL, sitemap, LLM discovery files, metadata |

---

## API reference

All responses are JSON. Errors use:

```json
{ "error": { "code": "QUOTA_EXCEEDED", "message": "...", "details": { "quota": {} } } }
```

| Method | Path | Auth | Success | Notes |
|---|---|---|---|---|
| `GET` | `/api/health` | No | `200` | Service/version/timestamp |
| `GET` | `/api/cv` | No | `200` | Public structured CV |
| `POST` | `/api/auth/register` | No | `201` | Creates unverified user, sends email; `emailDelivered` reports SMTP success |
| `POST` | `/api/auth/verify-email` | No | `200` | Consumes token, creates session, notifies owner |
| `POST` | `/api/auth/resend-verification` | No | `202` | Generic response to avoid enumeration |
| `POST` | `/api/auth/forgot-password` | No | `202` | Generic response; emails a reset link for known accounts |
| `POST` | `/api/auth/reset-password` | No | `200` | Consumes token, updates password, revokes sessions |
| `POST` | `/api/auth/login` | No | `200` | Requires verified email |
| `GET` | `/api/auth/session` | Cookie | `200` | Returns user or `null` |
| `POST` | `/api/auth/logout` | Cookie | `200` | Revokes session and clears cookie |
| `GET` | `/api/chat/quota` | Cookie | `200` | Limit, used, remaining, resetAt |
| `POST` | `/api/chat` | Cookie | `200` | Answer, model, citations, quota |

Important status codes: `400` validation, `401` unauthenticated, `403`
unverified/forbidden origin, `409` existing account, `422` disposable email,
`429` quota or rate limit, `502` provider failure, `503` AI not configured.

---

## Testing and verification

```bash
npm run secret:scan   # tracked-file credential scan
npm run lint          # ESLint across workspaces
npm run typecheck     # TypeScript across workspaces
npm run test          # backend Fastify inject tests + frontend Vitest tests
npm run build         # tsup backend + Next.js production build
npm run verify        # all of the above in order
```

Backend tests use Fastify's `inject()` with in-memory repositories, a captured
in-memory email service, and a fake AI client. They cover:

- disposable domain rejection (including subdomains),
- unverified login rejection,
- verification, replay rejection, resend invalidation,
- password reset issue, single-use consumption, and session revocation,
- owner notification sent exactly once,
- unauthenticated chat/quota `401`,
- exactly three questions then `429`,
- quota refund on provider failure,
- `503` when AI credentials are missing,
- per-user quota isolation,
- origin policy, CV retrieval quality, UTC reset boundaries, and config validation.

Frontend tests cover quota countdown formatting, date/time display, registration,
login, and question validation.

The repository layer is also covered by opt-in integration tests against a real
MongoDB server:

```bash
MONGODB_URI_TEST="mongodb://localhost:27017" npm run test:mongo --workspace @portfolio/backend
```

They verify unique email enforcement, single-use tokens, session resolution and
revocation, quota atomicity and refunds, the health ping, and a full
register → verify → session HTTP flow. They are skipped when `MONGODB_URI_TEST`
is not set.

---

## CI/CD

`.github/workflows/ci.yml` runs on every push and pull request:

1. `npm ci`
2. `npm run secret:scan`
3. `npm run lint`
4. `npm run typecheck`
5. `npm run test`
6. `npm run build`

`.github/workflows/security.yml` adds:

- **gitleaks** full-history secret scanning,
- **npm audit --omit=dev --audit-level=high**,
- **CodeQL** for JavaScript/TypeScript,
- a weekly schedule.

Dependabot groups npm and GitHub Actions updates weekly. No credentials are
stored in the repository; CI uses GitHub-provided tokens and optional secrets.

---

## Deployment

### Backend on Fly.io

`fly.toml` and `.dockerignore` are committed. The backend stores all state in
MongoDB; `MONGODB_URI` is a Fly secret and `MONGODB_DB` defaults to `ai-engineer-portfolio`.

```bash
flyctl apps create ongunakay-portfolio-api
flyctl secrets set --app ongunakay-portfolio-api \
  MONGODB_URI="mongodb+srv://<user>:<password>@<cluster-host>/ai-engineer-portfolio?retryWrites=true&w=majority" \
  GROQ_API_KEY=<key> \
  EMAIL_DELIVERY_MODE=smtp \
  SMTP_HOST=smtp.gmail.com \
  SMTP_PORT=587 \
  SMTP_SECURE=false \
  SMTP_USER=info@ongunakay.com \
  SMTP_PASS=<google-app-password> \
  EMAIL_FROM="Ongun Akay Portfolio <info@ongunakay.com>" \
  SIGNUP_NOTIFICATION_EMAIL=info@ongunakay.com
flyctl deploy --config fly.toml --ha=false --remote-only
```

`APP_ORIGIN` and `TRUST_PROXY` are set in `fly.toml`. The health check is
`GET /api/health`; it returns `503` when MongoDB is unreachable. No Fly volume
is used or required.

### Vercel frontend

1. Set the project **Root Directory** to `frontend` (already configured for
   this repository).
2. Set `BACKEND_URL` to the public backend origin
   (for example `https://ongunakay-portfolio-api.fly.dev`) for Production,
   Preview, and Development, then redeploy. Next.js rewrites are compiled at
   build time, so the variable must be present before building.
3. Ensure the public site origin is listed in `APP_ORIGIN` or
   `ADDITIONAL_ALLOWED_ORIGINS` on the backend.
4. Production deployments are public; preview deployments remain behind Vercel
   Authentication.

### Docker Compose

```bash
cd infra
GROQ_API_KEY=<key> SMTP_HOST=<host> SMTP_USER=<user> SMTP_PASS=<pass> \
  docker compose up --build
```

- Frontend: <http://localhost:3000>
- Backend: <http://localhost:4000>
- MongoDB: <mongodb://localhost:27017> (data in the `mongo-data` volume)

### Operations

- **Backups** — use MongoDB Atlas continuous backups or `mongodump`; no volume
  snapshots are involved.
- **Quota resets** — automatic at 00:00 UTC; no cron required.
- **Verification email** — monitor SMTP failures in logs; users can request a
  resend from the login screen.
- **Audit trail** — the `audit_events` collection records registration,
  verification, login, logout, password resets, and failed-login events without
  storing passwords or tokens.
- **Key rotation** — rotate Groq, SMTP, and MongoDB credentials in the secret
  store and redeploy; no application changes required.

---

## Design decisions

| Decision | Rationale |
|---|---|
| MongoDB | Managed persistence independent of app machines; unique indexes enforce email and token invariants, TTL indexes expire sessions and tokens, and an atomic conditional update enforces the quota. |
| TF-IDF retrieval | Nine structured CV sections do not justify a vector database. Deterministic, testable, fast, and fully offline. |
| Server-side Next rewrite | First-party cookie, no CORS, no token in browser storage. |
| Opaque sessions | Revocable server-side, no JWT invalidation problem. |
| Quota before generation | Prevents cost abuse; refunds keep the UX fair on provider failure. |
| Shared TypeScript package | One contract and one CV source for both apps, with compile-time safety. |
| No chat history | Minimises PII retention; quota and audit metadata cover abuse detection. |

---

## Roadmap

- [ ] Optional embedding retrieval behind the existing `CvRetriever` interface.
- [ ] Postgres adapter and repository layer for horizontal scale.
- [ ] Admin view for audit events and quota anomalies.
- [ ] SSO (OIDC) alongside email/password.
- [ ] Evaluation dashboard for grounding, refusal quality, latency, and cost.
- [ ] Rate-limit backing store (Redis) for multi-instance deployments.

---

## Contact

**Ongun Akay** — Senior Cloud, DevSecOps & AI Systems Architect / Engineer

- Website: [ongunakay.com](https://ongunakay.com)
- GitHub: [github.com/ongunakaycom](https://github.com/ongunakaycom)
- LinkedIn: [linkedin.com/in/ongunakay](https://linkedin.com/in/ongunakay)
- Email: [info@ongunakay.com](mailto:info@ongunakay.com)

## License

MIT — see [LICENSE](./LICENSE).
