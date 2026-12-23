# AGENTS.md — backend (Fastify 5)

## Scope

Auth, sessions, email verification, quotas, CV retrieval/RAG orchestration, and Groq client. Read the root `AGENTS.md` first.

## Rules

- All new routes require Zod schema validation via `backend/src/http/validation.ts` (`parse(...)`), with the global 64 KB body limit preserved.
- Mutating `/api/*` requests are origin-checked in the `onRequest` hook (`backend/src/security/origin.ts`); do not bypass it.
- Pino logger redaction paths in `backend/src/app.ts` must cover cookies, authorization headers, passwords, and tokens. Never log raw prompts or chat history.
- `/api/auth/*` and `/api/chat*` responses must keep `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`. `GET /api/cv` is public/indexable with `Cache-Control: public, max-age=300, s-maxage=3600` and `X-Robots-Tag: index, follow`.
- Quota reservation stays atomic per `(userId, usageDate)` in UTC, and AI provider failures must refund the reserved question.
- Cover new routes with Fastify `inject()` tests in `backend/tests/*.test.ts` using `createTestContext()` (in-memory repositories, `MemoryEmailService`, `FakeAiClient`). Do not require a live MongoDB or Groq key for unit tests.
- Run backend checks with `npm run lint --workspace @portfolio/backend`, `npm run typecheck --workspace @portfolio/backend`, `npm test --workspace @portfolio/backend -- --maxWorkers=1`, and `npm run build --workspace @portfolio/backend`.
