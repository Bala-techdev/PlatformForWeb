# Formzilo — Complete Website Quality, SEO & Google AdSense Readiness Audit Report

**Audit Date:** 2026-12-09  
**Production Domain:** `https://formzilo.in`  
**Maintainer Identity:** Bala (`Bala-techdev`)  
**Starting Branch:** `main` (branched to `fix/adsense-seo-quality-audit` prior to edits)  

---

## 1. Baseline Verification (Pre-Edit)

| Check | Command | Baseline Result |
|---|---|---|
| Unit & Integration Tests | `npm test` | **PASS** — `Test Files 14 passed (14)`, `Tests 68 passed (68)` |
| Rule Verification Gate | `npm run check:rules` | **PASS** — `Checked 225 rules across 27 exams (verified: 0, needs-recheck: 0, unverified: 225)` |
| Production + SSR Build | `npm run build` | **PASS** — Pre-rendered `232` static HTML routes; generated `sitemap.xml` with `176` canonical URLs |
| Pre-rendered Content Check | `npm run check:content` | **PASS (0 errors, 4 warnings)** — `/disclaimer` (346w), `/my-exams` (305w), `/rule-changes` (306w), `/terms` (349w) |

---

## 2. Existing Architecture & Working Features

- **Frontend Stack:** Vite 6 + React 18 + Tailwind CSS 3 + `react-router-dom` v6 + `react-helmet-async` v2.
- **Deployment Target:** Cloudflare Workers static assets (`wrangler.jsonc` with `not_found_handling: "single-page-application"`, `public/_headers`, `public/_redirects`).
- **Pre-rendering & SEO:** `scripts/generate-seo-shells.mjs` uses `vite build --ssr src/entry-server.jsx` to pre-render 232 routes into static HTML, emits `sitemap.xml` (176 canonical URLs), and `public/robots.txt` points to `https://formzilo.in/sitemap.xml`.
- **100% Browser-Local Processing:** Image resizing/cropping/DPI (`imageProcessor.js`, `jpegDpi.js`, `signatureCleaner.js`, `photoBackground.js`), PDF tools (`pdfProcessor.js`, `pdfCompressorEngine.js`, `wordToPdf.js`, `pdfToWord.js`), Document/Student tools (`docxFormatter.js`, `dataCleaner.js`, `resumeEngine.js`, `qrGeneratorEngine.js`, `tamilFontConverter.js`, `typingEngine.js`), and all 5 calculators (`calculators.js`) run entirely client-side.
- **Feature Registry (`src/data/featureRegistry.js`):** 173 total entries (`128` functional tools/presets/calculators + `45` Learn/guide articles).
- **Internationalization (`src/context/LanguageContext.jsx`, `src/data/translations.json`):** English (`en`), Tamil (`ta`), Hindi (`hi`) with `/ta/*` and `/hi/*` localized routes and `hreflang` tags.
- **Consent & AdSense Readiness:** `ConsentContext.jsx` + `ConsentBanner.jsx` gate `adScriptLoader.js` and `analytics.js`. `AdSlot.jsx` remains dormant (`return null`) while `VITE_ADSENSE_CLIENT` is unset. `public/ads.txt` contains a placeholder comment.
- **PWA / Offline:** `public/manifest.webmanifest` and `public/sw.js`.

---

## 3. Confirmed Defects & Issues Found

### A. Critical Branding & Public Placeholder Leaks (Confirmed)
1. **`src/data/site.js`:**
   - `AUTHOR_NAME = 'TODO: Your Name (Formzilo Maintainer)'` — rendered verbatim on `AboutPage.jsx`, `ContactPage.jsx`, `HowWeVerifyPage.jsx`, every `ToolPageLayout` page, and every `GuideArticlePage` blog post!
   - `AUTHOR_BIO = 'TODO: Add 2-3 sentences...'` — rendered verbatim on `AboutPage.jsx`.
   - `AUTHOR_EMAIL = CONTACT_EMAIL || 'TODO-your-email@example.com'` — rendered verbatim on `AboutPage.jsx`, `ContactPage.jsx`, and `PrivacyPolicyPage.jsx` when `VITE_CONTACT_EMAIL` is unset.
   - `AUTHOR_LINKS` — contains `'TODO: https://github.com/your-handle'` and `'TODO: https://linkedin.com/in/your-handle'`.
2. **`src/pages/ContactPage.jsx` (line 204):**
   - Renders literal placeholder `Direct email placeholder: contact@{{DOMAIN}} (TODO: replace with your live domain inbox).`
3. **`.env.example` (line 5):**
   - Still references `VITE_SITE_URL=https://examsnap.pages.dev` instead of `https://formzilo.in`.
4. **Inconsistent Tool Counts:**
   - `HomePage.jsx` (`Browse All 170+ Tools`), `AllToolsPage.jsx` (`All Formzilo Tools Directory (170+ Free Tools)`), and `TopToolsGrid.jsx` (`View All 170+ Tools`) advertise `170+` tools, whereas the actual functional tool/preset/calculator count in `FEATURE_REGISTRY` (excluding the 45 `Learn` blog guides) is **`128`** (`173` total entries including Learn articles).

### B. Trust, Legal & Dark Mode Gaps (Confirmed)
1. **Dark Mode Missing on Legal/Support Pages:** `ContactPage.jsx`, `TermsPage.jsx`, and `DisclaimerPage.jsx` lack `dark:` utility classes on their cards, headings, and inputs, causing bright white boxes in dark mode.
2. **Email Fallback Safety:** When `VITE_CONTACT_EMAIL` is not configured, `mailto:TODO-your-email@example.com` is rendered as a clickable `mailto:` link. Should instead avoid rendering a fake/broken `TODO` email address publicly and clearly display configuration status or a documented pending email notice until `VITE_CONTACT_EMAIL` is provided by the maintainer.
3. **Content Check Warnings (<400 words):** `/terms` (349w), `/disclaimer` (346w), `/my-exams` (305w), and `/rule-changes` (306w) trigger `<400 words` warnings in `npm run check:content`.

### C. Security & Privacy (Confirmed)
1. **Unsanitized HTML Preview (`src/utils/wordToPdf.js` / `src/components/WordToPdfTool.jsx`):** `wordToPdf.js` returns raw `result.value` from `mammoth.convertToHtml()` as `htmlPreview`, which is passed directly to `dangerouslySetInnerHTML` in `WordToPdfTool.jsx:253` without stripping `<script>`, `<iframe>`, `on*` event attributes, or `javascript:` URLs.
2. **Internal `examsnap` Identifiers:** LocalStorage keys (`examsnap.*`) must remain backward-compatible (already handled safely), while non-storage internal DOM/filename strings (`examsnap-merged.pdf`, `data-examsnap-adsense`, etc.) can be kept or safely aliased without breaking existing storage.

### D. SEO & Structured Data Gaps (Confirmed)
1. **Blog Article Schema (`src/pages/GuideArticlePage.jsx`):** Currently outputs `BreadcrumbList` and `HowTo` JSON-LD, but is missing `Article` schema (`@type: 'Article'`) with `headline`, `datePublished`, `author`, and `publisher`.
2. **HTML Sitemap Link:** Verify `/sitemap` is linked cleanly in the footer alongside legal/trust pages.

---

## 4. Potential Improvements & Manual Verification Items

1. **Maintainer Contact Email & External Profile URLs:** `VITE_CONTACT_EMAIL` is empty in `.env.example`; no confirmed email address or LinkedIn URL exists in the repo. Do **not** fabricate an email or LinkedIn URL — document them as required manual inputs for Bala (`Bala-techdev`).
2. **Exam & Calculator Official Rule Verification:** 225 exam rules in `src/data/verifiedRules.json` are currently `unverified` (`check:rules` passes). Calculator defaults in `src/data/calculators/*.js` have `lastVerified: null` and are tracked in `docs/VERIFY_CALCULATOR_DATA.md`.
3. **AdSense Publisher ID (`VITE_ADSENSE_CLIENT`):** Intentionally unset until Google AdSense approval. `AdSlot` stays dormant.
4. **Google-certified TCF v2.2 CMP:** Needed only if serving personalized ads to EEA/UK/Switzerland visitors (`ConsentBanner.jsx`).
5. **Lighthouse Audit:** Run production preview / Lighthouse checks after all edits and record actual scores.

---

## 5. Planned Modification Phases

- **Phase 2:** Fix branding, remove all public `TODO` / `{{DOMAIN}}` / `example.com` placeholders, use Bala (`Bala-techdev`) identity accurately without inventing emails/profiles, unify tool count to exact `128` tools (`FEATURE_REGISTRY`-derived), update `.env.example`.
- **Phase 3:** Fix dark mode & polish `AboutPage`, `ContactPage`, `PrivacyPolicyPage`, `TermsPage`, `DisclaimerPage` (and expand `/terms` and `/disclaimer` above 400 words).
- **Phase 4:** Audit & verify calculator formulas and `docs/VERIFY_CALCULATOR_DATA.md`.
- **Phase 5:** Security fix (`wordToPdf.js` HTML preview sanitization), tool/i18n checks.
- **Phase 6:** Add `Article` JSON-LD to `GuideArticlePage.jsx`, verify sitemap/robots/prerendering.
- **Phase 7–8:** Performance, accessibility, full test/build verification, and complete `docs/FORMZILO_ADSENSE_CHECKLIST.md`, `docs/FORMZILO_CHANGELOG.md`, `docs/FORMZILO_TEST_REPORT.md`.

---

## 6. Post-Audit Follow-Up Fixes (Completed 2026-12-21)

### Completed Fixes
1. **Fix 1 — HSTS Header (`public/_headers`):** Added `Strict-Transport-Security: max-age=31536000` under `/*` (intentionally omitting `includeSubDomains` until `www.formzilo.in` DNS/TLS is configured).
2. **Fix 2 — Outdated Tool & Resource Counts (`src/components/Navbar.jsx`, `src/data/featureRegistry.js`):**
   - Updated `Navbar.jsx` dropdown labels: `All Student Tools (43)` → `(35)` and `All Document Tools (22)` → `(19)`.
   - Updated `featureRegistry.js` descriptions: `27` → `29` exam/ID presets, `22` → `19` document tools, `45+` → `35` student tools, and `31+` → `39` practical guides.
3. **Fix 3 — Clarify `117` Tools vs `167` Searchable Resources (`src/pages/AllToolsPage.jsx`):**
   - Updated the `/all-tools` subtitle to distinguish `117` (`TOOL_COUNT`) browser-local tools from `50` guides & info pages (`167` total searchable resources), and updated the results heading from `Matching Tools` to `Matching Resources`.
4. **Fix 4 — Dead Code Removal (`src/pages/HomePage.jsx`):**
   - Removed unused `PortalDirectory` import, unused `STUDIO_TOOLS` constant, and 8 icon imports only referenced by `STUDIO_TOOLS`.

### Verification After Edits
- `npm test`: **PASS** — `23/23` test files passed, `121/121` tests passed.
- `npm run build`: **PASS** — Pre-rendered `579` static HTML routes and wrote `105` indexable canonical URLs to `sitemap.xml`.
- `npm run qa`: **PASS** — `10/10` checks passed across `105` indexable/sitemap URLs (`0` issues).
- `npm run check:content`: **PASS** — Checked `579` pre-rendered HTML files (`0` errors).

### Remaining Tasks
1. **Cloudflare DNS (`www.formzilo.in`):** Add a proxied `CNAME` (`www` → `formzilo.in`) and `301` redirect rule to apex; once verified over HTTPS, consider adding `includeSubDomains` to HSTS.
2. **Live Browser / CWV / Mobile Audit:** Run PageSpeed Insights / Lighthouse on mobile & desktop for `/`, `/tnpsc-photo-resizer`, `/pdf-compressor`, and `/blog`.
3. **AdSense Activation (User Input Required):** Keep `VITE_ADSENSE_CLIENT` empty and `public/ads.txt` inactive until publisher ID is supplied; integrate a Google-certified TCF v2.2 CMP if serving personalized ads in EEA/UK/Switzerland.
4. **Incomplete Exam Kits & Rule Verification:** Complete the 5 missing editorial fields on the `8` `noindex` exam kits (`pan-utiitsl`, `tnea`, `us-ds-160`, `uk-passport`, `schengen-visa`, `canada-ircc`, `australia`, `uae`) and verify the `231` rules in `verifiedRules.json`.
