# Formzilo Content Expansion & Keyword Strategy Audit

**Project:** Formzilo (`https://formzilo.in`)  
**Repository:** `~/Projects/PlatformForWeb`  
**Date:** 2026-12-15

---

## 1. Existing Content Inventory & Baseline

- **Pre-rendered Routes:** `822` static HTML routes across English (`/`), Tamil (`/ta/*`), and Hindi (`/hi/*`).
- **Indexable Sitemap (`public/sitemap.xml`):** `87` canonical English URLs:
  - Core hubs & directories (`10`): `/`, `/all-tools`, `/exam-kits`, `/flow`, `/document-tools`, `/student-tools`, `/calculators`, `/exam-notifications`, `/resources`, `/official-portals`.
  - Indexable exam kit pages (`3` of `29`): `/tnpsc-photo-resizer`, `/ssc-photo-signature`, `/ibps-po-clerk-kit`.
  - Indexable standalone tools (`21`): `/custom-kb-resizer`, `/image-to-pdf`, `/pdf-compressor`, `/word-to-pdf`, `/pdf-to-word`, `/watermark-pdf`, `/unlock-pdf`, `/resume-maker`, `/heic-to-jpg`, `/compress-aadhaar-pdf`, `/compress-pan-card-pdf`, `/upi-qr-code-generator`, `/document-scanner`, `/signature-cleaner`, `/dpi-changer`, `/pdf-merger`, `/photo-signature-joiner`, `/passport-photo-sheet`, `/batch-resizer`, `/photo-background`, `/exam-checklist`.
  - Calculators (`5`): `/age-eligibility-calculator`, `/cgpa-to-percentage-calculator`, `/education-loan-emi-calculator`, `/government-salary-calculator`, `/sip-calculator`.
  - Blog & Guides (`40`): `/blog` + `39` guides (`36` in `src/data/guides.json` + `3` in `src/data/calculatorGuides.js`).
  - Trust & Utility pages (`8`): `/about`, `/how-it-works-privacy`, `/how-we-verify`, `/sitemap`, `/contact`, `/privacy-policy`, `/disclaimer`, `/terms`.
- **Exam Rule Verification (`src/data/verifiedRules.json`):** `231` rules across `29` exams (`0` verified, `0` needs-recheck, `231` unverified). No unverified rule is marked verified.
- **Search Console Data Availability:** No local Google Search Console CSV query export exists in the workspace (only `docs/FORMZILO_GSC_INDEXING_INVESTIGATION.md`). Actual query impressions, clicks, CTR, and average positions require live Google Search Console data. No search volume, keyword difficulty, or traffic predictions are assumed or invented.

---

## 2. Audit Findings: Strengths, Gaps & Overlap

### A. Pages Already Satisfying the Content Standard
- **5 PageContent-backed pages** (`src/data/pageContent/`): `/tnpsc-photo-resizer`, `/ssc-photo-signature`, `/ibps-po-clerk-kit`, `/pdf-compressor`, and `/compress-aadhaar-pdf` all pass `hasCompletePageContent()` (450+ words, 3–4 steps, rejection reasons, before-upload checklist, mistakes/fixes, phone/laptop tips, worked example, 5–8 FAQs, and contextual links).
- **39 Blog Guides** (`src/data/guides.json` + `src/data/calculatorGuides.js`): Each guide includes structured sections, checklist, `relatedTools` (3 links), `relatedGuides` (3 links), and `Article` + `BreadcrumbList` JSON-LD.

### B. Pages with Missing or Insufficient Information
1. **Tier 1 Exam Pages Marked `noindex` Despite Complete `src/data/exams/*.js` Data:**
   - `/upsc-photo-resizer` (`src/data/exams/upsc.js`) and `/neet-jee-photo` (`src/data/exams/neet-ug.js`) already have complete `conductingBody`, `officialWebsite`, `eligibility.education`, `applicationSteps`, `preparationTips`, `commonRejectionReasons`, and `faqs`. However, because they lack `src/data/pageContent/*.js` modules and `SEO_PAGE_MAP` entries, `SeoHead.jsx` keeps them `noindex` and excludes them from `sitemap.xml`.
2. **Remaining 24 Exam/ID/Visa Kits (`src/data/exams/*.js`):**
   - Tier 1 (`sbi`, `rrb-ntpc`, `rrb-group-d`, `jee-main`, `gate`, `cuet`, `ssc-chsl`, `ssc-gd`, `ibps-clerk`) and Tier 2 (`tnpsc-group-4`, `tnusrb`, `trb`, `tnea`) kits lack `eligibility.education`, `applicationSteps`, `preparationTips`, `commonRejectionReasons`, and `faqs` in `src/data/exams/*.js`, and remain `noindex`. Because primary official PDFs cannot be fetched in this offline/sandboxed environment, new exam specifications must not be fabricated for them.
3. **High-Intent Evergreen Tools Lacking Full `pageContent` or Indexability:**
   - `/photo-name-date-strip` (Photo with Name & Date Strip) is currently `noindex` (in `CUSTOM_TOOL_PATHS` / `TOOL_SEO_PATHS`, not in `INDEXABLE_TOOL_ALLOWLIST` or `PAGE_CONTENT_BY_PATH`), despite being linked in Home, Navbar, and Footer.
   - `/thumb-impression-cleaner` (Convert thumb impression to digital format) is also `noindex`.
   - `/custom-kb-resizer` and `/image-to-pdf` are indexable via `INDEXABLE_TOOL_ALLOWLIST`, but rely on `toolContent.json` rather than rich `PAGE_CONTENT_BY_PATH` modules with rejection reasons, worked examples, and deeper contextual links.

### C. Duplicate / Overlapping Search Intent
- `/exam-kits/us-ds-160` vs `/visa-photo-resizer` both target US DS-160 photo resizing (kept out of `sitemap.xml` to avoid doorway duplication).
- `/pdf-compressor` consolidates target-KB PDF compression (`50 KB`, `100 KB`, `200 KB`, `300 KB`, `500 KB`, `< 1 MB`) rather than spinning up separate thin URLs for every KB tier.

### D. Tamil & Hindi Content Gaps
- `src/data/translations.json` translates navigation, home hero/pillars, `examUi` labels, and the consent banner, while `guides.json`, `calculatorGuides.js`, and `pageContent/*.js` are English-only.
- As documented in `docs/FORMZILO_MULTILINGUAL_SEO_REPORT.md`, `/ta/*` and `/hi/*` currently serve 90.9%–98.7% English body copy and therefore emit English canonicals without `hreflang="ta"` / `hreflang="hi"` to avoid duplicate-canonical conflicts.
- High-priority regional topics where natural Tamil and Hindi guidance adds immediate user value: reducing photo size, compressing PDFs, preparing exam signatures, TNPSC photo/signature preparation, and avoiding common upload mistakes.

---

## 3. Keyword-to-Page Mapping

### A. Evergreen Tool Keywords
| Search Intent | Mapped Existing Page | Status |
|---|---|---|
| Compress PDF to 100 KB, 200 KB, 300 KB, 500 KB, under 1 MB | `/pdf-compressor` (+ `/blog/how-to-compress-pdf-to-specific-size`, `/blog/make-pdf-under-200kb`) | Indexable (`PAGE_CONTENT_BY_PATH`) |
| Resize photo to 20 KB, 50 KB, 100 KB, 200 KB | `/custom-kb-resizer` (+ `/blog/reduce-photo-to-50kb`) | Indexable (`INDEXABLE_TOOL_ALLOWLIST`) |
| Reduce signature size to 10 KB and 20 KB | `/signature-cleaner` & `/custom-kb-resizer` (+ `/blog/ssc-signature-size-rules`) | Indexable |
| JPG to PDF under a specified size | `/image-to-pdf` (+ `/blog/make-pdf-under-200kb`) | Indexable (`INDEXABLE_TOOL_ALLOWLIST`) |
| Merge PDF files | `/pdf-merger` (+ `/blog/merge-pdfs-for-exam-uploads`) | Indexable |
| Scan document to PDF | `/document-scanner` (+ `/blog/scan-documents-on-phone-pdf`) | Indexable |
| Passport photo with name and date | `/photo-name-date-strip` | **Currently `noindex`** — Gap |
| Resize photo to centimetres and pixels | `/custom-kb-resizer` & `/passport-photo-sheet` (+ `/blog/passport-photo-size-pixels-and-cm`) | Indexable |
| Change photo DPI to 200 or 300 | `/dpi-changer` (+ `/blog/difference-between-dpi-and-pixels`) | Indexable |
| Make photo background white | `/photo-background` (+ `/blog/change-photo-background-to-white`) | Indexable |
| Convert thumb impression to digital format | `/thumb-impression-cleaner` | Currently `noindex` |
| Check image size in KB | `/custom-kb-resizer` (+ `/blog/check-exam-photo-acceptance`) | Indexable |

### B. Exam-Specific Keywords (Tiered)
| Tier | Exam | Mapped URL | Current Status |
|---|---|---|---|
| Tier 1 | SSC (CGL / CHSL / GD) | `/ssc-photo-signature` | Indexable (`PAGE_CONTENT_BY_PATH`) |
| Tier 1 | IBPS (PO / Clerk) | `/ibps-po-clerk-kit` | Indexable (`PAGE_CONTENT_BY_PATH`) |
| Tier 1 | UPSC (CSE / CDS / NDA / OTR) | `/upsc-photo-resizer` | **`noindex` despite complete `upsc.js`** |
| Tier 1 | NEET UG / JEE Main | `/neet-jee-photo` (`/exam-kits/jee-main`) | **`noindex` despite complete `neet-ug.js`** |
| Tier 1 | SBI, RRB, CUET, GATE | `/exam-kits/sbi`, `/exam-kits/rrb-ntpc`, `/exam-kits/cuet`, `/exam-kits/gate` | `noindex` (incomplete exam data; unverified rules) |
| Tier 2 | TNPSC | `/tnpsc-photo-resizer` | Indexable (`PAGE_CONTENT_BY_PATH`) |
| Tier 2 | TNUSRB, TN TRB, TNEA, TNPSC Group 4 | `/exam-kits/tnusrb`, `/exam-kits/trb`, `/exam-kits/tnea`, `/exam-kits/tnpsc-group-4` | `noindex` (incomplete exam data; unverified rules) |
| Tier 3 | India Post GDS, LIC, Passport/PAN | `/exam-kits/india-post-gds`, `/exam-kits/lic`, `/exam-kits/passport-seva` | `noindex` |

---

## 4. Five Highest-Priority Content Opportunities Selected

1. **Activate & Enrich Tier 1 `/upsc-photo-resizer`** (`src/data/pageContent/upsc-photo-resizer.js` + `src/data/seoMap.js`): `src/data/exams/upsc.js` is already complete; adding a dedicated non-fabricated `pageContent` module unlocks indexability and sitemap inclusion for a Tier 1 national exam without inventing specs.
2. **Activate & Enrich Tier 1 `/neet-jee-photo`** (`src/data/pageContent/neet-jee-photo.js` + `src/data/seoMap.js`): `src/data/exams/neet-ug.js` is already complete; adding a dedicated non-fabricated `pageContent` module unlocks indexability for NTA NEET UG / JEE Main photo preparation.
3. **Activate & Enrich Evergreen `/photo-name-date-strip`** (`src/data/pageContent/photo-name-date-strip.js` + `src/pages/PhotoNameDatePage.jsx` + `src/data/seoMap.js`): Maps directly to the evergreen query *"passport photo with name and date"* and unlocks indexability for an existing primary navigation tool.
4. **Upgrade Evergreen `/custom-kb-resizer` & `/image-to-pdf` with Rich `pageContent` & Contextual Linking** (`src/data/pageContent/custom-kb-resizer.js`, `src/data/pageContent/image-to-pdf.js`, `src/data/seoMap.js`): Deepens existing indexable pages covering KB resizing (20/50/100/200 KB, cm/pixels, KB check) and JPG-to-PDF size control with rejection reasons, worked examples, device tips, and guide/exam cross-links.
5. **Natural Tamil & Hindi Educational Guidance + Cross-Cluster Internal Linking** (`src/data/translations.json`, `src/pages/GuideArticlePage.jsx`, `src/pages/PresetPage.jsx`, `src/data/guides.json`): Add natural Tamil and Hindi practical quick-guides for photo size reduction, PDF compression, signature preparation, TNPSC photo/signature steps, and common mistakes (while preserving English canonicals and `hreflang` safety), and strengthen bidirectional links between exam pages, tools, and guides.
