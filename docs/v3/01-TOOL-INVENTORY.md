# 01 · Inventory by entry point

## Level 8 PDF review

R132 · PDF Health Checker at `/pdf-health-checker` uses PdfHealthPage, PdfReview and pdfHealth.js. It opens local PDFs for inspection and never edits the input. See 08A and T132 in [07](07-REQUIREMENTS-TRACEABILITY.md). The registry now has 171 entries across the site, with 197 base paths and 591 localized HTML routes.

L02 update · 02A–C implemented and locally tested. See [08](08-IMPLEMENTATION-STATUS.md) for current evidence and limits. 02D remains open. Original findings below retain baseline context.

Read the route record together with its component, risk profile and requirement in [07](07-REQUIREMENTS-TRACEABILITY.md). This joins the evidence without repeating a full engine audit per preset. Paths resolve at https://formzilo.in. Labels and promises are registry copy, not endorsements. IDs freeze this snapshot. Match by route on future refreshes.

## Level 7 image review

The evidence codes below describe the frozen audit. The following review supersedes the image-tool test leads for L07. See [implementation status](08-IMPLEMENTATION-STATUS.md) for limits.

| Routes | Current coverage |
|---|---|
| R004, R005, R096, R019 | Custom KB, name/date strip, TNPSC signature and Preset Builder share ImageEditorPanel. Decoded size, quality alternatives, strip fit and configuration sharing tested. |
| R006–R008, R011 | Thumb and signature cleaning, photo/signature joiner and background replacement. Ink loss is advisory. Browser tests use synthetic patterns only. |
| R009, R010, R012 | Sheet grid, estimated costs, PNG/JPEG print density, opt-in re-encoding and strict batch ZIP checked. |
| R087–R092 | HEIC, WebP, PNG, JPG, image-to-WebP and BMP routes exercised individually with downloaded bytes. |
| R119, R020, R034–R062 | Photo checker, directory and all kit definitions reviewed through shared slot handling. SSC photo gate and signature availability tested. The multi-export selector is limited to five example configurations. |
| R001, R131 | Flow and Smart Fix use the shared target encoder. Existing browser suites rerun. |
| R013–R015, R063–R065, R079, R093–R095, R121–R125 | Image/PDF boundaries, scanner, signing and OCR retain their dedicated engines and later-level coverage. Scanner handoff regression tested. |
| R084–R086, R098, R120 | Resume image fields, QR output and validator guidance are adjacent uses, outside the image editor. No change to these flows. |

## Level 5 addition

R131 adds Smart Fix after the frozen L00 inventory. At L05 the registry had 170 entries (120 outside Learn), with 196 base paths and 588 generated HTML routes. The original counts below describe the audit baseline.

## Count reconciliation

`src/data/featureRegistry.js` gives 169 distinct routes. Excluding Learn gives 119 exactly. Those comprise **115 task destinations and four directories** (documents, student tools, exams, calculators). The 115 include 29 exam configurations, shared converters, targeted PDF defaults, two multi-tool workspaces and tracker/reference experiences. They are not 115 independent engines. The 50 Learn entries are 39 articles plus 11 other destinations. All 169 have HTML. Search covers registry rows, not every URL or sub-action.

**Evidence** · 3 W = selected workflow observed (JPG, TNPSC preview, age PDF). 9 B = reproduced broken behavior on that path, including successful recovery or alternative actions. 22 P = partial task specialization or sibling sharing a confirmed defect. 81 U = concrete source and initial render, full workflow unverified. 4 H = directories inspected. No entire registry destination confirmed placeholder-only. No tool certified across every advertised capability. Status takes precedence over isolated successes. See [05](05-QUALITY-BASELINE.md) for fixtures.

**Tests** · Names resolve to `src/tests/<name>.test.js[x]`. Up to two literal path references, or ~ for a possible component/module reference. R means registry metadata coverage only found by this heuristic. All rows also have feature-registry checks and the fresh 360px browser sweep. Test mentions do not establish output correctness. Defect — means no specific defect established, retain the listed test gap. Issue codes refer to 07. Same component identifies content or task overlap, even across categories.

**Formats** · I means ordinary photo input (typically JPEG/PNG/WebP and HEIC/HEIF where enabled). Rows describe principal paths. For the exact observed picker filters see the input appendix. Engine names and source paths are below. S = in sitemap, N = self-canonical noindex, A = noindex alternate. Locale variants inherit the task assessment only, see 03 for robots.

**Important exceptions** · W on TNPSC refers to a generated example only. Live camera access was disabled in the 07A header test. English OCR passed in plain preview but failed with the generated headers. Tamil and Hindi share that worker risk. The generic spreadsheet landing controls cover more modes than the incoming task selects. Text cleanup actions are present, but only the character mode gets a distinct highlighted statistic. These are 02D entry gaps, not missing engines. P on exam-photo-checker, localized typing and other converters flags shared code paths rather than independent reproductions. The 50 KB PDF sample download succeeded despite the batch issue on the base compressor.

## Cross-cutting review per profile

|Key|Mobile|Accessibility|Privacy|Performance|
|---|---|---|---|---|
|I|Camera, pinch and narrow crops|Keyboard crop and textual checks|Portraits, signatures, thumb data, shared devices|Decoded pixels, retained previews|
|F|Page strip and native downloads|Page order without drag, progress and errors|Documents in memory, drawn signature exception, OCR CDN|Canvas pages, ZIP buffers, WASM|
|D|Wide tables and long lines|Grid focus, header labels, errors|Pasted datasets and code stay local in checked paths|Undo snapshots, regex, parse loops|
|S|Soft keyboards, dates, restore|Field groups and live totals|Drafts or settings may persist, inspect share links|Restore mismatches, PDF generation|
|T|IME, timer or scanning|No color-only feedback, keyboard and timing|Text, QR secrets, typing history|Long text, redraw and clocks|
|N|Filter wrapping|Focus and descriptive links|Local usage history|Registry loading|

## Image Tools

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R001 · L06 local pipeline checks passed | [Formzilo Flow — File Workspace](https://formzilo.in/flow) `/flow` | Drop, process, transform, and batch-export images and PDFs locally in one workspace. | flow/FlowWorkspace · I+PDF → image/PDF/ZIP · detect,crop,convert,merge,extract,rotate,queue | flow-datalab, seo-completion | F/S | Pipelines, mixed queue, retry and transfer covered in flow-pipelines.spec.mjs | L06 |
| R010 · U | [JPEG DPI Changer (200 / 300 DPI)](https://formzilo.in/dpi-changer) `/dpi-changer` | Patch JFIF/EXIF DPI metadata to 200 or 300 DPI without losing pixel sharpness. | DpiChangerTool · I → JPEG/PNG · density-patch | phase5-launch | I/S | — Check pixel invariance after patch | L07 |
| R011 · U | [Photo Background Tools](https://formzilo.in/photo-background) `/photo-background` | Switch portrait backgrounds to clean white, light blue, or custom colors locally. | PhotoBackgroundTool · I → JPG/PNG · replace,transparent | ~phase3 | I/S | — Test edge halos | L07 |
| R012 · U | [Batch Image Resizer (ZIP)](https://formzilo.in/batch-resizer) `/batch-resizer` | Resize dozens of certificates or photos together and download one ZIP. | BatchResizerTool · images → JPG-ZIP · resize,queue | phase5-launch | I/S | — Test mid-batch recovery | L07 |
| R087 · P | [HEIC to JPG Converter](https://formzilo.in/heic-to-jpg) `/heic-to-jpg` | Decode iPhone HEIC/HEIF photos directly in your browser using lazy-loaded heic2any and export standard JPGs or a batch ZIP. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | assistant, phase3-performance | I/S | 02A Duplicate output names overwrite. Check codec | L07 |
| R088 · P | [WebP to JPG Converter](https://formzilo.in/webp-to-jpg) `/webp-to-jpg` | Turn downloaded .webp images into portal-accepted .jpg files locally with quality control, resize, and batch ZIP export. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | R | I/N | 02A Duplicate output names overwrite. Check codec | L07 |
| R089 · B | [PNG to JPG Converter](https://formzilo.in/png-to-jpg) `/png-to-jpg` | Flatten PNG transparency onto white or custom backgrounds and export compact JFIF JPGs locally in your browser. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | R | I/N | 02A Duplicate output names overwrite. Check codec | L07 |
| R090 · P | [JPG to PNG Converter](https://formzilo.in/jpg-to-png) `/jpg-to-png` | Export clean lossless PNG files from JPG images locally with optional resizing and batch ZIP packaging. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | R | I/N | 02A Duplicate output names overwrite. Check codec | L07 |
| R091 · P | [Image to WebP Converter](https://formzilo.in/image-to-webp) `/image-to-webp` | Shrink web images into modern WebP format locally with transparent alpha support, resize controls, and batch ZIP export. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | R | I/N | 02A Duplicate output names overwrite. Check codec | L07 |
| R092 · P | [BMP to JPG Converter](https://formzilo.in/bmp-to-jpg) `/bmp-to-jpg` | Turn oversized Windows BMP scans into lightweight JPGs locally with adjustable quality, resize, and batch ZIP download. | ImageConverterTool · raster → JPG/PNG/WebP/ZIP · canvas,quality,batch | R | I/N | 02A Duplicate output names overwrite. Check codec | L07 |

## Document Tools

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R131 · local checks passed | Formzilo Smart Fix `/smart-fix` | Compare explicit portal constraints with a local file | SmartFixPage · JPEG, PNG, WebP, PDF → checked copy · Flow and existing engines | smart-fix.test.js, smart-fix.spec.mjs | Mobile memory and manual review, noindex | Physical-device coverage pending | 05B |
| R002 · B | [Formzilo DataLab — Data & Dev Workspace](https://formzilo.in/datalab) `/datalab` | Clean CSV/TSV datasets, format/validate JSON, XML, YAML, SQL, test regex, and render local charts. | datalab/DataLabWorkspace · CSV/TSV/JSON/XML/YAML/SQL/text → tables/charts/code/ZIP · parse,transform,diff,validate | flow-datalab | D/N | 02A Split names collide. Bound regex execution | L15 |
| R016 · H | [Document Tools Hub](https://formzilo.in/document-tools) `/document-tools` | Browse 21 browser-local PDF, Word, Excel, and text formatting utilities. | @DocumentTools · filter → links · document-directory | document-tools, phase4-usability | N/S | — Verify count against catalog | L04 |
| R068 · U | [Messy Text to Excel](https://formzilo.in/text-to-excel) `/text-to-excel` | Auto-detect delimiters, clean Indian numbers (1,00,000) and dd/mm/yyyy dates, edit in a virtualised grid, and export styled .xlsx or .csv. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split | document-tools | D/N | — Check delimiter detection | L14 |
| R070 · P | [CSV Cleaner & Formatter](https://formzilo.in/csv-cleaner) `/csv-cleaner` | Upload .csv, .txt, or .xlsx files to trim whitespace, remove blank rows, standardize case, find & replace, and inspect a clean report. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split (generic entry) | ~document-tools | D/N | 02D Check blank row handling | L14 |
| R071 · P | [Remove Duplicates from Excel](https://formzilo.in/remove-duplicates-excel) `/remove-duplicates-excel` | Select one or more key columns to deduplicate large spreadsheets cleanly in your browser with undo/redo and clean audit counts. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split (generic entry) | ~document-tools | D/N | 02D Check key selection | L14 |
| R072 · U | [Excel & CSV Merger](https://formzilo.in/excel-csv-merger) `/excel-csv-merger` | Drop multiple CSV or XLSX files, align columns automatically, deduplicate if needed, and export one clean spreadsheet. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split | ~document-tools | D/N | — Check header alignment | L14 |
| R073 · P | [CSV to Excel Converter](https://formzilo.in/csv-to-excel) `/csv-to-excel` | Auto-detect delimiter and encoding quirks, preview data in a fast grid, and download clean .xlsx with auto-sized columns. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split (generic entry) | ~document-tools | D/N | 02D Check UTF-8 import | L14 |
| R074 · P | [Excel to CSV Converter](https://formzilo.in/excel-to-csv) `/excel-to-csv` | Pick a sheet from your .xlsx workbook, clean extra spaces or formatting if desired, and export standard UTF-8 CSV. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split (generic entry) | ~document-tools | D/N | 02D Check active sheet choice | L14 |
| R075 · B | [Split Sheet by Column Value](https://formzilo.in/split-sheet-by-column) `/split-sheet-by-column` | Choose any column to group rows into separate .xlsx or .csv files and download everything together in one ZIP archive. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split (generic entry) | ~document-tools | D/N | 02A Check colliding split keys | L14 |
| R076 · U | [Word Document Formatter](https://formzilo.in/word-document-formatter) `/word-document-formatter` | Edit DOCX XML directly in your browser to preserve images and structure while applying clean alignment, spacing, margins, and typography. | WordFormatterTool · DOCX/text → DOCX/PDF · XML-edit,format | document-tools | F/N | — Check embedded images | L14 |
| R077 · U | [Justify Text & DOCX Online](https://formzilo.in/justify-text-online) `/justify-text-online` | Instantly apply clean justified alignment, remove messy double spaces/blank lines, and export formatted .docx or .pdf. | WordFormatterTool · DOCX/text → DOCX/PDF · XML-edit,format | ~document-tools | F/N | — Check justification scope | L14 |
| R078 · U | [Assignment Format Tool](https://formzilo.in/assignment-format-tool) `/assignment-format-tool` | Pre-loaded with the Assignment / Thesis preset (Times New Roman 12pt, 1.5 spacing, justified, page numbers) plus editable custom presets. | WordFormatterTool · DOCX/text → DOCX/PDF · XML-edit,format | ~document-tools | F/N | — Check assignment margins | L14 |
| R083 · U | [Word Counter & Text Cleaner](https://formzilo.in/word-counter) `/word-counter` | Instant word/character/sentence counter with essay limits, reading time, extra-space cleanup, and case conversion. | WordCounterTool · text → stats/TXT · count,clean | document-tools | T/N | — Check compound words | L14 |
| R123 · B | [Image & Scanned PDF to Text (OCR)](https://formzilo.in/image-to-text) `/image-to-text` | Extract text from screenshots, book pages, and scanned PDFs locally in your browser; export as .txt or .docx. | OcrTool · image/PDF → text/TXT/DOCX · recognize,edit | hydration | F/N | 13B Worker import policy risk. Measure recognition errors | L13 |
| R124 · P | [Tamil OCR (Image to Tamil Text)](https://formzilo.in/tamil-ocr) `/tamil-ocr` | Pre-loaded with Tamil (tam) OCR language pack cached locally on your device for private Tamil text extraction. | OcrTool · image/PDF → text/TXT/DOCX · recognize,edit | R | F/N | 13B Worker import policy risk. Measure recognition errors | L13 |
| R125 · P | [Hindi OCR (Image to Hindi Text)](https://formzilo.in/hindi-ocr) `/hindi-ocr` | Extract editable Hindi Unicode text from scanned JPG, PNG, and PDF pages directly in your browser. Zero server uploads—the Devanagari OCR pack caches locally after first load. | OcrTool · image/PDF → text/TXT/DOCX · recognize,edit | international-seo | F/N | 13B Worker import policy risk. Measure recognition errors | L13 |

## Exam Photos & Signatures

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R004 · W | [Custom KB Resizer & JPG Converter](https://formzilo.in/custom-kb-resizer) `/custom-kb-resizer` | Resize any photo or signature to exact pixel bounds and target KB range locally. | CustomCompressor · I → JPG · crop,dimensions,KB | phase2-tools, phase2-url-hygiene | I/S | — Verify unreachable size guidance | L07 |
| R005 · U | [Photo with Name & Date Strip](https://formzilo.in/photo-name-date-strip) `/photo-name-date-strip` | Add a crisp white name and date-of-photo footer strip for exam uploads. | PhotoNameDateTool · I+text → JPG · strip,date,resize | phase5-launch | I/S | 19A FAQ fields empty. Check long names | L07 |
| R006 · U | [Thumb Impression Cleaner & Resizer](https://formzilo.in/thumb-impression-cleaner) `/thumb-impression-cleaner` | Clean ink smudge backgrounds and size thumb impressions for banking & govt exams. | ThumbCleanerTool · I → JPG · contrast,crop | phase5-launch | I/N | — Retain faint ridges | L07 |
| R007 · U | [Signature Background Cleaner](https://formzilo.in/signature-cleaner) `/signature-cleaner` | Whiten grey paper, boost ink contrast, and auto-crop handwritten signatures. | SignatureCleanerTool · I → PNG/JPG · ink,crop,threshold | phase5-launch | I/S | — Verify thin strokes | L07 |
| R008 · U | [Photo + Signature Joiner](https://formzilo.in/photo-signature-joiner) `/photo-signature-joiner` | Merge your passport photograph and signature into a single portal-ready JPG. | PhotoSignatureJoinerTool · two-images → JPG · horizontal/vertical | phase5-launch | I/S | — Confirm slot order on narrow phones | L07 |
| R009 · U | [Passport Photo Sheet Maker (A4 & 4x6)](https://formzilo.in/passport-photo-sheet) `/passport-photo-sheet` | Arrange multiple passport copies on 4x6 or A4 sheets with cut guides. | PhotoSheetMakerTool · portrait → PDF · A4/4×6-layout | phase5-launch | F/S | — Measure 100% print scale | L07 |
| R019 · U | [Custom Preset Builder](https://formzilo.in/preset-builder) `/preset-builder` | Create, save, import/export JSON, and share custom photo/signature presets. | PresetBuilderTool · dimensions/JSON → JSON/link · save,edit,preview | phase5-launch | S/N | — Reject invalid bounds | L09 |
| R096 · U | [TNPSC Signature Resizer (10–20 KB)](https://formzilo.in/tnpsc-signature-resizer) `/tnpsc-signature-resizer` | Pre-set for TNPSC OTR & Group exams signature dimensions (6.0 cm x 2.0 cm, 10–20 KB) with crisp JPG export. | CustomCompressor · signature → JPG · preset,KB | seo-completion | I/N | — Verify dimensions against current notice | L07 |
| R119 · B | [Smart Exam Photo Checker](https://formzilo.in/photo-checker) `/photo-checker` | Analyze blur, brightness, background uniformity, pixel dimensions, and KB size against Indian exam presets with zero server uploads. | PhotoCheckerTool · JPG/PNG/WebP → report · sample,contrast,framing,KB | ~phase3-tools | I/N | 02B Stale exam report and retained URL. Check handoff | L05 |
| R120 · P | [Government Exam Photo Validator Guide](https://formzilo.in/exam-photo-checker) `/exam-photo-checker` | Verify sharpness, light background, centered framing, and target KB range locally before uploading to government recruitment portals. | PhotoCheckerTool · JPG/PNG/WebP → report · sample,contrast,framing,KB | seo-completion | I/N | 02B Stale exam report and retained URL. Check handoff | L05 |

## PDF Tools

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R013 · U | [Image to PDF & KB Compressor](https://formzilo.in/image-to-pdf) `/image-to-pdf` | Combine JPG/PNG scans into A4 or Letter PDFs with margin and KB controls. | PdfTool · JPG/PNG → PDF · assemble,compress | phase5-launch | F/S | — Check landscape orientation | L08 |
| R014 · U | [PDF Tools (Split, Rotate, Delete, Compress)](https://formzilo.in/pdf-tools) `/pdf-tools` | All-in-one browser PDF workbench for splitting, rotating, deleting, and compressing. | PdfTool · images/PDF → PDF · assemble,split,rotate,delete | phase5-launch | F/N | — Check ranges and distinguish merger link | L08 |
| R015 · U | [PDF Merger (Drag-to-Reorder)](https://formzilo.in/pdf-merger) `/pdf-merger` | Combine multiple certificates and forms into one PDF with drag-to-reorder. | PdfMergerTool · PDFs → PDF · reorder,combine | document-tools, phase5-launch | F/S | — Confirm non-drag reordering | L08 |
| R063 · B | [PDF Compressor](https://formzilo.in/pdf-compressor) `/pdf-compressor` | Reduce PDF file size locally with Light (selectable text) or Strong (target-KB binary search) compression, per-page rotate/delete, and batch ZIP export. | PdfCompressorTool · PDFs → PDF/ZIP · light,strong,rotate,delete | document-tools, hydration | F/S | 02A Duplicate batch names overwrite. Check cap | L08 |
| R064 · P | [Compress PDF to 50 KB](https://formzilo.in/compress-pdf-to-50kb) `/compress-pdf-to-50kb` | Pre-set to 50 KB Strong target-KB compression inside your browser—ideal for strict 1-page declarations, fee receipts, and KYC uploads. | PdfCompressorTool · PDFs → PDF/ZIP · light,strong,rotate,delete 50KB | seo-completion | F/S | 02A Duplicate batch names overwrite. Check cap | L08 |
| R065 · P | [Compress PDF to 100 KB](https://formzilo.in/compress-pdf-to-100kb) `/compress-pdf-to-100kb` | Pre-set to 100 KB target-KB compression inside your browser—built for 1–2 page certificates, PAN/Aadhaar KYC, and scholarship forms. | PdfCompressorTool · PDFs → PDF/ZIP · light,strong,rotate,delete 100KB | phase5-tamil-pilot, seo-completion | F/S | 02A Duplicate batch names overwrite. Check cap | L08 |
| R066 · U | [Word to PDF Converter](https://formzilo.in/word-to-pdf) `/word-to-pdf` | Best for text documents, resumes, and formal letters. Produces selectable vector text PDFs locally using Mammoth + jsPDF. | WordToPdfTool · DOCX → PDF · Mammoth,jsPDF | document-tools | F/S | — Compare Indic glyphs and layout | L14 |
| R067 · U | [PDF to Word Converter](https://formzilo.in/pdf-to-word) `/pdf-to-word` | Rebuilds editable .docx files in your browser with coordinate clustering, editable text preview, and built-in English/Tamil/Hindi OCR for scanned PDFs. | PdfToWordTool · PDF → DOCX · text-clustering,OCR | document-tools, seo-completion | F/S | — Check columns and reading order | L14 |
| R069 · U | [PDF Table to Excel](https://formzilo.in/pdf-table-to-excel) `/pdf-table-to-excel` | Cluster PDF text coordinates into rows and columns, pick page ranges, adjust column splits, and export clean .xlsx. | SpreadsheetCleanerTool · text/CSV/XLSX/PDF → CSV/XLSX/ZIP · grid,undo,clean,split | ~document-tools | D/N | — Check page and column boundaries | L14 |
| R079 · U | [PDF to JPG / PNG](https://formzilo.in/pdf-to-jpg) `/pdf-to-jpg` | Convert multi-page PDFs into individual JPG or PNG images locally using pdf.js and export everything in a single ZIP. | PdfToImagesTool · PDF → JPG/PNG/ZIP · rasterize,ranges | ~document-tools | F/N | — Check partial failure cleanup | L08 |
| R080 · U | [Add Page Numbers to PDF](https://formzilo.in/add-page-numbers-pdf) `/add-page-numbers-pdf` | Add customizable page numbering (position, start number, format, font size) to multi-page PDFs locally with pdf-lib. | PdfPageNumbersTool · PDF → PDF · number,start,position | ~document-tools | F/N | — Check rotated margins | L08 |
| R081 · U | [Add Watermark to PDF](https://formzilo.in/watermark-pdf) `/watermark-pdf` | Add custom diagonal or centered text watermarks with adjustable opacity, size, and rotation completely inside your browser. | PdfWatermarkTool · PDF → PDF · text,opacity,angle | ~document-tools | F/S | — Check mixed page sizes | L08 |
| R082 · U | [Unlock PDF (Owner Password)](https://formzilo.in/unlock-pdf) `/unlock-pdf` | Enter the password of a PDF you legally own (such as bank statements or e-Aadhaar) to create an unlocked copy locally. | PdfUnlockTool · authorized-PDF → PDF · rewrite/raster-output | assistant | F/S | — Verify readability and disclose text loss | L08 |
| R093 · P | [Compress Aadhaar PDF](https://formzilo.in/compress-aadhaar-pdf) `/compress-aadhaar-pdf` | Pre-set to 200 KB for KYC & portal uploads. Your Aadhaar never leaves your device; verify exact KB rules in your official portal notice. | PdfCompressorTool · PDFs → PDF/ZIP · 200KB-default,rotate,delete | student-tools | F/S | 02A Duplicate names overwrite. Check legibility | L08 |
| R094 · P | [Compress PAN Card PDF](https://formzilo.in/compress-pan-card-pdf) `/compress-pan-card-pdf` | Shrink PAN PDFs locally with Strong target-KB search or Light lossless rewrite. Always verify portal size limits in the official notice. | PdfCompressorTool · PDFs → PDF/ZIP · 200KB-default,rotate,delete | ~document-tools | F/S | 02A Duplicate names overwrite. Check legibility | L08 |
| R095 · P | [Compress Marksheet PDF](https://formzilo.in/compress-marksheet-pdf) `/compress-marksheet-pdf` | Pre-set to 200 KB for college counselling and scholarship uploads. Rotate sideways scans or delete blank pages before compressing. | PdfCompressorTool · PDFs → PDF/ZIP · 200KB-default,rotate,delete | ~document-tools | F/N | 02A Duplicate names overwrite. Check legibility | L08 |
| R121 · B | [Sign PDF Online (Local)](https://formzilo.in/sign-pdf) `/sign-pdf` | Draw, type, or upload a signature, place it accurately on any PDF page, add a date stamp, and download privately. | SignPdfTool · PDF+ink → PDF · draw,type,place | ~document-tools | F/N | 21A Confirm coordinate fidelity and visual-only scope | L08 |
| R122 · U | [Browser Document Scanner](https://formzilo.in/document-scanner) `/document-scanner` | Turn phone photos of marksheets and certificates into clean, enhanced multi-page PDFs without watermarks or cloud uploads. | DocumentScannerTool · camera/images → PDF · enhance,order | feature-registry | F/S | — Check perspective and page order | L08 |

## Student Tools

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R017 · H | [Student & Everyday Tools Hub](https://formzilo.in/student-tools) `/student-tools` | Browse 35 career, typing, Tamil font, QR, image, and academic student utilities. | @StudentTools · filter → links · student-directory | student-tools | N/S | — Check regional search terms | L04 |
| R084 · U | [Resume Maker](https://formzilo.in/resume-maker) `/resume-maker` | Create single-column ATS-friendly resumes with live preview, 5 templates, optional photo toggle, cover letter templates, and PDF/DOCX export. | ResumeMakerTool · profile/photo → PDF/DOCX · drafts,templates,ATS-feedback,letter | student-tools | S/S | — Check multi-profile switching | L12 |
| R085 · U | [Resume Maker for Freshers](https://formzilo.in/resume-maker-for-freshers) `/resume-maker-for-freshers` | Pre-configured with campus placement, internship, and government application fresher presets plus a one-page fit helper and tips checklist. | ResumeMakerTool · profile/photo → PDF/DOCX · drafts,templates,ATS-feedback,letter | seo-completion | S/N | — Check internship sample replacement | L12 |
| R086 · U | [ATS-Friendly Resume Builder](https://formzilo.in/ats-friendly-resume-builder) `/ats-friendly-resume-builder` | Single-column, selectable-text PDF and DOCX resumes with standard section headings, completeness score, and zero server uploads. | ResumeMakerTool · profile/photo → PDF/DOCX · drafts,templates,ATS-feedback,letter | ~phase4-usability | S/N | — Check ATS reading order | L12 |
| R097 · U | [QR Code Generator](https://formzilo.in/qr-code-generator) `/qr-code-generator` | Create scannable QR codes with error correction, custom colors, contrast safety check, optional center logo, and PNG/SVG/PDF export. | QrGeneratorTool · fields → PNG/SVG/PDF · encode,style,contrast | ~student-tools | T/N | — Check long URLs | L16 |
| R098 · U | [UPI QR Code Generator](https://formzilo.in/upi-qr-code-generator) `/upi-qr-code-generator` | Pre-selected UPI payment QR mode with VPA format validation. Generates standard upi://pay links locally—we never process payments. | QrGeneratorTool · fields → PNG/SVG/PDF · encode,style,contrast | student-tools | T/S | — Check amount precision | L16 |
| R099 · U | [WiFi QR Code Generator](https://formzilo.in/wifi-qr-code-generator) `/wifi-qr-code-generator` | Create WPA/WPA2, WEP, or open WiFi QR codes locally in your browser and download as PNG, SVG, or printable PDF. | QrGeneratorTool · fields → PNG/SVG/PDF · encode,style,contrast | ~student-tools | T/N | — Check escaped delimiters | L16 |
| R100 · B | [Typing Speed Test](https://formzilo.in/typing-test) `/typing-test` | Timed English typing test with backspace toggle, custom paragraphs, gross/net WPM, local history chart, and downloadable result card. | TypingTestTool · passage+keys → WPM/PNG/PDF · timer,accuracy,history | student-tools | T/N | 02C History hydration risk. Test IME | L13 |
| R101 · P | [Tamil Typing Test](https://formzilo.in/tamil-typing-test) `/tamil-typing-test` | Original Tamil Unicode passages with Tamil99 and phonetic hints, accurate composed-character error counting, and local progress tracking. | TypingTestTool · passage+keys → WPM/PNG/PDF · timer,accuracy,history | ~student-tools | T/N | 02C History hydration risk. Test IME | L13 |
| R102 · P | [Hindi Typing Test](https://formzilo.in/hindi-typing-test) `/hindi-typing-test` | Original Hindi Unicode passages with Inscript keyboard layout hints, backspace toggle, and downloadable PNG/PDF result certificate. | TypingTestTool · passage+keys → WPM/PNG/PDF · timer,accuracy,history | ~student-tools | T/N | 02C History hydration risk. Test IME | L13 |
| R103 · U | [Tamil Font Converter](https://formzilo.in/tamil-font-converter) `/tamil-font-converter` | Convert Tamil text two-way between legacy fonts (Bamini, TAM, TAB, Shree Tam, Vanavil) and modern Tamil Unicode locally in your browser with zero uploads. | TamilFontConverterTool · legacy/Unicode → text/TXT/DOCX · map,preview | international-seo | T/N | — Native review of vowel signs | L13 |
| R104 · U | [Bamini to Unicode Converter](https://formzilo.in/bamini-to-unicode) `/bamini-to-unicode` | Paste Bamini-encoded Tamil text to convert into universal Tamil Unicode with side-by-side preview and one-click copy. | TamilFontConverterTool · legacy/Unicode → text/TXT/DOCX · map,preview | student-tools | T/N | — Native review of vowel signs | L13 |
| R105 · U | [Unicode to Bamini Converter](https://formzilo.in/unicode-to-bamini) `/unicode-to-bamini` | Convert Tamil Unicode to Bamini encoding locally. Note: Bamini font must be installed on your computer to display glyphs in Word/DTP. | TamilFontConverterTool · legacy/Unicode → text/TXT/DOCX · map,preview | ~student-tools | T/N | — Native review of vowel signs | L13 |
| R106 · U | [TAM / TAB to Unicode](https://formzilo.in/tam-to-unicode) `/tam-to-unicode` | Pre-selected TAM-to-Unicode converter with side-by-side preview, copy, and .txt/.docx export. | TamilFontConverterTool · legacy/Unicode → text/TXT/DOCX · map,preview | ~student-tools | T/N | — Native review of vowel signs | L13 |
| R107 · U | [Character Counter](https://formzilo.in/character-counter) `/character-counter` | Grapheme-aware character counter using Intl.Segmenter for English, Tamil, and Hindi text, plus keyword density and export. | WordCounterTool · text → stats/TXT · count,case,breaks,spaces | ~document-tools | T/N | — Check task focus and Unicode | L14 |
| R108 · P | [Text Cleaner](https://formzilo.in/text-cleaner) `/text-cleaner` | One-click text cleanup: trim spaces, remove duplicate lines, sort A-Z, strip line breaks, and extract emails or numbers. | WordCounterTool · text → stats/TXT · count,case,breaks,spaces | ~document-tools | T/N | 02D Check task focus and Unicode | L14 |
| R109 · P | [Case Converter](https://formzilo.in/case-converter) `/case-converter` | Instant case transformation for headings, exam application names, and pasted notes with live word/character counts. | WordCounterTool · text → stats/TXT · count,case,breaks,spaces | ~document-tools | T/N | 02D Check task focus and Unicode | L14 |
| R110 · P | [Remove Line Breaks](https://formzilo.in/remove-line-breaks) `/remove-line-breaks` | Fix awkward mid-sentence line wraps from copied PDFs while preserving paragraph breaks, then copy or download .txt. | WordCounterTool · text → stats/TXT · count,case,breaks,spaces | ~document-tools | T/N | 02D Check task focus and Unicode | L14 |

## Exam Kits & Notifications

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R018 · U | [Exam Document Checklist](https://formzilo.in/exam-checklist) `/exam-checklist` | Interactive exam-day and application document checklist with printable PDF view. | ExamChecklistTool · checks → PDF · local-ticks,checklist | ~document-tools | S/S | — Verify exam isolation | L10 |
| R020 · H | [All Exam & Visa Photo Kits](https://formzilo.in/exam-kits) `/exam-kits` | Browse all 29 Indian competitive exam, government ID, and visa photo presets. | @ExamKits · filter → links · kit-directory | phase2-tools, phase2-url-hygiene | N/S | — Distinguish authority and geography | L09 |
| R021 · U | [Indian Exam Notifications](https://formzilo.in/exam-notifications) `/exam-notifications` | Official portal links, verification status badges, and .ics deadline reminders. | @ExamNotifications · catalog → links/ICS · portal-list,save,reminder | comprehensive-fixes, phase5-launch | S/S | — Dates gated. Verify dated event provenance | L10 |
| R022 · U | [My Exams & Application Tracker](https://formzilo.in/my-exams) `/my-exams` | Track application stages, deadlines, and document readiness locally. | @MyExams · dates/notes/JSON → JSON/ICS · stages,backup,calendar | comprehensive-fixes, phase5-launch | S/N | — Round-trip notes across imports | L10 |
| R034 · W | [TNPSC Photo & Signature Kit](https://formzilo.in/tnpsc-photo-resizer) `/tnpsc-photo-resizer` | Tamil Nadu Public Service Commission (TNPSC) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | hydration, seo-completion | I/S | — Validate notification per slot · tnpsc | L09 |
| R035 · U | [UPSC Photo & Signature Kit](https://formzilo.in/upsc-photo-resizer) `/upsc-photo-resizer` | Union Public Service Commission (UPSC OTR & Exams) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature (Triple Signature) | ~phase1 | I/S | — Validate notification per slot · upsc | L09 |
| R036 · U | [SSC CGL Photo & Signature Kit](https://formzilo.in/ssc-photo-signature) `/ssc-photo-signature` | Staff Selection Commission — Combined Graduate Level (SSC CGL) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Reference Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · ssc-cgl | L09 |
| R037 · U | [SSC CHSL Photo & Signature Kit](https://formzilo.in/exam-kits/ssc-chsl) `/exam-kits/ssc-chsl` | Staff Selection Commission — Combined Higher Secondary Level (SSC CHSL) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Reference Photograph, Signature | phase5-launch | I/S | — Validate notification per slot · ssc-chsl | L09 |
| R038 · U | [SSC GD Photo & Signature Kit](https://formzilo.in/exam-kits/ssc-gd) `/exam-kits/ssc-gd` | Staff Selection Commission — Constable (GD) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Reference Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · ssc-gd | L09 |
| R039 · U | [IBPS PO Photo & Signature Kit](https://formzilo.in/ibps-po-clerk-kit) `/ibps-po-clerk-kit` | Institute of Banking Personnel Selection — Probationary Officer (IBPS PO) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature, Left Thumb Impression | ~phase1 | I/S | — Validate notification per slot · ibps-po | L09 |
| R040 · U | [IBPS Clerk Photo & Signature Kit](https://formzilo.in/exam-kits/ibps-clerk) `/exam-kits/ibps-clerk` | Institute of Banking Personnel Selection — Clerk (IBPS CSA) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature, Left Thumb Impression | phase5-launch | I/S | — Validate notification per slot · ibps-clerk | L09 |
| R041 · U | [RRB NTPC Photo & Signature Kit](https://formzilo.in/rrb-photo-resizer) `/rrb-photo-resizer` | Railway Recruitment Board — Non-Technical Popular Categories (RRB NTPC) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Reference Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · rrb-ntpc | L09 |
| R042 · U | [RRB Group D Photo & Signature Kit](https://formzilo.in/exam-kits/rrb-group-d) `/exam-kits/rrb-group-d` | Railway Recruitment Board — Level 1 (RRB Group D) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Reference Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · rrb-group-d | L09 |
| R043 · U | [NEET UG Photo & Signature Kit](https://formzilo.in/neet-jee-photo) `/neet-jee-photo` | National Eligibility cum Entrance Test — UG (NTA NEET UG) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature, Left & Right Hand Fingers / Thumb Impressions | ~phase1 | I/S | — Validate notification per slot · neet-ug | L09 |
| R044 · U | [JEE Main Photo & Signature Kit](https://formzilo.in/exam-kits/jee-main) `/exam-kits/jee-main` | Joint Entrance Examination — Main (NTA JEE Main) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · jee-main | L09 |
| R045 · U | [India Post GDS Photo & Signature Kit](https://formzilo.in/exam-kits/india-post-gds) `/exam-kits/india-post-gds` | India Post — Gramin Dak Sevak (GDS) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · india-post-gds | L09 |
| R046 · U | [PAN NSDL Photo & Signature Kit](https://formzilo.in/exam-kits/pan-nsdl) `/exam-kits/pan-nsdl` | PAN Card — Protean (formerly NSDL e-Gov) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · PAN Photograph, PAN Signature | ~phase1 | I/S | — Validate notification per slot · pan-nsdl | L09 |
| R047 · U | [PAN UTIITSL Photo & Signature Kit](https://formzilo.in/exam-kits/pan-utiitsl) `/exam-kits/pan-utiitsl` | PAN Card — UTIITSL Portal — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · PAN Photograph, PAN Signature | ~phase1 | I/S | — Validate notification per slot · pan-utiitsl | L09 |
| R048 · U | [Passport Seva Photo & Signature Kit](https://formzilo.in/passport-seva-photo) `/passport-seva-photo` | Passport Seva Kendra — Ministry of External Affairs — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · passport-seva | L09 |
| R049 · U | [TNEA Photo & Signature Kit](https://formzilo.in/exam-kits/tnea) `/exam-kits/tnea` | Tamil Nadu Engineering Admissions (TNEA) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · tnea | L09 |
| R050 · U | [US DS-160 Photo & Signature Kit](https://formzilo.in/visa-photo-resizer) `/visa-photo-resizer` | United States Nonimmigrant Visa (DS-160 Digital Photo) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · US Visa Digital Photograph (Square) | ~phase1 | I/S | — Validate notification per slot · us-ds-160 | L09 |
| R051 · U | [UK Passport Photo & Signature Kit](https://formzilo.in/exam-kits/uk-passport) `/exam-kits/uk-passport` | United Kingdom Digital Passport Photo (GOV.UK) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · UK Digital Passport Photograph | ~phase1 | I/S | — Validate notification per slot · uk-passport | L09 |
| R052 · U | [Schengen Visa Photo & Signature Kit](https://formzilo.in/exam-kits/schengen-visa) `/exam-kits/schengen-visa` | Schengen Visa Biometric Photograph (35 x 45 mm ICAO) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Schengen Biometric Photo (35 x 45 mm) | ~phase1 | I/S | — Validate notification per slot · schengen-visa | L09 |
| R053 · U | [Canada IRCC Photo & Signature Kit](https://formzilo.in/exam-kits/canada-ircc) `/exam-kits/canada-ircc` | Canada IRCC Digital Visa & PR Card Photograph — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · IRCC Digital Photograph | ~phase1 | I/S | — Validate notification per slot · canada-ircc | L09 |
| R054 · U | [Australia Photo & Signature Kit](https://formzilo.in/australia-photo-resizer) `/australia-photo-resizer` | Australian Passport & Visa Digital Photo — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Australian Digital Photograph | ~phase1 | I/S | — Validate notification per slot · australia | L09 |
| R055 · U | [UAE Photo & Signature Kit](https://formzilo.in/uae-photo-resizer) `/uae-photo-resizer` | UAE ICP & GDRFA Digital Photo — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · UAE Digital Photograph | ~phase1 | I/S | — Validate notification per slot · uae | L09 |
| R056 · U | [TNPSC Group 4 Photo & Signature Kit](https://formzilo.in/tnpsc-group-4-photo) `/tnpsc-group-4-photo` | TNPSC Group IV & VAO Recruitment Portal — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph (Name & Date), Running Signature | ~phase1 | I/S | — Validate notification per slot · tnpsc-group-4 | L09 |
| R057 · U | [SBI PO / Clerk Photo & Signature Kit](https://formzilo.in/sbi-po-clerk-kit) `/sbi-po-clerk-kit` | State Bank of India (SBI PO, Clerk & SO) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature, Left Thumb Impression | ~phase1 | I/S | — Validate notification per slot · sbi | L09 |
| R058 · U | [LIC AAO / ADO Photo & Signature Kit](https://formzilo.in/lic-photo-resizer) `/lic-photo-resizer` | Life Insurance Corporation (LIC AAO, ADO & Assistant) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature, Left Thumb Impression | ~phase1 | I/S | — Validate notification per slot · lic | L09 |
| R059 · U | [GATE Photo & Signature Kit](https://formzilo.in/gate-photo-resizer) `/gate-photo-resizer` | Graduate Aptitude Test in Engineering (GATE / GOAPS) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · gate | L09 |
| R060 · U | [CUET UG / PG Photo & Signature Kit](https://formzilo.in/cuet-photo-resizer) `/cuet-photo-resizer` | Common University Entrance Test (CUET NTA) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · cuet | L09 |
| R061 · U | [TNUSRB SI / PC Photo & Signature Kit](https://formzilo.in/tnusrb-photo-resizer) `/tnusrb-photo-resizer` | Tamil Nadu Uniformed Services Recruitment Board (TNUSRB) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · tnusrb | L09 |
| R062 · U | [TN TRB Photo & Signature Kit](https://formzilo.in/trb-photo-resizer) `/trb-photo-resizer` | Teachers Recruitment Board Tamil Nadu (TN TRB) — preset dimensions, KB targets, and official source link. | ExamKitWorkspace · I → slot-images/ZIP · Passport Photograph, Signature | ~phase1 | I/S | — Validate notification per slot · trb | L09 |

## Calculators

| ID · state | Tool and URL | Advertised | Source key · input → output · implementation | Test leads | Risk/SEO | Issue · missing proof or improvement | Level |
|---|---|---|---|---|---|---|---|
| R023 · H | [Student & Exam Calculators Hub](https://formzilo.in/calculators) `/calculators` | All exam eligibility, CGPA, attendance, GPA, salary, and EMI calculators. | @Calculators · browse → links · calculator-directory | feature-registry, phase5-launch | N/S | — Distinguish school and finance paths | L04 |
| R111 · U | [Percentage Calculator](https://formzilo.in/percentage-calculator) `/percentage-calculator` | Four instant percentage modes (X% of Y, marks percentage, % increase/decrease, % change) with step-by-step formula breakdown. | StudentCalcSuiteTool · numbers → result/PDF · calculate | ~student-tools | S/N | — Check zero denominator | L11 |
| R112 · U | [Average Marks Calculator](https://formzilo.in/average-marks-calculator) `/average-marks-calculator` | Enter your subject marks and maximum marks to calculate total score, overall percentage, subject mean, and highest/lowest marks in real time (e.g., 430 / 500 = 86.0%). | StudentCalcSuiteTool · numbers/dates → results · calculate | ~student-tools | S/N | — Check unequal maxima | L11 |
| R113 · U | [Attendance Calculator](https://formzilo.in/attendance-calculator) `/attendance-calculator` | Calculate current attendance %, classes needed to reach your target (e.g. 75%), or classes you can still skip safely. | StudentCalcSuiteTool · numbers/dates → results · calculate | student-tools | S/N | — Check attendance threshold | L11 |
| R114 · U | [Semester GPA Calculator](https://formzilo.in/gpa-calculator) `/gpa-calculator` | Add course credits and grade points (10-point or 4-point scale) to compute credit-weighted semester GPA with instant chart. | StudentCalcSuiteTool · numbers/dates → results · calculate | ~student-tools | S/N | — Check credit weights | L11 |
| R115 · U | [Date Difference Calculator](https://formzilo.in/date-difference-calculator) `/date-difference-calculator` | Find exact calendar years, months, days, and total days/weeks between any two dates locally in your browser. | StudentCalcSuiteTool · numbers/dates → results · calculate | ~student-tools | S/N | — Check leap day | L11 |
| R116 · B | [Exam Countdown Timer](https://formzilo.in/countdown-to-exam) `/countdown-to-exam` | Save one or more target exam dates locally in your browser and see live days, weeks, and study-day countdowns. | StudentCalcSuiteTool · numbers/dates → results · saved countdown | ~student-tools | S/N | 02C Check stored countdown hydration | L11 |
| R117 · U | [Study Timetable Maker](https://formzilo.in/study-timetable-maker) `/study-timetable-maker` | Enter your exam date, subjects with priority/difficulty, daily hours, rest days, and revision days to build a downloadable PDF & .ics plan. | StudyTimetableTool · dates/subjects → plan/PDF/ICS · schedule,marks | student-tools | S/N | — Check persistence of settings vs ticks | L11 |
| R118 · U | [Exam Study Planner](https://formzilo.in/exam-study-planner) `/exam-study-planner` | Build a structured exam preparation roadmap with automatic revision cycles, countdown, local checkboxes, and .ics/PDF export. | StudyTimetableTool · dates/subjects → plan/PDF/ICS · schedule,marks | ~student-tools | S/N | — Check persistence of settings vs ticks | L11 |
| R126 · W | [Exam Age Eligibility Calculator](https://formzilo.in/age-eligibility-calculator) `/age-eligibility-calculator` | Check age on a notification cut-off date and review the birth-date window. | StudentCalculator · numbers/dates → results/PDF/link · scenarios,store,share | phase2-url-hygiene, phase5-launch | S/S | — Check cutoff birthday | L11 |
| R127 · U | [CGPA to Percentage Converter](https://formzilo.in/cgpa-to-percentage-calculator) `/cgpa-to-percentage-calculator` | Compare common conversion formulas or calculate a credit-weighted CGPA. | StudentCalculator · numbers/dates → results/PDF/link · scenarios,store,share | phase5-launch | S/S | — Check scale-specific multipliers | L11 |
| R128 · U | [Education Loan EMI Calculator](https://formzilo.in/education-loan-emi-calculator) `/education-loan-emi-calculator` | Illustrate moratorium interest, repayment instalments and a monthly schedule. | StudentCalculator · numbers/dates → results/PDF/link · scenarios,store,share | phase5-launch | S/S | — Check moratorium interest | L11 |
| R129 · U | [Government Job In-Hand Salary Calculator](https://formzilo.in/government-salary-calculator) `/government-salary-calculator` | Estimate monthly pay, allowances, deductions and net in-hand salary. | StudentCalculator · numbers/dates → results/PDF/link · scenarios,store,share | phase5-launch | S/S | — Check allowance assumptions | L11 |
| R130 · U | [Beginner SIP Calculator](https://formzilo.in/sip-calculator) `/sip-calculator` | Illustrate monthly contributions, optional step-ups and inflation adjustment. | StudentCalculator · numbers/dates → results/PDF/link · scenarios,store,share | phase5-launch | S/S | — Check inflation assumptions | L11 |

## Shared component and processing index

All paths below are relative to `src/`. Follow `routes/AppRoutes.jsx` to dedicated pages or `pages/{Document,Student,Phase3}ToolRoutePage.jsx` and their `data/*Tools.js` catalogs. Kit paths go through `pages/PresetPage.jsx`, `data/exams.js` and `components/ImageEditorPanel.jsx`. OcrTool also supports DOCX export, untested here. SignPdfTool additionally embeds the mark with pdf-lib. Shared evidence for exam rows includes phase3-exam-consistency and rule-verification.

| Key | Source | Primary logic or data |
|---|---|---|
| flow/FlowWorkspace | `components/flow/FlowWorkspace.jsx` | `utils/flow/` |
| datalab/DataLabWorkspace | `components/datalab/DataLabWorkspace.jsx` | `utils/datalab/` |
| CustomCompressor | `components/CustomCompressor.jsx` | `utils/imageProcessor.js` |
| PhotoNameDateTool | `components/PhotoNameDateTool.jsx` | `utils/imageProcessor.js` |
| ThumbCleanerTool | `components/ThumbCleanerTool.jsx` | `utils/signatureCleaner.js` |
| SignatureCleanerTool | `components/SignatureCleanerTool.jsx` | `utils/signatureCleaner.js` |
| PhotoSignatureJoinerTool | `components/PhotoSignatureJoinerTool.jsx` | `utils/imageProcessor.js` |
| PhotoSheetMakerTool | `components/PhotoSheetMakerTool.jsx` | `utils/pdfProcessor.js` |
| DpiChangerTool | `components/DpiChangerTool.jsx` | `utils/jpegDpi.js, utils/pngDpi.js` |
| PhotoBackgroundTool | `components/PhotoBackgroundTool.jsx` | `utils/photoBackground.js` |
| BatchResizerTool | `components/BatchResizerTool.jsx` | `utils/batchProcessor.js` |
| PdfTool | `components/PdfTool.jsx` | `utils/pdfProcessor.js` |
| PdfMergerTool | `components/PdfMergerTool.jsx` | `utils/pdfProcessor.js` |
| @DocumentTools | `pages/DocumentToolsPage.jsx` | `data/documentTools.js` |
| @StudentTools | `pages/StudentToolsPage.jsx` | `data/studentTools.js` |
| ExamChecklistTool | `components/ExamChecklistTool.jsx` | `utils/pdfProcessor.js` |
| PresetBuilderTool | `components/PresetBuilderTool.jsx` | `utils/customPresets.js` |
| @ExamKits | `pages/ExamKitsPage.jsx` | `data/examsMeta.js` |
| @ExamNotifications | `pages/ExamNotificationsPage.jsx` | `utils/examTracker.js` |
| @MyExams | `pages/MyExamsPage.jsx` | `utils/examTracker.js` |
| @Calculators | `pages/CalculatorsPage.jsx` | `utils/calculators.js` |
| ExamKitWorkspace | `components/ExamKitWorkspace.jsx` | `utils/imageProcessor.js` |
| PdfCompressorTool | `components/PdfCompressorTool.jsx` | `utils/pdfCompressorEngine.js` |
| WordToPdfTool | `components/WordToPdfTool.jsx` | `utils/wordToPdf.js` |
| PdfToWordTool | `components/PdfToWordTool.jsx` | `utils/pdfToWord.js` |
| SpreadsheetCleanerTool | `components/SpreadsheetCleanerTool.jsx` | `utils/dataCleaner.js` |
| WordFormatterTool | `components/WordFormatterTool.jsx` | `utils/docxFormatter.js` |
| PdfToImagesTool | `components/PdfToImagesTool.jsx` | `utils/pdfCompressorEngine.js` |
| PdfPageNumbersTool | `components/PdfPageNumbersTool.jsx` | `utils/pdfCompressorEngine.js` |
| PdfWatermarkTool | `components/PdfWatermarkTool.jsx` | `utils/pdfCompressorEngine.js` |
| PdfUnlockTool | `components/PdfUnlockTool.jsx` | `utils/pdfCompressorEngine.js` |
| WordCounterTool | `components/WordCounterTool.jsx` | `utils/wordCounter.js` |
| ResumeMakerTool | `components/ResumeMakerTool.jsx` | `utils/resumeEngine.js` |
| ImageConverterTool | `components/ImageConverterTool.jsx` | `utils/imageConverterEngine.js` |
| QrGeneratorTool | `components/QrGeneratorTool.jsx` | `utils/qrGeneratorEngine.js` |
| TypingTestTool | `components/TypingTestTool.jsx` | `utils/typingEngine.js` |
| TamilFontConverterTool | `components/TamilFontConverterTool.jsx` | `utils/tamilFontConverter.js` |
| StudentCalcSuiteTool | `components/StudentCalcSuiteTool.jsx` | `utils/studentCalculators.js` |
| StudyTimetableTool | `components/StudyTimetableTool.jsx` | `utils/studyPlanner.js` |
| PhotoCheckerTool | `components/PhotoCheckerTool.jsx` | `utils/photoChecker.js` |
| SignPdfTool | `components/SignPdfTool.jsx` | `utils/pdfJsLoader.js` |
| DocumentScannerTool | `components/DocumentScannerTool.jsx` | `utils/documentScanner.js` |
| OcrTool | `components/OcrTool.jsx` | `tesseract.js` |
| StudentCalculator | `components/StudentCalculator.jsx` | `utils/calculators.js` |

## Initial picker filters

Attributes are hints. Conditional pickers and decoder support can differ.

| Entry IDs | Observed accept values |
|---|---|
| R001 | image/jpeg,image/png,image/webp,image/gif,image/bmp,image/heic,image/heif,image/avif,application/pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.heic,.heif,.avif,.pdf |
| R002 | .csv,.tsv,.txt, .csv,.tsv,.txt,.json,.xml,.yaml,.yml,.sql,.md |
| R004, R005, R034, R035, R036, R037, R038, R039, R040, R041, R042, R043, R044, R045, R046, R047, R048, R049, R050, R051, R052, R053, R054, R055, R056, R057, R058, R059, R060, R061, R062, R096 | .jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif, image/* |
| R006, R007, R008, R009, R010, R011, R012 | .jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif |
| R013, R014 | .jpg,.jpeg,.png,image/jpeg,image/png |
| R015, R063, R064, R065, R067, R069, R079, R080, R081, R082, R093, R094, R095 | .pdf,application/pdf |
| R016, R017, R018, R020, R021, R023, R083, R100, R101, R102, R103, R104, R105, R106, R107, R108, R109, R110, R111, R112, R113, R114, R115, R116, R117, R118, R126, R127, R128, R129, R130 | No explicit accept value observed |
| R019, R084, R085, R086 | .json,application/json |
| R022 | application/json |
| R066, R076, R077, R078 | .docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document |
| R068, R070, R071, R072, R073, R074, R075 | .csv,.txt,.tsv,.xlsx,.xls,.pdf |
| R087, R088, R089, R090, R091, R092 | .heic,.heif,.webp,.png,.jpg,.jpeg,.bmp,image/* |
| R097, R098, R099 | image/png,image/jpeg |
| R119, R120 | image/jpeg,image/png,image/webp |
| R121 | application/pdf |
| R122 | image/* |
| R123, R124, R125 | image/*,application/pdf |

## Embedded features without independent registry rows

Inherit the parent URL, test, priority and privacy profile. These actions are source-traced, without independent end-to-end certification unless specified. Flow and DataLab both have engine coverage in `flow-datalab.test.jsx`.

|Parent · level|Engine below src/utils|Actual input and operation → output|Remaining check|
|---|---|---|---|
|R001 L06|flow/recipes.js, flow/pipeline.js|Allowlisted local recipes → checked per-file copies, ZIP or Smart Fix|See 08 for memory and conversion limits|
|R001 L06|flow/fileDetector.js, imageFlowEngine.js|Headers, dimensions, crop, scale, format → encoded image|Mismatch warnings, first GIF frame and AVIF availability|
|R001 L06|flow/pdfFlowEngine.js|PDF thumbnails, reorder operations, extract, rotate, merge, light/strong → PDF|Reopen and verify page order|
|R001 L06|flow/batchFlowEngine.js|Concurrent tasks, cancellation state, deduplicated names → ZIP|Stop active tasks and retry failures|
|R002 L15|datalab/csvEngine.js and components/datalab/DataChartPanel.jsx|CSV/TSV trim, sort, filter, email and missing checks, split, chart → tables/ZIP|Broken colliding split, test quoted cells and chart alternative|
|R002 L15|datalab/jsonEngine.js|JSON tree, minify, format, path, diff, schema subset → JSON/CSV/interface text|Label supported subset and large tree bounds|
|R002 L15|datalab/xmlYamlEngine.js|XML and YAML format/validate and JSON conversion → text|Check lossy round trips|
|R002 L15|datalab/devToolsEngine.js|SQL formatting, minification, tokens and basic validation → text|Check quoted keywords, no SQL execution assumed|
|R002 L15|same|Regex matches, line diff, URL and Base64 encode/decode, text cleanup, Markdown blocks → previews/text|Responsive cancellation, Unicode, invalid inputs|
|R084–086 L12|resumeEngine.js|ATS feedback and cover letter controls alongside editable resume → document draft|No hiring outcome guaranteed|
|R097–099 L16|qrGeneratorEngine.js|URL/contact, UPI and Wi-Fi payloads → styled QR|Scan offline with synthetic secrets|
|Global L04|assistantEngine.js and components/FormziloAssistant.jsx|Guided question → local route suggestions, optional remote chat|assistant.test.js, test fallback without transmitting files|
|Global L04|data/featureRegistry.js and historyStore.js|Query, filters, favorites, recent activity, feedback → local navigation|Check all three languages and erase behavior|

**Dormant code** · components/DocumentPackTool.jsx contains pack progress, local JPEG processing and ZIP creation. Phase3ToolRoutePage retains a render branch, but the actual phase3 catalog has no document-pack row. AppRoutes redirects document-pack to the kit directory and valid children to kit pages. Count the active ExamKitWorkspace export once. Preserve redirects under 19C and review dormant code with 09A.

## All generated public paths

196 rows × English, Tamil and Hindi. Each row expands exactly to the base path and the same path with `/ta` and `/hi` prefix (root becomes `/ta` or `/hi`). Ordering of flags is EN/TA/HI. An R key links to its parent task. Other keys point directly to 07. Articles use `pages/GuideArticlePage.jsx` plus `data/guides.json` and calculator guides. Other standalone page names resolve via AppRoutes. See 03 for non-page redirects and fallback.

| Base path | Registry or generated H1 | Owner | Robots | EN canonical path |
|---|---|---|---|---|
| / | Free PDF, Image, Resume & Document Tools — 100% Private in Your Browser · outside registry | 04A | S/A/A | / |
| /about | About Formzilo | 21B | S/A/A | /about |
| /add-page-numbers-pdf | Add Page Numbers to PDF | R080 | N/A/A | /add-page-numbers-pdf |
| /age-eligibility-calculator | Exam Age Eligibility Calculator | R126 | S/A/A | /age-eligibility-calculator |
| /all-tools | All Tools Directory | 04A | S/A/A | /all-tools |
| /assignment-format-tool | Assignment Format Tool | R078 | N/A/A | /assignment-format-tool |
| /ats-friendly-resume-builder | ATS-Friendly Resume Builder | R086 | N/A/A | /ats-friendly-resume-builder |
| /attendance-calculator | Attendance Calculator | R113 | N/A/A | /attendance-calculator |
| /australia-photo-resizer | Australia Photo & Signature Kit | R054 | S/A/A | /australia-photo-resizer |
| /average-marks-calculator | Average Marks Calculator | R112 | N/A/A | /average-marks-calculator |
| /background-tools | Photo Background Tools · outside registry | R011 alias | N/A/A | /background-tools |
| /bamini-to-unicode | Bamini to Unicode Converter | R104 | N/A/A | /bamini-to-unicode |
| /batch-resizer | Batch Image Resizer (ZIP) | R012 | S/A/A | /batch-resizer |
| /blog | Formzilo Guides & Blog | 18A | S/A/A | /blog |
| /blog/add-signature-to-pdf-guide | How to Add a Handwritten Signature & Date to Any PDF Locally | 18A | S/A/A | /blog/add-signature-to-pdf-guide |
| /blog/avoid-common-application-rejections | How to Avoid Common Exam Application Rejections (Photo, Signature, Dates & PDFs) | 18A | S/A/A | /blog/avoid-common-application-rejections |
| /blog/change-photo-background-to-white | How to Change a Passport Photo Background to Clean White Locally in Your Browser | 18A | S/A/A | /blog/change-photo-background-to-white |
| /blog/check-exam-photo-acceptance | How to Check Whether Your Exam Photo Will Be Accepted | 18A | S/A/A | /blog/check-exam-photo-acceptance |
| /blog/clean-messy-data-before-importing-to-excel | How to Clean Messy Data Before Importing to Excel (Dates, Spaces & Indian Numbers) | 18A | S/A/A | /blog/clean-messy-data-before-importing-to-excel |
| /blog/convert-word-to-pdf-without-losing-formatting | How to Convert Word (DOCX) to PDF Without Losing Formatting | 18A | S/A/A | /blog/convert-word-to-pdf-without-losing-formatting |
| /blog/difference-between-dpi-and-pixels | Difference Between DPI and Pixels Explained (What Exam Portals Actually Check) | 18A | S/A/A | /blog/difference-between-dpi-and-pixels |
| /blog/exam-application-document-checklist | Complete Pre-Upload Document Checklist Before Filling Indian Exam Forms | 18A | S/A/A | /blog/exam-application-document-checklist |
| /blog/extract-tamil-hindi-text-ocr | How to Extract Tamil & Hindi Text from Images and Scanned PDFs | 18A | S/A/A | /blog/extract-tamil-hindi-text-ocr |
| /blog/government-job-application-document-checklist | Checklist of Documents for Any Government Job Application in India | 18A | S/A/A | /blog/government-job-application-document-checklist |
| /blog/how-age-relaxation-works-in-government-exams | How Age Relaxation Works in Government Exams: A Candidate’s Checklist | 18A | S/A/A | /blog/how-age-relaxation-works-in-government-exams |
| /blog/how-cgpa-conversion-works | How CGPA Conversion Works and Why Universities Differ | 18A | S/A/A | /blog/how-cgpa-conversion-works |
| /blog/how-to-calculate-age-for-government-exams | How to Calculate Age for Government Exams Without Cut-Off Mistakes | 18A | S/A/A | /blog/how-to-calculate-age-for-government-exams |
| /blog/how-to-calculate-attendance-percentage | How to Calculate College Attendance Percentage & Check the 75% Rule | 18A | S/A/A | /blog/how-to-calculate-attendance-percentage |
| /blog/how-to-compress-aadhaar-pdf-safely | How to Compress an Aadhaar PDF Safely Under 200 KB Without Uploading It | 18A | S/A/A | /blog/how-to-compress-aadhaar-pdf-safely |
| /blog/how-to-compress-pdf-to-specific-size | How to Compress a PDF to a Specific Size (50 KB, 100 KB, or 200 KB) | 18A | S/A/A | /blog/how-to-compress-pdf-to-specific-size |
| /blog/how-to-convert-bamini-to-unicode | How to Convert Bamini, TAM & TAB Tamil Fonts to Unicode (Without Garbled Text) | 18A | S/A/A | /blog/how-to-convert-bamini-to-unicode |
| /blog/how-to-convert-cgpa-to-percentage-for-job-applications | How to Convert CGPA to Percentage for Job Applications | 18A | S/A/A | /blog/how-to-convert-cgpa-to-percentage-for-job-applications |
| /blog/how-to-convert-heic-to-jpg-on-android | How to Convert iPhone HEIC Photos to JPG on Android, Windows, or Browser | 18A | S/A/A | /blog/how-to-convert-heic-to-jpg-on-android |
| /blog/how-to-format-an-assignment-in-word | How to Format an Assignment in Word (Times New Roman 12pt, 1.5 Spacing & Margins) | 18A | S/A/A | /blog/how-to-format-an-assignment-in-word |
| /blog/how-to-improve-typing-speed-for-exams | How to Improve Typing Speed & Accuracy for Competitive Exams (WPM & KDPH Guide) | 18A | S/A/A | /blog/how-to-improve-typing-speed-for-exams |
| /blog/how-to-make-a-study-timetable-for-exams | How to Make a Realistic Exam Study Timetable (With Revision Cycles & .ICS Export) | 18A | S/A/A | /blog/how-to-make-a-study-timetable-for-exams |
| /blog/how-to-make-a-upi-qr-code | How to Make a UPI Payment QR Code Locally (With Contrast Check & Printable PDF) | 18A | S/A/A | /blog/how-to-make-a-upi-qr-code |
| /blog/how-to-plan-an-education-loan | How to Plan an Education Loan: EMI, Moratorium and Questions to Ask | 18A | S/A/A | /blog/how-to-plan-an-education-loan |
| /blog/how-to-take-passport-photo-at-home | How to Take a Passport-Style Photo at Home for Exam & ID Forms | 18A | S/A/A | /blog/how-to-take-passport-photo-at-home |
| /blog/how-to-write-a-fresher-resume | How to Write a Fresher Resume That Passes ATS Scanners (Complete 1-Page Guide) | 18A | S/A/A | /blog/how-to-write-a-fresher-resume |
| /blog/how-we-verify-exam-rules | How Formzilo Verifies Exam Rules & Official Notifications | 18A | S/A/A | /blog/how-we-verify-exam-rules |
| /blog/light-vs-strong-pdf-compression | Light vs Strong PDF Compression: Which Mode Should You Choose? | 18A | S/A/A | /blog/light-vs-strong-pdf-compression |
| /blog/make-pdf-under-200kb | How to Compress Scanned Certificate PDFs Under 200 KB Without Unreadable Text | 18A | S/A/A | /blog/make-pdf-under-200kb |
| /blog/merge-pdfs-for-exam-uploads | How to Order, Clean & Merge Multi-Page Certificates Into One Exam PDF | 18A | S/A/A | /blog/merge-pdfs-for-exam-uploads |
| /blog/passport-photo-size-pixels-and-cm | Passport Photo Size in Pixels, cm & Inches at 200 and 300 DPI (Reference Guide) | 18A | S/A/A | /blog/passport-photo-size-pixels-and-cm |
| /blog/reduce-photo-to-50kb | How to Reduce a Passport Photo to 20–50 KB Without Losing Facial Clarity | 18A | S/A/A | /blog/reduce-photo-to-50kb |
| /blog/scan-documents-on-phone-pdf | How to Scan Paper Documents to Clean PDF on Your Phone | 18A | S/A/A | /blog/scan-documents-on-phone-pdf |
| /blog/scan-signature-on-phone | How to Photograph & Clean a Signature on Your Phone Without Gray Shadows | 18A | S/A/A | /blog/scan-signature-on-phone |
| /blog/set-exam-deadline-reminders | How to Set Indian Exam Deadline Reminders & Track Applications | 18A | S/A/A | /blog/set-exam-deadline-reminders |
| /blog/ssc-signature-size-rules | Signature Size Rules for SSC CGL, CHSL, MTS & GD Uploads (Complete Guide) | 18A | S/A/A | /blog/ssc-signature-size-rules |
| /blog/what-to-do-when-portal-rejects-upload | What to Do When an Exam Portal Rejects Your Photo, Signature, or PDF | 18A | S/A/A | /blog/what-to-do-when-portal-rejects-upload |
| /blog/why-a-scanned-pdf-needs-ocr | Why a Scanned PDF Needs OCR (And How Browser-Local English, Tamil & Hindi OCR Works) | 18A | S/A/A | /blog/why-a-scanned-pdf-needs-ocr |
| /blog/why-exam-photos-get-rejected | 9 Reasons Indian Exam Forms Reject Photos (And How to Fix Each One) | 18A | S/A/A | /blog/why-exam-photos-get-rejected |
| /bmp-to-jpg | BMP to JPG Converter | R092 | N/A/A | /bmp-to-jpg |
| /calculators | Student & Exam Calculators Hub | R023 | S/A/A | /calculators |
| /case-converter | Case Converter | R109 | N/A/A | /case-converter |
| /cgpa-to-percentage-calculator | CGPA to Percentage Converter | R127 | S/A/A | /cgpa-to-percentage-calculator |
| /changelog | Changelog · outside registry | 18A | N/A/A | /changelog |
| /character-counter | Character Counter | R107 | N/A/A | /character-counter |
| /compress-aadhaar-pdf | Compress Aadhaar PDF | R093 | S/A/A | /compress-aadhaar-pdf |
| /compress-marksheet-pdf | Compress Marksheet PDF | R095 | N/A/A | /compress-marksheet-pdf |
| /compress-pan-card-pdf | Compress PAN Card PDF | R094 | S/A/A | /compress-pan-card-pdf |
| /compress-pdf-to-100kb | Compress PDF to 100 KB | R065 | S/S/A | /compress-pdf-to-100kb |
| /compress-pdf-to-50kb | Compress PDF to 50 KB | R064 | S/A/A | /compress-pdf-to-50kb |
| /contact | Contact & Rule Corrections | 21B | S/A/A | /contact |
| /countdown-to-exam | Exam Countdown Timer | R116 | N/A/A | /countdown-to-exam |
| /csv-cleaner | CSV Cleaner & Formatter | R070 | N/A/A | /csv-cleaner |
| /csv-to-excel | CSV to Excel Converter | R073 | N/A/A | /csv-to-excel |
| /cuet-photo-resizer | CUET UG / PG Photo & Signature Kit | R060 | S/A/A | /cuet-photo-resizer |
| /custom-kb-resizer | Custom KB Resizer & JPG Converter | R004 | S/A/A | /custom-kb-resizer |
| /datalab | Formzilo DataLab — Data & Dev Workspace | R002 | N/A/A | /datalab |
| /date-difference-calculator | Date Difference Calculator | R115 | N/A/A | /date-difference-calculator |
| /disclaimer | Disclaimer | 21B | S/A/A | /disclaimer |
| /document-checklist | Exam Document Checklist Generator · outside registry | R018 alias | N/A/A | /document-checklist |
| /document-scanner | Browser Document Scanner | R122 | S/A/A | /document-scanner |
| /document-tools | Document Tools Hub | R016 | S/A/A | /document-tools |
| /dpi-changer | JPEG DPI Changer (200 / 300 DPI) | R010 | S/A/A | /dpi-changer |
| /education-loan-emi-calculator | Education Loan EMI Calculator | R128 | S/A/A | /education-loan-emi-calculator |
| /exam-checklist | Exam Document Checklist | R018 | S/A/A | /exam-checklist |
| /exam-kits | All Exam & Visa Photo Kits | R020 | S/A/A | /exam-kits |
| /exam-kits/australia | Australia Photo Resizer · outside registry | R054 alias | A/A/A | /australia-photo-resizer |
| /exam-kits/canada-ircc | Canada IRCC Photo & Signature Kit | R053 | S/A/A | /exam-kits/canada-ircc |
| /exam-kits/cuet | CUET UG / PG Photo & Signature Resizer · outside registry | R060 alias | A/A/A | /cuet-photo-resizer |
| /exam-kits/gate | GATE Photo & Signature Resizer · outside registry | R059 alias | A/A/A | /gate-photo-resizer |
| /exam-kits/ibps-clerk | IBPS Clerk Photo & Signature Kit | R040 | S/A/A | /exam-kits/ibps-clerk |
| /exam-kits/ibps-po | IBPS PO Photo & Signature Resizer · outside registry | R039 alias | A/A/A | /ibps-po-clerk-kit |
| /exam-kits/india-post-gds | India Post GDS Photo & Signature Kit | R045 | S/A/A | /exam-kits/india-post-gds |
| /exam-kits/jee-main | JEE Main Photo & Signature Kit | R044 | S/A/A | /exam-kits/jee-main |
| /exam-kits/lic | LIC AAO / ADO Photo & Signature Resizer · outside registry | R058 alias | A/A/A | /lic-photo-resizer |
| /exam-kits/neet-ug | NEET UG Photo & Signature Resizer · outside registry | R043 alias | A/A/A | /neet-jee-photo |
| /exam-kits/pan-nsdl | PAN NSDL Photo & Signature Kit | R046 | S/A/A | /exam-kits/pan-nsdl |
| /exam-kits/pan-utiitsl | PAN UTIITSL Photo & Signature Kit | R047 | S/A/A | /exam-kits/pan-utiitsl |
| /exam-kits/passport-seva | Passport Seva Photo & Signature Resizer · outside registry | R048 alias | A/A/A | /passport-seva-photo |
| /exam-kits/rrb-group-d | RRB Group D Photo & Signature Kit | R042 | S/A/A | /exam-kits/rrb-group-d |
| /exam-kits/rrb-ntpc | RRB NTPC Photo & Signature Resizer · outside registry | R041 alias | A/A/A | /rrb-photo-resizer |
| /exam-kits/sbi | SBI PO / Clerk Photo & Signature Resizer · outside registry | R057 alias | A/A/A | /sbi-po-clerk-kit |
| /exam-kits/schengen-visa | Schengen Visa Photo & Signature Kit | R052 | S/A/A | /exam-kits/schengen-visa |
| /exam-kits/ssc-cgl | SSC CGL Photo & Signature Resizer · outside registry | R036 alias | A/A/A | /ssc-photo-signature |
| /exam-kits/ssc-chsl | SSC CHSL Photo & Signature Kit | R037 | S/A/A | /exam-kits/ssc-chsl |
| /exam-kits/ssc-gd | SSC GD Photo & Signature Kit | R038 | S/A/A | /exam-kits/ssc-gd |
| /exam-kits/tnea | TNEA Photo & Signature Kit | R049 | S/A/A | /exam-kits/tnea |
| /exam-kits/tnpsc | TNPSC Photo & Signature Resizer · outside registry | R034 alias | A/A/A | /tnpsc-photo-resizer |
| /exam-kits/tnpsc-group-4 | TNPSC Group 4 Photo & Signature Resizer · outside registry | R056 alias | A/A/A | /tnpsc-group-4-photo |
| /exam-kits/tnusrb | TNUSRB SI / PC Photo & Signature Resizer · outside registry | R061 alias | A/A/A | /tnusrb-photo-resizer |
| /exam-kits/trb | TN TRB Photo & Signature Resizer · outside registry | R062 alias | A/A/A | /trb-photo-resizer |
| /exam-kits/uae | UAE Photo Resizer · outside registry | R055 alias | A/A/A | /uae-photo-resizer |
| /exam-kits/uk-passport | UK Passport Photo & Signature Kit | R051 | S/A/A | /exam-kits/uk-passport |
| /exam-kits/upsc | UPSC Photo & Signature Resizer · outside registry | R035 alias | A/A/A | /upsc-photo-resizer |
| /exam-kits/us-ds-160 | US DS-160 Photo Resizer · outside registry | R050 alias | A/A/A | /visa-photo-resizer |
| /exam-notifications | Indian Exam Notifications | R021 | S/A/A | /exam-notifications |
| /exam-photo-checker | Government Exam Photo Validator Guide | R120 | N/A/A | /exam-photo-checker |
| /exam-study-planner | Exam Study Planner | R118 | N/A/A | /exam-study-planner |
| /excel-csv-merger | Excel & CSV Merger | R072 | N/A/A | /excel-csv-merger |
| /excel-to-csv | Excel to CSV Converter | R074 | N/A/A | /excel-to-csv |
| /flow | Formzilo Flow — File Workspace | R001 | S/A/A | /flow |
| /flow/batch-processing | Formzilo Flow — Batch File Processing & ZIP Export · outside registry | R001 tab | N/A/A | /flow/batch-processing |
| /flow/image-workspace | Formzilo Flow — Image Resize, Crop & Format Workspace · outside registry | R001 tab | N/A/A | /flow/image-workspace |
| /flow/pdf-workspace | Formzilo Flow — Browser-Local PDF Workspace · outside registry | R001 tab | N/A/A | /flow/pdf-workspace |
| /gate-photo-resizer | GATE Photo & Signature Kit | R059 | S/A/A | /gate-photo-resizer |
| /government-salary-calculator | Government Job In-Hand Salary Calculator | R129 | S/A/A | /government-salary-calculator |
| /gpa-calculator | Semester GPA Calculator | R114 | N/A/A | /gpa-calculator |
| /heic-to-jpg | HEIC to JPG Converter | R087 | S/A/A | /heic-to-jpg |
| /hindi-ocr | Hindi OCR (Image to Hindi Text) | R125 | N/A/A | /hindi-ocr |
| /hindi-typing-test | Hindi Typing Test | R102 | N/A/A | /hindi-typing-test |
| /how-it-works-privacy | How Browser-Local Privacy Works | 21B | S/A/A | /how-it-works-privacy |
| /how-we-verify | How We Verify Exam Rules | 09A | S/A/A | /how-we-verify |
| /ibps-po-clerk-kit | IBPS PO Photo & Signature Kit | R039 | S/A/A | /ibps-po-clerk-kit |
| /image-to-pdf | Image to PDF & KB Compressor | R013 | S/A/A | /image-to-pdf |
| /image-to-text | Image & Scanned PDF to Text (OCR) | R123 | N/A/A | /image-to-text |
| /image-to-webp | Image to WebP Converter | R091 | N/A/A | /image-to-webp |
| /jpg-to-png | JPG to PNG Converter | R090 | N/A/A | /jpg-to-png |
| /justify-text-online | Justify Text & DOCX Online | R077 | N/A/A | /justify-text-online |
| /lic-photo-resizer | LIC AAO / ADO Photo & Signature Kit | R058 | S/A/A | /lic-photo-resizer |
| /my-exams | My Exams & Application Tracker | R022 | N/A/A | /my-exams |
| /neet-jee-photo | NEET UG Photo & Signature Kit | R043 | S/A/A | /neet-jee-photo |
| /official-portals | Official Indian Exam & Application Portals Directory · outside registry | 09A | S/A/A | /official-portals |
| /passport-photo-sheet | Passport Photo Sheet Maker (A4 & 4x6) | R009 | S/A/A | /passport-photo-sheet |
| /passport-seva-photo | Passport Seva Photo & Signature Kit | R048 | S/A/A | /passport-seva-photo |
| /pdf-compressor | PDF Compressor | R063 | S/A/A | /pdf-compressor |
| /pdf-merger | PDF Merger (Drag-to-Reorder) | R015 | S/A/A | /pdf-merger |
| /pdf-table-to-excel | PDF Table to Excel | R069 | N/A/A | /pdf-table-to-excel |
| /pdf-to-jpg | PDF to JPG / PNG | R079 | N/A/A | /pdf-to-jpg |
| /pdf-to-word | PDF to Word Converter | R067 | S/A/A | /pdf-to-word |
| /pdf-tools | PDF Tools (Split, Rotate, Delete, Compress) | R014 | N/A/A | /pdf-tools |
| /percentage-calculator | Percentage Calculator | R111 | N/A/A | /percentage-calculator |
| /photo-background | Photo Background Tools | R011 | S/A/A | /photo-background |
| /photo-checker | Smart Exam Photo Checker | R119 | N/A/A | /photo-checker |
| /photo-name-date-strip | Photo with Name & Date Strip | R005 | S/A/A | /photo-name-date-strip |
| /photo-signature-joiner | Photo + Signature Joiner | R008 | S/A/A | /photo-signature-joiner |
| /png-to-jpg | PNG to JPG Converter | R089 | N/A/A | /png-to-jpg |
| /preset-builder | Custom Preset Builder | R019 | N/A/A | /preset-builder |
| /privacy-policy | Privacy Policy | 21B | S/A/A | /privacy-policy |
| /qr-code-generator | QR Code Generator | R097 | N/A/A | /qr-code-generator |
| /remove-duplicates-excel | Remove Duplicates from Excel | R071 | N/A/A | /remove-duplicates-excel |
| /remove-line-breaks | Remove Line Breaks | R110 | N/A/A | /remove-line-breaks |
| /resources | Applicant Resources, Official Portals & Free Study Links · outside registry | 09A | S/A/A | /resources |
| /resume-maker | Resume Maker | R084 | S/A/A | /resume-maker |
| /resume-maker-for-freshers | Resume Maker for Freshers | R085 | N/A/A | /resume-maker-for-freshers |
| /rrb-photo-resizer | RRB NTPC Photo & Signature Kit | R041 | S/A/A | /rrb-photo-resizer |
| /rule-changes | Public Exam Rule Changelog | 09A | N/A/A | /rule-changes |
| /sbi-po-clerk-kit | SBI PO / Clerk Photo & Signature Kit | R057 | S/A/A | /sbi-po-clerk-kit |
| /sign-pdf | Sign PDF Online (Local) | R121 | N/A/A | /sign-pdf |
| /signature-cleaner | Signature Background Cleaner | R007 | S/A/A | /signature-cleaner |
| /sip-calculator | Beginner SIP Calculator | R130 | S/A/A | /sip-calculator |
| /smart-fix | Formzilo Smart Fix | R131 | N/A/A | /smart-fix |
| /sitemap | HTML Sitemap | 18A | N/A/A | /sitemap |
| /split-sheet-by-column | Split Sheet by Column Value | R075 | N/A/A | /split-sheet-by-column |
| /ssc-photo-signature | SSC CGL Photo & Signature Kit | R036 | S/A/A | /ssc-photo-signature |
| /student-tools | Student & Everyday Tools Hub | R017 | S/A/A | /student-tools |
| /study-timetable-maker | Study Timetable Maker | R117 | N/A/A | /study-timetable-maker |
| /tam-to-unicode | TAM / TAB to Unicode | R106 | N/A/A | /tam-to-unicode |
| /tamil-font-converter | Tamil Font Converter | R103 | N/A/A | /tamil-font-converter |
| /tamil-ocr | Tamil OCR (Image to Tamil Text) | R124 | N/A/A | /tamil-ocr |
| /tamil-typing-test | Tamil Typing Test | R101 | N/A/A | /tamil-typing-test |
| /terms | Terms & Conditions | 21B | S/A/A | /terms |
| /text-cleaner | Text Cleaner | R108 | N/A/A | /text-cleaner |
| /text-to-excel | Messy Text to Excel | R068 | N/A/A | /text-to-excel |
| /thumb-impression-cleaner | Thumb Impression Cleaner & Resizer | R006 | N/A/A | /thumb-impression-cleaner |
| /tnpsc-group-4-photo | TNPSC Group 4 Photo & Signature Kit | R056 | S/A/A | /tnpsc-group-4-photo |
| /tnpsc-photo-resizer | TNPSC Photo & Signature Kit | R034 | S/A/A | /tnpsc-photo-resizer |
| /tnpsc-signature-resizer | TNPSC Signature Resizer (10–20 KB) | R096 | N/A/A | /tnpsc-signature-resizer |
| /tnusrb-photo-resizer | TNUSRB SI / PC Photo & Signature Kit | R061 | S/A/A | /tnusrb-photo-resizer |
| /trb-photo-resizer | TN TRB Photo & Signature Kit | R062 | S/A/A | /trb-photo-resizer |
| /typing-test | Typing Speed Test | R100 | N/A/A | /typing-test |
| /uae-photo-resizer | UAE Photo & Signature Kit | R055 | S/A/A | /uae-photo-resizer |
| /unicode-to-bamini | Unicode to Bamini Converter | R105 | N/A/A | /unicode-to-bamini |
| /unlock-pdf | Unlock PDF (Owner Password) | R082 | S/A/A | /unlock-pdf |
| /upi-qr-code-generator | UPI QR Code Generator | R098 | S/A/A | /upi-qr-code-generator |
| /upsc-photo-resizer | UPSC Photo & Signature Kit | R035 | S/A/A | /upsc-photo-resizer |
| /visa-photo-resizer | US DS-160 Photo & Signature Kit | R050 | S/A/A | /visa-photo-resizer |
| /watermark-pdf | Add Watermark to PDF | R081 | S/A/A | /watermark-pdf |
| /webp-to-jpg | WebP to JPG Converter | R088 | N/A/A | /webp-to-jpg |
| /wifi-qr-code-generator | WiFi QR Code Generator | R099 | N/A/A | /wifi-qr-code-generator |
| /word-counter | Word Counter & Text Cleaner | R083 | N/A/A | /word-counter |
| /word-document-formatter | Word Document Formatter | R076 | N/A/A | /word-document-formatter |
| /word-to-pdf | Word to PDF Converter | R066 | S/A/A | /word-to-pdf |
