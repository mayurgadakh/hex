# Process & Methodology — Mayur Gadakh

Single-page KlearStack marketing site built from the provided Figma, with lead capture wired to HubSpot, Google Sheets, Resend email and a Cal.com booking step.

## 1. Approach, section by section
Built in the brief's priority order (P0 → P3), using Claude Code for scaffolding and implementation and me for decisions and verification.
1. **Inputs first.** Read the brief, pulled the Figma frame through the Figma API (structure, text styles, fills, radii) and read the ROI workbook *including cell formulas*, not just values.
2. **ROI calculator first** (pass/fail item): ported the logic to `src/lib/roi.ts`, then verified it before building any UI.
3. **Lead API** (`/api/lead`) with server-side validation and all integrations, tested against real HubSpot / Sheet / Resend accounts before the form UI was finished.
4. **UI**: header + mega menu + mobile drawer, integration banner, calculator, lead form, footer; then fidelity passes against the Figma text specs.
5. **Hardening**: security headers, rate limiting, viewport sweep, `npm audit`.

## 2. Stack and why
- **Next.js (App Router) + TypeScript + Tailwind v4.** Server route handlers keep every secret off the client; Tailwind keeps CSS small.
- **No component library / animation library.** The design uses custom selects, sliders and a bespoke mega menu; hand-built controls were quicker to match than restyling shadcn, and kept the bundle small. (Brief allowed shadcn; I chose not to use it. Trade-off: more accessibility code to own.)
- **CSS-only animation** (marquee, menu transitions) — no Framer Motion/GSAP.
- **No database.** HubSpot + the Sheet + the notification email are the durable stores; a DB would add a fourth system with no consumer.
- **Upstash Redis** only for rate limiting (serverless functions have no shared memory).
- `next/font` for Inter, Be Vietnam Pro and Roboto (self-hosted, `display: swap`).

## 3. Integration architecture
Browser → `POST /api/lead` (Vercel Node function). No third-party call is made from the browser; no secret has a `NEXT_PUBLIC_` prefix.
1. Origin check (must match Host / `ALLOWED_ORIGINS`), JSON content-type, Upstash sliding-window limit (5 per 10 min per IP).
2. Honeypot field → silent success, nothing stored.
3. Server-side re-validation of every field (same rules as the browser; business-email domain blocklist, phone rules), control-char stripping, length caps.
4. `Promise.allSettled([HubSpot, Google Sheet])`:
   - **HubSpot**: Service Key (legacy private apps can no longer be created). `POST /crm/objects/2026-09/contacts`, falling back to `/crm/v3/...` on 404; on 409 the existing contact is updated by email (idempotent resubmits). Solution / volume / pain point go into the contact's `message` property.
   - **Google Sheet**: Apps Script web app guarded by a shared secret; appends a timestamped row; formula-injection guarded.
5. **Resend** email to the notification address, sent *after* the two above so it can report which systems succeeded. HTML-escaped.
6. **Calendar**: after success the UI shows a Cal.com embed (15 / 30 min) prefilled with name and email.

**Partial failure:** the user sees success if *any* of CRM / Sheet / email captured the lead. A failed system is flagged `[ACTION NEEDED]` in the notification email so it can be re-entered by hand. If everything fails, the user gets a friendly retry message (HTTP 502), never a provider error. Honest limit: there is no retry queue, so a lead is lost only if all three sinks fail at once.

## 4. Build vs integrate
- **Built:** API route, validation, rate limiting, and the calendar UI shell (themed toggle + prefilled embed).
- **Integrated:** Cal.com for slot availability and booking (real scheduler on my Google Calendar) rather than writing Google Calendar free/busy logic — less code to secure, and the brief explicitly allows it.
- No automation platform (Zapier/Make): direct API calls keep failure handling and secrets in code I can explain.

## 5. AI usage
Claude Code did scaffolding, component code and test scripts; Claude/Composio read Figma and the workbook. Where it was wrong, and how I caught it:
- **Circular ROI test.** My first "verification" compared my TypeScript to a Python script written by the same assistant from the same understanding. Caught by asking whether the check was independent of the workbook; fixed by reading the workbook's real formulas (openpyxl) and the user's screenshot of the sheet, which exposed the lookup bug.
- **Config overwrite.** While adding security headers the assistant replaced `next.config.ts` wholesale and dropped the scaffold's `cacheComponents`/Turbopack options. Caught by reading the file before it had been committed; restored.
- **Honeypot timing check** that would have silently dropped fast legitimate (autofill) users. Caught in review; removed.
- **Misdiagnosed layout bug.** A screenshot suggested a broken grid; the real cause was a stale server still on the port. Found by checking `lsof` for duplicate processes.
- **Header overflow.** Showing the secondary CTA from 1024px made the nav overflow (page 1146px wide at 1024px). Caught by a programmatic viewport sweep, not by eye; breakpoint moved to 1180px.

## 6. ROI verification
**Important finding.** The workbook's formulas reference `'Logic & Pricing'`, but the tab is named `Logic and Pricing`. Every `VLOOKUP` fails, `IFERROR` hides it, the pricing key becomes `|single`, and fixed cost + all rates become ₹0. The delivered sheet therefore shows KlearStack cost = ₹0 for every input (the screenshot's Bank Cheques → ₹36,000 net/month is exactly the manual cost). The brief does not mention this. I implemented the **intended** logic (tier lookup working), as the sheet's own "Logic and Pricing" tab, formula definitions and Commercial Note describe it. **If your sheet is run as delivered, its outputs will differ from the site by the KlearStack cost — this is deliberate and acknowledged here.** I'd confirm with the brief's contact.

| Inputs | Sheet **as delivered** (bug) net/mo | Sheet **with tab name fixed** net/mo · annual · equiv. | Site output |
|---|---|---|---|
| Bank Cheques · Single · 36,000 · ₹30,000 | ₹36,000 | ₹33,917 · ₹4,07,000 · 2 | ₹33,917 · ₹4,07,000 · 2 |
| Invoice · Multi · 2,00,000 · ₹50,000 | ₹3,33,333 | ₹3,30,193 · ₹39,62,320 · 7 | ₹3,30,193 · ₹39,62,320 · 7 |
| KYC Documents · Single · 7,50,000 · ₹73,000 | ₹18,25,000 | ₹18,19,860 · ₹2,18,38,320 · 25 | ₹18,19,860 · ₹2,18,38,320 · 25 |
| Contract · Single · 10,00,000 · ₹40,000 | ₹13,33,333 | ₹13,18,517 · ₹1,58,22,200 · 34 | ₹13,18,517 · ₹1,58,22,200 · 34 |

How verified: formulas read from the `.xlsx`; the "fixed" column was computed by an independent script (`scripts/expected.py`, 1,144 combinations, 0 mismatches vs `src/lib/roi.ts` via `scripts/verify-roi.mts`) and the Invoice case was also worked by hand. **Limitation:** I did not recalculate the patched workbook in a spreadsheet engine, so "fixed" means "my reading of the workbook's formulas".

Display rounding: values are shown to whole rupees with Indian digit grouping (as in the Figma ₹0); calculations use full precision. Slabs are marginal (matches the sheet's `MIN/MAX` formula).

## 7. Assumptions
- Figma had no mobile/tablet frames for this page; breakpoints are my decisions (drawer < 1024px, form stacks < 768px, secondary CTA shown ≥ 1200px).
- Sticky header (design implies a floating pill).
- Logo: exported from Figma as SVG (`public/logo.svg`) and used in the header, form panel and footer; the design shows a blank white pill in the header/footer, so the logo sits inside it. Client logos in the marquee are placeholder text.
- Dropdown options for "Solution Required" / "No. of Documents" and menu/footer link labels beyond those visible in Figma are invented.
- Default ROI state: no document type, 36,000 pages, ₹73,000 (Figma values), outputs ₹0 / 0.
- Salary slider range ₹5,000–₹2,00,000 (workbook only enforces ≥ ₹5,000).
- Tier 3 documents lock the model to Single (workbook validation).
- Phone: 10-digit Indian mobile, or `+CC` followed by 8–15 digits.
- Free-mail blocklist is a static list (48 domains), not exhaustive.

## 8. Incomplete / known gaps (and how I'd finish)
- **Cal.com booking** is an embed, not custom slot UI; real availability depends on the Cal.com account. Finish: Cal.com API v2 slots + custom picker.
- **No retry queue** for failed CRM/Sheet writes beyond the alert email. Finish: persist failed payloads (e.g. Upstash list) and a retry cron.
- **No CAPTCHA** (honeypot + rate limit only). Finish: Cloudflare Turnstile.
- **CSP uses `'unsafe-inline'`** for scripts/styles (no nonce middleware). Finish: nonce-based CSP.
- **No consent line/checkbox** on the form (not in the Figma design; adding one needs design sign-off).
- **Accessibility**: Lighthouse scores 100 (mobile and desktop) and the ROI tooltip, dropdowns and mega menu are keyboard-operable, but I did not test with a screen reader.
- **Pixel fidelity** matched from Figma text styles and the frame render; the calculator card's inner sizes are estimated from the render, and the small menu pointer arrow is not drawn.
- Lighthouse / performance numbers: see `PERFORMANCE.md` (measured on the deployed URL).

## 9. With two more days
Custom booking UI on Cal.com API, Turnstile, nonce CSP, retry queue + dashboard, Playwright visual-regression against Figma exports, a real a11y audit, image/logo assets and an OG image, analytics events for form funnel, and unit tests for validation.
