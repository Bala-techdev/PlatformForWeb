# Formzilo — Audit & Improvement Changelog

**Date:** 2026-12-09  
**Maintainer:** Bala (`Bala-techdev`)  

---

## Summary of Changes

### Phase 1: Read-Only Audit
- Created `docs/FORMZILO_AUDIT_REPORT.md` documenting architecture, baseline test/build/content-check results, confirmed placeholder leaks, dark-mode defects, HTML preview sanitization gap, and manual verification items.

### Phase 2: Branding, Placeholders & Tool Count Accuracy
- **`src/data/site.js`**: Replaced `TODO` author name/bio/email/social placeholders with confirmed maintainer identity `Bala (Bala-techdev)` and GitHub link `https://github.com/Bala-techdev`. Removed `TODO-your-email@example.com` fallback (`AUTHOR_EMAIL = CONTACT_EMAIL || ''`).
- **`.env.example`**: Updated `VITE_SITE_URL` from `https://examsnap.pages.dev` to `https://formzilo.in`.
- **`src/data/featureRegistry.js`**: Exported `TOOL_COUNT` (`128` functional tools/presets/calculators excluding `Learn` guides).
- **`src/pages/HomePage.jsx`**, **`src/pages/AllToolsPage.jsx`**, **`src/components/TopToolsGrid.jsx`**: Replaced hardcoded `170+` tool count labels with dynamic `TOOL_COUNT` (`128`).
- **`src/components/ToolPageLayout.jsx`**: Updated rule-report handler to avoid opening `mailto:` with an empty address when `AUTHOR_EMAIL` is unset (falls back to copying the formatted report).

### Phase 3: Trust, Legal & Dark Mode Improvements
- **`src/pages/AboutPage.jsx`**: Added confirmed platform positioning statement, clickable GitHub link for `Bala (Bala-techdev)`, and graceful `/contact` fallback when `AUTHOR_EMAIL` is unset.
- **`src/pages/ContactPage.jsx`**: Removed `contact@{{DOMAIN}} (TODO: replace with your live domain inbox)` placeholder, added full dark mode support across cards/inputs/buttons, added explicit inquiry categories (bug reports, incorrect calculations, rule updates, content fixes, privacy, advertising), and added clear reporting instructions.
- **`src/pages/PrivacyPolicyPage.jsx`**: Updated last-updated date (`2026-12-09`) and added explicit browser-local processing statement matching actual client-side behavior.
- **`src/pages/TermsPage.jsx`** & **`src/pages/DisclaimerPage.jsx`**: Added dark mode styling classes, updated dates (`2026-12-09`), and expanded legal/clarifying text so `/terms` passes the 400-word content threshold.

### Phase 4–5: Calculator Verification & Security Hardening
- **`src/tests/calculators.test.js`**: Added leap-year birth-date boundary assertion (`2000-02-29` on `2026-02-28` cut-off) to `calculateAgeEligibility` tests.
- **`src/utils/wordToPdf.js`**: Added `sanitizeHtmlPreview()` using `DOMParser` to strip `<script>`, `<iframe>`, `<object>`, `<embed>`, `<style>`, `<link>`, `on*` event attributes, and `javascript:`/`vbscript:`/`data:text/html` URLs before `WordToPdfTool.jsx` renders `htmlPreview`.

### Phase 6: SEO & Structured Data
- **`src/pages/GuideArticlePage.jsx`**: Added `Article` JSON-LD schema alongside existing `BreadcrumbList` and `HowTo` schemas on all `/blog/:slug` pages.

### Phase 8: Documentation
- Added `docs/FORMZILO_AUDIT_REPORT.md`, `docs/FORMZILO_ADSENSE_CHECKLIST.md`, `docs/FORMZILO_CHANGELOG.md`, and `docs/FORMZILO_TEST_REPORT.md`.
