# Formzilo — Google AdSense Readiness Checklist

**Site:** `https://formzilo.in`  
**Maintainer:** Bala (`Bala-techdev`)  
**Last Updated:** 2026-12-09  

---

## Status Legend
- **Completed** — Verified in source code and/or build output.
- **Needs manual verification** — Code/structure is ready, requires human/official verification before applying.
- **Needs developer input** — Requires maintainer configuration or external setup (email, AdSense ID, domain DNS, etc.).
- **Not applicable** — Does not apply to Formzilo's client-side architecture.

---

| Category | Item | Status | Evidence / Notes |
|---|---|---|---|
| **Identity & Trust** | Remove public `TODO`, `{{DOMAIN}}`, `example.com`, and `ExamSnap` placeholders | **Completed** | Updated `src/data/site.js` (`Bala (Bala-techdev)`), `src/pages/ContactPage.jsx`, `.env.example`, `src/pages/AboutPage.jsx`. |
| **Identity & Trust** | Accurate tool count across Home and Directory | **Completed** | Added `TOOL_COUNT` (`128` functional tools/presets/calculators excluding 45 Learn guides) in `src/data/featureRegistry.js`, used in `HomePage.jsx`, `AllToolsPage.jsx`, `TopToolsGrid.jsx`. |
| **Identity & Trust** | Working support email (`VITE_CONTACT_EMAIL`) | **Needs developer input** | `CONTACT_EMAIL` in `src/config/siteConfig.js` reads `VITE_CONTACT_EMAIL`; currently empty in `.env.example`. Set a real domain inbox (`contact@formzilo.in`) in Cloudflare env vars before applying. |
| **Trust Pages** | About Formzilo (`/about`) | **Completed** | `src/pages/AboutPage.jsx`: explains purpose, browser-local processing, rule verification workflow, error reporting, and verified maintainer identity (`Bala (Bala-techdev)`). |
| **Trust Pages** | Contact Us (`/contact`) | **Completed** | `src/pages/ContactPage.jsx`: structured report helper (bug, rule correction, calculation check, privacy, advertising), copy summary button, conditional `mailto:` link, dark mode fixed. |
| **Legal & Privacy** | Privacy Policy (`/privacy-policy`) | **Completed** | `src/pages/PrivacyPolicyPage.jsx`: explicitly covers 100% browser-local processing, `localStorage`, Google AdSense & DoubleClick cookies, opt-out links (`adssettings.google.com`, `aboutads.info/choices`), consent banner gating, retention, children, contact. |
| **Legal & Privacy** | Terms (`/terms`) & Disclaimer (`/disclaimer`) | **Completed** | `src/pages/TermsPage.jsx`, `src/pages/DisclaimerPage.jsx`: dark mode fixed, non-affiliation & official notification verification notices included. |
| **Consent & Ads** | Consent-gated AdSense script & dormant `<AdSlot>` | **Completed** | `src/components/AdSlot.jsx` returns `null` when `VITE_ADSENSE_CLIENT` is unset; `src/utils/adScriptLoader.js` requires `consent.ads === true`. |
| **Consent & Ads** | `public/ads.txt` & `VITE_ADSENSE_CLIENT` | **Needs developer input** | `public/ads.txt` has placeholder comment; populate publisher ID after AdSense account creation / approval and set `VITE_ADSENSE_CLIENT` in Cloudflare. |
| **Consent & Ads** | Google-certified TCF v2.2 CMP (if serving EEA/UK/CH personalized ads) | **Needs developer input** | Noted in `ConsentBanner.jsx` and `PrivacyPolicyPage.jsx` if personalized ads are served in EEA/UK/Switzerland. |
| **Content Quality** | Pre-rendered static HTML with ≥300 words & unique titles | **Completed** | `npm run check:content` passed with 0 errors across 232 pre-rendered HTML files (`sitemap.xml` has 176 canonical URLs). |
| **Content Quality** | Official exam rule verification (`verifiedRules.json`) | **Needs manual verification** | `npm run check:rules` passes (`225` rules across `27` exams, currently `unverified` with neutral UI prompts). Confirm key rules via `npm run verify:rule` against official notification PDFs. |
| **Content Quality** | Calculator defaults & official pay/age limits (`docs/VERIFY_CALCULATOR_DATA.md`) | **Needs manual verification** | All 5 calculators mark `lastVerified: null` and warn users to confirm official rules/rates. |
| **Technical SEO** | Canonical URLs (`https://formzilo.in/`), `robots.txt`, `sitemap.xml`, JSON-LD | **Completed** | `SeoHead.jsx`, `GuideArticlePage.jsx` (added `Article` + `BreadcrumbList` + `HowTo`), `generate-seo-shells.mjs` (`176` URLs in `sitemap.xml`). |
| **Technical SEO** | Google Search Console verification & indexing | **Needs manual verification** | Submit `https://formzilo.in/sitemap.xml` in Search Console after deploying to the custom domain and verify organic indexing before applying. |
| **Security** | Sanitized HTML preview in Word-to-PDF | **Completed** | Added `sanitizeHtmlPreview()` in `src/utils/wordToPdf.js`. |
| **Performance / E2E** | Live Lighthouse mobile & Playwright visual checks | **Needs manual verification** | `@playwright/test` and Lighthouse CLI were not run in this environment; verify live production scores after deploy. |
| **Server-Side Upload** | Backend file storage / upload security | **Not applicable** | All file tools and calculators execute 100% locally in the browser; zero user file uploads exist. |
