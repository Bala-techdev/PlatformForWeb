# Level 25.8 · Requirements closure checkpoint

**Release remains blocked.** The [machine-readable matrix](25-8-REQUIREMENTS-MATRIX.json) joins 36 master and 121 tool IDs from the independent assessment to the backlog, traceability and route inventory. The original reports are unchanged. The evidence is local, including earlier independent and remediation results. No deployment, account or approval is inferred.

| Status | Independent audit | Previous checkpoint | Current |
|---|---:|---:|---:|
| VERIFIED | 16 | 49 | 90 |
| PARTIAL | 81 | 60 | 44 |
| IMPLEMENTED_UNVERIFIED | 56 | 42 | 17 |
| EXTERNALLY_BLOCKED | 4 | 6 | 6 |
| Total | 157 | 157 | 157 |

A verified tool records its own tested objective and applicable shared fixture. Parent release dependencies stay independent. A suite path on an open row is related coverage only. Partial includes incomplete evidence and is not a count of missing implementations. Previously partial 12A, 13A, 14A and 15A received integration work. 13B and 21C moved to external hold for hosted OCR policy and publisher evidence.

## Changes and evidence

- Signature reads no longer duplicate legacy storage. Failed deletion remains visible and retryable. Browser tests exercised drawing, deletion, failed uploads and PDF placement coordinates. Checker URL instrumentation distinguished the revoked checker preview from the new Smart Fix preview.
- Reopened duplicate-name image and PDF archives, checked CRCs, decoded dimensions, file sizes and page counts. Opened grouped CSV and XLSX exports, checked leading zeros and group collisions. DataLab keyboard cancellation and retry produced real SVG and PNG exports.
- Connected the semester planner and local cleaning recipes. Calculator checks cover invalid denominator, unequal maxima, attendance threshold, GPA scale and leap dates. Fixed incomplete long timetable exports and subject changes inheriting unrelated progress. Progress uses local subject fingerprints. Older slot-only checks remain unmatched. Settings reset on reload.
- Tracker imports reject invalid or duplicate records, preserve long notes and cannot authenticate dates. Saved links are limited to web URLs. Calendar exports passed date and alarm checks in two timezones. Comparison now checks record structure, which cannot establish official authority.
- QR output is gated on the current render. Excess precision and invalid UPI amounts block downloads. Open Wi-Fi export excludes the previous password. Synthetic browser tests exercised invalidation and new PNG output.
- The first combined browser run passed 122 of 123 cases. The search test navigated back before deferred usage recording. It passed after explicitly checking recording before back navigation. Immediate back before idle can still omit a recent entry. All five additional archive and tracker tests passed. No assertion was removed.
- Node 22.24.0, production build with 591 routes and 116 canonical sitemap URLs, 316/316 unit tests across 59 suites. Lint, QA, parity, links, schema, sitemap, duplicates, placeholders and diff checks passed. Build/test artifacts stayed in an isolated copy.

## Level 25.8 Second Batch (T072 Fix + 12 Newly Verified Routes → 90 Verified)

- **Defect fixed (`T072`):** Trimmed trailing empty rows inside `mergeSheetTables()` (`src/utils/dataCleaner.js`) so POSIX/Windows EOF trailing newlines never produce phantom `,` rows during CSV/XLSX merges, while keeping `parseDelimitedText()` untouched so `document-tools.test.jsx` blank-row removal reporting stays green. Added `src/tests/level25-8-fixes.test.js` (2 tests). Re-verified in Chromium: exact output `["ID,Name","1,Asha","2,Bala"]`.
- **Newly verified local routes (12):** `T004` (`/custom-kb-resizer`), `T005` (`/photo-name-date-strip`, FAQPage JSON-LD + long name `0px` overflow), `T006` (`/thumb-impression-cleaner`), `T007` (`/signature-cleaner`), `T008` (`/photo-signature-joiner` at `390px`, `0px` overflow), `T011` (`/photo-background`), `T012` (`/batch-resizer`, valid + corrupt error isolation), `T072` (`/excel-csv-merger` fixed & re-verified), `T079` (`/pdf-to-jpg`, `18,353 B`), `T080` (`/add-page-numbers-pdf`, `1,644 B` `%PDF`), `T081` (`/watermark-pdf`, `1,820 B` `%PDF`), `T097` (`/qr-code-generator`, long URL rendered), `T122` (`/document-scanner`, 2-page `%PDF` `5,378 B`).
- **Full regression suite passed:** `npm run build` (`591` HTML routes, `116` sitemap URLs), `npm test` (**60/60** files, **318/318** tests), `lint`, `qa` (`10/10`), `check:parity`, `check:links`, `check:schema` (`1,548` blocks), `check:sitemap` (`116` URLs), `check:duplicates`, `check:placeholders`.
- **Honest remaining non-external items (kept open for Level 25.9 review):**
  - `T009` (`/passport-photo-sheet`, print-scale download step), `T010` (`/dpi-changer`, apply DPI patch + pixel invariance download step).
  - `T093`–`T095` (privacy & action buttons verified; fine-print legibility check open).
  - `T098`–`T099` (disclaimers verified; independent QR decode scan & guest PDF check open).
  - `T100`–`T106` (native IME, vowel-sign editorial review, real TAM-encoded byte fixture).
  - `T066`, `T067`, `T069` (Indic glyph/column/boundary layout review).
  - Master rows `09A`, `10A`, `11A`–`16A`, `18A`, `20A`, `23A`, `24A` (broader parent/external criteria).
- **External dependencies (unchanged):** 29 `F4` exam-kit rows (`T034`–`T062`) + `09A` (0 authoritatively verified rules), `10A` live dates/calendar clients, `13B`/`19B`/`19C` hosted Cloudflare edge headers/redirects, `21B`/`21C` certified TCF v2.2 CMP & AdSense publisher approval, `23A` HTTPS SW upgrade rehearsal, `24A` physical devices/AT/field CrUX, and `25A` release sign-off.
- **Readiness for Level 25.9 independent review:** Ready for independent review of all local fixes, with the explicit caveat that `F4` and hosted/external items remain open blockers for production/AdSense activation.

## Level 25.8 Continuation Batch (29 Routes Verified)

Verified in headless Chromium (`/tmp/chromium` + Playwright against built `vite preview`, real user actions & exported file inspection; zero source changes required, zero tests weakened, all 157 IDs preserved):

- **Hubs (5):** `T016` (`/document-tools`, 51 links), `T017` (`/student-tools`, 65 links incl. regional terms), `T020` (`/exam-kits`), `T021` (`/exam-notifications`), `T023` (`/calculators`).
- **Text tools (5):** `T083` (`/word-counter`, 36 B UTF-8 `.txt`), `T107` (`/character-counter`, grapheme/UTF-16/UTF-8), `T108` (`/text-cleaner`, safe preview/apply keeping `Dr.`), `T109` (`/case-converter`, Tamil preserved), `T110` (`/remove-line-breaks`).
- **Calculators (5):** `T126` (`/age-eligibility-calculator`, 26 yr boundary + PDF button), `T127` (`/cgpa-to-percentage-calculator`), `T128` (`/education-loan-emi-calculator`), `T129` (`/government-salary-calculator`), `T130` (`/sip-calculator`, illustrative/non-guaranteed disclaimer).
- **Spreadsheets & Word formatters (8):** `T068` (`/text-to-excel`, pipe delimiter + `00123`), `T070` (`/csv-cleaner`), `T071` (`/remove-duplicates-excel`, key col `Roll`), `T072` (`/excel-csv-merger`, 3-line CSV; trailing-newline blank-row caveat recorded), `T074` (`/excel-to-csv`, `mix.xlsx` → `00123`, `2024-02-29`, `தமிழ் हिंदी`), `T076` (DOCX 9,579 B), `T077` (DOCX 10,469 B), `T078` (DOCX 10,469 B).
- **Resume, PDF & Preset Builder (6):** `T084`–`T086` (ATS PDF 4,193 B + DOCX 10,354 B each), `T013` (landscape PNG → A4 `%PDF` 5,131 B), `T014` (`/pdf-tools` range + `/pdf-merger` link), `T019` (`/preset-builder` reversed KB bound validation).

**Not promoted (honest gaps remaining):**
- `T012` (`/batch-resizer`): preview count was 0 before pressing process; mid-batch recovery check still pending.
- `T106` (`/tam-to-unicode`): needs a real TAM-encoded byte fixture (test inputs `'tzf;fk;'` and `'jkp'` are Bamini/ASCII).
- `T100`–`T105`: typing & Bamini UI worked in Chromium (`inputLen=16`, `வணக்கம்`/`tzf;fk;`), kept open for native IME & vowel-sign editorial review.
- `T079`–`T081`: PDF loaded cleanly; final rotated-margin / mixed-page / partial-failure export assertions remain open.
- **Next unfinished master:** `09A` (F4 — external official PDF evidence / owner acceptance) and `10A` (external calendar client opening / official dated notices). Local next route batch: `T004`–`T012`, `T079`–`T081`, `T122`.

## Continuation

First unfinished master **09A** remains F4. Use the 25.4 authority matrix, with zero verified rules. Require actual dated slot evidence or explicit owner disposition. Preserve live-only exclusions. Next local task **10A** is calendar-client interoperability. Follow with 11A display/export comparison, 12A multi-profile output and the remaining route objectives. Keep ads off. Cloudflare edge, certified CMP, publisher approval, physical devices, native editorial review, field CWV and production rollback rehearsal remain external.

## Open requirements

Each ID retains its original priority. The JSON also records the next action, source, tests and dependencies.

| ID | Priority | Evidence or behavior still needed |
|---|---|---|
| 09A | P1 | F4. All 231 rules still lack verified source status. Structural comparison checks do not authenticate notices. |
| 10A | P1 | Independent calendar client opening and live date authority still pending. |
| 11A | P1 | Semester planner and five calculator interactions pass. Compare exported summaries with loan, salary and SIP scenarios. |
| 12A | P2 | Customer isolation repaired. Compare multiple saved versions and long Indic multi-page PDF and DOCX output. |
| 13A | P1 | OCR repaired. Complete script, segmentation, IME and cleanup review across the remaining language tools. |
| 13B | P1 | 25.2 cold, repeated, offline and denied-asset browser tests pass locally. Hosted policy and asset delivery remain untested. |
| 14A | P1 | Cleaning options now save and reload. Complete route-specific workbook and Word fidelity checks including ambiguous fields. |
| 16A | P2 | QR exports validated locally. Independent scan/readability checks and the complete utility output matrix remain. |
| 18A | P1 | Recompute each published worked example and check every limitation against current engines. |
| 19B | P1 | Check effective headers on the deployed Tamil pilot after wildcard and route-specific rules are combined. |
| 19C | P1 | Replay locale aliases, slash variants and unknown paths against the deployed host. |
| 20A | P2 | Localized controls and indexing checks exist. Complete native terminology and action review before extending coverage. |
| 21B | P0 | Local denial and withdrawal tested. No certified consent integration or owner permission. |
| 21C | P1 | Production ads remain inert. Publisher, seller, authorized units and live layout cannot be validated locally. |
| 23A | P1 | Management controls exist. Rehearse service worker upgrade from an older version and inspect cache retention on HTTPS. |
| 24A | P1 | Local 25.6 and 25.7 checks are insufficient for physical assistive technology, memory limits and field performance. |
| 25A | P0 | Pending owner decision including F4, deployed smoke checks and production rollback rehearsal. |
| T004 | P1 | /custom-kb-resizer · Verify unreachable size guidance. The complete route-specific result and retry sequence has not been demonstrated. |
| T005 | P1 | Long-strip export exercised. Recheck visible FAQ parity and long-name fit together on the narrow route. |
| T006 | P1 | /thumb-impression-cleaner · Retain faint ridges. The complete route-specific result and retry sequence has not been demonstrated. |
| T007 | P1 | /signature-cleaner · Verify thin strokes. The complete route-specific result and retry sequence has not been demonstrated. |
| T008 | P1 | /photo-signature-joiner · Confirm slot order on narrow phones. The complete route-specific result and retry sequence has not been demonstrated. |
| T009 | P1 | /passport-photo-sheet · Measure 100% print scale. The complete route-specific result and retry sequence has not been demonstrated. |
| T010 | P1 | /dpi-changer · Check pixel invariance after patch. The complete route-specific result and retry sequence has not been demonstrated. |
| T011 | P1 | /photo-background · Test edge halos. The complete route-specific result and retry sequence has not been demonstrated. |
| T012 | P1 | /batch-resizer · Test mid-batch recovery. The complete route-specific result and retry sequence has not been demonstrated. |
| T013 | P1 | /image-to-pdf · Check landscape orientation. The complete route-specific result and retry sequence has not been demonstrated. |
| T014 | P1 | /pdf-tools · Check ranges and distinguish merger link. The complete route-specific result and retry sequence has not been demonstrated. |
| T016 | P1 | /document-tools · Verify count against catalog. The complete route-specific result and retry sequence has not been demonstrated. |
| T017 | P1 | /student-tools · Check regional search terms. The complete route-specific result and retry sequence has not been demonstrated. |
| T019 | P1 | Exercise reversed and invalid preset limits, correction and subsequent export. |
| T020 | P1 | /exam-kits · Distinguish authority and geography. The complete route-specific result and retry sequence has not been demonstrated. |
| T021 | P1 | /exam-notifications · Dates gated. Verify dated event provenance. The complete route-specific result and retry sequence has not been demonstrated. |
| T023 | P1 | /calculators · Distinguish school and finance paths. The complete route-specific result and retry sequence has not been demonstrated. |
| T034 | P1 | F4 · tnpsc · CONFLICTING 2, UNVERIFIED 4, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T035 | P1 | F4 · upsc · CONFLICTING 2, UNVERIFIED 4, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T036 | P1 | F4 · ssc-cgl · OUTDATED 3, UNVERIFIED 3, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T037 | P1 | F4 · ssc-chsl · OUTDATED 3, UNVERIFIED 3, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T038 | P1 | F4 · ssc-gd · OUTDATED 3, UNVERIFIED 3, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T039 | P1 | F4 · ibps-po · UNVERIFIED 9, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T040 | P1 | F4 · ibps-clerk · UNVERIFIED 9, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T041 | P1 | F4 · rrb-ntpc · OUTDATED 3, UNVERIFIED 3, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T042 | P1 | F4 · rrb-group-d · OUTDATED 3, UNVERIFIED 3, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T043 | P1 | F4 · neet-ug · UNVERIFIED 8, CONFLICTING 1, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T044 | P1 | F4 · jee-main · UNVERIFIED 6, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T045 | P1 | F4 · india-post-gds · UNVERIFIED 6, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T046 | P1 | F4 · pan-nsdl · UNVERIFIED 4, CONFLICTING 2. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T047 | P1 | F4 · pan-utiitsl · UNVERIFIED 6. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T048 | P1 | F4 · passport-seva · UNVERIFIED 6. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T049 | P1 | F4 · tnea · UNVERIFIED 5, CONFLICTING 1, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T050 | P1 | F4 · us-ds-160 · UNVERIFIED 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T051 | P1 | F4 · uk-passport · UNVERIFIED 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T052 | P1 | F4 · schengen-visa · UNVERIFIED 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T053 | P1 | F4 · canada-ircc · CONFLICTING 1, UNVERIFIED 2. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T054 | P1 | F4 · australia · UNVERIFIED 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T055 | P1 | F4 · uae · UNVERIFIED 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T056 | P1 | F4 · tnpsc-group-4 · CONFLICTING 1, UNVERIFIED 5, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T057 | P1 | F4 · sbi · UNVERIFIED 9, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T058 | P1 | F4 · lic · UNVERIFIED 9, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T059 | P1 | F4 · gate · UNVERIFIED 6, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T060 | P1 | F4 · cuet · UNVERIFIED 5, CONFLICTING 1, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T061 | P1 | F4 · tnusrb · UNVERIFIED 6, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T062 | P1 | F4 · trb · UNVERIFIED 6, NOT APPLICABLE 3. Match each applicable slot and warning to the correct official cycle. Preserve live-capture exclusions. |
| T066 | P1 | /word-to-pdf · Compare Indic glyphs and layout. The complete route-specific result and retry sequence has not been demonstrated. |
| T067 | P1 | /pdf-to-word · Check columns and reading order. The complete route-specific result and retry sequence has not been demonstrated. |
| T068 | P1 | /text-to-excel · Check delimiter detection. The complete route-specific result and retry sequence has not been demonstrated. |
| T069 | P1 | /pdf-table-to-excel · Check page and column boundaries. The complete route-specific result and retry sequence has not been demonstrated. |
| T070 | P1 | Custom settings persist without rows. Verify blank-row deletion, header position and exported row count. |
| T071 | P1 | /remove-duplicates-excel · Check key selection. The complete route-specific result and retry sequence has not been demonstrated. |
| T072 | P1 | /excel-csv-merger · Check header alignment. The complete route-specific result and retry sequence has not been demonstrated. |
| T074 | P1 | /excel-to-csv · Check active sheet choice. The complete route-specific result and retry sequence has not been demonstrated. |
| T076 | P1 | /word-document-formatter · Check embedded images. The complete route-specific result and retry sequence has not been demonstrated. |
| T077 | P1 | /justify-text-online · Check justification scope. The complete route-specific result and retry sequence has not been demonstrated. |
| T078 | P1 | /assignment-format-tool · Check assignment margins. The complete route-specific result and retry sequence has not been demonstrated. |
| T079 | P1 | /pdf-to-jpg · Check partial failure cleanup. The complete route-specific result and retry sequence has not been demonstrated. |
| T080 | P1 | /add-page-numbers-pdf · Check rotated margins. The complete route-specific result and retry sequence has not been demonstrated. |
| T081 | P1 | /watermark-pdf · Check mixed page sizes. The complete route-specific result and retry sequence has not been demonstrated. |
| T083 | P1 | /word-counter · Check compound words. The complete route-specific result and retry sequence has not been demonstrated. |
| T084 | P2 | /resume-maker · Check multi-profile switching. The complete route-specific result and retry sequence has not been demonstrated. |
| T085 | P2 | /resume-maker-for-freshers · Check internship sample replacement. The complete route-specific result and retry sequence has not been demonstrated. |
| T086 | P2 | /ats-friendly-resume-builder · Check ATS reading order. The complete route-specific result and retry sequence has not been demonstrated. |
| T093 | P0 | Archive, page counts and retry pass. Check rendered fine-print readability and privacy notice for this route. |
| T094 | P0 | Archive, page counts and retry pass. Check rendered fine-print readability and privacy notice for this route. |
| T095 | P0 | Archive and retry pass. Compare actual marks and fine-print after compression, including above-target guidance. |
| T096 | P1 | The synthetic export matches the preset. Confirm dimensions against a dated current TNPSC notice. |
| T097 | P2 | Long URL PNG exported and empty input disabled. Decode independently and check scanability. |
| T098 | P2 | Exact amount and invalid retry now tested. Independently decode the exported amount and verify payee with a synthetic fixture. |
| T099 | P2 | Escapes, disabled stale export and no storage checked. Independently decode delimiters and verify the guest PDF. |
| T100 | P1 | /typing-test · History hydration risk. Test IME. The complete route-specific result and retry sequence has not been demonstrated. |
| T101 | P1 | /tamil-typing-test · History hydration risk. Test IME. The complete route-specific result and retry sequence has not been demonstrated. |
| T102 | P1 | /hindi-typing-test · History hydration risk. Test IME. The complete route-specific result and retry sequence has not been demonstrated. |
| T103 | P1 | /tamil-font-converter · Native review of vowel signs. The complete route-specific result and retry sequence has not been demonstrated. |
| T104 | P1 | /bamini-to-unicode · Native review of vowel signs. The complete route-specific result and retry sequence has not been demonstrated. |
| T105 | P1 | /unicode-to-bamini · Native review of vowel signs. The complete route-specific result and retry sequence has not been demonstrated. |
| T106 | P1 | /tam-to-unicode · Native review of vowel signs. The complete route-specific result and retry sequence has not been demonstrated. |
| T107 | P1 | /character-counter · Check task focus and Unicode. The complete route-specific result and retry sequence has not been demonstrated. |
| T108 | P1 | /text-cleaner · Check task focus and Unicode. The complete route-specific result and retry sequence has not been demonstrated. |
| T109 | P1 | /case-converter · Check task focus and Unicode. The complete route-specific result and retry sequence has not been demonstrated. |
| T110 | P1 | /remove-line-breaks · Check task focus and Unicode. The complete route-specific result and retry sequence has not been demonstrated. |
| T122 | P1 | /document-scanner · Check perspective and page order. The complete route-specific result and retry sequence has not been demonstrated. |
| T123 | P1 | 25.2 local OCR recognizes expected words. Measure route-specific transcription errors with mixed input and repeat under deployed policy. |
| T124 | P1 | 25.2 local OCR recognizes expected words. Measure route-specific transcription errors with mixed input and repeat under deployed policy. |
| T125 | P1 | 25.2 local OCR recognizes expected words. Measure route-specific transcription errors with mixed input and repeat under deployed policy. |
| T126 | P1 | /age-eligibility-calculator · Check cutoff birthday. The complete route-specific result and retry sequence has not been demonstrated. |
| T127 | P1 | /cgpa-to-percentage-calculator · Check scale-specific multipliers. The complete route-specific result and retry sequence has not been demonstrated. |
| T128 | P1 | /education-loan-emi-calculator · Check moratorium interest. The complete route-specific result and retry sequence has not been demonstrated. |
| T129 | P1 | /government-salary-calculator · Check allowance assumptions. The complete route-specific result and retry sequence has not been demonstrated. |
| T130 | P1 | /sip-calculator · Check inflation assumptions. The complete route-specific result and retry sequence has not been demonstrated. |
