# 07 · Requirements traceability

The master records and per-entry rows form one matrix joined by ID. Paths resolve under src unless repository-root files, public, scripts, tests/e2e or .github. P0 release or privacy gate, P1 high, P2 planned, P3 optional. S single path, M several components, L cross-feature, XL platform-wide. Dependencies are IDs. Open work is proposed, Hold requires independent authorization or evidence. Level numbers are ownership, not a mandatory sequence.

| ID | Priority | Size | Needs | Existing | Expected change | Evidence paths | Pass condition | Required tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| 00A | P0 | M | - | Registry, source and dist | Freeze audit evidence | package.json, scripts/, src/routes/ | All generated and catalog paths accounted for | Build, crawl, registry join and browser probes | Audited |
| 01A | P1 | M | 00A | Shared UI and independent engines | Document common local task contract and add regression fixtures without replacing engines | components/flow/FlowWorkspace.jsx, utils/localTask.js, utils/fileInspection.js, utils/fileMetrics.js, utils/batchExport.js, hooks/useNumericPreferences.js, utils/tabNavigation.js | One image and one PDF adapter preserve error, retry, cancel and final outputs with no file transmission | Malformed, retry, abort and network assertions | Implemented, local checks passed |
| 01B | P1 | S | 00A | Separate registry, route lists and metadata | Add read-only parity report and preserve exceptions | data/featureRegistry.js, scripts/check-parity.mjs, scripts/lib/routeBaseline.json, scripts/lib/routeParity.mjs | Classify all 169 and 26 extras, detect drift in locale routes and canonicals | Fixture missing route plus full build diff | Implemented, local checks passed |
| 02A | P0 | M | 00A | Four ZIP writers overwrite normalized names | Apply unique filename allocation before all ZIP writes | components/SpreadsheetCleanerTool.jsx, components/datalab/DataLabWorkspace.jsx, components/ImageConverterTool.jsx, components/PdfCompressorTool.jsx, utils/batchExport.js | Each successful group or file has a unique entry with the right bytes | Extract four-key, duplicate stem, truncated and Indic archives | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| 02B | P0 | S | 00A | PhotoChecker retains prior report and URL | Bind report to exam and file, release previews | components/PhotoCheckerTool.jsx, utils/photoChecker.js | Switch or failed file cannot show stale checks, zero URLs after exit | TNPSC → UPSC, bad replacement, unmount counters | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| 02C | P1 | M | 00A | Storage read during first render | Reuse guarded post-mount restoration | components/TypingTestTool.jsx, components/StudentCalcSuiteTool.jsx, hooks/useSavedList.js | Saved history and countdown survive refresh without hydration recovery | SSR direct load empty, seeded, legacy and denied storage | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| 02D | P2 | S | 01B | Several defaultTab and defaultMode values only open generic controls | Expose distinct active-mode banners, route sync, and highlighted actions for all 8 spreadsheet and 5 word-counter modes | components/SpreadsheetCleanerTool.jsx, components/WordCounterTool.jsx, tests/level25-6-medium-fixes.test.jsx | Route-specific action identifiable on entry with all existing actions preserved | Direct visits to all 10 specialized routes in Chromium + unit checks | Implemented locally (Level 25.6; 58/58 suites, 311/311 tests, 10/10 Chromium modes passed) |
| 03A | P2 | S | 01A | Approved tokens and workspace | Extend shared tokens/controls; align Navbar search accessible name and ResumeMaker preview heading order | styles/tokens.css, styles/controls.css, components/ui/, components/Navbar.jsx, components/ResumeMakerTool.jsx, components/ToolWorkspace.css, components/FileDropZone.jsx, tests/level25-6-medium-fixes.test.jsx | No layout regression at 360–1366, keyboard focus and heading order clean | Chromium name-match, Ctrl+K dialog, heading order, and 360/390/768/1366 widths | Implemented locally (Level 25.6; full manual AT/zoom audit pending) |
| 04A | P1 | M | 01B | Search, favorites, recents, guided assistant | Preserve language and distinguish tasks, guides and hubs | pages/HomePage.jsx, components/HomeTasks.jsx, components/GlobalSearchModal.jsx, data/featureRegistry.js, data/taskSearch.js, utils/assistantEngine.js, tests/discovery.test.jsx | Keyboard search returns correct size target, locale and back path | Tamil, Hindi, English queries, favorites, escape and reset | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| 05A | P2 | M | 02B,01A | Photo diagnosis links out | Explicit same-tab fix handoff | components/PhotoCheckerTool.jsx, components/ImageEditorPanel.jsx | Chosen file and exam reach correct editor once without persistence | Accept, decline, refresh and back | Implemented, local checks passed |
| 05B | P1 | L | 01A, 02B, 03A, 04A | Existing local processors and registry | Add Smart Fix for file inspection, requirement parsing, confirmation, comparison and validated download | pages/SmartFixPage.jsx, utils/smartFix/, tests/smart-fix.test.js, tests/e2e/smart-fix.spec.mjs | User can edit constraints and retry without changing the original or transmitting files | Synthetic image and PDF, malformed, impossible, cancellation, memory and locale checks | Implemented, [local evidence](08-IMPLEMENTATION-STATUS.md) |
| 06A | P2 | L | 01A | Flow queue and transforms | Build compatible reorderable pipelines, eight editable recipes, local slots, validated JSON and configuration links | components/flow/, components/DocumentScannerTool.jsx, pages/SmartFixPage.jsx, utils/flow/ | Explicit transfer, previews, undo/reset, per-file progress, cancel, retry, checked exports and ZIP | flowPipeline.test.js, workspace-foundation.test.jsx, tests/e2e/flow-pipelines.spec.mjs | Implemented, local checks passed |
| 07A | P1 | M | 01A | Image tools, presets and camera fallback | Byte bounds, alternative quality, comparisons, crop and ink warnings, metadata privacy, print planning, preset sharing and multi-export | components/ImageEditorPanel.jsx, components/ExamPhotoExport.jsx, utils/imageReview.js, utils/imageProcessor.js | Checked local copies, no simulated live submission, explicit transfer and camera cleanup | advancedImages.test.js, tests/e2e/advanced-images.spec.mjs | Local checks passed. Physical camera and print pending |
| 08A | P1 | L | 02A | PDF inspection, thumbnail and integrity helpers | Extend existing checks to exported documents and batch results | utils/pdfHealth.js, components/PdfReview.jsx, utils/pdfCompressorEngine.js, tests/e2e/pdf-health.spec.mjs | Report unreadable output, page count, size misses and selectable-text tradeoff | Reopen rotated, mixed, oversized, cancelled and scanned fixtures | Implemented locally, see 08 |
| 09A | P1 | L | 00A | 29 structural kits and 231 unverified rules | Prioritize source review by high-risk slot | data/exams/, data/verifiedRules.json, utils/ruleVerification.js | Only supported rules carry status, scope, official source and review date | check:rules, expired source, incomplete gate and warning checks | Implemented locally (29 kits, rules remain unverified pending official review) |
| 10A | P1 | M | 09A | Tracker, ten undated references and checklist | Clarify personal versus official dates | pages/MyExamsPage.jsx, data/notifications.js, utils/examTracker.js, components/ExamKitWorkspace.jsx, tests/level10-readiness.test.jsx | No fabricated dates, restore and reminder work across timezone boundary | JSON round trip, empty date, storage failure, metadata sync and ICS opening | Implemented locally (39/39 suites, 233/233 tests; browser notification limits documented) |
| 11A | P1 | M | 02C | Two calculator families | Verify edge cases and label formula assumptions | utils/calculators.js, utils/studentCalculators.js, utils/academicSuite.js, components/AcademicSuitePanel.jsx, pages/CalculatorsPage.jsx, tests/level11-calculators.test.jsx | Displayed and exported totals agree on documented fixtures; no unsupported university rules or guaranteed return claims | Cutoff birthdays, zero, GPA, arrears, leap day, attendance recovery, working days, rounding, loan/SIP scenarios | Implemented locally (40/40 suites, 240/240 tests) |
| 12A | P2 | M | 01A | Resume profiles and letter controls | Validate draft isolation and output fidelity | components/ResumeMakerTool.jsx, components/CareerWorkspacePanel.jsx, utils/resumeEngine.js, utils/careerWorkspace.js, tests/level12-career-workspace.test.jsx | No profile bleed, readable PDF and DOCX, transparent scoring, no hiring promises | JD match, link/size checks, multiple versions, long/international names, multi-page PDF and DOCX export | Implemented locally (41/41 suites, 246/246 tests) |
| 13A | P1 | L | 02C | Tesseract, Tamil mapping and timed typing | Verify cold dependencies and script accuracy | components/OcrTool.jsx, components/TamilFontConverterTool.jsx, components/WordCounterTool.jsx, utils/languageProductivity.js, tests/level13-language-productivity.test.jsx | Low-confidence review, Unicode metrics, Tamil recovery, safe cleanup preview and honest accuracy notes | Three scripts, emoji/ZWJ, abbreviations, mixed URL/email/number, confidence buckets | Implemented locally (42/42 suites, 250/250 tests; cold CSP test remains 13B) |
| 13B | P1 | M | 00A | OCR works in plain preview but worker import fails under generated policy | Verify worker, core and language assets against deployed policy without broad exceptions | public/_headers, components/OcrTool.jsx, utils/pdfToWord.js | Image and PDF OCR succeed under intended headers or fail with correct actionable cause | Cold and warm Chromium with exact headers for eng, tam and hin plus denied asset test | Open |
| 14A | P1 | L | 02A,02D | Grid and Word transformations | Preserve rows and formatting through conversion | utils/dataCleaner.js, utils/documentProductivity.js, components/SpreadsheetCleanerTool.jsx, components/WordFormatterTool.jsx, tests/level14-document-productivity.test.jsx | Leading zeros, ambiguous dates, conflicts and CSV formulas safeguarded; independent XLSX reopen passes | Quoted CSV, formula injection, Indian numbers, 1,000-row multi-sheet XLSX reopen, PDF uncertainty, headings and warnings | Implemented locally (43/43 suites, 255/255 tests) |
| 15A | P1 | M | 02A | Synchronous DataLab previews | Bound heavy work, make cancel effective | components/datalab/DataLabWorkspace.jsx, components/datalab/DataChartPanel.jsx, utils/datalab/ | ReDoS/XXE/size caps enforced, SVG/PNG chart export, column profiling, undo/redo, reusable transforms and abort/timeout guards | Malformed JSON/XML/SQL, ReDoS, Unicode CSV, 2,000-row transforms, presets, cancel and timeout | Implemented locally (44/44 suites, 259/259 tests) |
| 16A | P2 | S | 01A | QR encoders and export | Check readability and sensitive fields | components/QrGeneratorTool.jsx, components/EverydayUtilitiesPanel.jsx, utils/qrGeneratorEngine.js, utils/everydayUtilities.js, tests/level16-everyday-utilities.test.jsx | Readability checks, safe decode preview, no stored credentials/payments, no auto-opened links, barcode/file/unit/PDF utilities working | Wi-Fi escapes, UPI confirm, blocked schemes, Code 39, magic bytes, unit/size math, Wi-Fi/cert/ID PDF exports | Implemented locally (45/45 suites, 264/264 tests) |
| 17A | P2 | M | 21A,23A | Persistent drafts on shared machines | Add Browsing Centre Mode with session isolation | components/flow/BrowsingCentrePanel.jsx, components/flow/FlowWorkspace.jsx, utils/browsingCentre.js, tests/level17-browsing-centre.test.jsx | New session revokes object URLs, clears queue and recent tools, stores operator prefs only, and discloses OS download/print limits | Session isolation, URL revocation, recent-history wipe, prefs isolation, service bill and local receipt PDF | Implemented locally (46/46 suites, 267/267 tests) |
| 18A | P1 | M | 01B | 39 guides, repeated presets, empty changelog | Verify claims, tighten overclaims and publish synthetic evidence workflow | data/guides.json, data/editorialEvidence.js, pages/HowWeVerifyPage.jsx, pages/ChangelogPage.jsx, docs/v3/18-EDITORIAL-EVIDENCE-PROCESS.md, tests/level18-editorial-quality.test.jsx | Examples reproducible from engines, limitations visible, no invented release notes, 8 priority demos prerendered | Editorial math/engine parity, guides.json overclaim check, rendered HTML check | Implemented locally (47/47 suites, 270/270 tests; 39-guide backlog documented) |
| 19A | P1 | S | 00A | Missing FAQ fields on three paths | Align schema with rendered FAQ source | pages/PhotoNameDatePage.jsx, scripts/check-schema.mjs, tests/level19-technical-seo.test.jsx | Each question and answer nonempty and visible on demand | Non-empty FAQPage assertion across all 591 routes | Implemented locally (48/48 suites, 273/273 tests) |
| 19B | P1 | S | 00A | Conflicting Tamil header patterns | Verify specific Tamil pilot override after wildcard noindex | public/_headers, scripts/generate-seo-shells.mjs, components/SeoHead.jsx, tests/level19-technical-seo.test.jsx | Pilot rule appended after wildcard rule in dist/_headers; edge replay pending | Header matrix, canonical, reciprocal alternate and sitemap | Implemented locally; live edge response check pending |
| 19C | P1 | M | 01B | Legacy router and static host exceptions | Add missing localized redirect rules in _redirects and verify 404/trailing slashes | routes/AppRoutes.jsx, public/_redirects, wrangler.jsonc, tests/level19-technical-seo.test.jsx | Supported localized aliases resolve cleanly; missing paths serve noindex 404.html | Localized redirects, wrangler 404-page config, internal crawl | Implemented locally; live edge response check pending |
| 20A | P2 | L | 19B,04A | Partial translations and one Tamil pilot | Wire i18nHelpers into production UI, keep script-ratio gating and human-review markers | context/LanguageContext.jsx, data/translations.json, utils/i18nHelpers.js, components/SpreadsheetCleanerTool.jsx, components/WordCounterTool.jsx, components/PwaStatusBar.jsx, pages/PrivacyPolicyPage.jsx, tests/level25-6-medium-fixes.test.jsx | Zero missing UI keys, mostly-English routes gated noindex, reviewRequired markers explicit | Key parity, locale helpers wired, LOCALE_INDEXING restricted | Implemented locally (Level 25.6; native Tamil/Hindi review pending) |
| 21A | P0 | M | 00A | Drawn signatures auto-persist | Minimize retention, explicit opt-in and clear controls | components/SignPdfTool.jsx, pages/PrivacyPolicyPage.jsx, tests/level21-adsense-privacy.test.jsx | Default drawing leaves no persisted mark, old saved mark removable, policy matches behavior | No writeCompatStorage in SignPdfTool, legacy delete control, policy check | Implemented locally (50/50 suites, 281/281 tests) |
| 21B | P0 | M | 00A | Deferred advertising and analytics startup | Cancel deferred injection on consent revocation; keep off until CMP approved | context/ConsentContext.jsx, utils/adScriptLoader.js, config/siteConfig.js, tests/level21-adsense-privacy.test.jsx | Denied or revoked state cancels timers and prevents script injection; ad_personalization stays denied | Grant → revoke before 3s timer test, fake timers | Local cancellation and default denial tested. CMP pending · [25.5](25-5-PRIVACY-ADSENSE-FIX.md) |
| 21C | P1 | S | 21B | Commented seller and conditional slots | Require validated owner configuration, reviewed consent integration and guide-index placement | public/ads.txt, components/AdSlot.jsx, docs/v3/21-ADSENSE-READINESS-AND-PRIVACY.md | No live unit without publisher ID and consent; sensitive surfaces excluded | Empty ADSENSE_CLIENT, commented ads.txt, checklist documented | Guide index only. Activation blocked pending external approval · [25.5](25-5-PRIVACY-ADSENSE-FIX.md) |
| 22A | P2 | M | 21B | Optional analytics and local activity | Define consent-aware allowlisted event layer and growth tracking template | utils/analytics.js, docs/v3/22-PRIVACY-ANALYTICS-AND-GROWTH.md, tests/level22-privacy-analytics.test.jsx | 12 allowlisted events, strict 5-key PII sanitizer, dedupe, immediate revocation; providers stay disabled by default | Consent denied/granted/revoked, sentinel leak prevention, dedupe, unconfigured provider | Local lifecycle and browser delivery tested with mocks. Disabled by default · [25.5](25-5-PRIVACY-ADSENSE-FIX.md) |
| 23A | P1 | M | 01A | Versioned SW and offline shell | Wire offlineManager into PwaStatusBar (controlled update, stale warning) and PrivacyPolicyPage (storage estimate, cache clear, confirmed data wipe) | public/sw.js, public/manifest.webmanifest, utils/offlineManager.js, components/PwaStatusBar.jsx, pages/PrivacyPolicyPage.jsx, tests/level25-6-medium-fixes.test.jsx | Query strings/APIs/files never cached; controlled update; confirmed clear preserves unrelated keys | Unit checks + Chromium offline controls/confirmation/key-preservation | Implemented locally (Level 25.6; live HTTPS SW upgrade test pending) |
| 24A | P1 | L | 01A | Split chunks, pixel worker and partial cleanup | Harden HTML preview sanitization, untrusted filenames, hidden-input focus, and compare bundle/CWV/header baseline | vite.config.js, utils/wordToPdf.js, utils/download.js, utils/securityHardening.js, components/PhotoCheckerTool.jsx, docs/v3/24-PRODUCTION-HARDENING-REPORT.md, tests/level24-production-hardening.test.jsx | No unsafe preview tags/schemes, BiDi/traversal/reserved filenames neutralized, visible focus cues, headers intact, lazy chunks isolated | XSS preview, filename sanitization, magic bytes, error redaction, headers, a11y, manualChunks | Implemented locally (53/53 suites, 294/294 tests; live field CWV & physical device checks pending) |
| 25A | P0 | L | 02A,02B,02C,13B,19A,19B,19C,21A,23A,24A | Local checks and separate hosting | Gate future release on evidence and owner approval | package.json, tests/e2e/, .github/workflows/verify-and-deploy.yml, wrangler.jsonc | All applicable P0/P1 closed or explicitly accepted, ads remain disabled unless separately approved, rollback documented | Full local suite, actual edge smoke after authorization, restore rehearsal | Hold |

## Level 1 evidence

01A covers the Flow image and PDF adapters and numeric settings in Batch Resizer. See src/tests/local-task.test.js and src/tests/workspace-foundation.test.jsx. 01B covers stable IDs, route exceptions and generated locale parity. See src/tests/route-parity.test.js and npm run check:parity. [Implementation status](08-IMPLEMENTATION-STATUS.md) records the exact scope and browser evidence. These checks do not close later per-tool requirements.

## Task requirements

Each T ID corresponds to the same-numbered R row in [01](01-TOOL-INVENTORY.md), including its promise, implementation, actual formats, source key, level and verification state. Parent supplies existing implementation context, priority, source files, acceptance criteria and tests. Each task has the additional dependency on its listed parent. A second issue ID requires that defect regression as well. Size is incremental test effort after parent work. Each is open for verification, even when one workflow succeeded. No duplicated engine build is implied.

**Additional pass criterion for every row** · Enter the exact route, demonstrate the task in its title using the recorded input, verify its primary output or link, address the listed gap, and confirm no change to canonical, heading, educational text, locale or file privacy. Repeat with invalid input, retry, keyboard and narrow screen where applicable. For exam rows include all listed slots and warning visibility. For hubs verify filters where present and linked targets. The shared parent test and row-specific test are both required.

| ID | Task | Parent | Also needs | Priority | Size | Source key | Additional test objective | Status |
|---|---|---|---|---|---|---|---|---|
| T001 | /flow | 06A | — | P2 | S | flow/FlowWorkspace | Mixed-queue cancellation, retry and re-entry | Implemented, local checks passed |
| T002 | /datalab | 15A | 02A | P0 | M | datalab/DataLabWorkspace | Split grouped CSV without missing rows and stop long previews | L02 repair tested, primary task open |
| T004 | /custom-kb-resizer | 07A | — | P1 | S | CustomCompressor | Verify unreachable size guidance | L07 local checks passed, see 08 |
| T005 | /photo-name-date-strip | 07A | 19A | P1 | S | PhotoNameDateTool | FAQ fields empty. Check long names | L07 local checks passed, see 08 |
| T006 | /thumb-impression-cleaner | 07A | — | P1 | S | ThumbCleanerTool | Retain faint ridges | L07 local checks passed, see 08 |
| T007 | /signature-cleaner | 07A | — | P1 | S | SignatureCleanerTool | Verify thin strokes | L07 local checks passed, see 08 |
| T008 | /photo-signature-joiner | 07A | — | P1 | S | PhotoSignatureJoinerTool | Confirm slot order on narrow phones | L07 local checks passed, see 08 |
| T009 | /passport-photo-sheet | 07A | — | P1 | S | PhotoSheetMakerTool | Measure 100% print scale | L07 local checks passed, see 08 |
| T010 | /dpi-changer | 07A | — | P1 | S | DpiChangerTool | Check pixel invariance after patch | L07 local checks passed, see 08 |
| T011 | /photo-background | 07A | — | P1 | S | PhotoBackgroundTool | Test edge halos | L07 local checks passed, see 08 |
| T012 | /batch-resizer | 07A | — | P1 | S | BatchResizerTool | Test mid-batch recovery | L07 local checks passed, see 08 |
| T013 | /image-to-pdf | 08A | — | P1 | S | PdfTool | Check landscape orientation | L08 implemented, shared checks in 08 |
| T014 | /pdf-tools | 08A | — | P1 | S | PdfTool | Check ranges and distinguish merger link | L08 implemented, shared checks in 08 |
| T015 | /pdf-merger | 08A | — | P1 | S | PdfMergerTool | Confirm non-drag reordering | L08 implemented, shared checks in 08 |
| T016 | /document-tools | 04A | — | P1 | S | @DocumentTools | Verify count against catalog | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| T017 | /student-tools | 04A | — | P1 | S | @StudentTools | Check regional search terms | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| T018 | /exam-checklist | 10A | — | P1 | S | ExamChecklistTool | Verify exam isolation | Open |
| T019 | /preset-builder | 09A | — | P1 | S | PresetBuilderTool | Reject invalid bounds | Open |
| T020 | /exam-kits | 09A | — | P1 | S | @ExamKits | Distinguish authority and geography | Open |
| T021 | /exam-notifications | 10A | — | P1 | S | @ExamNotifications | Dates gated. Verify dated event provenance | Open |
| T022 | /my-exams | 10A | — | P1 | S | @MyExams | Round-trip notes across imports | Open |
| T023 | /calculators | 04A | — | P1 | S | @Calculators | Distinguish school and finance paths | Implemented, local checks passed ([08](08-IMPLEMENTATION-STATUS.md)) |
| T034 | /tnpsc-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T035 | /upsc-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T036 | /ssc-photo-signature | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T037 | /exam-kits/ssc-chsl | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T038 | /exam-kits/ssc-gd | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T039 | /ibps-po-clerk-kit | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T040 | /exam-kits/ibps-clerk | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T041 | /rrb-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T042 | /exam-kits/rrb-group-d | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T043 | /neet-jee-photo | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T044 | /exam-kits/jee-main | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T045 | /exam-kits/india-post-gds | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T046 | /exam-kits/pan-nsdl | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T047 | /exam-kits/pan-utiitsl | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T048 | /passport-seva-photo | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T049 | /exam-kits/tnea | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T050 | /visa-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T051 | /exam-kits/uk-passport | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T052 | /exam-kits/schengen-visa | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T053 | /exam-kits/canada-ircc | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T054 | /australia-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T055 | /uae-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T056 | /tnpsc-group-4-photo | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T057 | /sbi-po-clerk-kit | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T058 | /lic-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T059 | /gate-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T060 | /cuet-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T061 | /tnusrb-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T062 | /trb-photo-resizer | 09A | — | P1 | S | ExamKitWorkspace | Validate notification per slot | Open |
| T063 | /pdf-compressor | 08A | 02A | P0 | M | PdfCompressorTool | Duplicate batch names overwrite. Check cap | L08 implemented, shared checks in 08 |
| T064 | /compress-pdf-to-50kb | 08A | 02A | P0 | S | PdfCompressorTool | Duplicate batch names overwrite. Check cap | L08 implemented, shared checks in 08 |
| T065 | /compress-pdf-to-100kb | 08A | 02A | P0 | S | PdfCompressorTool | Duplicate batch names overwrite. Check cap | L08 implemented, shared checks in 08 |
| T066 | /word-to-pdf | 14A | — | P1 | S | WordToPdfTool | Compare Indic glyphs and layout | L08 review cues added, L14 open |
| T067 | /pdf-to-word | 14A | — | P1 | S | PdfToWordTool | Check columns and reading order | L08 review cues added, L14 open |
| T068 | /text-to-excel | 14A | — | P1 | S | SpreadsheetCleanerTool | Check delimiter detection | Open |
| T069 | /pdf-table-to-excel | 14A | — | P1 | S | SpreadsheetCleanerTool | Check page and column boundaries | L08 review cues added, L14 open |
| T070 | /csv-cleaner | 14A | 02D | P1 | S | SpreadsheetCleanerTool | Check blank row handling | Open |
| T071 | /remove-duplicates-excel | 14A | 02D | P1 | S | SpreadsheetCleanerTool | Check key selection | Open |
| T072 | /excel-csv-merger | 14A | — | P1 | S | SpreadsheetCleanerTool | Check header alignment | Open |
| T073 | /csv-to-excel | 14A | 02D | P1 | S | SpreadsheetCleanerTool | Check UTF-8 import | Open |
| T074 | /excel-to-csv | 14A | 02D | P1 | S | SpreadsheetCleanerTool | Check active sheet choice | Open |
| T075 | /split-sheet-by-column | 14A | 02A | P0 | M | SpreadsheetCleanerTool | Extract and compare each group after filename normalization | L02 repair tested, primary task open |
| T076 | /word-document-formatter | 14A | — | P1 | S | WordFormatterTool | Check embedded images | Open |
| T077 | /justify-text-online | 14A | — | P1 | S | WordFormatterTool | Check justification scope | Open |
| T078 | /assignment-format-tool | 14A | — | P1 | S | WordFormatterTool | Check assignment margins | Open |
| T079 | /pdf-to-jpg | 08A | — | P1 | S | PdfToImagesTool | Check partial failure cleanup | L08 implemented, shared checks in 08 |
| T080 | /add-page-numbers-pdf | 08A | — | P1 | S | PdfPageNumbersTool | Check rotated margins | L08 implemented, shared checks in 08 |
| T081 | /watermark-pdf | 08A | — | P1 | S | PdfWatermarkTool | Check mixed page sizes | L08 implemented, shared checks in 08 |
| T082 | /unlock-pdf | 08A | — | P1 | S | PdfUnlockTool | Verify readability and disclose text loss | L08 implemented, shared checks in 08 |
| T083 | /word-counter | 14A | — | P1 | S | WordCounterTool | Check compound words | Open |
| T084 | /resume-maker | 12A | — | P2 | S | ResumeMakerTool | Check multi-profile switching | Open |
| T085 | /resume-maker-for-freshers | 12A | — | P2 | S | ResumeMakerTool | Check internship sample replacement | Open |
| T086 | /ats-friendly-resume-builder | 12A | — | P2 | S | ResumeMakerTool | Check ATS reading order | Open |
| T087 | /heic-to-jpg | 07A | 02A | P0 | S | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T088 | /webp-to-jpg | 07A | 02A | P0 | S | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T089 | /png-to-jpg | 07A | 02A | P0 | M | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T090 | /jpg-to-png | 07A | 02A | P0 | S | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T091 | /image-to-webp | 07A | 02A | P0 | S | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T092 | /bmp-to-jpg | 07A | 02A | P0 | S | ImageConverterTool | Duplicate output names overwrite. Check codec | L07 local checks passed, see 08 |
| T093 | /compress-aadhaar-pdf | 08A | 02A | P0 | S | PdfCompressorTool | Duplicate names overwrite. Check legibility | L08 implemented, shared checks in 08 |
| T094 | /compress-pan-card-pdf | 08A | 02A | P0 | S | PdfCompressorTool | Duplicate names overwrite. Check legibility | L08 implemented, shared checks in 08 |
| T095 | /compress-marksheet-pdf | 08A | 02A | P0 | S | PdfCompressorTool | Duplicate names overwrite. Check legibility | L08 implemented, shared checks in 08 |
| T096 | /tnpsc-signature-resizer | 07A | — | P1 | S | CustomCompressor | Verify dimensions against current notice | L07 local checks passed, see 08 |
| T097 | /qr-code-generator | 16A | — | P2 | S | QrGeneratorTool | Check long URLs | Open |
| T098 | /upi-qr-code-generator | 16A | — | P2 | S | QrGeneratorTool | Check amount precision | Open |
| T099 | /wifi-qr-code-generator | 16A | — | P2 | S | QrGeneratorTool | Check escaped delimiters | Open |
| T100 | /typing-test | 13A | 02C | P1 | M | TypingTestTool | History hydration risk. Test IME | L02 repair tested, primary task open |
| T101 | /tamil-typing-test | 13A | 02C | P1 | S | TypingTestTool | History hydration risk. Test IME | L02 repair tested, primary task open |
| T102 | /hindi-typing-test | 13A | 02C | P1 | S | TypingTestTool | History hydration risk. Test IME | L02 repair tested, primary task open |
| T103 | /tamil-font-converter | 13A | — | P1 | S | TamilFontConverterTool | Native review of vowel signs | Open |
| T104 | /bamini-to-unicode | 13A | — | P1 | S | TamilFontConverterTool | Native review of vowel signs | Open |
| T105 | /unicode-to-bamini | 13A | — | P1 | S | TamilFontConverterTool | Native review of vowel signs | Open |
| T106 | /tam-to-unicode | 13A | — | P1 | S | TamilFontConverterTool | Native review of vowel signs | Open |
| T107 | /character-counter | 14A | — | P1 | S | WordCounterTool | Check task focus and Unicode | Open |
| T108 | /text-cleaner | 14A | 02D | P1 | S | WordCounterTool | Check task focus and Unicode | Open |
| T109 | /case-converter | 14A | 02D | P1 | S | WordCounterTool | Check task focus and Unicode | Open |
| T110 | /remove-line-breaks | 14A | 02D | P1 | S | WordCounterTool | Check task focus and Unicode | Open |
| T111 | /percentage-calculator | 11A | — | P1 | S | StudentCalcSuiteTool | Check zero denominator | Open |
| T112 | /average-marks-calculator | 11A | — | P1 | S | StudentCalcSuiteTool | Check unequal maxima | Open |
| T113 | /attendance-calculator | 11A | — | P1 | S | StudentCalcSuiteTool | Check attendance threshold | Open |
| T114 | /gpa-calculator | 11A | — | P1 | S | StudentCalcSuiteTool | Check credit weights | Open |
| T115 | /date-difference-calculator | 11A | — | P1 | S | StudentCalcSuiteTool | Check leap day | Open |
| T116 | /countdown-to-exam | 11A | 02C | P1 | M | StudentCalcSuiteTool | Check stored countdown hydration | L02 repair tested, primary task open |
| T117 | /study-timetable-maker | 11A | — | P1 | S | StudyTimetableTool | Check persistence of settings vs ticks | Open |
| T118 | /exam-study-planner | 11A | — | P1 | S | StudyTimetableTool | Check persistence of settings vs ticks | Open |
| T119 | /photo-checker | 05A | 02B | P0 | M | PhotoCheckerTool | Stale exam report and retained URL. Check handoff | 02B and 05A locally tested |
| T120 | /exam-photo-checker | 05A | 02B | P0 | S | PhotoCheckerTool | Stale exam report and retained URL. Check handoff | 02B and 05A locally tested |
| T121 | /sign-pdf | 08A | 21A | P0 | M | SignPdfTool | Verify drawn data removal and signed PDF placement | L08 implemented, shared checks in 08 · 21A remains open |
| T122 | /document-scanner | 08A | — | P1 | S | DocumentScannerTool | Check perspective and page order | L08 implemented, shared checks in 08 |
| T123 | /image-to-text | 13A | 13B | P1 | M | OcrTool | Worker import policy risk. Measure recognition errors | Open |
| T124 | /tamil-ocr | 13A | 13B | P1 | S | OcrTool | Worker import policy risk. Measure recognition errors | Open |
| T125 | /hindi-ocr | 13A | 13B | P1 | S | OcrTool | Worker import policy risk. Measure recognition errors | Open |
| T126 | /age-eligibility-calculator | 11A | — | P1 | S | StudentCalculator | Check cutoff birthday | Open |
| T127 | /cgpa-to-percentage-calculator | 11A | — | P1 | S | StudentCalculator | Check scale-specific multipliers | Open |
| T128 | /education-loan-emi-calculator | 11A | — | P1 | S | StudentCalculator | Check moratorium interest | Open |
| T129 | /government-salary-calculator | 11A | — | P1 | S | StudentCalculator | Check allowance assumptions | Open |
| T130 | /sip-calculator | 11A | — | P1 | S | StudentCalculator | Check inflation assumptions | Open |
| T132 | /pdf-health-checker | 08A | — | P1 | M | PdfHealthPage | Check protected, malformed, mixed and cancelled inputs | Local Chromium and unit checks passed |
| T131 | /smart-fix | 05B | 05A | P1 | L | SmartFixPage | Compare actual exported bytes and decoded metadata to editable constraints | Implemented, local checks passed |
