## Description
Briefly describe the change and the issue it resolves.

## Checklist
- [ ] Branch created off `main` — no direct pushes to `main` (PR-only hard rule)
- [ ] All required status checks green after the latest push (`Frontend CI (root)`, `Backend CI (/backend)`, `CodeQL analysis (javascript-typescript)`)
- [ ] `npm run verify` passes end to end (`secret:scan`, `lint`, `typecheck`, `test`, `build`)
- [ ] Lint passes (`npm run lint`)
- [ ] Typecheck passes (`npm run typecheck`)
- [ ] Tests pass (`npm test`)
- [ ] Production build succeeds (`npm run build`)
- [ ] Secret hygiene scan passes (`npm run secret:scan`)
- [ ] No new secrets, API keys, tokens, or MongoDB URIs in tracked files
- [ ] `.env` / `.env.local` / `.env.*.local` left untracked (only `.env.example` committed)
- [ ] UI layout, RAG chat, and Vercel deployment config unchanged (or intentionally updated)
- [ ] Related tests added/updated for changed backend/frontend paths
- [ ] If SEO/GEO/agent discovery changed, `/llms.txt`, `/llms-full.txt`, JSON-LD, robots, and sitemap stay derived from `@portfolio/shared`

## Security / environment check
- [ ] I did not commit real credentials (`GROQ_API_KEY`, `SMTP_PASS`, `MONGODB_URI`, etc.)
- [ ] I verified `git ls-files` shows no `.env`, `node_modules`, or build artifacts tracked

## Notes
Add any deployment notes, breaking changes, or verification steps here.
