# Architecture

## System context

```
┌──────────────┐        HTTPS         ┌─────────────────────────────┐
│   Browser    │ ───────────────────► │  frontend (Next.js 16)      │
│              │ ◄─────────────────── │  App Router · React 19      │
└──────────────┘   same-origin /api   └──────────────┬──────────────┘
                                                     │ server-side rewrite
                                                     ▼
                                      ┌─────────────────────────────┐
                                      │  backend (Fastify 5)        │
                                      │  auth · quota · CV RAG      │
                                      └───────┬──────────┬──────────┘
                                              │          │
                              ┌───────────────▼──┐   ┌───▼─────────────────┐
                              │ MongoDB           │   │ Groq API            │
                              │ users, sessions,  │   │                     │
                              │ tokens, quota     │   └─────────────────────┘
                              └──────────────────┘
                                              │
                                      ┌───────▼────────┐
                                      │ SMTP provider  │
                                      └────────────────┘
```

The browser only talks to the Next.js origin. Next.js rewrites `/api/*` to the
Fastify service, which keeps the session cookie first-party and avoids CORS.

## Packages

| Package | Responsibility |
|---|---|
| `frontend` | Public portfolio, CV rendering, auth screens, chat UI, SEO, security headers. |
| `backend` | Auth, sessions, verification, disposable-domain policy, quota, RAG orchestration, Groq client, email, audit log. |
| `shared` | TypeScript API contracts, CV content, profile, projects, principles. Imported as source by Next and bundled by tsup. |
| `infra` | Production Dockerfiles and a local compose stack. |
| `scripts` | Repository secret hygiene scanner. |

## Request lifecycle: `POST /api/chat`

1. **Origin check** — mutating API requests with an `Origin` header must match
   `APP_ORIGIN` or an explicitly allowed origin.
2. **Rate limit** — per-IP limit from `CHAT_RATE_LIMIT_MAX` (default 10/min).
3. **Session resolution** — the opaque cookie token is hashed and looked up in
   `sessions`; expired sessions and unverified users are rejected with `401`.
4. **Validation** — the question must be 3–500 characters.
5. **Quota reservation** — one conditional update with an upsert reserves a
   question while the counter is below the limit. Exactly three requests can
   succeed per user per UTC day, even under concurrency.
6. **Retrieval** — TF-IDF ranking over the CV sections returns five grounded
   chunks with stable citation IDs.
7. **Generation** — Groq receives a strict system instruction plus the retrieved
   context. Output is token-limited and temperature-controlled, and the
   instruction requires plain text without Markdown.
8. **Response** — answer, model, citations, and the updated quota snapshot.
9. **Failure path** — if generation fails, the reserved quota unit is refunded
   and the client receives a typed error.

## Data model

MongoDB collections, accessed through repository interfaces in
`backend/src/db/repository.ts`:

| Collection | Purpose |
|---|---|
| `users` | Normalised email, bcrypt password hash, optional name, verification timestamp. Unique `email` index. |
| `email_verification_tokens` | SHA-256 hashes of single-use tokens, expiry, consumption timestamp. TTL index on `expiresAt`. |
| `password_reset_tokens` | SHA-256 hashes of single-use reset tokens, expiry, consumption timestamp. TTL index on `expiresAt`. |
| `sessions` | SHA-256 hashes of opaque session tokens, expiry, IP, user agent. Unique `tokenHash`, TTL index on `expiresAt`. |
| `cv_usage` | One document per `(userId, usageDate)` with a bounded question counter. |
| `audit_events` | Registration, verification, login, logout, password resets, and failed-login events. |

Indexes are created at startup (`createMongoRepositories`). The quota uses an
atomic conditional `updateOne` with `upsert`; a duplicate-key result means the
daily limit was reached, and provider failures decrement the counter.

Production uses a dedicated MongoDB Atlas cluster and database; tests use
in-memory repositories, with opt-in integration tests against a disposable
MongoDB server.

## Auth model

- Passwords are hashed with bcrypt (cost 12 by default, configurable).
- Sessions use 256-bit random tokens. Only SHA-256 hashes are stored.
- Cookies are `HttpOnly`, `SameSite=Lax`, `Secure` in production, and scoped to `/`.
- Login is rejected until the email is verified.
- Verification tokens are single-use; requesting a resend invalidates previous
  tokens.
- Password reset tokens are single-use, expire after one hour, and a new request
  invalidates earlier links. A successful reset revokes every session.
- Unknown-email logins run a dummy bcrypt comparison to reduce timing leakage.

## AI provider abstraction

`AiClient` keeps the chat service independent of the provider. The runtime
implementation calls Groq's OpenAI-compatible chat completions API:

- `GROQ_API_KEY` authenticates requests.
- `GROQ_MODEL` selects the Groq-hosted model (default `openai/gpt-oss-120b`).

If credentials are absent, the endpoint returns `503 AI_NOT_CONFIGURED` before
consuming quota.

## Deliberate trade-offs

- **MongoDB over an embedded database** — persistence is independent of the Fly
  machine, so deploys and scaling do not touch user data. Unique and TTL indexes
  express invariants directly, and the repository boundary keeps the domain
  testable with in-memory implementations.
- **TF-IDF over a vector store** — the corpus is nine static sections. Lexical
  retrieval is deterministic, testable, and fast. Embeddings can be added behind
  the same `CvRetriever` interface.
- **Server-side rewrites over CORS** — first-party cookies are simpler and safer
  than cross-origin credential sharing.
- **No chat history** — reduces privacy surface and storage obligations. Quota
  and audit metadata are sufficient for abuse detection.

## Extending

1. Add a provider by implementing `AiClient` and selecting it in `createAiClient`.
2. Add a vector retriever by preserving the `retrieve(question): RetrievedChunk[]`
   shape.
3. Add another database by implementing the repository interfaces in
   `backend/src/db/repository.ts`.
4. Add SSO by issuing the same opaque session after an OIDC callback.
