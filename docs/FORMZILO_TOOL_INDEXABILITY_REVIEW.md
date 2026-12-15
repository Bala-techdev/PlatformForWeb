# Formzilo — 88 `noindex` Tool Routes Indexability Review

**Review Date:** 2026-12-15  
**Mode:** Strictly Read-Only (zero source files, metadata, `sitemap.xml`, `robots.txt`, or configs modified)  
**Scope:** Complete evaluation of all **88** non-exam, non-pack English tool/utility routes currently marked `noindex, follow` in `dist/` (via `TOOL_SEO_PATHS` or component `noindex` props), plus `/ta/*` and `/hi/*` localization canonical/`hreflang` review.

---

## 1. Executive Summary & How `noindex` Is Applied

- **Mechanism (`src/data/pageContent/index.js` + `src/components/SeoHead.jsx`):**
  - `TOOL_SEO_PATHS` includes every tool path registered in `FEATURE_REGISTRY` plus alias tool paths, excluding only `/pdf-compressor` and `/compress-aadhaar-pdf` (the only two tool routes with dedicated `src/data/pageContent/*.js` files).
  - `SeoHead.jsx` evaluates `shouldNoindex = noindex || (TOOL_SEO_PATHS.has(basePath) && !hasCompletePageContent(PAGE_CONTENT_BY_PATH[basePath]))`.
  - As a result, **88 non-exam, non-pack English routes** emit `<meta name="robots" content="noindex, follow" />` even though **78+ of them already render 500–1,497 words of unique editorial copy, 4–10 FAQs, and `WebApplication` + `FAQPage` JSON-LD**.

| Classification | Count | Meaning |
| --- | ---: | --- |
| **A — Ready to Index** | **7** | Already pass `<= 60` title, `140–160` desc, `>= 500` words, `WebApplication` + `FAQPage`, unique H1/content, zero collisions. |
| **B — Needs Minor Polish First** | **60** | Strong functional tools (`476–1,285` words), mostly just needing `140–160` char meta description expansion (`dLen: 99–139`), `<= 60` title fix (`/datalab`), or `buildToolJsonLd` wiring (`5` legacy standalone tools). |
| **C — Should Remain `noindex`** | **21** | Exact duplicate aliases (`/background-tools`, `/document-checklist`), thin/user-state logs (`/changelog`, `/my-exams`, `/rule-changes`), or overlapping keyword variants that would cannibalize primary canonical tools/kits. |
| **Total Audited** | **88** | Matches all 88 non-exam/non-pack `noindex` English routes in `dist/`. |

---

## 2. Recommended High-Value Shortlist (18 Priority Candidates)

Promoting these **18 highest-search-intent, non-overlapping flagship tools** (7 already Category A + 11 Category B tools needing only quick `140–160` char description/schema polish) avoids doorway/cannibalization risk while capturing core Indian exam, PDF, image, and student search demand:

| # | Route | Current Class | Words | FAQs | Minor Pre-Work Needed |
| --- | --- | :---: | ---: | ---: | --- |
| 1 | `/flow` | **A** | 779 | 5 | None — ready (`tLen: 49`, `dLen: 153`) |
| 2 | `/pdf-to-word` | **A** | 850 | 5 | None — ready (`tLen: 41`, `dLen: 147`) |
| 3 | `/compress-pan-card-pdf` | **A** | 771 | 5 | None — ready (`tLen: 37`, `dLen: 140`) |
| 4 | `/watermark-pdf` | **A** | 613 | 5 | None — ready (`tLen: 41`, `dLen: 145`) |
| 5 | `/upi-qr-code-generator` | **A** | 865 | 5 | None — ready (`tLen: 37`, `dLen: 142`) |
| 6 | `/custom-kb-resizer` | **B** | 707 | 3 | Expand `seoDescription` (`126` -> `140–160` chars) |
| 7 | `/image-to-pdf` | **B** | 706 | 4 | Expand `seoDescription` (`116` -> `140–160` chars) |
| 8 | `/pdf-merger` | **B** | 650 | 4 | Expand `seoDescription` (`110` -> `140–160` chars) |
| 9 | `/signature-cleaner` | **B** | 699 | 4 | Expand `seoDescription` (`119` -> `140–160` chars) |
| 10 | `/dpi-changer` | **B** | 884 | 4 | Expand `seoDescription` (`114` -> `140–160` chars) |
| 11 | `/passport-photo-sheet` | **B** | 746 | 0* | Expand `seoDescription` (`119` -> `140–160`) + wire `buildToolJsonLd` (`WebApplication` + `FAQPage`) |
| 12 | `/batch-resizer` | **B** | 804 | 0* | Expand `seoDescription` (`113` -> `140–160`) + wire `buildToolJsonLd` (`WebApplication` + `FAQPage`) |
| 13 | `/photo-signature-joiner` | **B** | 688 | 4 | Expand `seoDescription` (`118` -> `140–160` chars) |
| 14 | `/heic-to-jpg` | **B** | 859 | 5 | Expand `seoDescription` (`132` -> `140–160` chars) |
| 15 | `/unlock-pdf` | **B** | 685 | 5 | Expand `seoDescription` (`119` -> `140–160` chars) |
| 16 | `/word-to-pdf` | **B** | 799 | 5 | Expand `seoDescription` (`131` -> `140–160` chars) |
| 17 | `/document-scanner` | **B** | 650 | 10 | Expand `seoDescription` (`139` -> `140–160` chars) |
| 18 | `/resume-maker` | **B** | 1140 | 5 | Expand `seoDescription` (`138` -> `140–160` chars) |

*\*Pages marked `0*` render visible FAQs via `toolContent.json` (`4` FAQs each), but currently omit `buildToolJsonLd` so `FAQPage` / `WebApplication` JSON-LD is not emitted.*

- **Expected `sitemap.xml` URL count if shortlist is approved:** `69 + 18 =` **87 canonical URLs** (or **76** immediately if unlocking only the 7 Category A tools first).

---

## 3. Complete Classification of All 88 Routes

### Group A — Ready to Index Now (7 routes)
All 7 have unique titles (`<= 60` HTML chars), `140–160` char meta descriptions, `>= 500` words, unique H1s, functional tools, `WebApplication` + `BreadcrumbList` + `FAQPage` JSON-LD, and zero duplicate collisions:

| Route | Title Len | Desc Len | Words | FAQs | Reason |
| --- | ---: | ---: | ---: | ---: | --- |
| `/compress-pan-card-pdf` | 37 | 140 | 771 | 5 | Distinct Indian PAN PDF compression intent; complete metadata & schema. |
| `/flow` | 49 | 153 | 779 | 5 | Primary flagship multi-file workspace; keep `/flow/*` sub-routes `noindex`. |
| `/pdf-to-word` | 41 | 147 | 850 | 5 | Core PDF conversion intent; complete metadata & OCR caveat content. |
| `/tamil-typing-online` | 41 | 142 | 563 | 5 | Distinct phonetic/Tamil99 typing utility; complete metadata & schema. |
| `/text-to-excel` | 42 | 142 | 798 | 5 | Distinct messy-text-to-XLSX intent; complete metadata & schema. |
| `/upi-qr-code-generator` | 37 | 142 | 865 | 5 | High-demand INR UPI QR intent; complete metadata & schema. |
| `/watermark-pdf` | 41 | 145 | 613 | 5 | Distinct PDF self-attestation/watermarking utility; complete metadata & schema. |

### Group B — Needs Minor Metadata, Title, or Schema Polish Before Indexing (62 routes)
Every route below already renders **476–1,285 words** of original tool guidance and a working browser-local tool, and should only be unlocked after fixing its listed gap (mostly expanding `seoDescription` into `140–160` chars):

| Route | Words | TLen | DLen | FAQs | Required Polish Before Unlocking |
| --- | ---: | ---: | ---: | ---: | --- |
| `/add-page-numbers-pdf` | 633 | 39 | 122 | 5 | Expand description (`122` -> `140–160`) |
| `/assignment-format-tool` | 755 | 40 | 128 | 5 | Expand description (`128` -> `140–160`) |
| `/attendance-calculator` | 498 | 43 | 115 | 5 | Expand description (`115` -> `140–160`) |
| `/average-marks-calculator` | 545 | 40 | 117 | 5 | Expand description (`117` -> `140–160`) |
| `/bamini-to-unicode` | 813 | 38 | 131 | 5 | Expand description (`131` -> `140–160`); keep `/tam-to-unicode` & `/unicode-to-bamini` `noindex` |
| `/batch-resizer` | 804 | 47 | 113 | 0* | Expand description (`113` -> `140–160`) + switch to `buildToolJsonLd` |
| `/bmp-to-jpg` | 778 | 36 | 127 | 5 | Expand description (`127` -> `140–160`) |
| `/case-converter` | 594 | 37 | 125 | 5 | Expand description (`125` -> `140–160`) |
| `/character-counter` | 614 | 40 | 119 | 5 | Expand description (`119` -> `140–160`) |
| `/compress-marksheet-pdf` | 835 | 38 | 126 | 5 | Expand description (`126` -> `140–160`) |
| `/countdown-to-exam` | 564 | 38 | 121 | 5 | Expand description (`121` -> `140–160`) |
| `/csv-cleaner` | 719 | 41 | 133 | 5 | Expand description (`133` -> `140–160`) |
| `/csv-to-excel` | 673 | 40 | 125 | 5 | Expand description (`125` -> `140–160`) |
| `/custom-kb-resizer` | 707 | 48 | 126 | 3 | Expand description (`126` -> `140–160`) |
| `/datalab` | 552 | 62 | 160 | 5 | Shorten title (`62` -> `<= 60` chars) |
| `/date-difference-calculator` | 526 | 37 | 114 | 5 | Expand description (`114` -> `140–160`) |
| `/document-scanner` | 650 | 39 | 139 | 10 | Expand description (`139` -> `140–160`) |
| `/dpi-changer` | 884 | 43 | 114 | 4 | Expand description (`114` -> `140–160`) |
| `/excel-csv-merger` | 656 | 43 | 119 | 5 | Expand description (`119` -> `140–160`) |
| `/excel-to-csv` | 672 | 41 | 109 | 5 | Expand description (`109` -> `140–160`) |
| `/gpa-calculator` | 558 | 39 | 124 | 5 | Expand description (`124` -> `140–160`) |
| `/heic-to-jpg` | 859 | 42 | 132 | 5 | Expand description (`132` -> `140–160`) |
| `/hindi-ocr` | 648 | 39 | 113 | 5 | Expand description (`113` -> `140–160`) |
| `/hindi-typing-test` | 571 | 39 | 128 | 5 | Expand description (`128` -> `140–160`) |
| `/image-to-pdf` | 706 | 40 | 116 | 4 | Expand description (`116` -> `140–160`) |
| `/image-to-text` | 521 | 41 | 125 | 5 | Expand description (`125` -> `140–160`) |
| `/image-to-webp` | 720 | 39 | 126 | 5 | Expand description (`126` -> `140–160`) |
| `/jpg-to-png` | 735 | 36 | 134 | 5 | Expand description (`134` -> `140–160`) |
| `/justify-text-online` | 744 | 46 | 121 | 5 | Expand description (`121` -> `140–160`) |
| `/passport-photo-sheet` | 746 | 52 | 119 | 0* | Expand description (`119` -> `140–160`) + switch to `buildToolJsonLd` |
| `/pdf-merger` | 650 | 44 | 110 | 4 | Expand description (`110` -> `140–160`) |
| `/pdf-table-to-excel` | 748 | 39 | 139 | 5 | Expand description (`139` -> `140–160`) |
| `/pdf-to-jpg` | 606 | 41 | 128 | 5 | Expand description (`128` -> `140–160`) |
| `/pdf-tools` | 696 | 51 | 117 | 4 | Expand description (`117` -> `140–160`); distinguish cleanly from `/pdf-compressor` |
| `/percentage-calculator` | 574 | 39 | 136 | 5 | Expand description (`136` -> `140–160`) |
| `/photo-checker` | 668 | 40 | 125 | 5 | Expand description (`125` -> `140–160`); keep `/exam-photo-checker` `noindex` |
| `/photo-name-date-strip` | 781 | 43 | 112 | 0* | Expand description (`112` -> `140–160`) + switch to `buildToolJsonLd` |
| `/photo-signature-joiner` | 688 | 35 | 118 | 4 | Expand description (`118` -> `140–160`) |
| `/png-to-jpg` | 782 | 36 | 127 | 5 | Expand description (`127` -> `140–160`) |
| `/preset-builder` | 590 | 44 | 127 | 0* | Expand description (`127` -> `140–160`) + switch to `buildToolJsonLd` |
| `/qr-code-generator` | 698 | 43 | 132 | 5 | Expand description (`132` -> `140–160`) |
| `/remove-duplicates-excel` | 693 | 43 | 126 | 5 | Expand description (`126` -> `140–160`) |
| `/remove-line-breaks` | 476 | 36 | 120 | 5 | Expand description (`120` -> `140–160`) |
| `/resume-maker` | 1140 | 39 | 138 | 5 | Expand description (`138` -> `140–160`); keep `/resume-maker-for-freshers` & `/ats-friendly-resume-builder` `noindex` |
| `/sign-pdf` | 599 | 45 | 129 | 9 | Expand description (`129` -> `140–160`) |
| `/signature-cleaner` | 699 | 39 | 119 | 4 | Expand description (`119` -> `140–160`) |
| `/split-sheet-by-column` | 789 | 38 | 118 | 5 | Expand description (`118` -> `140–160`) |
| `/study-timetable-maker` | 1285 | 42 | 137 | 5 | Expand description (`137` -> `140–160`); keep `/exam-study-planner` `noindex` |
| `/tamil-font-converter` | 640 | 41 | 122 | 5 | Expand description (`122` -> `140–160`) |
| `/tamil-ocr` | 680 | 39 | 130 | 5 | Expand description (`130` -> `140–160`) |
| `/tamil-typing-test` | 676 | 39 | 132 | 5 | Expand description (`132` -> `140–160`) |
| `/text-cleaner` | 506 | 40 | 123 | 5 | Expand description (`123` -> `140–160`) |
| `/thumb-impression-cleaner` | 750 | 49 | 113 | 0* | Expand description (`113` -> `140–160`) + switch to `buildToolJsonLd` |
| `/typing-test` | 725 | 39 | 133 | 5 | Expand description (`133` -> `140–160`); keep `/typing-test-for-exams` `noindex` |
| `/unlock-pdf` | 685 | 38 | 119 | 5 | Expand description (`119` -> `140–160`) |
| `/webp-to-jpg` | 781 | 37 | 127 | 5 | Expand description (`127` -> `140–160`) |
| `/wifi-qr-code-generator` | 798 | 38 | 123 | 5 | Expand description (`123` -> `140–160`) |
| `/word-counter` | 692 | 42 | 135 | 5 | Expand description (`135` -> `140–160`) |
| `/word-document-formatter` | 825 | 41 | 132 | 5 | Expand description (`132` -> `140–160`) |
| `/word-to-pdf` | 799 | 44 | 131 | 5 | Expand description (`131` -> `140–160`) |

### Group C — Should Remain `noindex` (21 routes)
| Route | Reason to Keep `noindex` |
| --- | --- |
| `/background-tools` | Exact duplicate title/description/H1 of indexed `/photo-background`. |
| `/document-checklist` | Exact duplicate title/description/H1 of indexed `/exam-checklist`. |
| `/changelog` | Thin (`38` words) internal release log; no search value. |
| `/my-exams` | User-specific `localStorage` tracker (`307` words); non-search utility. |
| `/rule-changes` | Dynamic monitor log (`281` words); non-search utility. |
| `/flow/batch-processing` | Same `<FlowTool />` workspace & identical `153`-char description as `/flow`. |
| `/flow/image-workspace` | Same `<FlowTool />` workspace & identical `153`-char description as `/flow`. |
| `/flow/pdf-workspace` | Same `<FlowTool />` workspace & identical `153`-char description as `/flow`. |
| `/ats-friendly-resume-builder` | Overlaps `/resume-maker` (same `<ResumeMakerTool />`); risks cannibalization. |
| `/resume-maker-for-freshers` | Overlaps `/resume-maker` (same `<ResumeMakerTool />`); risks cannibalization. |
| `/exam-photo-checker` | Overlaps `/photo-checker` (same `<PhotoCheckerTool />`). |
| `/exam-study-planner` | Overlaps `/study-timetable-maker` (same `<StudyTimetableTool />`). |
| `/typing-test-for-exams` | Overlaps `/typing-test` (same `<TypingTestTool />`). |
| `/tam-to-unicode` | Overlaps `/tamil-font-converter` & `/bamini-to-unicode`. |
| `/unicode-to-bamini` | Overlaps `/tamil-font-converter` & `/bamini-to-unicode`. |
| `/resize-photo-20kb` | `CustomCompressor` preset variant overlapping `/custom-kb-resizer` & `/tnpsc-photo-resizer`. |
| `/resize-photo-50kb` | `CustomCompressor` preset variant overlapping `/custom-kb-resizer`. |
| `/resize-signature-10kb` | `CustomCompressor` preset variant overlapping `/custom-kb-resizer` & `/signature-cleaner`. |
| `/resize-signature-20kb` | `CustomCompressor` preset variant overlapping `/custom-kb-resizer` & `/signature-cleaner`. |
| `/tnpsc-photo-resizer-20kb` | Directly competes with primary indexed `/tnpsc-photo-resizer`. |
| `/tnpsc-signature-resizer` | Directly competes with primary indexed `/tnpsc-photo-resizer`. |

---

## 4. Duplicate Content, Canonical, & Risk Check

- **Zero Title/Description Collisions on Group A & Shortlist:** All 7 Group A tools and all 18 shortlisted tools have `dupT: null` and `dupD: null` against existing indexed routes (`69` pages).
- **Zero Canonical Conflicts:** All 18 shortlisted tools are self-canonical (`canonicalPath === route`), have no conflicting `public/_redirects` entries, and appear in `FEATURE_REGISTRY` / `AllToolsPage`.
- **Main Risk to Avoid:** Do **not** blindly remove `TOOL_SEO_PATHS` for all 88 routes at once. Unlocking Group C routes (`/background-tools`, `/document-checklist`, `/flow/*`, `/resume-maker-*`, `/resize-photo-*`, `/tnpsc-*-resizer`) would create immediate duplicate titles/descriptions or doorway-page cannibalization, and unlocking Group B tools without expanding `109–139` char descriptions would regress the `140–160` char metadata standard.
- **Required Code Changes When Approved Later:**
  1. Do not delete `TOOL_SEO_PATHS` globally; instead, either add an explicit `INDEXABLE_TOOL_ALLOWLIST` in `src/data/pageContent/index.js` (or `src/data/pageContent/<slug>.js` entries) for the approved Group A/B shortlist, and keep Group C routes `noindex`.
  2. Expand `seoDescription` to `140–160` chars for any shortlisted Group B tools, and wire `buildToolJsonLd` for `/batch-resizer`, `/passport-photo-sheet`, `/photo-name-date-strip`, `/preset-builder`, and `/thumb-impression-cleaner` if promoted.
  3. Add matching entries in `src/data/seoMap.js` / `scripts/generate-seo-shells.mjs` and re-run `npm run check:duplicates`, `check:content`, `check:schema`, `check:links`, and `check:placeholders`.

---

## 5. `/ta/*` and `/hi/*` Canonical & `hreflang` Review (Task 7)

Measured directly across pre-rendered `dist/` HTML (`<main>` non-ASCII character proportion):

| Page | Total Chars (`<main>`) | Non-ASCII Chars | Localized Share |
| --- | ---: | ---: | ---: |
| `dist/ta/index.html` | 7,223 | 570 | **7.9%** |
| `dist/hi/index.html` | 7,167 | 493 | **6.9%** |
| `dist/ta/about/index.html` | 4,344 | 394 | **9.1%** |
| `dist/hi/about/index.html` | 4,400 | 398 | **9.0%** |
| `dist/ta/tnpsc-photo-resizer/index.html` | 14,219 | 230 | **1.6%** |
| `dist/hi/tnpsc-photo-resizer/index.html` | 14,190 | 188 | **1.3%** |

**Recommendations for `/ta/*` and `/hi/*`:**
1. **Do NOT make `/ta/*` or `/hi/*` self-canonical right now:** Because **90.9%–98.7%** of their body copy is still English (only nav/UI chrome is translated), indexing 548 localized URLs as separate canonicals would dilute crawl budget and trigger Google duplicate-content filtering.
2. **Resolve the `hreflang` vs. `canonical` contradiction:** Currently `SeoHead.jsx` outputs `rel="canonical"` -> English alongside `<link rel="alternate" hrefLang="ta|hi" href=".../ta|hi/..." />`, which contributes to GSC's `44` *"Duplicate, Google chose different canonical than user"*. Either omit `hreflang="ta"`/`"hi"` while `/ta/*` and `/hi/*` canonicalize to English, **or** enable self-canonical + `hreflang` only on specific routes once full body content is translated into Tamil/Hindi.
