# Formzilo — 10-Tool Source Code & Functional Audit

**Audit Date:** 2026-12-11  
**Mode:** Read-Only Phase 1 Inspection  

---

## Classification Legend
- **Confirmed defect** — Verified bug or broken behavior in current source code.
- **Confirmed limitation** — Technical constraint verified in current implementation.
- **Improvement opportunity** — Missing enhancement requested in master prompt.
- **Already fixed** — Previously resolved in current working tree.
- **Requires external verification** — Needs human check against official docs or live device/browser.

---

## 1. Custom KB Resizer (`/custom-kb-resizer`)
- **Existing working behavior:** JPG/PNG/WebP/HEIC decoding, exact/max/aspect-ratio modes, binary-search KB compression, JFIF DPI patching, EXIF stripping, ObjectURL cleanup.
- **Confirmed defect:** `src/components/CustomCompressor.jsx` (lines 102–140) lacks `dark:` utility classes on its settings card, heading, preset pills, and numeric inputs.
- **Confirmed limitation:** `src/components/ImageEditorPanel.jsx` (lines 309–325) runs `processImageToTargetJpg` synchronously on the main thread using a single `processing` boolean, risking UI jank on 12–20 MP images on low-end mobile devices.
- **Improvement opportunity:** Parse URL deep-link query params (`width`, `height`, `minKB`, `maxKB`, `dpi`, `format`) in `CustomKbResizerPage.jsx` / `CustomCompressor.jsx`; add staged progress labels (Validating → Preparing → Resizing → Compressing → Verifying → Ready), large-image memory warning, and explicit HEIC fallback route link.

## 2. Exam Kits (`/exam-kits`, `PresetPage.jsx`)
- **Existing working behavior:** 27 exam presets, neutral verification badges (`RuleVerificationBadge`), official source links, `notificationYear`, combined ZIP download (`ExamKitWorkspace.jsx`).
- **Confirmed defect:** `src/pages/ExamKitsPage.jsx` (lines 14–22) lacks `dark:` utility classes on its header card and text.
- **Requires external verification:** All `225` rules in `src/data/verifiedRules.json` are currently `unverified` (`check:rules` passes with `0` errors) and require manual confirmation against official notification PDFs via `npm run verify:rule`.
- **Improvement opportunity:** Add "Open in Custom KB Resizer" deep-link buttons on preset slots and field-level selection in the "Report outdated specification" form (`ToolPageLayout.jsx`).

## 3. PDF Compressor (`/pdf-compressor`)
- **Already fixed:** `public/_headers` CSP (`worker-src 'self' blob:`, `connect-src 'self' data: blob:`) and `src/utils/pdfJsLoader.js` (`?url` worker bundling).
- **Confirmed limitation:** `renderPagesAsCanvases` (`src/utils/pdfCompressorEngine.js:149-176`) retains all rendered page `<canvas>` objects in memory across the quality binary-search loop, which can spike memory on large multi-page PDFs on mobile.
- **Improvement opportunity:** Add post-compression verification (reopen generated PDF via `pdf-lib` to confirm page count/dimensions/size), side-by-side page quality preview with cancel-before-download, and a clickable `<Link to="/unlock-pdf">` when an encrypted PDF is detected.

## 4. Image to PDF (`/image-to-pdf`)
- **Already fixed:** `decodeCertificateImage` (`src/utils/pdfProcessor.js:72-78`) now supports `jpeg`, `png`, `webp`, `bmp`, and `gif`.
- **Confirmed defect:** `src/components/PdfTool.jsx` lines `173` and `705` still export files named `examsnap-certificates-...pdf` and `examsnap-${orgResult.mode}-...` instead of `formzilo-...`.
- **Improvement opportunity:** Add visual page-placement preview (showing A4/Letter/Fit margins and orientation before export), High/Balanced/Compact quality presets, and per-page rotation in the Image-to-PDF tab.

## 5. Signature Background Cleaner (`/signature-cleaner`)
- **Existing working behavior:** Before/after split view, strength/contrast/ink-preservation/threshold sliders, white JPG & transparent PNG output, undo/reset, Web Worker offload (`cleanSignatureAsync`).
- **Improvement opportunity:** Surface a dynamic faint-ink loss warning when `strength`/`threshold` + `inkPreservation` risk erasing thin strokes; add manual crop adjustment/restore after `autoCrop`; add multi-signature batch queue + ZIP export.

## 6. PDF Merger (`/pdf-merger`)
- **Existing working behavior:** Multi-PDF upload, drag-to-reorder + Up/Down buttons, total pages & combined input size.
- **Confirmed defect:** `src/components/PdfMergerTool.jsx:122` downloads `examsnap-merged.pdf` instead of `formzilo-merged.pdf`.
- **Improvement opportunity:** Add per-file page range selection & rotation before merge, clickable `<Link to="/unlock-pdf">` on encrypted PDF errors, and post-merge `pdf-lib` page-count/integrity verification.

## 7. DPI Changer (`/dpi-changer`)
- **Existing working behavior:** Lossless JPEG `APP0` X/Y DPI patching (`patchJpegDpi`), byte-level verification (`readJpegDpiMetadata`), preserves unrelated markers.
- **Confirmed limitation:** Non-JPEG inputs (PNG/WebP/HEIC) are re-encoded to JPEG before JFIF patching (`DpiChangerTool.jsx:71-95`); native PNG `pHYs` chunk patching is not implemented.
- **Improvement opportunity:** Implement lossless PNG `pHYs` physical pixel dimension chunk patching (or clearly document JPEG-only lossless behavior) and add multi-file batch DPI processing + ZIP download.

## 8. Batch Resizer (`/batch-resizer`)
- **Existing working behavior:** Sequential memory-safe processing (`runBatchResize`), per-file error isolation, individual & ZIP downloads, ObjectURL cleanup, `AbortController` cancel.
- **Improvement opportunity:** Add optional per-file overrides (dimensions, KB limits, format) alongside global defaults, a "Reset Saved Settings" button, and clearer current-file + success/failed/cancelled counters.

## 9. Document Tools (`/document-tools`)
- **Existing working behavior:** Verified `22` utilities in `src/data/documentTools.js` with category filters (`all`, `pdf`, `word`, `excel`, `ocr`, `text`), `WordToPdfTool` HTML preview sanitized (`sanitizeHtmlPreview`).
- **Improvement opportunity:** Add a guided "What would you like to do?" task selector and keyword search bar at the top of `DocumentToolsPage.jsx`, plus explicit OCR language accuracy caveats (EN/TA/HI) and Word-to-PDF layout limitation notices.

## 10. ATS-Friendly Resume Builder (`/ats-friendly-resume-builder`)
- **Existing working behavior:** 5 single-column templates, Completeness Score, One-Page Fit indicator, Cover Letter templates, JSON backup, PDF & DOCX export, local persistence (`examsnap.resumes.v1`).
- **Improvement opportunity:** Add **"Test ATS Readability"** (re-extracting text from the generated PDF via `pdfjs-dist` to display reading-order text and detect missing/broken text) and a 100% browser-local **Job Description Keyword Analyzer** (never auto-fabricating skills), plus an explicit local-save notice/toggle.

---

## Cross-Cutting Risks (AdSense, SEO, Privacy, Security)
- **AdSense & SEO:** `AdSlot` remains dormant (`VITE_ADSENSE_CLIENT` empty), consent gating (`ConsentBanner`) and `robots.txt`/`sitemap.xml` (176 URLs) are intact. Ensure no ad slots are added near new controls or previews.
- **Privacy & Security:** All 10 tools execute 100% client-side with zero file uploads. Remaining minor cleanup: old `examsnap-*` download filenames in `PdfTool.jsx` and `PdfMergerTool.jsx` (keep `examsnap.*` `localStorage` keys intact for user data continuity).
- **Performance:** Large-image main-thread binary search (Tool 1) and multi-page canvas retention in Strong PDF compression (Tool 3) are the highest-priority mobile optimization targets.
