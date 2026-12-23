# AGENTS.md — frontend (Next.js 16)

## Scope

App Router UI, SEO/GEO metadata, agent discovery endpoints, and the authenticated chat client. Read the root `AGENTS.md` first.

## Contracts & Data

- Import profile, CV, projects, and contracts from `@portfolio/shared`; do not duplicate content strings in the frontend.
- `frontend/lib/seo.ts` is the single place for canonical URL resolution, `buildLlmsTxt`, `buildLlmsFullTxt`, `buildRobots`, `buildSitemap`, and `buildJsonLd`. Route handlers and metadata must call these helpers.

## Rules

- Canonical origin comes from `NEXT_PUBLIC_SITE_URL` (fallback `https://ai-engineer-portfolio-plum.vercel.app`), stripped of trailing slashes.
- Preserve semantic heading hierarchy (`h1` -> `h2` -> `h3`) and keep project card tags capped at three visual tags per card.
- Public pages (`/`, `/about`, `/cv`, `/projects`, `/chat`) are indexable and set their own `alternates.canonical`. Auth utility pages (`/login`, `/register`, `/verify`, `/forgot-password`, `/reset-password`) must stay `robots: { index: false, follow: false }`.
- Keep `/api/*` rewrites server-side (`next.config.ts`); never call the backend origin directly from the browser.
- Do not weaken security headers in `next.config.ts`. Inline JSON-LD is inert data; keep it serialized via `serializeJsonLd` to prevent script breakout.
- Culture: keep geographic metadata country-only (`geo.region: ES`, `geo.placename: Spain`); do not add city-level coordinates.
- Tests live in `frontend/tests/*.test.ts` (Vitest, node environment). Add coverage for any new SEO/discovery helper or validation logic.
