# 08 · Implementation status

**L01, L02 P0/P1, L03, L04, L05, L06, L07 and L08 implemented and locally tested. Owner review pending.** Working tree based on 5ffaf09 on formzilo-v2-premium-indigo. 02D and L09–L25 remain open or on hold. No merge or deployment. Root AGENTS.md records the permanent engineering rules.

## Development checkpoint

L00 audit and L01–L08 implementation evidence are preserved below. See [development handoff](DEVELOPMENT-HANDOFF.md) for continuation. The known 02D issue leaves some spreadsheet and word-counter routes on generic controls. L14 document fidelity and L21 privacy review remain open. No open reproduction of the earlier PDF permission or missing prerender bug remains in local tests. A single uninterrupted final PDF browser run, cross-browser and physical-device checks, and eventual production smoke tests remain pending. No release sign-off.

## Level 13 · OCR and language productivity (13A)

- Added `src/utils/languageProductivity.js` reusing `tamilFontConverter.js` and `wordCounter.js`: `OCR_BATCH_LIMITS` (`10` files, `10` PDF pages/file, `20 MB`/file), `OCR_CONFIDENCE_EXPLANATION` (explicitly states OCR is never 100% accurate), `APPLICATION_TEXT_LIMITS` (SEO, SMS, form, and UTF-8 byte caps), `analyzeUnicodeMetrics` (graphemes via `Intl.Segmenter`, UTF-16 units, code points, UTF-8 bytes, script detection), `cleanTextWithPreview` (preserves paragraph breaks and common abbreviations with before/after diff stats), `classifyOcrWords` (high/medium/low confidence bands), `suggestTamilEncoding`, `analyzeTamilConversionQuality`, `convertTamilPreservingEnglish` (splits around URLs, emails, and standalone numbers — avoiding Bamini placeholder collisions), and `recoverTamilDocument` (single-pass detect → convert → clean → warnings/metrics).
- Upgraded `src/components/OcrTool.jsx` with low-confidence word highlighting (`< 75%`), side-by-side original image preview + editable extracted text (with `URL.revokeObjectURL` cleanup), optional X/Y/W/H% region-based OCR, multi-file batch input with memory limits, confidence disclaimer, and TXT/DOCX export.
- Upgraded `src/components/TamilFontConverterTool.jsx` with encoding detection suggestions, unsupported/leftover high-byte warnings, URL/email/number preservation toggle, and one-click `Recover Tamil Document` trigger.
- Upgraded `src/components/WordCounterTool.jsx` with live grapheme, UTF-16 unit, and UTF-8 byte counts, application-specific limit presets, and paragraph/abbreviation-preserving before/after cleanup preview.
- Added `src/tests/level13-language-productivity.test.jsx` (4 tests covering Tamil/Hindi/emoji ZWJ Unicode metrics, abbreviation & paragraph cleanup preview, OCR confidence classification & disclaimers, Tamil encoding detection, mixed URL/email/number preservation, unmapped warnings, and document recovery). Local verification passed: **42/42** test files (**250/250** tests), build (`591` HTML routes, `116` sitemap URLs), lint, QA (`10/10`), parity, links, schema (`1548` blocks), sitemap, duplicates, and placeholders. `13B` deployed-header OCR verification remains open for edge testing.

## Level 12 · Career and resume workspace (12A)

- Fixed `analyzeJdKeywords` in `src/utils/resumeEngine.js` to include `resume.objective` alongside `resume.summary` when comparing job description keywords locally.
- Added `src/utils/careerWorkspace.js` reusing `resumeEngine.js` and `wordToPdf.js`: `PROJECT_BULLET_TEMPLATES`, `INTERVIEW_PREP_CHECKLIST`, `validatePortfolioLinks` (rejects `javascript:`/`data:`/`vbscript:` and malformed URLs), `validateResumePdfSize`, `checkResumeReadabilityAndCompleteness` (transparent 6-check completeness formula, long-line/placeholder/action-verb counts, one-page guidance, explicit no-ATS-guarantee disclaimer), `compareResumeToJobDescription`, `compileCoverLetter`, local resume version management (`loadResumeVersions`, `saveResumeVersion`, `deleteResumeVersion`), local internship application tracker (`loadInternshipApplications`, `saveInternshipApplications`, `INTERNSHIP_STATUSES`), and `exportAssignmentCoverPagePdf` (A4 PDF cover page generator).
- Added responsive `src/components/CareerWorkspacePanel.jsx` and mounted it inside `src/components/ResumeMakerTool.jsx` with version loading (`setResume`), zero uploads, and explicit disclaimers.
- Added `src/tests/level12-career-workspace.test.jsx` (6 tests covering link validation, PDF size limits, completeness/readability/placeholders, JD matching with `objective`, cover letter & local versions/internships, and real multi-page PDF + cover page PDF + DOCX generation with long/international names). Local verification passed: **41/41** test files (**246/246** tests), build (`591` HTML routes, `116` sitemap URLs), lint, QA (`10/10`), parity, links, schema (`1548` blocks), sitemap, duplicates, and placeholders.

## Level 11 · Academic and calculator suite (11A)

- Added shared pure utility module `src/utils/academicSuite.js` reusing `calculators.js` and `studentCalculators.js` without inventing unsupported university rules or guaranteeing financial returns. Covers: CGPA target prediction (`predictTargetCgpa`), semester & arrear credit-weighted GPA planning (`planSemesterAndArrears`), editable Anna University regulation selector (`ANNA_UNIVERSITY_REGULATIONS`, honestly marked `verified: false` linking to `annauniv.edu`), subject-wise attendance (`calculateSubjectWiseAttendance`), attendance recovery calendar (`buildAttendanceRecoveryCalendar`), internal/external marks & required-marks prediction (`calculateInternalExternalMarks`), editable placement eligibility self-check (`evaluatePlacementEligibility`), exam cutoff date explanation incl. leap-day note (`explainExamCutoffDate`), missed study session rescheduling (`rescheduleMissedStudySessions`), revision progress (`calculateRevisionProgress`), productive study hours (`calculateProductiveStudyHours`), working-day calculations (`calculateWorkingDays`), education loan scenario comparisons (`compareEducationLoanScenarios`), salary allowance/deduction explanations (`explainSalaryComponents`), SIP scenario comparisons (`compareSipScenarios`), and structured formula/rounding/limitation metadata (`ACADEMIC_SUITE_META`).
- Added interactive tabbed UI panel `src/components/AcademicSuitePanel.jsx` mounted on `src/pages/CalculatorsPage.jsx` with editable assumptions, visible limitations, and explicit illustrative disclaimers on all financial scenarios.
- Added `src/tests/level11-calculators.test.jsx` (7 comprehensive tests covering math accuracy, edge cases, leap days, arrears, overflow, and disclaimers). Local verification passed: **40/40** test files (**240/240** tests), build (`591` HTML routes, `116` sitemap URLs), lint, QA (`10/10`), parity, links, schema (`1548` blocks), sitemap, duplicates, and placeholders.

## Level 10 · Application readiness dashboard (10A)

- Extended `src/utils/examTracker.js` with `DEFAULT_CHECKLIST`, `computeApplicationReadiness(item, now)` (progress, missing items, deadline state `overdue`/`today`/`urgent`/`upcoming`/`none`, date source `verified`/`user-entered`/`unset`), `markExamChecklistSlotReady(examSlug, documentType, validationSummary)` (stores boolean and numeric `{ width, height, bytes, updatedAt }` metadata only — never file bytes or names), `clearAllApplicationData()`, `exportApplicationDataJson(savedExams, profile)`, and `parseImportedApplicationData(rawText)` (validates schema, strips invalid dates and unexpected binary fields).
- Updated `saveSavedExams`, `saveLocalProfile`, and `clearAllApplicationData` in `src/utils/examTracker.js` to write/remove via `window.localStorage` inside `try/catch` (still removing legacy `examsnap.*` keys) so real `QuotaExceededError` / storage failures surface `{ ok: false, error }` instead of silently succeeding.
- Wired `src/components/ExamKitWorkspace.jsx` to call `markExamChecklistSlotReady` when an exam kit slot reaches a valid `inRange` output with matching dimensions.
- Extended `src/pages/MyExamsPage.jsx` with readiness progress bars, missing-item warnings, verified vs user-entered date badges, deadline state pills, per-slot validation summary readouts (`width × height px, KB`), validated JSON import via `parseImportedApplicationData`, full local reset via `clearAllApplicationData`, storage-error alert display, permission-based browser notification request control (`Notification.requestPermission`), and explicit disclaimers that completing a local checklist does not submit an application, verify eligibility, or store identity files.
- Added `src/tests/level10-readiness.test.jsx` (5 tests covering date boundaries/leap years, progress & date provenance, automatic metadata-only sync, JSON export/import/reset, and `QuotaExceededError` handling). Local verification passed: **39/39** test files (**233/233** tests), build (`591` HTML routes, `116` sitemap URLs), lint, QA (`10/10`), parity (`171` registered, `26` exceptions), links, schema (`1548` blocks), sitemap, duplicates, and placeholders.

## Level 9 · Exam and application kits (09A)

- Implemented versioned v2 requirement schema and validator in `src/utils/examRequirementSchema.js` covering all 29 discovered kits (`tnpsc`, `upsc`, `ssc-cgl`, `ssc-chsl`, `ssc-gd`, `ibps-po`, `ibps-clerk`, `rrb-ntpc`, `rrb-group-d`, `neet-ug`, `jee-main`, `india-post-gds`, `pan-nsdl`, `pan-utiitsl`, `passport-seva`, `tnea`, `us-ds-160`, `uk-passport`, `schengen-visa`, `canada-ircc`, `tnpsc-group-4`, `sbi`, `lic`, `gate`, `cuet`, `tnusrb`, `trb`, `australia`, `uae`).
- Every record exposes authority, examination, application cycle, notification title/number, official URL, direct document URL, page/section, verification date, effective period, photo/signature/declaration/thumb/supporting slots, live capture flag (`liveOnly`), verification status, change history, and Tamil guidance for Tamil Nadu exams.
- All 231 rules across 29 exams remain honestly `unverified` pending manual verification against official notification PDFs; no dates, dimensions, eligibility rules, or citations were invented.
- Added side-by-side requirement comparison UI in `src/components/ExamRequirementComparison.jsx` on `/exam-kits`.
- Updated `src/components/ExamKitWorkspace.jsx` to show Tamil guidance (`lang="ta"`) for Tamil Nadu kits (`tnpsc`, `tnpsc-group-4`, `tnea`, `tnusrb`, `trb`) and include a privacy-safe `<slug>-checklist.txt` manifest inside application-specific ZIP exports.
- Added `src/tests/level9-exam-kits.test.jsx` (5 tests). Local checks passed: **38/38** test files (**228/228** tests), lint, build (`591` HTML routes, `116` sitemap URLs), QA (`10/10`), parity, links, schema (`1548` blocks), sitemap, duplicates, and placeholders.

## Level 8 · Advanced PDF workspace (08A)

- R132 and the existing PDF workflows share local PDF.js inspection. Review covers malformed or protected files, byte size, page geometry and rotation, selectable text, image-heavy pages, contrast, possible blank or matching pages and signature indicators. Recommendations are page-specific. Preview comparisons can miss details or flag similar layouts. No signature authentication or automatic page removal.
- Review is limited to 32 MiB combined and 60 pages. Larger documents may need separate review. Heavy images can be omitted by the preview decoder. Cancellation stops rendering and releases workers. The 65-page Chromium fixture used 6.4 MB of main JavaScript heap before review, 10.7 MB after 60 previews and 7.7 MB after clearing and garbage collection. This sample excludes native canvas and worker memory.
- Review repeated pages before merging. Check actual compressed bytes, target misses and enlarged marksheet details before submission. Aadhaar and PAN tools warn about sensitive copies. Other updates cover selective page image ZIPs, manual four-corner scanner correction, page numbering exclusions, purpose-based watermarks and signing without automatic mark storage.
- Word conversion highlights uncertain pages and warns about layout changes. Extracted tables flag missing cells and irregular column counts. The table reader now destroys the PDF.js loading task even on failure. Complex layouts, reading order and Indic fidelity remain L14 work.
- PDF.js authenticates the password in memory. Copying checks its permission Set for copy, print and modification. Missing, incorrect or insufficient authorization blocks export. The separate rasterized copy loses text selection and interactive features. Keep the original, particularly for signed documents. No new app dependencies. Encrypted test files were created offline with pypdf using synthetic fixture credentials.
- Local evidence in `src/tests/pdfHealth.test.js`, `src/tests/document-tools.test.jsx` and `tests/e2e/pdf-health.spec.mjs`. 223 unit and integration tests passed. Chromium passed 10 PDF scenarios and the remaining DOCX and table scenario on targeted retest. Download checks included reopening generated documents, checking page counts and archive contents, and comparing actual compressed bytes with the UI. Lint, production build, QA crawl, route parity, links, schema, sitemap, duplicate and placeholder checks passed. Three localized checker routes bring the total to 591 with 116 sitemap URLs. Real-device memory and production smoke testing remain unverified.

## Level 7 · Advanced image tools (07A)

The [inventory](01-TOOL-INVENTORY.md) maps the 16 assigned routes and shared consumers. Work extends the uncommitted Level 6 baseline. No route, dependency, deployment header or verification-status changes.

### Image checks and exports

- The target encoder uses ceiling for minimum bytes and floor for maximum bytes at 1024 bytes per KB. Empty integer intervals fail. The editor verifies encoded type, actual bytes and decoded dimensions after density changes. Auto JPEG can offer three additional distinct-size copies from the original rendered canvas. Narrow limits, flat images and codec quantization can yield fewer. Manual quality and lossless PNG do not offer alternatives. Individual nonmatching previews are labelled. Batch and kit ZIPs exclude failed targets.
- Side-by-side previews show sampled sharpness, brightness and border variation. These are heuristics affected by subject, crop and scale. JPEG previews show the chosen fill. HEIC uses deferred decoding. Stamp fitting uses text measurement and rejects illegible layouts. The cleaners compare dark pixel counts for a possible drop over 20 percent and flag aggressive settings. No identity inference, reconstruction or synthesized strokes. Inspect the source and retake if necessary.
- Custom KB Resizer → upload a photo → One photo for multiple exams. Choose SBI, LIC, GATE, TNUSRB or TN TRB starter settings. Each uses a separate centre crop of the original, without editor stamps. Inspect the previews, check the target portal and download individual matching copies or a ZIP. Preset Builder links include the user-supplied preset label. Use a nonpersonal label. Custom KB links carry numeric configuration and format only.
- DPI Changer preserves JPEG/PNG encoded pixels on the standard patch path. Optional re-encoding drops original EXIF including GPS. It can affect quality, profiles or animation and cannot redact visible information. Sheet optimization compares portrait and landscape grids with the current spacing, without rotating individual portraits. Example costs use ceiling of copies divided by capacity times the editable per-sheet rate plus the setup fee. Print at actual size and check physical dimensions.
- Camera policy remains restrictive. With the existing Cloudflare camera restriction, use the file picker or device capture when available. In permitted environments, browser camera access is user-initiated and tracks stop on close, page hide, slot exit and late acquisition after teardown. A local photo never substitutes for a required live portal capture.

### Evidence and remaining checks

The conservative SSC and RRB photo gate keeps other slots available. The [SSC notice](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_CAPF_2026.pdf#page=32) and [RRB CEN 01/2026](https://www.rrbcdg.gov.in/uploads/2026/01-ALP/012026ALP-CEN.pdf#page=17) illustrate portal live capture in specific recruitment cycles. The 230 × 75 signature starter matches the dimensions in [TNPSC notice 07/2026](https://tnpsc.gov.in/document/english/07_2026%20Dated_11.08.2026%20English%20version.pdf#page=24). These checks do not certify other notices or all preset fields. All 231 existing rule statuses remain unverified.

- Isolated production build, lint, QA crawl, parity, internal links, schema, sitemap, duplicate and placeholder checks passed. 588 generated routes and 116 indexable canonical URLs. Vitest passed 217 tests across 36 files.
- Chromium passed 18 image scenarios plus seven Flow and Smart Fix regressions. Tests include fractional bounds, four different JPEG sizes, multi-preset ZIP, mixed batch, decoded band orientation, HEIC, BMP, WebP, transparency, EXIF removal, PNG density, print PDF, long strip, preset privacy, paste, camera denial and mock stream teardown, live restrictions and single-use Joiner transfer. The fixture directory contains generated color bands and a tagged JPEG with synthetic orientation and GPS data for removal tests. No personal data or real biometrics. HEIC encoding used a temporary test-only library outside the repository.
- Physical cameras, printers, other browsers and portal acceptance are unverified. No official verification or deployment is implied.

## Level 6 · Advanced Formzilo Flow (06A, R001/T001)

Open **Flow → Pipelines** and add files using the existing picker or drop area. Select a starter or edit the displayed steps. Drag rows or use Up and Down. Run explicitly after reviewing the settings. Each file follows the same recipe separately. The image, PDF and batch tabs retain their own processing controls.

- College admission documents converts each image to A4 PDF and applies a PDF ceiling. Government exam photograph crops, converts to JPEG and limits size. Signature preparation cleans on white before JPEG encoding and a size check. Marksheet PDF compression applies a PDF ceiling and keeps an already compliant PDF unchanged.
- Website image optimization converts to WebP with a size limit. Receipt scanning converts a receipt image to JPEG, limits the image size and packages it in A4 PDF. Use Document Scanner for page capture, filters or multiple pages. Batch image conversion defaults to WebP. Multiple exam photo preparation applies one editable JPEG crop and size target to multiple photos. Use separate runs for different requirements. All settings are examples. No portal rules or verification flags changed.
- Steps consume the previous validated output. Each size limit applies at that point in the chain. Place a limit last for a final byte ceiling. Review centre crops, signature stroke loss, transparency and animation flattening. Strong PDF compression can rasterize pages and remove selectable text, forms and digital signatures. No alteration of originals. Undo retains 20 configuration edits. Reset restores starter steps. Editing steps or changing queue membership invalidates results.
- The serial Flow worker reports individual progress, isolates errors and retries failed or cancelled inputs only. Cancellation blocks late publication even if a native decoder must finish. Clear Queue or leave to release files. Completed files have before/after previews (first page for PDFs), individual downloads and a ZIP with generated numbered filenames. Limits are 10 inputs, 12 MB per file, 4096 px per side and 6 MP per image, 20 pages subject to the PDF rendering budget, 32 MB aggregate ZIP input. Larger combined results require individual downloads.
- Document Scanner → Flow and Flow ↔ Smart Fix use an explicit one-time same-tab handoff. Router state holds an opaque token. The file expires after 30 seconds if unclaimed. Leaving the workspace discards the other files. No automatic execution or signing.
- Five local slots store only explicitly saved configuration. Delete slot clears one. JSON files and URL fragments use the same restricted schema, for example `{"version":1,"steps":[{"op":"convert","format":"webp"},{"op":"limit","maxKB":200}]}`. Only convert, resize, clean, limit, paper and compress are supported. Import rejects extra fields, unsupported formats, out-of-range numbers, incompatible step order, more than 10 steps and JSON over 4 KB. No script evaluation, filenames or file contents in recipes. Anyone with a link can read its settings.

### L06 verification

The isolated production build generated 588 routes and 116 self-canonical sitemap entries. All 210 Vitest tests passed in 35 suites using that build, including hydration. Run the build before hydration checks because they read dist HTML. The older checkout dist failed the home hydration case and was left untouched. Lint (rule and content checks), QA crawl, parity, internal links, schema, sitemap, duplicates, placeholders and Git whitespace checks passed. Chromium passed five Flow and two Smart Fix scenarios covering all eight starters at selected 360 px, 768 px and desktop viewports. No new dependencies.

See `src/tests/flowPipeline.test.js` for allowlist, chain, cancellation, partial failure and output checks. The keyboard test covers tab wrapping and panel association. `tests/e2e/flow-pipelines.spec.mjs` uses synthetic images and PDFs, checks real downloads and reopens ZIP entries. Physical mobile devices and non-Chromium codecs remain unverified.

## Level 5 · Formzilo Smart Fix

Baseline is the uncommitted L04 tree on formzilo-v2-premium-indigo. 05A was the original same-tab transfer. 05B and R131/T131 track the expanded user request. No dependency changes, server uploads or external inference.

### 05A · One-time handoff

Photo Checker retains the selected file only in its current in-memory analysis. The user can open a fresh editor without transfer, send the photo to the chosen exam editor, or use it in Smart Fix. Only an opaque token enters navigation state. The in-memory offer is destination-bound, consumed once and expires in 30 seconds. Refresh and Back/Forward do not restore transferred bytes. No exam values are inferred as verified portal rules.

### 05B · Requirements and corrections

- SmartFixPage uses FileDropZone for picker, drop and clipboard files. Text goes into the instruction box. File signatures, bounded image headers and actual decoders establish the source type. Renamed files use their bytes. PDF inspection uses pdf-lib and renders page thumbnails with PDF.js. Only the first page is displayed.
- English rules in requirements.js support KB and MB ranges and bounds, exact pixel dimensions, JPEG/JPG, PNG, WebP, PDF, DPI, aspect ratio, page counts, signature and photograph context, and white or transparent background targets. KB uses 1024 bytes. Missing targets stay blank. A grey background is an observation. Conflicts need explicit edits. Unrecognized text can be missed, so users review the extracted fields.
- report.js compares original and final bytes, decoded pixels, ratio, JFIF or PNG density and page counts. Corner brightness comes from Photo Checker. Background and identity remain visual checks. Signature cleaning is opt-in. No photographic background replacement, face authentication, PDF page deletion, image/PDF conversion or acceptance guarantee.
- process.js reuses Flow geometry and encoding with the shared target-size search, signature cleaner, JPEG/PNG metadata writers and strong PDF compressor. PDF compression may rasterize text and remove interactive content. Confirmation is required for changes. Inputs remain untouched. Outputs are reopened and mismatches are visible, including a distinctly labelled non-matching download. Files are never padded. Replacing a file, editing, retrying, cancelling or leaving invalidates stale output. Non-interruptible browser calls can finish internally.
- Conservative limits apply to both inputs and exports. Up to 12 MB, 4096 px per side, 6 megapixels, 20 PDF pages and a 12-million-pixel estimated PDF render budget with page geometry checks. No guarantee against device-specific memory pressure. Existing engine support limits editable DPI to 72–1200 for this workflow.
- Registry, homepage, Flow, Photo Checker and PDF Compressor include Smart Fix. The new route and its two language-prefixed pages are prerendered and noindex pending content review. Vite preview now serves directory indexes for extensionless page requests instead of falling back to the homepage on reload. Cloudflare configuration is unchanged.

### Local evidence

- All 205 tests in 34 files passed, including 21 Smart Fix tests. Two additional Playwright tests passed against production preview using the existing isolated browser runner. Fixtures generate a synthetic two-tone image and text PDFs. Tested ambiguous values, malformed files, impossible bounds, strict byte limits, guardrails, cancellation and one-time transfer.
- Chromium exported a 3,518-byte 200 × 230 JPEG with both density axes at 300 DPI, a 5,276-byte PNG with 200 DPI and a 1,224-byte WebP. A 0.1 KB JPEG limit produced a non-matching result. A two-page PDF passed unchanged byte-for-byte at 500 KB. A 1 KB request yielded a readable 10,103-byte two-page copy that exceeded the target. A delayed encoder completed after cancellation without publishing a download.
- Browser checks covered paste, drag/drop, picker, conflicting format correction, accepted and declined transfers, refresh and Back/Forward. No external or non-GET requests observed in the export run. Checked 360, 390, 768, 1024 and 1440 px, plus localized mobile renders. Targeted light/dark axe checks reported no flagged contrast, input label, button name or ARIA value violations. Physical devices and assistive technology remain untested.
- Isolated build, lint, QA, parity, links, schema, sitemap, duplicates and placeholder checks passed. 170 registered routes plus 26 exceptions across three locales generated 588 pages. Zero broken internal links. 116 indexable sitemap URLs retained. No merge, push or deployment.

## Level 4 · 04A homepage, navigation and search

Implemented on the uncommitted Level 3 baseline. Local review evidence follows.

- The English hero leads with “Fix your files. Finish your application.” The SEO map records the new H1. Existing translated hero headings, metadata and structured data remain intact. HomeTasks links to registered exam, PDF, career, Flow and DataLab workflows. The grid labels editorial picks honestly. Existing directory, privacy explanation, FAQ and original guides remain crawlable.
- taskSearch.js and featureRegistry.js share normalized terms, English, Tamil and Hindi aliases, regional digits, supported size destinations and bounded single-edit matching for longer Latin words. No search service or query log. The command palette supports Ctrl/Cmd+K, arrows, Enter, Tab and Escape. It labels collections, tools, exam kits, pages and guides. Search routes retain locale prefixes and supported KB settings.
- Continue where you left off reopens recent tool routes and displays recent setting summaries. Users select their files again. Clearing local history keeps favourites. The separate mobile and directory reset removes favourites and history together. No file restoration or new storage keys.
- T016 document directory count and placeholder use the 21-entry source. All 21 document and 35 student routes matched the registry and rendered hub links. T017 student filtering handled Hindi attendance and the Tamil document hub found WhatsApp to Excel. T023 calculator links separate school attendance, semester GPA and education loan EMI.
- Headless Chromium tested all 169 exact registry titles in three locales (507 correct first hits). All 507 target pages contained prerendered H1s. Verified 228 desktop and mobile menu link instances against generated destinations and locale prefixes. Seven requested queries opened the intended tools and Back returned home. Verified keyboard focus, mobile locale switching with query retention, favourites after reload and both history reset modes.
- Homepage layout checks covered 360, 390, 768, 1024 and 1440 px in both themes and all three languages (30 combinations). Targeted axe checks on workflows and search found no flagged issues under the selected contrast and control naming rules. No physical-device or full assistive-technology certification.
- All 184 tests in 33 files passed, including 24 new discovery cases. Isolated production build, lint, QA crawl, parity, links, schema, sitemap, duplicates, placeholders and git diff --check passed. All 585 routes and 116 canonical URLs preserved. Compared with L03, changes were limited to headings, body text and internal links. No unfinished Suspense markers.
- Smart Fix was deferred at L04 and was added locally at L05. All 231 rules remain unverified. The homepage links to starter kits and verification guidance without claiming official confirmation. Official-source verification remains under 09A. Translation expansion and native review remain under 20A. No merge or deployment.

## Level 3 · 03A design system

Extended the uncommitted Level 2 baseline. No new dependencies or changes to processing engines. Owner review pending.

- Shared styling uses tokens.css, controls.css and ToolWorkspace.css for indigo actions, teal results, neutral surfaces, responsive type, target sizes and focus clearance. Existing reduced-motion rules remain active. Wide file pickers align artwork, instructions and action in a row. Narrow pickers stack with a full-width action.
- Navbar and MobileBottomNav retain language and navigation controls. Tools exposes menu and menuitem roles, first/last entry, wrapping Up/Down, Home/End, Tab exit and Escape focus return. Native modal and bottom sheet restore focus. Shared UI includes inputs, buttons, tool cards, empty states, pressed filters, breadcrumbs, tabs, tooltips, toast and labelled data tables.
- DocumentToolShell and ui/ToolControls share processing progress, alerts, success, validation, before/after previews and downloads. Applied in All Tools, DataLab, Photo Checker, Signature Cleaner, Image Converter and PDF Compressor. Signature tabs keep the processed canvas mounted.
- Chromium responsive check covered 200 combinations across ten workspaces, both themes and 360, 390, 768, 1024 and 1440 px. Five workspaces included English, Tamil and Hindi, five English only. File focus checked across all three locales and five widths in both themes. Targeted follow-up checked the corrected menu, mobile navigation, settings sheet, tablet and desktop controls, and loaded signature preview. Sampled axe checks found no remaining flagged contrast or naming failures in the retested editor. This covers emulated Chromium, without physical-device or screen-reader certification.
- Local exports reopened successfully. Signature JPG (4,656 bytes) and PNG (2,263 bytes) both decoded at 192 × 192. Earlier Level 3 export checks also exercised colliding ZIP entries, CSV, XLSX, JPEG, PDF and missed-target warnings.
- Six design regressions added. 160 tests across 32 files passed, including the original menu test. Isolated production build, lint, QA, parity, links, schema, sitemap, duplicates and placeholders passed. Compared with Level 2 across 585 routes and 116 canonical URLs. No unfinished Suspense markers or metadata, link or schema changes. The final build date advanced one day, changing date-derived values in the date calculator and two planning tools across three languages.
- Before and after captures accompany the incremental patch for desktop PDF Compressor, tablet All Tools and dark mobile PNG to JPG. Level 2 P2 defaults (02D) and subsequent levels remain tracked separately.

## Level 2 · Existing functionality repair

Baseline was the uncommitted L01 tree on 5ffaf09. The [matrix](07-REQUIREMENTS-TRACEABILITY.md) assigns three P0/P1 fixes. The 20 linked catalog entries retain their independent follow-up tasks. All 20 loaded directly in headless Chromium at 390 × 840 with service workers blocked. The following workflows used synthetic local data.

### 02A · ZIP integrity and output checks

- R002 and R075. Before repair, A B, A-B, A/B and A?B produced two entries in each splitter. The shared batchExport allocator now reserves final names case-insensitively after normalization. Extracted archives with CRC checks. Compared each source row and ID after UTF-8 CSV decoding in both tools and XLSX parsing in Spreadsheet. All nine groups survived in each export, including two long keys identical through character 40, Tamil, Hindi and constructor. Filtering DataLab to A?B exported just its row. Empty archives raise an error.
- R087–092. Previously only one same-name image survived. On PNG to JPG, same.jpg and same-2.jpg decoded as JPEG at 192 × 192 and 512 × 512 with 4,981 and 12,525 bytes respectively. Encoding failures and stale conversions cannot publish successful files. Clear and unmount release previews.
- R063–065 and R093–095. Previously two same-name PDFs yielded one entry. Extracted two PDFs from PDF Compressor, 5,820 and 11,035 bytes. Checked PDF headers, reopened with pdf-lib, found one and two pages respectively at 300 × 400 pt and loaded each first-page preview. Single and batch results check integrity and actual byte counts before reporting. Blank, 0, 20.5 and 10241 KB were rejected without a download. A 50 KB target yielded 11,011 bytes. A noisy four-page document at 20 KB showed an explicit miss and downloaded as a readable four-page PDF of 152,545 bytes. Compression cannot guarantee a target.

### 02B · Photo Checker

R119–120 share the checker. Previously switching TNPSC to UPSC retained the previous size range and one preview URL survived navigation. A single 51,201-byte PNG now changes from 20–50 to 20–200 KB without reupload. Failed replacement clears the report and releases the preview. Live object URL counts after failure, retry and navigation were 0, 1 and 0. Size comparisons use exact bytes before display rounding. No official verification status changed.

### 02C · Saved state

R100–102 and R116. Before repair seeded countdown and typing pages raised React hydration errors including 418 and 422. Deterministic first render and guarded post-mount restoration preserved the saved countdown and typing history on direct loads across all four routes. Legacy data restored on countdown and typing. Denied storage fell back to defaults without a page exception. Timer expiry reads current typing statistics.

### Regression evidence and limits

- src/tests/level2-repairs.test.jsx adds ten tests covering archive bytes, reserved keys, one-byte size boundaries, SSR hydration, legacy, empty, malformed and denied storage. All 154 tests in 31 files passed. Existing React test warnings remain.
- Isolated npm run build, lint, qa, check:parity, check:links, check:schema, check:sitemap, check:duplicates and check:placeholders passed. Compared all 585 route records to L01. Only countdown body text in English, Tamil and Hindi changed to a deterministic placeholder until mount. Same metadata, links, 1,548 JSON-LD blocks, 116 canonical sitemap entries and zero unfinished Suspense markers.
- Open work includes 02D (P2 route defaults), per-codec and physical-device tests, visual PDF legibility across presets, full IME testing and later-level workflows. Shared-engine samples do not certify every codec or document. L21 privacy gates remain separate. No deployment or production verification.

## 01A · Local task contract

- Use one createLocalWorkspace instance per mounted tool. begin(id) cancels a previous attempt for that ID. finish(id, controller) cannot deregister its replacement. Hold file bytes in memory only. The owner releases preview URLs on removal or retry and calls reset on clear or unmount. Check the captured lifetime signal after asynchronous reads. The download helper owns its transient URL separately.
- inspectWorkspaceFile reads at most 32 header bytes using validation.js. Reports include valid, kind, detectedFormat, code and error plus optional extension and mismatchWarning. Preserve legacy policies for stricter tools. Signature detection does not replace full decoding. fileMetrics supplies compact sizes and aspect-fit dimensions.
- runLocalTask calls an existing processor with signal and onProgress. Intermediate percentages increase up to 99. The returned object has status, progress, error and a successful output only for done. Error and cancelled are distinct. Keep user-facing engine details in the UI only. Start a fresh attempt for retry. Non-interruptible library calls may finish internally after cancellation. Their results are discarded.
- Flow image processing uses the existing two-worker queue of async tasks. Flow PDF operations use the same result contract and propagate abort and compression progress. buildOutputZip reuses Flow filename allocation and lazy JSZip. Single downloads still use triggerBlobDownload. No new processor, cross-page file store or dependency.
- Flow uses native keyboard buttons, scoped status and alert semantics, and horizontal tab navigation with arrows, Home and End. BatchResizerTool restores only widthPx, heightPx, minKB and maxKB after hydration. useNumericPreferences filters unknown values, migrates legacy settings and removes saved defaults. No additional file persistence.
- Tests cover malformed headers, bounded reads, mismatch and oversize, dimensions, preference filtering, hydration, tab interaction, stale results, retry, cancellation, URL cleanup and byte-preserving colliding ZIP names. The shared helper test includes the four-key L00 fixture. The four unrelated ZIP writers remain under 02A.

## 01B · Route contract

Keep FEATURE_REGISTRY as the source and FEATURE_BY_ID as its lookup. IDs survive label changes. Only Flow declares the new optional capabilities so far. Absent metadata means unknown. The independent scripts/lib/routeBaseline.json freezes 169 ID/path pairs and 26 classified exceptions. The read-only comparison expands English, Tamil and Hindi and checks raw canonical targets and indexability, including the Tamil pilot. Update the baseline only for reviewed changes. Negative tests cover missing locale, duplicate IDs, canonical drift and robots drift.

## L01 local evidence (historical)

- Ran npm run build, npm run test, npm run lint, npm run qa, npm run check:parity, npm run check:links, npm run check:schema, npm run check:sitemap, npm run check:duplicates and npm run check:placeholders in an isolated production copy. All passed. 144 tests in 30 suites, including 12 additions. Existing framework warnings and large-chunk warnings remain. Lint is the repository rules and content check.
- Compared both builds with scripts/lib/prerenderedPages.mjs. All 585 route sets and page records match excluding file paths, including visible text, metadata, H1, schema, links, canonical and robots. No unfinished Suspense markers. Same 116 sitemap URLs. No tracked generated files updated.
- Headless Chromium at 390 × 840, disposable profile, service worker blocked. Keyboard file selection rejected a malformed image. Valid PNG converted to WebP. Delayed canvas completion allowed cancelling and retrying one batch item. Two different icons named sentinel.png exported as sentinel.webp and sentinel-2.webp. One-file PDF merge displayed an error, light compression succeeded and the downloaded PDF reopened with matching page count. Cancelling strong compression suppressed download. Legacy batch width survived migration, editing and reload. No page errors, external HTTP requests, non-GET requests, request bodies or sentinel filenames in URLs or localStorage observed in these runs.
- No live host, assistive technology, physical device or full offline certification. For Level 2 start with the collision, stale-report and saved-state fixtures in [05](05-QUALITY-BASELINE.md). Review 02D task defaults separately. Preserve all later privacy, content, ad and deployment gates.

## L00 baseline retained for comparison

Snapshot fa6270d differed from the implementation base only in sitemap dates. Counts and findings below describe the earlier audit.

- 35 master requirements including 00A, plus 119 entry-level requirements. See [07](07-REQUIREMENTS-TRACEABILITY.md).
- 169 searchable entries, 119 outside Learn, 115 task paths and four directories. The 115 split into 3 successful samples, 9 entries with reproduced defects, 22 partial or related risks, 81 unverified end to end. No claim of exhaustive correctness.
- 585 HTML routes and 116 sitemap entries. Nine checks passed including 132 tests. Targeted browser probes exposed failures outside those checks.

## Ten findings in decision order (L00 snapshot)

|Rank|Requirement|Evidence and impact|
|---|---|---|
|1|21A|Synthetic drawing remains after clearing and reload. Shared-device privacy risk.|
|2|02A|Four independent ZIP exporters silently collapse entries.|
|3|02B|Photo rule report remains tied to previous exam while fix destination changes. Preview survives navigation.|
|4|02C|Returning countdown and typing users trigger hydration recovery.|
|5|21B, 21C|Deferred consent revocation and sensitive ad placements lack activation evidence. Conditional blocker while advertising is off.|
|6|19A|Twelve FAQ entries across three documents lack required text.|
|7|19B, 19C|Pilot header overlap and missing localized direct redirects need edge confirmation.|
|8|09A, 10A|All 231 rules lack verified evidence. Ten notification entries have no verified dates.|
|9|07A, 13B|Replaying built headers disabled live camera and broke English OCR worker import. Native fallback and real edge responses need testing.|
|10|15A, 24A|Synchronous regex and memory-heavy transforms need bounded processing and failure tests.|

Additional tasks include generic presets (02D), locale gaps (20A), offline retention (23A), editorial review (18A) and shared-session erasure (17A). No production status inferred.

## Handoff

Maintain IDs when updating. For each change record source revision, test fixture, observed result and sign-off before moving Open → Verified. Re-run checks in a disposable copy. Keep investigation evidence separate from completed fixes. [00](00-REPOSITORY-AUDIT.md) is the starting point.
