# 25.9 · Independent release re-verification

Audited formzilo-v2-premium-indigo at e7acc10f390ab2eedc893308418a2d2c979e565a. Initially clean. Diff against 129effb6b1e5458fc1a55403d263b00d56c9ccce covered 116 files (+14,209 / −1,125). Reviewed remediation deltas for lifecycle, OCR assets, UI, offline, advertising, data processing and tests. Only the three reports were added. See [findings](25-9-FINDINGS-STATUS.md) and [decision](25-9-RELEASE-DECISION.md).

## Reproducible check record

- Exported HEAD with git archive. Used Node 22.24.0 and clean npm ci --offline --no-audit --no-fund using cached packages. First sandbox attempt could not execute esbuild. Isolated retry passed. No project dependencies changed. Used existing external Playwright runner and headless Chromium with temporary configuration. Firefox and geckodriver could not launch due to snap-confine permissions. No WebKit run.
- npm run build passed, 591 prerendered HTML routes. npm test -- --maxWorkers=3 --minWorkers=1 passed 318 tests in 60 files. npm run lint including rules and content, qa, check:parity, check:links, check:sitemap, check:schema, check:duplicates and check:placeholders passed. 116 canonical sitemap URLs and 1,548 parsed JSON-LD blocks. Tests confirm structural integrity, not factual accuracy.
- Two-worker browser run on production preview passed **127/128**. advanced-images.spec.mjs:178 timed out waiting for Download Cleaned PNG on signature-cleaner after immediate navigation/upload. Unchanged isolated test passed **3/3** repetitions. Investigate hydration and upload readiness under concurrent load. No reliable product failure established. PDF health and permission tests passed. Additional private mock build passed **3/3** consent tests with an invalid ad client, mock analytics enabled and intercepted requests. No live ads or account actions.
- Real Chromium layout samples at home 360, Flow 390, resume-maker 768, hi/hindi-ocr 1366 and ta/compress-pdf-to-100kb 390 had scroll width equal to viewport. Keyboard and axe results are in F8. Separate offline test reopened /flow with the network disabled. A synthetic query and API request produced zero sentinel cache keys. Privacy controls cleared app cache and confirmed local profile deletion while preserving unrelated storage. Update lifecycle failed separately.
- No live Cloudflare, physical print or mobile hardware, actual assistive technology, native editorial validation, external calendar clients, field performance, account verification or rollback rehearsal. No fresh Lighthouse score. 25.7 lab timings remain historical.

## Independent export probes

Used synthetic inputs and real production controls. The original shared regression tests supply invalid-input and retry coverage where available. A successful sample does not certify every real-world document.

| IDs | Result |
|---|---|
| T009 | PhotoSheetMakerTool generated one A4 page, 595.28 × 841.89 pt. Poppler counted eight 413 × 531 images at 300 ppi, consistent with 35 × 45 mm. Actual ruler measurement at 100% remains open. |
| T010 | DpiChangerTool changed a blue/yellow 420 × 540 PNG to 299.9994 dpi on both axes. All decoded RGBA bytes matched. Existing suite also checked alpha and orientation. |
| T066–T067 | Synthetic two-page PDF with Student/Score, Alpha1/2, Beta1/2 and a footer returned editable DOCX XML with both pages in order. English DOCX round trip preserved text. Indic output failed. Complex multi-column reading order remains open. |
| T069, T072 | SheetJS reopened eight extracted rows with the boundary issue described in the findings report. Merging LF and CRLF inputs with reversed headers yielded exactly ID,Name then 1,One and 2,Two. No phantom final row. |
| T079–T081 | Invalid page range and selected ZIP passed but no interruption after partial conversion was demonstrated. For numbering and watermark use 600 × 800, same rotated 90°, and 300 × 400 point pages. Poppler bounding boxes put numbers near bottom centre at x≈300,400,150 and DRAFT letters inside each page. T080 and T081 retained. |
| T093–T095 | Each compressor produced 29,998 bytes from the same two-page fixture. Poppler renders at 1,400px long edge matched across all three tools per page. Read the 8pt line Sample 258 012345 89.75 on both pages. Text extraction was empty after rasterization. Prior same-name archives and invalid retry cases passed. No claim of retained selectable text. |
| T098–T099 | jsQR 1.4.0 decoded exported PNGs and independent 1,300px PDF renders. UPI returned demo@example, INR 12.34. Wi-Fi preserved escaped semicolon and colon in Synthetic;Lab and sample:258. Guest card text and rendered QR agreed. Physical scanner interoperability remains under 16A. |
| T100–T106 | All three typing pages retained mixed English, Tamil and Hindi input. Tamil converter and Bamini routes converted tzf;fk; to வணக்கம் and reversed it correctly, including TXT exports. TAM mode left that ASCII sample unchanged. It is not a valid TAM fixture. Native IME scoring, vowel signs and real TAM bytes remain open. |

## Reconciliation

The 25.8 JSON, not the conflicting historical 07 status labels, supplies the starting counts. The ledger below preserves all 36 master and 121 task IDs and original priorities. Retained evidence is not a claim that every route was independently recertified. Local criteria can pass while related physical or hosted checks remain open.

Added T010, T093–T095, T098 and T099. Reopened 03A for accessible naming and focus, and T079 for missing partial failure evidence. The latter is an evidence gap, not a demonstrated bug. Existing 25.8 notes flag T080/81 despite JSON verification. Independent output checks now support retention.

Master review remains open for 11A scenario/export comparisons, 12A multi-profile and layout fidelity, 13A script and IME review, 13B hosted assets, 14A document fidelity, 16A scanning, 18A full worked-claim reproduction, 20A native localization, 23A upgrade control and 24A device, accessibility and field checks. 15A retains verified status from real cancellation, preset, chart and grouped export checks. Remaining per-ID objectives and tests inherit the [checkpoint matrix](25-8-REQUIREMENTS-MATRIX.json), subject to the changes above.

### VERIFIED 94

- P0 · 00A, 02A, 02B, 21A, T002, T063, T064, T065, T075, T087, T088, T089, T090, T091, T092, T093, T094, T095, T119, T120, T121

- P1 · 01A, 01B, 02C, 04A, 05B, 07A, 08A, 15A, 19A, T004, T005, T006, T007, T008, T010, T011, T012, T013, T014, T015, T016, T017, T018, T019, T020, T021, T022, T023, T068, T070, T071, T072, T073, T074, T076, T077, T078, T080, T081, T082, T083, T107, T108, T109, T110, T111, T112, T113, T114, T115, T116, T117, T118, T122, T126, T127, T128, T129, T130, T132, T131

- P2 · 02D, 05A, 06A, 17A, 22A, T001, T084, T085, T086, T097, T098, T099

### PARTIAL 44

- P1 · 09A, 11A, 23A, 24A, T009, T034, T035, T036, T037, T038, T039, T040, T041, T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053, T054, T055, T056, T057, T058, T059, T060, T061, T062, T066, T067, T069, T079, T096, T123, T124, T125

- P2 · 03A, 20A

### IMPLEMENTED_UNVERIFIED 13

- P1 · 10A, 13A, 14A, 18A, T100, T101, T102, T103, T104, T105, T106

- P2 · 12A, 16A

### EXTERNALLY_BLOCKED 6

- P0 · 21B, 25A

- P1 · 13B, 19B, 19C, 21C
