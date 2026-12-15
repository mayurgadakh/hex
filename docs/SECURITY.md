# Security Report — self-assessment

Scope: this repository and its Vercel deployment. Scores are 0–5. Everything marked **verified** was exercised against the running production build locally; items marked **not verified** are stated as assumptions. Re-verification on the deployed URL is listed at the end.

| # | Area | Score | Justification | Remediation |
|---|---|---|---|---|
| 1 | Secrets management | **4** | All keys are server-side env vars (no `NEXT_PUBLIC_`); `.env` is git-ignored; a scan of every committable file and the full git history for the actual token values and key patterns found 0 hits (**verified**). Deduction: the Resend, HubSpot and Upstash credentials were shared with an AI assistant during development. | Rotate the Resend key, Upstash token, HubSpot Service Key and Sheet secret after the review; use a send-only Resend key. |
| 2 | Input validation & sanitisation (server) | **4** | `/api/lead` re-validates every field regardless of the browser: name charset/length, business email (48 blocked free domains), phone rules, enum check for both dropdowns, 1000-char message cap, control-char stripping (**verified**: invalid payloads → 422). Deduction: hand-rolled validation, not a schema library; phone checks are format-only. | Zod schema; libphonenumber for per-country length rules. |
| 3 | Injection & XSS | **4** | User text is rendered only by React (auto-escaped) or HTML-escaped before going into the Resend email (**verified**: a payload with `<b>`, `&` and quotes arrived escaped). Sheet writes prefix `=,+,-,@` with `'` against formula injection. HubSpot receives JSON. No `dangerouslySetInnerHTML`. Deduction: CSP still allows `'unsafe-inline'` scripts. | Nonce-based CSP via middleware. |
| 4 | API route protection | **3** | Only `POST` is served (GET → 405, **verified**); same-origin `Origin` check (missing or foreign origin → 403, **verified**); Upstash sliding window of 5 per 10 min per IP (6th request → 429, **verified**); honeypot field. Deductions: the Origin check stops browsers/CSRF but not a scripted client that sets the header; limit is per-IP only; no CAPTCHA; IP taken from `x-forwarded-for` (trustworthy on Vercel, **not verified** elsewhere). | Cloudflare Turnstile; per-email limit. |
| 5 | Third-party integration security | **3** | HubSpot uses a Service Key limited to `crm.objects.contacts.read/write` — a leaked key could read and write contacts but nothing else. The Sheet webhook is "anyone can call" but rejects requests without the shared secret (compared with `!==`, not constant-time). Resend key scope **not verified** (may be full access). The Upstash token has full access to that database. | Send-only Resend key, restricted Upstash token, rotate secrets, drop the read scope if unused. |
| 6 | Transport & headers | **4** | Set in `next.config.ts`, **verified locally**: CSP, HSTS (2 years, includeSubDomains, preload), X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy; `X-Powered-By` removed. HTTPS is provided by Vercel. Deductions: `'unsafe-inline'` in `script-src`/`style-src`; HSTS `preload` should only be submitted once the domain is committed to HTTPS. | Nonce CSP; re-check headers on the production URL. |
| 7 | Dependency vulnerabilities | **5** | `npm audit` → **0 vulnerabilities** (prod and dev). Five runtime dependencies: `next`, `react`, `react-dom`, `@upstash/redis`, `@upstash/ratelimit`. Reflects the lockfile today; advisories can appear later. | Enable Dependabot; re-run before release. |
| 8 | PII handling | **3** | Collected: name, work email, phone, free-text message, and IP (rate limiting only, held in Upstash for the 10-minute window). Travels over HTTPS to HubSpot (CRM), a Google Sheet (owner-readable), Resend and the notification inbox. The form carries **no consent checkbox or privacy note** (the Figma design has none, so none was added), no retention policy, and on total failure the server logs name + email to Vercel logs. | Add a consent line/checkbox and a real privacy-policy link (needs a design decision); remove PII from logs; define retention. |
| 9 | Error handling | **4** | Clients receive only short generic messages (403/405/422/429 **verified**; 400/415/502 by code review); provider errors go to server logs only; the UI shows a friendly retry banner. Deductions: server logs include provider status codes; no error monitoring. | Sentry/log drain with PII scrubbing. |

**Overall: 34 / 45**

## Three fixes I would make first
1. **Bot and abuse protection:** Cloudflare Turnstile plus a per-email limit — IP-only limiting and a honeypot is the weakest control on a public lead endpoint.
2. **Nonce-based CSP** (remove `'unsafe-inline'`) and rotate every credential shared during development, replacing them with least-privilege keys.
3. **PII and consent:** add a consent line (needs design sign-off), remove name/email from error logs, define retention for the Sheet and notification emails.

## Fixed vs knowingly accepted
- **Fixed:** secrets out of repo and history, server-side validation, HTML-escaping in email, formula-injection guard, origin check, rate limiting, security headers, generic errors, `X-Powered-By` removal.
- **Knowingly accepted (time-boxed):** CAPTCHA, nonce CSP, consent checkbox, constant-time secret comparison, retry queue.

## Verified on the deployed URL (15 Dec 2026)
Against https://hex-three-wine.vercel.app: `GET /api/lead` -> 405; `POST` with a foreign or missing `Origin` -> 403; a bad body (free email, empty fields) -> 422 with field errors; response headers include the CSP, HSTS (2 years, preload), X-Frame-Options DENY, nosniff, Referrer-Policy and Permissions-Policy, and no `X-Powered-By`; none of the five secret values (HubSpot, Resend, Sheet secret and URL, Upstash) appears in any client JS/CSS bundle. The production CSP has no `unsafe-eval` (it is added only when `NODE_ENV` is not production, because React's dev tooling needs it).

## Not verified on the live site
- **A live end-to-end submission.** The deployed notification address is the Hexanovate inbox, so I did not submit the live form. The full flow (HubSpot contact, Sheet row, Resend email, Cal.com embed) was exercised against the production build locally with the notification redirected to my own address, and each integration was tested against its real account.
- Rate limiting was verified (5 allowed, 6th and 7th -> 429) locally, not repeated on the live URL.
