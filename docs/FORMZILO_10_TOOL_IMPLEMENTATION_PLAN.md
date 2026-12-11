# Formzilo — 10-Tool Phased Implementation Plan

**Created:** 2026-12-11 (Phase 1 Read-Only Audit Complete — Awaiting User Approval Before Code Edits)

---

## Prioritized Implementation Phases

### Phase 2 — Critical Correctness, Branding & Dark Mode Fixes
1. Fix `examsnap-*` download filenames in `src/components/PdfTool.jsx` (`173`, `705`) and `src/components/PdfMergerTool.jsx` (`122`) to `formzilo-*`.
2. Fix missing `dark:` classes in `src/components/CustomCompressor.jsx` and `src/pages/ExamKitsPage.jsx`.
3. Add clickable `<Link to="/unlock-pdf">` guidance when encrypted/password-protected PDFs are detected in `PdfCompressorTool.jsx` and `PdfMergerTool.jsx`.
4. Add post-operation `pdf-lib` verification (re-open generated PDF to confirm page count, dimensions, and non-zero readability) in `PdfCompressorTool.jsx` and `PdfMergerTool.jsx`.

### Phase 3 — Mobile Performance & Memory Optimization
1. **PDF Compressor (`src/utils/pdfCompressorEngine.js`):** Stream/dispose canvases cleanly and avoid retaining full-resolution page buffers unnecessarily during scale iterations.
2. **Custom KB Resizer (`src/components/ImageEditorPanel.jsx`):** Add staged progress labels (Validating → Preparing → Resizing → Compressing → Verifying → Ready), large-image memory warning (>10 MP / >5 MB), and explicit HEIC fallback link (`/heic-to-jpg`) when browser decoding fails. Offload heavy pixel work to Web Worker / `OffscreenCanvas` where feature-detected, with safe main-thread fallback.

### Phase 4 — Workflow & Usability Enhancements (COMPLETED)
1. **Custom KB Resizer + Exam Kits:** Implemented URL query parameter support (`?width=...&height=...&minKB=...&maxKB=...&dpi=...&format=...`) via `src/utils/customPresetQuery.js`, wired into `CustomCompressor.jsx` with a "Copy Preset URL" button and deep-link `<Link>` from `ExamKitWorkspace.jsx`.
2. **Image to PDF (`src/components/PdfTool.jsx` + `src/utils/pdfProcessor.js`):** Added Quality Presets (`High Quality (500 KB)`, `Balanced (200 KB)`, `Compact (100 KB)`), per-page 90° rotation, and a visual **Page Layout Preview** (A4 / Letter / Fit + margin placement).
3. **Signature Cleaner (`src/components/SignatureCleanerTool.jsx`):** Added `cropPadding` (`2..40` px) manual adjustment slider when `autoCrop` is enabled, plus a dynamic faint-ink risk warning when aggressive background removal is combined with low ink preservation.
4. **PDF Merger (`src/components/PdfMergerTool.jsx` + `src/utils/pdfProcessor.js`):** Added per-file `Pages:` range selection (`parsePageRangeSpec`), combined input size readout, conservative estimated output (`~95%` of combined input), and dark mode pill styling.
5. **DPI Changer (`src/utils/pngDpi.js` + `src/components/DpiChangerTool.jsx`):** Implemented lossless PNG `pHYs` chunk reading and CRC32 patching (`readPngDpiMetadata`, `patchPngDpi`) alongside existing lossless JPEG `APP0` patching, preserving dimensions and quality.
6. **Batch Resizer (`src/utils/batchProcessor.js` + `src/components/BatchResizerTool.jsx`):** Added optional per-file `override` (`widthPx`, `heightPx`, `maxKB`) controls, `"Reset Saved Settings"` button, and preserved error isolation.
7. **Document Tools (`/document-tools`, `src/pages/DocumentToolsPage.jsx`):** Added `"What would you like to do?"` guided task selector, live keyword filter, and honest OCR / Word-to-PDF accuracy transparency note.
8. **Resume Builder (`src/utils/resumeEngine.js` + `src/components/ResumeMakerTool.jsx`):** Added local `analyzeJdKeywords` and `testResumeAtsReadability` (`pdfjs-dist` reading-order extraction on generated PDF) plus DOCX rendering variance disclosure.

### Phase 5 & 6 — Regression, AdSense/SEO Verification & Final Reports
1. Run `npm test`, `npm run build`, `npm run check:rules`, `npm run check:content`.
2. Add targeted unit/integration tests for every new fix and enhancement.
3. Produce `docs/FORMZILO_10_TOOL_CHANGELOG.md`, `docs/FORMZILO_10_TOOL_TEST_REPORT.md`, `docs/FORMZILO_10_TOOL_SECURITY_REPORT.md`, `docs/FORMZILO_10_TOOL_PERFORMANCE_REPORT.md`, and `docs/FORMZILO_ADSENSE_REGRESSION_REPORT.md`.
