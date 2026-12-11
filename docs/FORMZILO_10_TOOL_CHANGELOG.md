# Formzilo — 10-Tool Enhancement Changelog (Phase 4)

## Phase 4: Workflow & Usability Enhancements

### 1. Custom KB Resizer & Exam Kits
- **`src/utils/customPresetQuery.js`** (New): Added `parseCustomPresetQuery` and `buildCustomPresetQuery` supporting `width`, `height`, `minKB`, `maxKB`, `dpi`, and `format` (`JPG`/`PNG`) with numeric validation, bounds checking, and default fallbacks.
- **`src/components/CustomCompressor.jsx`** (Modified): Reads initial settings from `useLocation().search` via `parseCustomPresetQuery`, passes `dpi` and `outputFormat` into `ImageEditorPanel`, and adds a `"Copy Preset URL"` button.
- **`src/components/ExamKitWorkspace.jsx`** (Modified): Added `<Link>` deep link (`Open Slot in Custom Resizer`) using `buildCustomPresetQuery` so exam slot dimensions/KB targets open prefilled in Custom KB Resizer.

### 2. PDF Compressor, Image to PDF & PDF Merger
- **`src/utils/pdfProcessor.js`** (Modified): Added `parsePageRangeSpec` and optional `entry.pageRange` filtering in `mergePdfFiles`; added `rotationDeg = 0` support in `renderCertificateJpegBytes` and `buildCompressedCertificatePdf`.
- **`src/components/PdfMergerTool.jsx`** (Modified): Added per-file `Pages:` range input, combined input size readout, conservative estimated output (`~95%` of combined input), and dark mode pill classes.
- **`src/components/PdfTool.jsx`** (Modified): Added Quality Presets (`High Quality (500 KB)`, `Balanced (200 KB)`, `Compact (100 KB)`), per-page 90° rotation button, and a **Page Layout Preview** box showing A4 / Letter / Fit and margin placement.

### 3. Signature Cleaner, DPI Changer & Batch Resizer
- **`src/components/SignatureCleanerTool.jsx`** (Modified): Added `cropPadding` (`2..40` px) slider when `autoCrop` is active and a dynamic faint-ink risk warning when aggressive background removal (`strength >= 70` or `useCustomThreshold && threshold >= 210`) is paired with low `inkPreservation <= 55`.
- **`src/utils/pngDpi.js`** (New): Added pure-binary PNG `pHYs` chunk reader (`readPngDpiMetadata`) and lossless CRC32 chunk patcher (`patchPngDpi`) inserting `pHYs` before `IDAT`/`IEND`.
- **`src/components/DpiChangerTool.jsx`** (Modified): Preserves PNG inputs losslessly via `patchPngDpi` + `readPngDpiMetadata` instead of re-encoding to JPEG, while keeping JPEG `APP0` lossless patching.
- **`src/utils/batchProcessor.js` & `src/components/BatchResizerTool.jsx`** (Modified): Added optional `item.override` (`widthPx`, `heightPx`, `maxKB`) per queued file and `"Reset Saved Settings"` button while preserving error isolation.

### 4. Document Tools & Resume Builder
- **`src/pages/DocumentToolsPage.jsx`** (Modified): Added `"What would you like to do?"` guided task selector links, live keyword filter input, and an honest OCR / Word-to-PDF accuracy transparency note.
- **`src/utils/resumeEngine.js` & `src/components/ResumeMakerTool.jsx`** (Modified): Added `analyzeJdKeywords(resume, jdText)` for local keyword overlap analysis (without fabricating skills) and `testResumeAtsReadability(resume, options)` using `pdfjs-dist` to extract reading-order text from the generated PDF, plus UI panels and a DOCX rendering variance note.

### 5. Tests Added
- **`src/tests/phase4-usability.test.jsx`** (New): 6 tests covering URL deep-linking (`parseCustomPresetQuery`/`buildCustomPresetQuery`), `mergePdfFiles` `pageRange` filtering, lossless PNG `pHYs` patching, `runBatchResize` per-file overrides, `analyzeJdKeywords`, and `DocumentToolsPage` rendering/filtering.
