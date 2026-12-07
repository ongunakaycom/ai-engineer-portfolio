# Security Policy

## Reporting a vulnerability

Please report security issues privately to **info@ongunakay.com**. Include a
description, reproduction steps, and the affected endpoint. Do not open a public
issue for a suspected vulnerability.

## Security controls in this repository

- Opaque, hashed session and verification tokens.
- bcrypt password hashing with configurable cost.
- Verified-email requirement before login and before any CV query.
- Disposable and temporary email domain blocking, including subdomains.
- Atomic server-side daily quota (three CV questions per UTC day).
- Per-IP rate limits on auth and chat endpoints.
- Origin validation on mutating API requests in addition to `SameSite=Lax`.
- Security headers: CSP, HSTS in production, `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, restrictive `Permissions-Policy`.
- Structured logs with cookie, authorization, password, and token redaction.
- Request body size limits and strict Zod validation.
- `gitleaks`, CodeQL, dependency audit, and a repository secret scanner in CI.
- No secrets in source control. All configuration is environment-driven.

## Secret handling

- Never commit `.env` files, keys, certificates, or tokens.
- Use the platform's secret store (Vercel environment variables, Docker secrets,
  GitHub Actions secrets, or a cloud secret manager).
- Rotate `GROQ_API_KEY`, SMTP credentials, and any session-adjacent secrets if
  exposure is suspected.
- The `npm run secret:scan` check runs locally and in CI.

## Production checklist

- [ ] `NODE_ENV=production`
- [ ] `COOKIE_SECURE=true` and HTTPS terminated correctly
- [ ] `TRUST_PROXY=true` behind a trusted reverse proxy
- [ ] `APP_ORIGIN` set to the exact public origin
- [ ] `GROQ_API_KEY` configured
- [ ] `MONGODB_URI` configured as a secret, pointing at a dedicated database
- [ ] SMTP configured so verification email is delivered
- [ ] `SIGNUP_NOTIFICATION_EMAIL=info@ongunakay.com`
- [ ] Atlas continuous backups or scheduled `mongodump` enabled
- [ ] Rate limits tuned for expected traffic
