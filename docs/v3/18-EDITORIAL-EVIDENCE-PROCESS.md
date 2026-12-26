# 18 · Editorial Evidence Process & Guide Backlog (18A)

## Purpose

Every technical explanation, worked example, limitation note, and troubleshooting step on Formzilo follows a verifiable engineering evidence workflow rather than generic marketing copy.

## Five-Step Editorial Evidence Process

1. **Synthetic Fixture Creation:** Construct non-sensitive synthetic fixtures (canvas bitmaps, synthetic PDFs, delimited rows, sample Unicode strings, synthetic dates/marks). Never use real user PII or identity documents.
2. **Automated Execution:** Run the real client-side Formzilo engine (`src/utils/*`) inside Vitest (`npm test`) and headless checks against the fixture.
3. **Output & Edge Inspection:** Verify exported PDF/XLSX/DOCX headers, byte bounds, Unicode counts, rounding behavior, and error messages before writing any explanatory claim.
4. **Honest Limitation & Source Check:** Remove absolute words like *"always"* or *"guarantees"* wherever outcomes depend on input entropy, offline cache state, or external institutional rules. Cite only allowlisted official domains when referencing external rules.
5. **Dated Record:** Record verified test suite and build counts in [08-IMPLEMENTATION-STATUS.md](08-IMPLEMENTATION-STATUS.md). Leave unverified rules explicitly labeled until checked.

## Priority Tool Demonstrations Covered

Recorded structurally in `src/data/editorialEvidence.js` and rendered on `/how-we-verify`:

| Priority Topic | Tool Route | Evidenced Test Suite | Key Limitation Documented |
|---|---|---|---|
| PDF compression readability | `/pdf-compressor` | `src/tests/pdfHealth.test.js`, `level2-repairs.test.jsx` | Extreme KB caps blur dense multi-page scans |
| Passport photo resizing | `/custom-kb-resizer` | `src/tests/advancedImages.test.js` | Does not verify lighting/biometric criteria |
| Signature cleaning | `/signature-cleaner` | `src/tests/advancedImages.test.js` | >20% dark-pixel drop triggers ink-loss warning |
| Tamil OCR & recovery | `/tamil-ocr` | `src/tests/level13-language-productivity.test.jsx` | Cold pack requires jsDelivr fetch; manual review needed |
| Attendance recovery | `/attendance-calculator` | `src/tests/level11-calculators.test.jsx` | Subject vs aggregate and condonation vary by college |
| CGPA planning | `/cgpa-to-percentage-calculator` | `src/tests/level11-calculators.test.jsx` | Institutional conversion circulars remain user-verified |
| Resume readability | `/resume-maker` | `src/tests/level12-career-workspace.test.jsx` | Deterministic self-check never guarantees shortlisting |
| Excel/CSV data cleanup | `/text-to-excel` | `src/tests/level14-document-productivity.test.jsx` | Ambiguous `DD/MM` vs `MM/DD` dates never swapped silently |

## Remaining Editorial Backlog (39 Guides)

Canonical guide routes remain under `/blog/*` (with `/guides/*` server-side redirected via `public/_redirects`). No guide should be consolidated or redirected without verifying zero ranking/internal-link loss.

1. **Image & Photo Guides (Batch A):** Review `how-to-take-passport-photo-at-home`, `passport-photo-size-pixels-and-cm`, `difference-between-dpi-and-pixels`, `reduce-photo-to-50kb`, `change-photo-background-to-white`, `scan-signature-on-phone` — ensure worked pixel/DPI tables cite actual browser outputs and state notification verification disclaimers.
2. **PDF & Document Guides (Batch B):** Review `make-pdf-under-200kb`, `light-vs-strong-pdf-compression`, `merge-pdfs-for-exam-uploads`, `scan-documents-on-phone-pdf`, `how-to-compress-aadhaar-pdf-safely`, `convert-word-to-pdf-without-losing-formatting` — confirm all examples note text-rasterization trade-offs honestly.
3. **Academic, Career & Regional Guides (Batch C):** Review calculator, resume, attendance, Excel-cleanup, and Tamil/Hindi OCR guides (`extract-tamil-hindi-text-ocr`, `clean-messy-data-before-importing-to-excel`, `how-to-write-a-fresher-resume`, `how-to-calculate-attendance-percentage`) — audit bilingual `/ta/*` and `/hi/*` parity before lifting any `noindex` gate (`20A`).
4. **Trust & Changelog Maintenance:** Keep `/changelog` `noindex` until an actual dated public release log is published by the site owner. Do not invent release notes.
