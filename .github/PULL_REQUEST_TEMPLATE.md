## Description
Briefly describe the change and the issue it resolves.

## Checklist
- [ ] Lint passes (`npm run lint`)
- [ ] Typecheck passes (`npm run typecheck`)
- [ ] Tests pass (`npm test`)
- [ ] Production build succeeds (`npm run build`)
- [ ] Secret hygiene scan passes (`npm run secret:scan`)
- [ ] No new secrets, API keys, tokens, or MongoDB URIs in tracked files
- [ ] `.env` / `.env.local` / `.env.*.local` left untracked (only `.env.example` committed)
- [ ] UI layout, RAG chat, and Vercel deployment config unchanged (or intentionally updated)
- [ ] Related tests added/updated for changed backend paths

## Security / environment check
- [ ] I did not commit real credentials (`GROQ_API_KEY`, `SMTP_PASS`, `MONGODB_URI`, etc.)
- [ ] I verified `git ls-files` shows no `.env`, `node_modules`, or build artifacts tracked

## Notes
Add any deployment notes, breaking changes, or verification steps here.
