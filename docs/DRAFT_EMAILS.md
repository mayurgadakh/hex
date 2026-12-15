# DRAFTS — nothing here has been sent. Review and send yourself.

## 1. Optional query to the brief's contact (drushti.gothi@hexanovate.com)
**To:** drushti.gothi@hexanovate.com
**Subject:** Round 2 – ROI sheet formula question

Hi Drushti,

A quick question on the ROI Calculator sheet. The formulas on the "ROI Calculator" tab look up `'Logic & Pricing'`, but the tab is named "Logic and Pricing", so every lookup falls back to 0 (pricing key shows `|single`, KlearStack cost = ₹0). I have implemented the intended logic (tier lookup working) and documented the difference in my process document. Please let me know if you'd rather I reproduce the sheet exactly as delivered.

Thanks,
Mayur Gadakh

## 2. Submission email (send only after the live URL is final and the checklist passes)
**To:** ai-labs@hexanovate.com
**Cc:** drushti.gothi@hexanovate.com
**Subject:** Round 2 Assignment - Mayur Gadakh - Technical Lead MarTech

Hi team,

- Live URL: https://hex-three-wine.vercel.app/
- GitHub: https://github.com/mayurgadakh/hex

Summary: header (mega menu + mobile drawer), ROI calculator, lead form and footer are built to the Figma and responsive from 360 to 1920px. The form writes to HubSpot, a Google Sheet and a Resend email, then offers Cal.com booking. Known gaps: the calendar step is a Cal.com embed rather than a custom slot picker, there is no retry queue or CAPTCHA (listed in the security report), and the ROI card, which is a flattened image in the Figma, was matched by measurement rather than from design tokens.

Note: the provided ROI workbook has a tab-name mismatch in its formulas (details and a side-by-side table in the process document); I implemented the intended logic.

Lighthouse on the live URL: 100 / 100 / 100 / 100 on mobile and desktop (Performance, Accessibility, Best Practices, SEO).

Attached (also in the repo under docs/): SECURITY.md (self-score 34/45), PERFORMANCE.md with Lighthouse reports and screenshots, PROCESS.md (methodology, ROI verification on 1,144 input combinations, disclosures).

I confirm all credentials used are test accounts under my control.

Regards,
Mayur Gadakh
