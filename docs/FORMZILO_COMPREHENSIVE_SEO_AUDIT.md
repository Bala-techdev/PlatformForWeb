# Formzilo — Comprehensive Technical & On-Page SEO Audit (`formzilo.in`)

**Audit Type:** Read-Only Discovery Audit (Zero source files modified)  
**Audit Date:** 2026-12-14  
**Scope:** Pre-rendered build (`dist/`), metadata, canonicals, `sitemap.xml`, `robots.txt`, duplicate-intent consolidation, exam rule verification (`verifiedRules.json`), internal linking (tools <-> 39 guides), and JSON-LD structured data.

---

## 1. Page & Route Inventory

From the pre-rendered output in `dist/` and source data registries:

- **Total Pre-Rendered HTML Files (`dist/`):** `822` (across English, `/ta/*`, and `/hi/*` localized shells + aliases)
  - **Self-Canonical Indexable English Routes (and `sitemap.xml` count):** `69`
  - **Non-Self-Canonical Indexable English Routes (canonicalize to primary URLs):** `47` (consisting of `39` `/guides/*` -> `/blog/*` aliases, `/guides` -> `/blog`, `/privacy` -> `/privacy-policy`, `/compress-pdf-to-50kb` / `-100kb` / `-200kb` -> `/pdf-compressor`, and `/exam-kits/tnpsc`, `/exam-kits/ssc-cgl`, `/exam-kits/ibps-po` -> their top-level SEO routes)
  - **`noindex` Pages:** `474` (including localized/incomplete exam pages: `24` of `29` exam kits currently remain `noindex` because their `src/data/exams/<slug>.js` files lack required structured sections; plus incomplete/alias tool pages)
  - **Localized (`/ta/*`, `/hi/*`) Pre-Rendered Files:** `548`
- **Content Collections:**
  - **Exam, Government ID & International Presets (`src/data/exams/*.js` / `verifiedRules.json`):** `29` kits (`5` complete & indexable: `tnpsc`, `ssc-cgl`, `ibps-po`, `upsc`, `neet-ug`; `24` incomplete/`noindex`).
  - **Editorial Guides (`guides.json` + `calculatorGuides.js`):** `39` total (`36` in `src/data/guides.json` + `3` in `src/data/calculatorGuides.js`).
  - **Priority Homepage Quick Access (`src/data/topTools.js`):** `15` priority tools rendered via `TopToolsGrid.jsx` on `/`.
  - **HTML Sitemap (`src/pages/SitemapPage.jsx`):** Lists all Exam Kits (`29`), Document Tools, Student Tools, Calculators, Legal pages, and all `39` guides.

---

## 2. Technical SEO & Metadata Gaps

### 2.1 `sitemap.xml` & `robots.txt`
- **`public/robots.txt`:** Valid (`User-agent: *`, `Allow: /`, `Sitemap: https://formzilo.in/sitemap.xml`).
- **`sitemap.xml` `<lastmod>` Missing:** `scripts/generate-seo-shells.mjs` currently writes `<loc>` tags for `69` URLs with **zero `<lastmod>` tags** (`sitemapHasLastmod: false`).
- **Redirect vs. Indexable Canonical Conflict (`public/_redirects` vs. `dist/`):**
  - `public/_redirects` defines `301` redirects from `/exam-checklist -> /document-checklist` and `/photo-background -> /background-tools`.
  - However, `dist/exam-checklist/index.html` and `dist/photo-background/index.html` are marked `index, follow` and included in `sitemap.xml`, whereas `dist/document-checklist/index.html` and `dist/background-tools/index.html` are marked `noindex, follow`! Those two pairs are inverted relative to `_redirects`.

### 2.2 Title Tags (> 60 Characters) on Self-Canonical Indexable Routes
While titles on tool pages generally fit `<= 60` chars (note: year `2026` is intentionally omitted where content is evergreen per Rule 1), **12 primary indexable English routes** currently exceed 60 characters (`62–64` chars, often truncated in SERPs or due to `&amp;` HTML-entity rendering):
- `/student-tools` (`64` chars)
- `/blog/how-to-convert-bamini-to-unicode` (`62` chars)
- `/blog/add-signature-to-pdf-guide`, `/blog/extract-tamil-hindi-text-ocr`, `/blog/how-to-calculate-attendance-percentage`, `/blog/how-to-improve-typing-speed-for-exams`, `/blog/how-we-verify-exam-rules`, `/blog/merge-pdfs-for-exam-uploads`, `/blog/passport-photo-size-pixels-and-cm`, `/blog/scan-signature-on-phone`, `/blog/set-exam-deadline-reminders`, `/blog/ssc-signature-size-rules` (each `63` chars in rendered HTML)

### 2.3 Meta Descriptions Outside 140–160 Characters
Among the `116` indexable English pre-rendered routes checked:
- **Optimal (`140–160` chars):** `58` routes
- **Under `140` chars (missed SERP snippet space):** `57` routes (examples: `/age-eligibility-calculator` `102` chars, `/about` `122` chars, `/blog/avoid-common-application-rejections` `111` chars, `/blog/add-signature-to-pdf-guide` `113` chars, `/blog/extract-tamil-hindi-text-ocr` `116` chars, `/blog/check-exam-photo-acceptance` `127` chars)
- **Over `160` chars (truncated in Google SERPs):** `1` route — `/student-tools` (`192` chars)

---

## 3. Duplicate Intent & Consolidation Findings

- **PDF Target-Size Variants (`/pdf-compressor` vs. `/compress-pdf-to-50kb` / `-100kb` / `-200kb`):**
  - `src/data/documentToolContent.js` gives each route unique editorial text, Page Count vs. Readability tables, and FAQs.
  - However, `documentTools.js` sets `canonicalPath: '/pdf-compressor'` on all three target-size pages **and** `public/_redirects` defines `301` redirects `/compress-pdf-to-50kb -> /pdf-compressor?target=50`, `/compress-pdf-to-100kb -> /pdf-compressor?target=100`, `/compress-pdf-to-200kb -> /pdf-compressor?target=200`.
  - Under Correction #5 (*"consolidate pages when search intent is substantially identical"*), this consolidation is already consistent on Cloudflare Pages (`_redirects`) + canonical tags, though internal links in `documentTools.js` and `guides.json` still link directly to `/compress-pdf-to-200kb` (which works in Vite SPA and `301`-redirects when `_redirects` is active).
- **Guide Aliases (`/guides/*` vs. `/blog/*`):** `39` legacy `/guides/:slug` HTML shells canonicalize cleanly to `/blog/:slug`.
- **Exam Route Aliases (`/exam-kits/tnpsc`, `/exam-kits/ssc-cgl`, `/exam-kits/ibps-po`):** Properly canonicalize to `/tnpsc-photo-resizer`, `/ssc-photo-signature`, and `/ibps-po-clerk-kit`, while `/exam-kits/us-ds-160` canonicalizes to `/visa-photo-resizer`.

---

## 4. Official Specification Verification Status

- **`npm run check:rules` (`src/data/verifiedRules.json`):** `231` rules across `29` exams (`0` verified, `0` needs-recheck, `231` unverified).
- **Exam Snapshot & Completeness (`src/data/exams/*.js`):**
  - **Indexable (`5`):** `tnpsc`, `ssc-cgl`, `ibps-po`, `upsc`, `neet-ug`.
  - **`noindex` (`24`):** `ssc-chsl`, `ssc-gd`, `ibps-clerk`, `rrb-ntpc`, `rrb-group-d`, `jee-main`, `india-post-gds`, `pan-nsdl`, `pan-utiitsl`, `passport-seva`, `tnea`, `us-ds-160`, `uk-passport`, `schengen-visa`, `canada-ircc`, `tnpsc-group-4`, `sbi`, `lic`, `gate`, `cuet`, `tnusrb`, `trb`, `australia`, `uae` (all have populated Snapshot/`annualCycleSummary`, but lack `applicationSteps`, `preparationTips`, `commonRejectionReasons`, and `faqs` required for indexability).
- **Compliance with Correction #2:** Zero fabricated official verification dates or fake `"Verified"` claims exist; baseline OTR/Portal specs are displayed neutrally with `"Standard Portal/OTR/ICAO Format — Verify with active notice"` and official portal links. Note: none of the `231` rules in `verifiedRules.json` can be marked `verified` until manually confirmed via `npm run verify:rule`.

---

## 5. Internal Linking Gaps (Tools <-> 39 Guides)

- **Tools -> Tools & Guides:**
  - `HomePage` links cleanly to `Top 15` (`src/data/topTools.js`), hubs, and directories; `SitemapPage.jsx` links all `29` exams, tool hubs, calculators, and `39` guides.
  - Standalone and document tools link to `3–5+` related tools via `ToolPageLayout` (`RelatedToolsBar`).
- **Guides -> Calculators & Exam Kits (`src/pages/GuideArticlePage.jsx` + `guides.json` + `calculatorGuides.js`):**
  - **All `39` guides** (`36` in `guides.json` + `3` in `calculatorGuides.js`) have `relatedTools` at the bottom (`Open Matching Browser Tools`).
  - **Confirmed Gap #1 (Zero Contextual Inline Links):** `0 / 39` guides contain inline contextual links inside `section.paragraphs`, and `GuideArticlePage.jsx` renders `<p>{para}</p>` as plain text without parsing Markdown/inline `[label](/path)` links.
  - **Confirmed Gap #2 (No Mid-Article Tool Callout Box):** `0 / 39` guides have an inline/prominent callout box inside or midway through the article linking directly to the matching Formzilo calculator or exam kit (only bottom `RelatedToolsBar` exists after ads & feedback).

---

## 6. Structured Data (JSON-LD) Issues

From scanning all `69` self-canonical indexable primary English routes (`0` invented `aggregateRating` or `review` found — good!):

1. **`WebApplication` / `SoftwareApplication` Schema Missing on Active Tool Pages:**
   - Currently `18` `WebApplication` schemas exist across primary routes.
   - Missing `WebApplication` (or `SoftwareApplication` subtype) schema on:
     - `/exam-checklist` (renders only `BreadcrumbList`)
     - `/photo-background` (renders only `BreadcrumbList`)
     - Note: Google recommends `SoftwareApplication` or its specific subtype `WebApplication`; `src/utils/toolSeo.js` and `src/utils/documentSeo.js` currently use `WebApplication`, which satisfies `SoftwareApplication` rich-result requirements without inventing ratings/reviews.
2. **`ToolPageLayout` / `toolSeo.js` Drops `FAQPage` Schema on Standalone & Document Tools:**
   - `CustomKbResizerPage.jsx` and `DpiChangerPage.jsx` pass `faqs` and `steps` to `buildToolJsonLd()` (`src/utils/toolSeo.js`), **but `buildToolJsonLd` ignores both parameters**, so `FAQPage` schema is never emitted on `/custom-kb-resizer`, `/dpi-changer`, `/image-to-pdf`, `/pdf-merger`, `/signature-cleaner`, `/batch-resizer`, `/photo-background`, or `/exam-checklist` even though visible FAQs render on those pages!
   - `DocumentToolRoutePage.jsx` emits `FAQPage` **only** if `pageContent?.faqs` exists (`pdf-compressor`, `compress-aadhaar-pdf`), ignoring `editorial.faqs` on every other `DocumentToolRoutePage` (e.g., `/word-to-pdf`, `/pdf-to-word`, `/text-to-excel`, `/remove-duplicates-excel`, etc.).
3. **Pages Missing `BreadcrumbList`:**
   - `6` primary routes lack `BreadcrumbList`: `/` (acceptable for homepage), `/about`, `/contact`, `/disclaimer`, `/privacy-policy`, `/terms`.
4. **Guide `Article` Dates Conditional on `publishedAtVerified`:**
   - `GuideArticlePage.jsx` outputs valid `Article` + `BreadcrumbList` schema on all `39` guides (`78` blocks total counting `/guides/*` aliases), and truthfully omits `datePublished`/`dateModified` unless `publishedAtVerified` is set.

---

## 7. Prioritized Implementation Recommendations (Awaiting Approval)

| Priority | Item | Concrete Action |
|---|---|---|
| **P0 (Critical Technical)** | Fix `_redirects` vs. canonical inversion on checklist & background tools | Align `public/_redirects`, `AppRoutes.jsx`, `generate-seo-shells.mjs`, and `ExamChecklistPage` / `PhotoBackgroundPage` so the canonical indexable target matches the `301` destination (either keep `/document-checklist` & `/background-tools` as canonical+indexable and `noindex`/redirect the old aliases, or remove the conflicting `301` lines). |
| **P0 (Technical Sitemap)** | Add `<lastmod>` to `sitemap.xml` | Update `scripts/generate-seo-shells.mjs` to include accurate `<lastmod>` dates (e.g., file/content `lastVerified` / build date, truthful per-route or release date). |
| **P1 (JSON-LD Completeness)** | Emit `FAQPage` & `WebApplication` cleanly where visible FAQs exist | Update `src/utils/toolSeo.js` to emit `FAQPage` when `faqs` are passed, update `DocumentToolRoutePage.jsx` to fall back to `editorial.faqs`, and add `buildToolJsonLd` to `ExamChecklistPage.jsx` and `PhotoBackgroundPage.jsx`. Keep `offers: { price: "0", priceCurrency: "INR" }`, `applicationCategory: "UtilitiesApplication"`, zero invented ratings/reviews. |
| **P1 (Metadata Lengths)** | Trim `12` titles `> 60` chars & expand `58` descriptions outside `140–160` chars | Shorten `/student-tools` title (`<= 60`) and description (`<= 160`), shorten the `11` long blog titles (or handle cleanly in `GuideArticlePage.jsx`), and expand short meta descriptions (especially `/about`, `/age-eligibility-calculator`, `/contact`, and `guides.json` summaries used for `seoDescription`) to `140–158` chars. |
| **P1 (Internal Linking)** | Add inline Markdown links + prominent Tool/Calculator CTA callouts across all `39` guides | Support safe inline `[text](/internal-path)` link rendering in `GuideArticlePage.jsx` paragraphs, add a prominent mid-article Tool/Calculator Callout Box per guide (`calloutTool`), and weave natural contextual links into guide sections across all `39` guides. |
| **P2 (Trust & Indexing Expansion)** | Verify official exam rules & complete remaining `24` exam kits (User + Editorial workflow) | Populate `src/data/exams/<slug>.js` sections for remaining priority exams (`sbi`, `ssc-chsl`, `ibps-clerk`, `jee-main`, `gate`, `cuet`, `rrb-ntpc`, `tnpsc-group-4`, etc.) so they transition cleanly from `noindex` to `sitemap.xml`, and verify `231` rules in `verifiedRules.json` via `npm run verify:rule`. |

---

**STOPPING AFTER AUDIT AS REQUESTED.** No source files were modified. Review the findings above and let me know which priority tiers (e.g., `P0 + P1`, or all items) you approve for implementation.
