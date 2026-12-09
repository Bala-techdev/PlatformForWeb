# Formzilo Document Tools — Architecture, Libraries & Limitations

All Formzilo Document Tools run **100% client-side inside the user's browser** with zero server uploads. Heavy libraries are dynamically imported per tool/action so initial page loads remain lightweight on mobile networks.

## Installed Libraries & Versions

| Library | Version | Purpose |
| --- | --- | --- |
| `pdf-lib` | `^1.17.1` | Lossless PDF rewrite (Light compression), page numbers, watermarks, split/merge/rotate, PDF assembly |
| `pdfjs-dist` | `^6.5.438` | PDF page thumbnail rendering, Strong compression rasterization, text-coordinate extraction, PDF-to-JPG/PNG, password decryption |
| `mammoth` | `^1.13.1` | `.docx` to HTML/raw-text extraction in browser |
| `jspdf` | `^4.2.1` | Selectable vector-text PDF generation from parsed `.docx` blocks |
| `docx` | `^9.16.2` | `.docx` generation from extracted PDF text/OCR and plain-text formatting |
| `tesseract.js` | `^7.0.0` | Client-side OCR for scanned PDFs (`eng`, `tam`, `hin` cached locally after first fetch) |
| `xlsx` (SheetJS) | `^0.18.5` | `.xlsx` workbook parsing and export with auto-fitted column widths |
| `jszip` | `^3.10.1` | In-place `.docx` XML editing (`word/document.xml`) and batch `.zip` downloads |

## Per-Tool Quality & Device Limits

1. **PDF Compressor (`/pdf-compressor`, `/compress-pdf-to-200kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-50kb`)**
   - **Light Mode:** Preserves selectable vector text via `pdf-lib` structural rewrite (`useObjectStreams: true`, metadata stripping); typically saves 5%–35% on digital PDFs, cannot shrink camera scans to tiny KB targets.
   - **Strong Mode:** Renders pages via `pdfjs-dist` and runs adaptive binary search over JPEG quality (`0.22–0.92`) and scale (`1.5x` down to `0.56x`). **Tradeoff:** Rasterizes pages, making text unselectable. Tight targets like `50 KB` are only practical for 1-page simple documents; unreachable targets are reported honestly.
   - **Mobile limit:** Warn users above `50 MB`.

2. **Word to PDF (`/word-to-pdf`)**
   - Uses `mammoth` -> parsed HTML blocks -> `jsPDF` vector text + inline images so output text is selectable.
   - **Limitation:** Best for text documents, resumes, and letters. Floating text boxes, WordArt, merged-cell tables, and non-Latin custom fonts may reflow or require desktop Word/LibreOffice. Legacy `.doc` is not supported.

3. **PDF to Word (`/pdf-to-word`)**
   - Uses `pdfjs-dist` coordinate clustering for headings, paragraphs, lists, and simple tables.
   - **Scanned PDFs:** Detects minimal/zero text layer and offers `tesseract.js` OCR (`eng`, `tam`, `hin`, `eng+tam`, `eng+hin`) with Fast/Accurate toggle and editable preview before `.docx` export.
   - **Limitation:** Multi-column magazines, complex math equations, and low-contrast scans require manual cleanup in the editable preview.

4. **Messy Data to Spreadsheet (`/text-to-excel`, `/pdf-table-to-excel`, `/csv-cleaner`, `/remove-duplicates-excel`, `/excel-csv-merger`, `/csv-to-excel`, `/excel-to-csv`, `/split-sheet-by-column`)**
   - Virtualised preview grid keeps large tables responsive.
   - Normalizes Indian comma numbers (`1,00,000`) and `dd/mm/yyyy` dates, supports undo/redo, clean audit report, PDF coordinate table extraction with adjustable column X-boundaries, and SheetJS `.xlsx` / UTF-8 BOM `.csv` export.
   - **Limitation:** PDF table extraction requires selectable text (not image scans).

5. **Word Formatting & Alignment (`/word-document-formatter`, `/justify-text-online`, `/assignment-format-tool`)**
   - Edits `word/document.xml` in-place via `jszip` to preserve embedded images/media, falling back to `docx` regeneration for plain text.
   - Presets stored in `src/data/wordPresets.json`; user custom presets stored locally in `localStorage`.

6. **Quick Extras (`/pdf-to-jpg`, `/add-page-numbers-pdf`, `/watermark-pdf`, `/unlock-pdf`, `/word-counter`)**
   - `Unlock PDF` does not crack unknown passwords; users must supply the valid password for PDFs they own.
