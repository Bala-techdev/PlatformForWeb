# Formzilo — International SEO Architecture Audit

**Website:** `https://formzilo.in`  
**Repository:** `Bala-techdev/PlatformForWeb`  
**Date:** 2026-12-16

---

## 1. Files & Components Inspected

- `index.html`, `src/main.jsx`, `src/entry-server.jsx`, `src/App.jsx`
- `src/context/LanguageContext.jsx`, `src/components/Navbar.jsx`, `src/data/translations.json`
- `src/components/SeoHead.jsx`, `src/pages/PresetPage.jsx`, `src/pages/DocumentToolRoutePage.jsx`, `src/pages/StudentToolRoutePage.jsx`, `src/components/StudentCalculator.jsx`
- `src/data/documentTools.js`, `src/data/studentTools.js`, `src/data/exams.js`, `src/data/seoMap.js`
- `scripts/generate-seo-shells.mjs`, `public/_redirects`, `public/robots.txt`, `public/sitemap.xml`, `wrangler.jsonc`
- `src/tests/seo-completion.test.jsx`, `src/tests/phase5-launch.test.jsx`

---

## 2. How Language, Routing, `<html lang>`, Canonicals & `hreflang` Currently Work

### A. Language Detection & `<html lang>`
- `extractLangFromPathname(pathname)` in `src/context/LanguageContext.jsx` uses `/^\/(ta|hi)(?=\/|$)/`.
  - `/`, `/compress-pdf-to-100kb`, `/tamil-font-converter` → `null` (defaults to `en`).
  - `/ta`, `/ta/compress-pdf-to-100kb` → `'ta'`.
  - `/hi`, `/hi/about` → `'hi'`.
  - Routes such as `/tamil-guide` or `/tamil-font-converter` are **not** misclassified as Tamil.
- During SSR/prerendering (`src/entry-server.jsx` + `scripts/generate-seo-shells.mjs`), `initialLang = extractLangFromPathname(urlPath) || 'en'` is passed to `LanguageProvider`, `SeoHead.jsx` emits `<html lang={language} />`, and `generate-seo-shells.mjs` injects `helmet.htmlAttributes` into `<html ...>` in static HTML.
- Verified in `dist/`: `dist/index.html` has `<html lang="en">`, `dist/ta/index.html` has `<html lang="ta">`, `dist/hi/index.html` has `<html lang="hi">`, and `dist/tamil-font-converter/index.html` has `<html lang="en">`.

### B. Canonical URLs & `hreflang`
- `src/components/SeoHead.jsx` strips the `/ta` or `/hi` prefix to compute `basePath`, and uses `SELF_CANONICAL_LOCALIZED_PATHS` (`new Set()`).
- **Why `SELF_CANONICAL_LOCALIZED_PATHS` is intentionally empty (`new Set()`):**
  - As documented in `docs/FORMZILO_MULTILINGUAL_SEO_REPORT.md`, `/ta/*` and `/hi/*` currently translate UI chrome and navigation (`translations.json` + optional guide summaries), while `90.9%–98.7%` of page body copy remains English.
  - Because genuine full-body Tamil/Hindi page equivalents do not yet exist, `/ta/*` and `/hi/*` canonicalize to the English `canonicalBaseUrl` (`https://formzilo.in/<basePath>`), and `SeoHead.jsx` emits only `hrefLang="en"` and `hrefLang="x-default"` (not `hrefLang="ta"` or `hrefLang="hi"`), preventing conflicting canonical + `hreflang` signals and avoiding duplicate-canonical indexing errors.
- **Minor Gap Found in `SeoHead.jsx`:**
  - `SeoHead.jsx` does not currently strip query parameters (such as `?utm_source=...`), hash fragments, or trailing slashes on non-root paths if a caller passes them in `path`. Normalizing `path` in `SeoHead.jsx` ensures clean canonicals in all cases.

---

## 3. Priority Page Metadata Audit (Section 6)

Inspected the 6 requested priority pages against actual routes in `src/App.jsx`, `public/_redirects`, `src/data/documentTools.js`, `src/data/studentTools.js`, `src/data/exams.js`, and `src/components/StudentCalculator.jsx`, as well as `src/tests/phase5-launch.test.jsx` (which enforces `seoTitle.length <= 60` and `seoDescription.length <= 160` across all routes):

| Requested Page | Actual Route Status | Current Title / Description | Audit Finding |
|---|---|---|---|
| `/compress-pdf-to-100kb` | **Exists** in `documentTools.js` (also 301-redirected to `/pdf-compressor?target=100` in `public/_redirects`; canonical `/pdf-compressor`) | `Compress PDF to 100 KB Free \| Formzilo` (39 chars) | Can be enriched while keeping `<= 60` chars and `<= 160` chars to respect `phase5-launch.test.jsx` |
| `/compress-pdf-to-50kb` | **Exists** in `documentTools.js` (also 301-redirected to `/pdf-compressor?target=50` in `public/_redirects`; canonical `/pdf-compressor`) | `Compress PDF to 50 KB Free \| Formzilo` (38 chars) | Can be enriched while keeping `<= 60` chars and `<= 160` chars |
| `/tnpsc-photo-signature-resizer` | **Does not exist** — actual route is `/tnpsc-photo-resizer` | `TNPSC Photo & Signature Resizer \| Formzilo` (41 chars) | Preserve `/tnpsc-photo-resizer` (no duplicate route creation); refine title/description within `<= 60` / `<= 160` chars and sync `seoMap.js` |
| `/sbi-image-resizer` | **Does not exist** — actual routes are `/ibps-po-clerk-kit` and `/exam-kits/sbi` | `IBPS PO Photo & Signature Resizer \| Formzilo` (43 chars) | Preserve `/ibps-po-clerk-kit` and `/exam-kits/sbi`; refine metadata within `<= 60` / `<= 160` chars and sync `seoMap.js` |
| `/unicode-to-bamini` | **Exists** in `studentTools.js` (`noindex` tool route) | `Unicode to Bamini Converter \| Formzilo` (39 chars) | Can be enriched within `<= 60` / `<= 160` chars |
| `/age-relaxation-calculator` | **Does not exist** — actual route is `/age-eligibility-calculator` | `Exam Age Eligibility Calculator \| Formzilo` (41 chars) | Preserve `/age-eligibility-calculator`; refine title/description with SSC/UPSC/TNPSC context and official-notice caveat within `<= 60` / `<= 160` chars |

---

## 4. Tamil & Hindi Metadata & Sitemap Audit

- `src/data/translations.json` provides natural Tamil and Hindi translations for the homepage (`pages.home.seoTitle` / `seoDescription`), `customKbResizer`, `imageToPdf`, and key navigation/UI strings.
- Tool pages without genuine full-body translations intentionally retain English canonicals and do not emit `hreflang="ta"` or `hreflang="hi"`.
- `scripts/generate-seo-shells.mjs` writes `public/sitemap.xml` (`90` indexable, self-canonical English URLs), automatically excluding `noindex` routes, redirects, and non-self-canonical `/ta/*` and `/hi/*` shells.
- `xmlns:xhtml` hreflang alternates are intentionally omitted from `sitemap.xml` because `SELF_CANONICAL_LOCALIZED_PATHS` is empty (`new Set()`); HTML `hreflang` and `sitemap.xml` stay 100% consistent.

---

## 5. Safe Fixes to Implement

1. **Canonical Path Normalization in `src/components/SeoHead.jsx`:** Add `normalizeSeoPath()` to strip query strings (`?utm_source=...`), hash fragments, duplicate slashes, and trailing slashes on non-root paths while preserving `/` as `/`.
2. **Priority Page Metadata Improvements (within existing `<= 60` title and `<= 160` description test bounds):**
   - Update `compress-pdf-to-100kb` and `compress-pdf-to-50kb` in `src/data/documentTools.js`.
   - Update `unicode-to-bamini` in `src/data/studentTools.js`.
   - Update `tnpsc-photo-resizer` (`tnpsc` in `src/data/exams.js` + `src/data/seoMap.js`), `ibps-po-clerk-kit` (`ibps-po` in `src/data/exams.js` + `src/data/seoMap.js`), and `/age-eligibility-calculator` (`src/components/StudentCalculator.jsx`).
3. **Focused International SEO Tests (`src/tests/international-seo.test.jsx`):** Cover English/Tamil/Hindi detection, similar-prefix safety (`/tamil-font-converter`), canonical normalization (query params, trailing slashes), reciprocal `hreflang` & missing-translation handling, duplicate canonical/hreflang prevention, sitemap canonical validation, and prerendered HTML validation.
