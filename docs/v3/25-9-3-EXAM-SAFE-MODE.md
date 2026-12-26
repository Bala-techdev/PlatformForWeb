# Level 25.9.3 — `F4` Exam Requirement Safe-Mode Implementation

**Branch:** `formzilo-v2-premium-indigo` (base `a037d37`; existing uncommitted Level 25.9.1 `T066` and Level 25.9.2 `23A`/`F10` changes preserved untouched)
**Scope:** Conservative safe-mode gating for all unverified, outdated, and conflicting exam/application rules across 29 kits and 231 rule records. No merge, push, deployment, owner risk acceptance, or release approval claimed.

## 1. Current Authority Status (`F4` Remains OPEN)

| Metric | Count | Status |
| --- | ---: | --- |
| Total kits | **29** | All covered by `getSlotSafeMode` in `src/utils/examSafeMode.js` |
| Total rules (`src/data/verifiedRules.json`) | **231** | Reconciled 1:1 with `scripts/check-rules.mjs` (`0` errors) |
| `VERIFIED` | **0** | **OPEN** — requires directly archived official PDF/page, section citation, and SHA-256 hash |
| `OUTDATED` (suppressed live-capture photo rules) | **15** | `ssc-cgl`, `ssc-chsl`, `ssc-gd`, `rrb-ntpc`, `rrb-group-d` (3 rules each) |
| `CONFLICTING` (suppressed conflicting rules) | **11** | `tnpsc`, `tnpsc-group-4`, `upsc`, `neet-ug`, `tnea`, `pan-nsdl`, `canada-ircc`, `cuet` |
| `UNVERIFIED` (manual safe mode) | **145** | Blocked from automatic exam-specific prefill until verified |
| `NOT APPLICABLE` (dynamic per-cycle fields) | **60** | Intentionally direct users to the active notification |

**Risk-mitigation assessment (separate from authority closure):**
- **Authority verification (`F4`):** **OPEN** (`0/231` authoritatively verified; no citations, hashes, or verification dates were fabricated).
- **Risk of misleading users:** **Substantially mitigated locally.** Unverified, outdated, and conflicting exam-specific dimensions/KB specs are no longer automatically prefilled, recommended, quoted in unverified FAQs/`FAQPage` JSON-LD, or labeled as verified/official/approved across active application paths. Note: standalone editorial guides and unverified exam prose outside the structured preset tables remain subject to ongoing editorial review, and no hosted verification or owner risk acceptance has been recorded.

## 2. Scalable Restoration Mechanism

`src/utils/examSafeMode.js` provides a single policy helper (`getSlotSafeMode(examSlug, slot, verifiedRulesDoc, now)`) without altering or weakening `scripts/check-rules.mjs` or `src/utils/ruleVerification.js`:

- While any of a slot's three rules (`${type}-dimensions`, `${type}-file-size`, `${type}-dpi-format`) is unverified, outdated, conflicting, or needs re-checking, `allowAutoPrefill` is `false`.
- **Automatic per-slot restoration:** Once an individual slot's three rules are genuinely promoted to `status: "verified"` in `src/data/verifiedRules.json` (with allowlisted official URL, `sourceDocTitle`, `verifiedOn`, `verifiedBy`, `evidence.type`, `evidence.pageOrSection`, and `evidence.contentHash`, passing `npm run check:rules` within `REVIEW_DAYS` and with no open monitor alerts), `getSlotSafeMode()` automatically returns `mode: "verified-official"` and `allowAutoPrefill: true` — restoring that specific slot with zero code edits while keeping unverified sibling slots in safe mode.

## 3. Changes Made

| File | Change |
| --- | --- |
| `src/utils/examSafeMode.js` | New single source of truth containing `EXAM_RULE_AUDIT_FLAGS` (exact 15 `OUTDATED` + 11 `CONFLICTING` flags from `docs/v3/25-4-verification-matrix.json`, no fabricated evidence), `TECHNICAL_CHECK_DISCLAIMER`, `getSlotSafeMode`, `getExamSafeModeSummary`, `formatSafeSlotSummary`, and `validateManualSlotInput`. |
| `src/components/ExamKitWorkspace.jsx` | Preserved live-capture guards on `ssc-*` / `rrb-*` photo slots; replaced unverified auto-prefill across all 29 kits with an empty manual requirements form (`Width px`, `Height px`, `Min KB`, `Max KB`, `DPI`, `JPG`/`PNG`, optional Name & Date checkbox unchecked by default) plus official portal links and `"Edit requirements"` toggle; removed unverified `/custom-kb-resizer?...` query-param prefill links; updated completion icon `aria-label` to technical check only. |
| `src/components/ImageEditorPanel.jsx` | Replaced `"Verified Output Ready"` with `"Technical Check Passed"`, `"Range Check Warning (Not Verified)"` with `"Outside Requested Range"`, and added explicit disclaimer: *"Technical file check only — does not verify official eligibility or guarantee portal acceptance."* |
| `src/components/ToolPageLayout.jsx` | Replaced `<CheckCircle2 />` next to unverified status bar with `<Info />`; updated `"Requirements at a Glance"` table to suppress `OUTDATED` (`Live capture on portal`), suppress `CONFLICTING` (`Conflicting — check active notice`), and show `Enter from active notice` for `UNVERIFIED` rows. Kept TNPSC signature historical-conflict note referencing `230 × 75 px (6.0 × 2.0 cm)` solely as a suppressed former value. |
| `src/pages/PresetPage.jsx` | Replaced flat hardcoded `widthPx×heightPx • minKB–maxKB • dpi DPI` in `"Documents Required"` with `formatSafeSlotSummary`. Preserved canonical URLs and indexability rules. |
| `src/utils/examPublicContent.js` | Removed `"Standard ${exam.name} baseline specifications in Formzilo are ..."` (which pushed outdated/conflicting specs into visible FAQs and `FAQPage` JSON-LD); replaced with safe-mode guidance directing users to the linked official notification and manual entry. |
| `src/utils/assistantEngine.js` | Stopped quoting unverified/outdated/conflicting pixel/KB specs in guided replies; explicitly flags live-capture portals (`ssc-*`, `rrb-*`) and points to manual safe mode. |
| `src/utils/examRequirementSchema.js` | Added `documentType` to `formatSlotReq`; added optional `{ safeMode, verifiedRulesDoc }` gating to `compareExamRequirements` (preserving raw schema behavior for existing unit tests); updated `buildKitManifestText` to label manual safe mode and technical-vs-official check distinction. |
| `src/components/ExamRequirementComparison.jsx` | Enabled `{ safeMode: true, verifiedRulesDoc: verifiedRules }` so the UI suppresses outdated/conflicting numbers and marks unverified rows cleanly. |
| `src/components/DocumentPackTool.jsx` | Stopped auto-processing unverified/outdated/conflicting image slots; gated live-capture photo slots with portal link; added per-slot empty manual dimension/KB inputs (preserving PDF attachment uploads and combined ZIP export). Also fixed `processImageToTargetJpg` argument names (`imageSrc` / `cropAreaPixels`) to match the real engine signature. |
| `src/components/PortalDirectory.jsx` | Replaced misleading tooltip and raw outdated/conflicting spec chips with honest safe-mode labels (`live capture`, `check notice (conflicting)`, `manual safe mode`). |
| `src/components/ExamPhotoExport.jsx` | Filtered multi-exam auto-presets strictly through `getSlotSafeMode(...).allowAutoPrefill`; while 0 rules are verified, displays an honest safe-mode pause notice directing users to manual inputs. |
| `src/data/exams.js` & `src/data/seoMap.js` | Updated TNPSC SEO title/description from `"Exact KB"` to `"TNPSC Photo & Signature Preparation Tool | Formzilo"` and `"Enter requirements from your active notice."` (keeping `seoMap.js` in sync). |
| `src/tests/phase3-exam-consistency.test.js` | Updated the single obsolete assertion that required unverified `getExamPublicContent` FAQs to contain raw conflicting dimensions (`276 × 354 px`); now enforces safe-mode suppression for unverified FAQs while keeping all other consistency checks intact. |
| `src/tests/level25-9-3-exam-safe-mode.test.jsx` | Added 6 tests covering all 29 kits / 231 rules, 15 `OUTDATED` + 11 `CONFLICTING` flags, zero auto-prefill, automatic restoration when all 3 rules for a slot have valid evidence, FAQ/assistant/comparison suppression, manual input validation, and `ImageEditorPanel` wording. |

## 4. Verification Results

- **Automated unit suite (`npm test -- --maxWorkers=3 --minWorkers=1`):** First run: **62/63 files, 333/334 passed** (1 expected failure from obsolete `phase3-exam-consistency.test.js` assertion expecting unverified FAQ to contain `276 × 354 px`). After updating that assertion, targeted rerun of `phase3-exam-consistency.test.js` + `level25-9-3-exam-safe-mode.test.jsx`: **2/2 files, 8/8 tests passed** (63/63 files, 334/334 tests passing across runs).
- **Production build (`npm run build`):** **PASSED** (591 prerendered routes, 116 indexable canonical sitemap URLs).
- **Rules & content lint (`npm run lint`):** **PASSED** (`check:rules`: 231 rules across 29 exams, `verified: 0, needs-recheck: 0, unverified: 231`; `check:content`: 591 HTML files).
- **QA crawl (`npm run qa`):** **10/10 PASS** (116 indexable URLs, 116 sitemap URLs, >= 300 words, unique titles/descriptions, single H1, self-canonical).
- **Parity, links, schema, sitemap, duplicates, placeholders:** **ALL PASS** after syncing `src/data/seoMap.js` (0 broken links, 0 redirect sources/chains/orphans, 1,548 JSON-LD blocks, 0 duplicate titles/descriptions/H1s/shingles ≥70%, 0 SEO map issues, 0 placeholder issues).
- **Live headless Chromium smoke test (`dist/`):**
  - `/tnpsc-photo-resizer/`: `Apply Manual Requirements` button visible, `Conflicting — preset suppressed` badge visible, `Width`/`Max KB` inputs empty, zero `/custom-kb-resizer?...` prefill links. Entered `300×400 px`, `5–80 KB`, `200 DPI`, uploaded synthetic portrait PNG, ran `Generate & Preview JPG`: **`Technical Check Passed`** visible, `"Verified Output Ready"` absent, explicit non-guarantee disclaimer visible, `"Edit requirements"` toggle visible.
  - `/ssc-photo-signature/`: Live-capture guard visible; no `<input type="file">` on photo tab.
  - `/custom-kb-resizer/`: Standalone manual resizer heading and file input intact.
  - `consoleErrors: []`.

## 5. Remaining Open Items

- **`F4` authority verification remains OPEN (`0/231` verified rules).** Obtain directly archived official PDFs/pages, exact section citations, and SHA-256 content hashes before promoting individual rules via `npm run verify:rule` + `npm run check:rules`.
- **Owner risk acceptance / release decision:** Not claimed here; separate owner disposition is required prior to merge/deployment.
- **Standalone editorial/guide text & `src/data/pageContent/`:** Structured preset surfaces, auto-prefills, unverified FAQs, `FAQPage` JSON-LD, assistant replies, comparison UI, and multi-exam exports are gated; periodic editorial review of broader guide articles remains recommended.
- **Unrelated Level 25.9 items remain open:** `F8`, `F9`, `T069`, `13B`/`19B`/`19C`, `21B`/`21C`, and `25A` (while `T066` and `23A`/`F10` have local uncommitted fixes awaiting independent re-verification).
