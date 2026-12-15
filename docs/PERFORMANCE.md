# Performance report

Measured with **Lighthouse 13.8.0 (CLI, headless Chrome)** against the deployed URL, https://hex-three-wine.vercel.app/, on 15 Dec 2026, from my laptop. Mobile uses Lighthouse's default mobile profile (simulated slow 4G, 4x CPU slowdown); desktop uses `--preset=desktop`. Lab data only: there is no field (CrUX) data for a new deployment.

Full reports (open in a browser): `docs/lighthouse/mobile.report.html`, `docs/lighthouse/desktop.report.html` (raw JSON alongside). Screenshots: `docs/lighthouse/mobile-report.png`, `docs/lighthouse/desktop-report.png`.

## Scores (final run on the live URL)
| | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| **Mobile** | **100** | **100** | **100** | **100** |
| **Desktop** | **100** | **100** | **100** | **100** |

## Core metrics
| Metric | Mobile | Desktop | Good threshold |
|---|---|---|---|
| First Contentful Paint | 1.2 s | 0.3 s | <= 1.8 s |
| Largest Contentful Paint | 1.2 s | 0.3 s | <= 2.5 s |
| Total Blocking Time | 40 ms | 0 ms | <= 200 ms |
| Cumulative Layout Shift | 0 | 0 | <= 0.1 |
| Speed Index | 1.7 s | 0.5 s | <= 3.4 s |
| Time to Interactive | 3.2 s | 0.3 s | - |
| Server response (TTFB, root document) | 70 ms | 50 ms | <= 800 ms |

## Page weight (transferred, 30 requests, 412 KiB total)
JavaScript 151 KB, fonts 187 KB, images 50 KB, CSS 11 KB, HTML 12 KB. There are no third-party scripts, trackers or analytics. Fonts are the largest single cost.

## What keeps it fast
- **Static, cached page.** The route renders at build time and is served from Vercel's edge; only `/api/lead` is dynamic.
- **Fonts:** `next/font` self-hosts Inter, Be Vietnam Pro (400/500/600) and Roboto (400) with `display: swap` and automatic size-adjusted fallbacks, which is why CLS is 0.
- **Images:** the logo and most icons are small SVGs (the logo's text is outlined, so it needs no font); raster icons are 3x PNGs exported from Figma, all with explicit `width`/`height`. The page has no large photos.
- **Animation:** the logo marquee and menu transitions are CSS-only (transform/opacity, compositor-driven); no animation library.
- **JS:** no UI library; selects, slider, mega menu and drawer are hand-built. The Cal.com embed is an iframe mounted only after a successful submit, so it costs nothing on first load.
- **Layout stability:** every image has dimensions, slider/bubble and form geometry are fixed, and the nav reserves its bold-hover width.

## Variance and one bad run (reported, not hidden)
My first live mobile run, immediately after a deploy, scored **74**: TBT 1,290 ms, caused by a single ~1.4 s main-thread task that Lighthouse could not attribute to any script (scripting was only ~140 ms). I could not reproduce it: three consecutive live mobile runs afterwards scored 100 (TBT 10 ms), the local production build scores 100 (TBT 0 ms), and the final run above is 100. I believe it was a cold start or CPU contention on the test machine, but I did not identify a root cause, so treat mobile TBT as "usually near zero, one outlier seen".

## Remaining opportunities (Lighthouse "insights", none affect the score)
- Render-blocking CSS: est. 140 ms. It is one 11 KB stylesheet; inlining critical CSS would remove it.
- Unused JavaScript: est. 55 KiB, which is the Next.js/React runtime; legacy-JS polyfill savings est. 14 KiB.
- Image delivery: est. 6 KiB (the PNG icons could be SVG/WebP).
- Fonts: five font files; dropping Be Vietnam Pro 400 or Roboto (one text style each) would save a request. Kept for design fidelity.

## Fixes made because of the audits
Accessibility was 93 (mobile) / 96 (desktop) on the first run: low-contrast grey labels (#94a3b8 on white = 2.56:1) and white text on the light-blue chips (3.1:1) in the calculator, plus footer legal links under the 24 px target size. Labels were darkened to #64748b, chips now use the brand blue, and links got more padding. Result: 100 on both.

## Reproduce
`npx lighthouse https://hex-three-wine.vercel.app/ --output=html --output-path=./mobile` (add `--preset=desktop` for desktop).
