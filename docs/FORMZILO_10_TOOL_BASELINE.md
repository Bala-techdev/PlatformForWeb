# Formzilo — 10-Tool Audit Baseline

**Audit Date:** 2026-12-11  
**Repository:** `Bala-techdev/PlatformForWeb` (`https://formzilo.in`)  
**Current Branch:** `main` (with prior local working-tree edits preserved)  

---

## 1. Baseline Automated Verification (Pre-Edit)

| Check | Command | Outcome | Observed Output |
|---|---|---|---|
| Unit & Integration Suite | `npm test` | **PASS** | `Test Files 15 passed (15)`, `Tests 75 passed (75)` |
| Exam Rule Gate | `npm run check:rules` | **PASS** | `0 errors` (`225` rules across `27` exams, all `unverified` awaiting manual confirmation) |
| Production + SSR Build | `npm run build` | **PASS** | `Pre-rendered static HTML for 237 routes and wrote 176 URLs to sitemap.xml (https://formzilo.in).` |
| Content Quality Check | `npm run check:content` | **PASS** | `Checked 237 pre-rendered HTML files. Content check PASSED with 0 errors.` (`3` warnings >=300w: `/disclaimer` 397w, `/my-exams` 305w, `/rule-changes` 306w) |

---

## 2. Stack & Key Dependencies (`package.json`)

- **Framework:** React `18.3.1`, Vite `6.0.11`, `react-router-dom` `6.29.0`, `react-helmet-async` `2.0.5`, Tailwind CSS `3.4.17`.
- **File / PDF / Image / Document Libraries:** `pdf-lib` `1.17.1`, `pdfjs-dist` `6.5.438`, `jspdf` `4.2.1`, `jszip` `3.10.1`, `heic2any` `0.0.4`, `mammoth` `1.13.1`, `docx` `9.16.2`, `tesseract.js` `7.0.0`, `xlsx` `0.18.5`, `react-easy-crop` `5.2.0`, `lucide-react` `0.475.0`.
- **Testing:** `vitest` `3.0.5`, `jsdom` `26.0.0`.
- **Cloudflare Config:** `wrangler.jsonc` (`not_found_handling: "single-page-application"`), `public/_headers`, `public/_redirects`.

---

## 3. Target 10 Routes & Primary Source Files

1. `/custom-kb-resizer` → `src/pages/CustomKbResizerPage.jsx`, `src/components/CustomCompressor.jsx`, `src/components/ImageEditorPanel.jsx`, `src/utils/imageProcessor.js`
2. `/exam-kits` → `src/pages/ExamKitsPage.jsx`, `src/pages/PresetPage.jsx`, `src/components/PortalDirectory.jsx`, `src/components/ExamKitWorkspace.jsx`, `src/data/exams.js`, `src/data/verifiedRules.json`
3. `/pdf-compressor` → `src/pages/PdfToolsPage.jsx` / `src/pages/DocumentToolRoutePage.jsx`, `src/components/PdfCompressorTool.jsx`, `src/utils/pdfCompressorEngine.js`, `src/utils/pdfJsLoader.js`
4. `/image-to-pdf` → `src/pages/ImageToPdfPage.jsx`, `src/components/PdfTool.jsx`, `src/utils/pdfProcessor.js`
5. `/signature-cleaner` → `src/pages/SignatureCleanerPage.jsx`, `src/components/SignatureCleanerTool.jsx`, `src/utils/signatureCleaner.js`, `src/utils/workerBridge.js`, `src/workers/pixelWorker.js`
6. `/pdf-merger` → `src/pages/PdfMergerPage.jsx`, `src/components/PdfMergerTool.jsx`, `src/utils/pdfProcessor.js`
7. `/dpi-changer` → `src/pages/DpiChangerPage.jsx`, `src/components/DpiChangerTool.jsx`, `src/utils/jpegDpi.js`
8. `/batch-resizer` → `src/pages/BatchResizerPage.jsx`, `src/components/BatchResizerTool.jsx`, `src/utils/batchProcessor.js`
9. `/document-tools` → `src/pages/DocumentToolsPage.jsx`, `src/pages/DocumentToolRoutePage.jsx`, `src/data/documentTools.js` (`22` utilities)
10. `/ats-friendly-resume-builder` → `src/pages/StudentToolRoutePage.jsx`, `src/components/ResumeMakerTool.jsx`, `src/utils/resumeEngine.js`
