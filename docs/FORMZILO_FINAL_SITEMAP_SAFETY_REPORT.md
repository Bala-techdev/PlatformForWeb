# Formzilo Final Sitemap Safety Report

## Recommendation

**SAFE TO DEPLOY — for sitemap coverage and route-preservation safety.**

The current sitemap contains every generated English/base URL that is both indexable and self-canonical: 69 of 69. Comparing the historical 176-entry sitemap with the current one found no removed URL that is currently an indexable self-canonical page. The 116 removals are accounted for by current `noindex` directives, active redirects, or canonicalization to the English homepage. The associated tool and utility routes remain in the prerendered inventory.

This conclusion is specific to the sitemap/routing changes. It does not mean every utility route is currently eligible for Google indexing or that Google will index the submitted pages.

## Counts and comparison basis

The 176-entry count is real for a historical generated sitemap: it appears in the prior production audit and in the sitemap committed at `1e11f4ca` (December 12, 2026). It was not the sitemap observed during the subsequent live technical audit, which recorded 67 URLs.

| Snapshot | Sitemap URLs | Evidence |
|---|---:|---|
| Historical sitemap | 176 | `public/sitemap.xml` at commit `1e11f4ca`; earlier production audit |
| Later committed baseline, before the routing fix | 67 | `HEAD:public/sitemap.xml` |
| Current working sitemap after the routing fix | 69 | `public/sitemap.xml` and `dist/sitemap.xml` |

From the historical 176 to the current 69:

- Removed: 116
- Added: 9
- Net change: -107 (176 - 116 + 9 = 69)

The latest routing fix itself changed the 67-entry baseline to 69 by adding `/exam-checklist` and `/photo-background`; it did not remove any sitemap URL. The larger reduction happened in earlier sitemap curation.

## Removed URL inventory

Every removed historical URL is classified below using its current prerendered robots directive, canonical URL, and active `_redirects` rules. All paths are under `https://formzilo.in`.

### Intentional `noindex` pages — 107

These routes remain in the generated route inventory and currently declare `noindex, follow`. They should not be submitted as indexable sitemap URLs unless their content/indexing eligibility is deliberately changed later.

```text
/tnpsc-group-4-photo
/upsc-photo-resizer
/neet-jee-photo
/rrb-photo-resizer
/sbi-po-clerk-kit
/lic-photo-resizer
/gate-photo-resizer
/cuet-photo-resizer
/tnusrb-photo-resizer
/trb-photo-resizer
/passport-seva-photo
/visa-photo-resizer
/exam-kits/ssc-chsl
/exam-kits/ssc-gd
/exam-kits/ibps-clerk
/exam-kits/rrb-group-d
/exam-kits/jee-main
/exam-kits/india-post-gds
/exam-kits/pan-nsdl
/exam-kits/pan-utiitsl
/exam-kits/tnea
/exam-kits/uk-passport
/exam-kits/schengen-visa
/exam-kits/canada-ircc
/custom-kb-resizer
/photo-name-date-strip
/thumb-impression-cleaner
/image-to-pdf
/pdf-tools
/word-to-pdf
/pdf-to-word
/text-to-excel
/pdf-table-to-excel
/csv-cleaner
/remove-duplicates-excel
/excel-csv-merger
/csv-to-excel
/excel-to-csv
/split-sheet-by-column
/word-document-formatter
/justify-text-online
/assignment-format-tool
/pdf-to-jpg
/add-page-numbers-pdf
/watermark-pdf
/unlock-pdf
/word-counter
/resume-maker
/resume-maker-for-freshers
/ats-friendly-resume-builder
/heic-to-jpg
/webp-to-jpg
/png-to-jpg
/jpg-to-png
/image-to-webp
/bmp-to-jpg
/compress-pan-card-pdf
/compress-marksheet-pdf
/resize-photo-20kb
/resize-photo-50kb
/resize-signature-10kb
/resize-signature-20kb
/tnpsc-photo-resizer-20kb
/tnpsc-signature-resizer
/qr-code-generator
/upi-qr-code-generator
/wifi-qr-code-generator
/typing-test
/typing-test-for-exams
/tamil-typing-test
/hindi-typing-test
/tamil-font-converter
/bamini-to-unicode
/unicode-to-bamini
/tam-to-unicode
/tamil-typing-online
/character-counter
/text-cleaner
/case-converter
/remove-line-breaks
/percentage-calculator
/average-marks-calculator
/attendance-calculator
/gpa-calculator
/date-difference-calculator
/countdown-to-exam
/study-timetable-maker
/exam-study-planner
/photo-checker
/exam-photo-checker
/sign-pdf
/document-scanner
/image-to-text
/tamil-ocr
/hindi-ocr
/document-pack
/signature-cleaner
/dpi-changer
/pdf-merger
/photo-signature-joiner
/passport-photo-sheet
/batch-resizer
/background-tools
/document-checklist
/preset-builder
/my-exams
/rule-changes
```

### Redirecting URLs — 7

```text
/compress-pdf-to-200kb       -> /pdf-compressor?target=200
/compress-pdf-to-100kb       -> /pdf-compressor?target=100
/compress-pdf-to-50kb        -> /pdf-compressor?target=50
/compress-pdf-under-200kb    -> /pdf-compressor?target=200
/jpg-to-pdf-under-100kb      -> /image-to-pdf
/add-signature-to-pdf        -> /sign-pdf
/scan-to-pdf                 -> /document-scanner
```

The PDF size aliases redirect to the canonical `/pdf-compressor` page with a target query. `/image-to-pdf`, `/sign-pdf`, and `/document-scanner` currently remain `noindex, follow`; their redirect sources must not be used as substitute sitemap entries.

### Duplicate/canonical aliases — 2

| Removed URL | Current canonical | Evidence |
|---|---|---|
| `/ta` | `/` | Prerendered page is indexable but declares the English homepage canonical. |
| `/hi` | `/` | Prerendered page is indexable but declares the English homepage canonical. |

### Invalid routes and accidentally removed indexable pages — 0

- Invalid or missing current routes: **0**. Every removed URL is represented by a current prerendered route or an active redirect.
- Removed URLs that are currently indexable and self-canonical: **0**.

## Added URL inventory — 9

The current sitemap adds these URLs relative to the historical 176-entry snapshot:

```text
/photo-background
/exam-checklist
/blog/how-to-calculate-age-for-government-exams
/blog/how-cgpa-conversion-works
/blog/how-to-take-passport-photo-at-home
/blog/what-to-do-when-portal-rejects-upload
/blog/government-job-application-document-checklist
/resources
/official-portals
```

`/exam-checklist` and `/photo-background` are the two additions from the latest routing fix. Both currently have an indexable robots directive and a self-referencing canonical. The other seven additions are also present as self-canonical sitemap pages in the current generated output.

## Prerendered route inventory and sitemap coverage

The current `dist/` contains 822 `index.html` files: 274 base/English routes, 274 Tamil routes, and 274 Hindi routes. The generated indexability inventory is:

| Route group | Prerendered routes | Robots indexable | Indexable and self-canonical | Indexable canonical aliases | `noindex` | Sitemap URLs |
|---|---:|---:|---:|---:|---:|---:|
| English/base | 274 | 116 | 69 | 47 | 158 | 69 |
| Tamil (`/ta`) | 274 | 116 | 0 | 116 | 158 | 0 |
| Hindi (`/hi`) | 274 | 116 | 0 | 116 | 158 | 0 |
| **Total** | **822** | **348** | **69** | **279** | **474** | **69** |

The sitemap's language coverage is therefore 69 English/base canonical URLs, zero Tamil URLs, and zero Hindi URLs. Tamil and Hindi pages currently declare English/base canonicals, so they are canonical aliases rather than independently canonical sitemap targets. The `/ta` and `/hi` roots likewise canonicalize to `/`.

This locale canonical policy is a pre-existing SEO limitation, not a route deletion introduced by the sitemap fix. If separate Tamil/Hindi search visibility is a requirement, those translated pages need an approved self-canonical and reciprocal hreflang review before adding locale URLs to the sitemap. This audit did not change that policy.

## Important tools, calculators, guides, and education pages

The route inventory confirms that pages removed from the historical sitemap were not deleted. The exam/photo tools, PDF utilities, conversion tools, calculators, text utilities, and exam-kit routes in the removed inventory still exist, but the 107 listed routes currently carry `noindex, follow`; the seven redirect sources still resolve through configured redirects.

The current sitemap includes all 69 currently indexable, self-canonical pages, including the published tool and category hubs, current exam/photo pages, five calculators, privacy/trust pages, and the published blog/educational pages. There are **no important current self-canonical indexable pages missing from the sitemap** according to the generated HTML metadata and `check:links`.

The sitemap check reported zero sitemap validation issues. `npm run check:links` also checked all 822 prerendered routes and reported zero indexable self-canonical orphans, zero pages beyond three internal-link clicks, zero internal links to redirect sources, and zero redirect chains.

## Limitations

- This review compares repository history and the current generated local output. No build was run and no production deployment or post-change live-site request was made.
- Search Console data was not queried; the reported 176 count is corroborated by the historical repository sitemap and audit documents.
- Many useful tool routes are intentionally noindex at present. Their inclusion in the old sitemap did not make them eligible canonical indexing targets.
- The locale canonical policy means Tamil/Hindi pages are not independent canonical sitemap targets today.

**Final recommendation: SAFE TO DEPLOY for the current sitemap and routing changes.** Reassess separately if independent Tamil/Hindi indexing or indexing of the currently noindexed tools is a release requirement.
