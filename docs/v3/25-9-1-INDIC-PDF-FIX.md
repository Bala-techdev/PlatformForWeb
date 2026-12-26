# Level 25.9.1 — P1 `T066` Indic Word-to-PDF Corruption Fix

**Branch:** `formzilo-v2-premium-indigo` (base commit `a037d37`)
**Scope:** `T066` Tamil and Hindi Word-to-PDF rendering corruption only. No unrelated tool redesigns, no merge, no push, no deployment.

## 1. Root Cause

Two defects combined to produce corrupted Tamil and Hindi PDFs in `src/utils/wordToPdf.js` and `src/components/WordToPdfTool.jsx`:

1. **WinAnsi-only standard Type-1 fonts:** `renderBlocksToJsPdf` used jsPDF built-in fonts (`Helvetica`, `Times`, `Courier`), which only encode WinAnsi/Latin-1. Tamil (`U+0B80–U+0BFF`), Devanagari (`U+0900–U+097F`), and `₹` (`U+20B9`) have no WinAnsi glyphs, so jsPDF silently emitted garbled Latin bytes (for example `தமிழ்` → `¤®¿´Í`, `हिन्दी` → `9?(M&@`, and `₹250` → `¹250`).
2. **No OpenType GSUB/GPOS shaping:** Embedding a raw TTF into jsPDF alone does not perform Indic shaping (Tamil split/reordered vowel signs such as `கொ`, `கோ`, `கௌ`, `கெ`, `கே`, `கை`, `்`, and Devanagari conjuncts, half-forms, reph `र्`, and matras such as `प्रि`, `विद्यार्थी`, `राष्ट्रीय`, `क्ष`, `त्र`, `ज्ञ`, `श्र`).
3. **Unconditional UI claim:** `WordToPdfTool.jsx` always labeled exported PDFs as `Selectable text` without detecting non-WinAnsi scripts or warning users.

A secondary defect was caught during multi-page visual verification: Mammoth stores hard page breaks (`<w:br w:type="page"/>`) inside `paragraph -> run -> break`, so checking only direct paragraph children missed explicit Word page breaks. `splitParagraphOnPageBreaks` now splits inside `run.children` as well.

## 2. Architecture and Changes

Because no HarfBuzz/OpenType shaper + ToUnicode subsetter is present in the client bundle, Tamil, Devanagari (Hindi), and `₹` documents use a **100% browser-local visual fidelity fallback** powered by the browser's native text shaper (HarfBuzz/CoreText via Canvas 2D) and **lazy-loaded, self-hosted SIL OFL 1.1 Noto Sans fonts**. English/Latin-only documents remain on the fast selectable vector-text jsPDF path with zero `/fonts/` requests.

| File | Change |
| --- | --- |
| `public/fonts/indic/NotoSansTamil-Regular.ttf` (71 KB) | Bundled SIL OFL 1.1 Tamil regular font (copied from `/usr/share/fonts/truetype/noto/`). |
| `public/fonts/indic/NotoSansTamil-Bold.ttf` (74 KB) | Bundled SIL OFL 1.1 Tamil bold font. |
| `public/fonts/indic/NotoSansDevanagari-Regular.ttf` (224 KB) | Bundled SIL OFL 1.1 Devanagari regular font. |
| `public/fonts/indic/NotoSansDevanagari-Bold.ttf` (233 KB) | Bundled SIL OFL 1.1 Devanagari bold font. |
| `public/fonts/indic/OFL.txt` (5.1 KB) | Upstream Noto copyright and SIL Open Font License 1.1 text (`fonts-noto-core`). |
| `public/_headers` | Added `Cache-Control: public, max-age=31536000, immutable` for `/fonts/*`. Existing CSP (`font-src 'self' data:`) is preserved unchanged. |
| `src/utils/wordToPdf.js` | Added `analyzeTextScripts`, `INDIC_VISUAL_FALLBACK_LIMITATION`, script-specific `FontFace` lazy loading (`unicodeRange`-scoped so Latin stays on native sans/serif/mono), `renderBlocksToVisualIndicPdf` (2.5× / 180 DPI Canvas 2D, `Intl.Segmenter` grapheme-safe wrapping, taller Indic line height, baseline offset metrics, headings, bullets, tables, inline images, alignment/justify, explicit DOCX page breaks, PNG for text pages and JPEG for photo pages, canvas bitmap cleanup), `UNSUPPORTED_SCRIPT` blocking for 18 non-bundled scripts (Telugu, Bengali, Gujarati, Gurmukhi, Odia, Kannada, Malayalam, Sinhala, Arabic, Hebrew, Thai, Lao, Myanmar, Khmer, Cyrillic, Greek, CJK, Hangul), honest errors when `FontFace`/Canvas/fonts are unavailable, `shouldCancel` support, and metadata (`renderMode`, `selectableText`, `detectedScripts`, `limitations`). Preserved `sanitizeHtmlPreview` security hardening and `convertPlainTextToPdf`'s `Uint8Array` return type. |
| `src/components/WordToPdfTool.jsx` | Updated drop-zone hint and progress text; passed `shouldCancel`; replaced unconditional `Selectable text` label with `Visual pages (non-selectable)` when `renderMode === 'visual-fallback'`; added `role="note"` disclosure detailing detected scripts, local Noto font rendering, and searchability/screen-reader limitations; suppressed cancellation errors cleanly. |
| `src/components/WordFormatterTool.jsx` | Surfaced the same honest `role="note"` visual-fallback disclosure when exporting Tamil/Hindi PDFs from `WordFormatterTool`. |
| `src/tests/level25-9-1-indic-pdf.test.jsx` | Added 6 unit/regression tests covering script detection, English selectable vector preservation + 2-page break count (`pdf-lib`), `INDIC_BROWSER_REQUIRED` refusal when `FontFace` is absent, `UNSUPPORTED_SCRIPT` refusal (Telugu), mocked visual-fallback font loading + disclosures + 2-page break count, cancellation, and `sanitizeHtmlPreview`. |

Font assets stay off `CORE_SHELL_URLS` in `public/sw.js` so initial install stays lean; the service worker's same-origin GET handler caches fetched font files locally on first Indic use for offline repeat use.

## 3. Reproduction and Verification Evidence

All browser checks ran against the production `dist/` build served locally over HTTP with the exact `Content-Security-Policy` header from `public/_headers`, using headless Chromium (`/tmp/chromium`) and synthetic `.docx` fixtures generated with the repo's `docx` package. Output PDFs were inspected independently with `pdfinfo`, `pdffonts`, `pdftotext`, and `pdftoppm -png -r 150`, and every rendered PNG page was visually inspected.

### Before (unmodified `a037d37`)

| Fixture | Outcome | Pages | Bytes | `pdftotext` / Visual Inspection |
| --- | --- | ---: | ---: | --- |
| `en-only.docx` | Exported (`Selectable text`) | 1 | 3,504 | Clean selectable English text, bullets, and table. |
| `indic-core.docx` | Exported (`Selectable text`) | 1 | 4,176 | **Corrupted:** `Alpha1 ¤®¿´Í 9?(M&@`, `Fee: ¹250`, garbled Tamil & Hindi headings, bullets, and table cells; WinAnsi-only Helvetica/Times/Courier reported by `pdffonts`. |

### After (final `dist/` build)

| Fixture | Build Pass | Outcome | Pages | Bytes | `/fonts/` Requests | External Requests / Console Errors | UI Label & Visual Inspection (`pdftoppm` 150 DPI) |
| --- | --- | --- | ---: | ---: | --- | --- | --- |
| `en-only.docx` | `after` + `after2` | Exported (`vector-text`) | 1 | 3,505 | `[]` | 0 / 0 | `6 content blocks • Selectable text`; `pdftotext` extracted all English paragraphs, bullets (`*`), and table cells cleanly. |
| `indic-core.docx` | `after` + `after2` | Exported (`visual-fallback`) | 1 | 172,632 | TA Reg/Bold + HI Reg/Bold | 0 / 0 | `12 content blocks • Visual pages (non-selectable)` + `role="note"` limitation box; `pdftotext` empty (expected for rasterized visual pages). Visually confirmed sharp shaping for `Alpha1 தமிழ் हिन्दी`, `தமிழ் மொழி`, `வணக்கம் உலகம்`, `தமிழ்நாடு அரசு`, `हिन्दी भाषा`, `नमस्ते भारत`, `क्ष त्र ज्ञ श्र`, `प्रि`, `र्क`, `र्द`, `विद्यार्थी`, `प्रशिक्षण`, `राष्ट्रीय`, `கொ கோ கௌ கெ கே கை ணா ணீ ழூ ற்ற ன்ற`, `₹250`, bullets, and table borders/headers. |
| `indic-multipage.docx` | `after` → `after2` | Exported (`visual-fallback`) | 3 → **4** | 1,395,563 → 1,410,554 | TA Reg/Bold + HI Reg/Bold | 0 / 0 | `after` caught missing `run -> break` page break at bottom of p. 3. After fix (`after2`), `32 content blocks • Visual pages (non-selectable)`, 4 pages: long Tamil/Hindi paragraphs wrap cleanly across pages 1–3 with zero clipping, and `Page Break Verification — தமிழ்நாடு அரசு / नमस्ते भारत` + `₹1,234.50 • 2026-12-26.` starts at the top of page 4. |
| `tamil-only.docx` | `after` | Exported (`visual-fallback`) | 1 | 32,743 | TA Reg/Bold only | 0 / 0 | `2 content blocks • Visual pages (non-selectable)` + `Visual fidelity export used (Tamil)`. Crisp `தமிழ்நாடு அரசு` and `தமிழ் மொழி — வணக்கம் உலகம்.` |
| `hindi-only.docx` | `after` | Exported (`visual-fallback`) | 1 | 26,712 | HI Reg/Bold only | 0 / 0 | `2 content blocks • Visual pages (non-selectable)` + `Visual fidelity export used (Devanagari (Hindi))`. Crisp `हिन्दी भाषा` and `नमस्ते भारत। विद्यार्थी एवं प्रशासन।` |
| `telugu-unsupported.docx` | `after` | Blocked (`role="alert"`) | — | 0 | `[]` | 0 / 0 | Export stopped with honest message naming Telugu and recommending Word, Google Docs, or LibreOffice Print → Save as PDF. No PDF downloaded. |

Note: `tamil-only.docx`, `hindi-only.docx`, and `telugu-unsupported.docx` were verified in pass `after` before the `splitParagraphOnPageBreaks` refinement; `indic-multipage.docx`, `indic-core.docx`, and `en-only.docx` were re-verified in pass `after2` on the final build. Those three single-page fixtures contain no page breaks and share the unchanged code path.

## 4. Automated Verification Results

- `npm test -- --maxWorkers=3 --minWorkers=1`: **61/61 test files, 324/324 tests passed** (includes new `src/tests/level25-9-1-indic-pdf.test.jsx` and existing `src/tests/level24-production-hardening.test.jsx`).
- `npm run build`: **PASSED** (591 prerendered HTML routes, 116 indexable canonical sitemap URLs).
- `npm run lint`: **PASSED** (`check:rules`: 231 rules across 29 exams, 0 verified / 0 needs-recheck / 231 unverified; `check:content`: 591 HTML files).
- `npm run qa`: **10/10 PASS** (116 indexable URLs, 116 sitemap URLs).
- `npm run check:parity`: **PASS** (171 registered, 26 exceptions, 591 HTML routes).
- `npm run check:links`: **PASS** (0 broken, 0 redirect sources, 0 chains, 0 orphans).
- `npm run check:schema`: **PASS** (1,548 JSON-LD blocks).
- `npm run check:sitemap`: **PASS** (116 URLs).
- `npm run check:duplicates`: **PASS** (0 duplicate titles/descriptions/H1s/shingles ≥70%).
- `npm run check:placeholders`: **PASS** (0 issues).

## 5. Remaining Limitations & Open Items

- **Non-selectable Indic output (disclosed):** Tamil, Hindi, and `₹` PDF pages are 180 DPI visual images (`pdftotext` returns empty). They cannot be text-selected, copied, searched (`Ctrl+F`), or read directly by screen readers without OCR. Keep the source `.docx` for accessible editing or screen-reader access.
- **File size for multi-page Indic PDFs:** Lossless PNG pages preserve crisp vowel signs and conjuncts at ~173 KB for a dense 1-page doc and ~1.41 MB for a 4-page dense mixed doc (compared to ~3.5 KB for vector English).
- **Non-bundled scripts:** 18 other scripts (e.g., Telugu, Bengali, Kannada, Malayalam, Gujarati, Arabic, CJK) are intentionally blocked with an honest error to prevent corrupted/tofu output.
- **Font availability offline:** First Indic conversion requires fetching `/fonts/indic/*.ttf` from the site origin once so the service worker can cache them. If unavailable offline, conversion fails with an honest retry error.
- **Cross-browser / device checks:** Verified in headless Chromium on Linux only; Firefox, Safari/WebKit, mobile browsers, and real assistive technologies remain untested here.
- **Synthetic italic & layout fidelity:** Noto Sans Tamil/Devanagari have Regular (400) and Bold (700) weights bundled; italics rely on browser synthesis. Complex Word features (floating text boxes, merged table cells, headers/footers, embedded equations) remain subject to Mammoth's HTML conversion limits.
- **Unrelated Level 25.9 findings remain open:** `F4` (0/231 exam rules authoritatively verified), `23A`/`F10` (SW `skipWaiting`), `F8` (a11y findings), `F9` (localization), `T069` (PDF table column boundaries), `13B`/`19B`/`19C`, `21B`/`21C`, and `25A` are unchanged by this task.

## 6. `T066` Status

**Locally fixed and verified for Tamil, Hindi (Devanagari), mixed English/Tamil/Hindi, and `₹` DOCX-to-PDF export** (via honestly disclosed, zero-upload visual-fidelity fallback using bundled SIL OFL Noto Sans fonts), with non-bundled scripts safely blocked instead of emitting corrupted bytes. Ready for independent Level 25.9 re-verification; recommend recording `T066` as locally resolved with the disclosed non-selectable visual-fallback limitation rather than claiming selectable Indic text.
