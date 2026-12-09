# Formzilo — Verification & Test Report

**Date:** 2026-12-09  
**Branch State:** Working tree on `main` (`.git/` is read-only in this sandbox environment)  

---

## 1. Automated Checks Executed (Post-Final-Edit)

| Check | Command | Outcome | Observed Details |
|---|---|---|---|
| Unit & Integration Suite | `npm test` | **PASS** | `Test Files 14 passed (14)`, `Tests 68 passed (68)` (includes leap-year `calculateAgeEligibility` test in `src/tests/calculators.test.js`). |
| Exam Rule Gate | `npm run check:rules` | **PASS** | `Checked 225 rules across 27 exams (verified: 0, needs-recheck: 0, unverified: 225). Rule check PASSED with 0 errors.` |
| Production + SSR Build | `npm run build` | **PASS** | Client bundle built (`vite build`), SSR bundle built (`vite build --ssr`), `Pre-rendered static HTML for 232 routes and wrote 176 URLs to sitemap.xml (https://formzilo.in).` |
| Content Quality Check | `npm run check:content` | **PASS** | `Checked 232 pre-rendered HTML files. Content check PASSED with 0 errors.` Remaining warnings (3, >=300 words): `/disclaimer` (397w), `/my-exams` (305w), `/rule-changes` (306w). (`/terms` warning resolved.) |

---

## 2. Checks Not Executed in This Environment

| Check | Reason | Action Required |
|---|---|---|
| `npm audit --omit=dev` | Network access disabled in sandbox (`getaddrinfo EAI_AGAIN registry.npmjs.org`). | Run `npm audit --omit=dev` locally or in CI with network access. |
| Playwright E2E Screenshots (`tests/e2e/screenshots.spec.mjs`) | `@playwright/test` is not installed in `devDependencies`. | Install Playwright or inspect `360px`, `375px`, `768px`, `1440px` in browser DevTools. |
| Lighthouse Mobile / Desktop Audit | Headless Chrome / Lighthouse CLI not available in sandbox. | Run Lighthouse against `https://formzilo.in` (or `npm run preview`) after deploy to record actual Performance, Accessibility, and SEO scores. |
