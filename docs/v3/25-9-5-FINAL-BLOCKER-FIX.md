# Level 25.9.5 — Final Confirmed Release Blocker Remediation

Base branch/commit: `formzilo-v2-premium-indigo` at `3f81330` (`docs: preserve Level 25.9.4 targeted release verification`).
Environment note: Final verification ran under **isolated Node.js `v22.24.0`** (SHA-256 verified tarball, matching `.github/workflows/verify-and-deploy.yml` `node-version: 22`; global Node `v24.21.0` untouched). Initial Level 25.9.5 runs used Node `v24.21.0`. Chromium binary: `/tmp/chromium` driven via `runner25/node_modules/@playwright/test` (`1.66.1`). All checks ran locally against synthetic data with zero merges, deployments, or advertising enabled.

## 1. Root Causes

1. **`23A / F10` — Active-work loss during click-initiated service worker updates:**
   - `detectActiveWork()` in `src/utils/offlineManager.js` missed `input[type="number"]` (plus `date`, `month`, `time`, `datetime-local`, `select`, `checkbox`, `radio`, and `contenteditable` controls) and lacked an application-level registry for retained in-memory tool results (such as `PhotoCheckerTool` after `e.target.value = ''` cleared `<input type="file">`).
   - During live Chromium verification of the fix, a second real-browser defect surfaced: **React 18 mutates controlled `<input>` `defaultValue` to `'287'` and does not reset it when cleared to `''`**, so naive `el.value !== el.defaultValue` left `unsaved-input` stuck after clearing `287` and blocked `Update when safe`.
2. **`F4 / 09A` — Incomplete TNPSC and exam-preset suppression:**
   - `src/utils/photoChecker.js` read raw `exam.slots` (including a hardcoded `276 × 354` / `20–50 KB` fallback) without checking `getSlotSafeMode`.
   - `src/components/ExamKitRichSections.jsx` and `src/components/ToolPageLayout.jsx` rendered raw unverified `overview`, `applicationSteps`, `commonRejectionReasons`, `faqs`, `portalQuirks`, `preparationTips`, and non-verified `isBaselineFact` snapshot strings — and `src/pages/PresetPage.jsx` emitted raw `examData.faqs` into `FAQPage` JSON-LD.
   - `src/data/studentTools.js` configured `/tnpsc-signature-resizer` with `lastVerified: '2026-12-08'` and prefilled `230 × 75 px`, `10–20 KB` via `CustomCompressor`, bypassing `ExamKitWorkspace` and `getSlotSafeMode`.
   - Residual unverified TNPSC/exam numbers and branded preset labels remained in `exams.js`, `exams/tnpsc.js`, `exams/tnpsc-group-4.js`, `pageContent/*`, `studentToolContent.js`, `toolContent.json`, `PhotoNameDateTool.jsx`, `ThumbCleanerTool.jsx`, and `translations.json`.
3. **Five Level 25.9.4 Chromium E2E failures:**
   - `advanced-images.spec.mjs:50`, `advanced-images.spec.mjs:128`, and `requirements-closure.spec.mjs:184` still asserted pre-safe-mode auto-presets and immediate editor/source visibility.
   - `advanced-images.spec.mjs:178` executed a redundant `page.goto('/signature-cleaner/')` inside its loop, replacing the hydrated page immediately before `setInputFiles`.
   - `requirements-closure.spec.mjs:292` (`T115`) raced `start.fill('')` against lazy-route hydration on `/date-difference-calculator/`.

## 2. Files Changed

- **Task 1 (Active-work protection & SW update controls):** `src/utils/offlineManager.js`, `src/hooks/useActiveWork.js` (new), `src/components/PwaStatusBar.jsx`, plus `useActiveWork(...)` wiring in `PhotoCheckerTool.jsx`, `ExamKitWorkspace.jsx`, `ImageEditorPanel.jsx`, `SignatureCleanerTool.jsx`, `OcrTool.jsx`, `WordToPdfTool.jsx`, `ResumeMakerTool.jsx`, `SpreadsheetCleanerTool.jsx`, `StudentCalcSuiteTool.jsx`, `DocumentPackTool.jsx`, `WordFormatterTool.jsx`, `WordCounterTool.jsx`, `SmartFixPage.jsx`, and `ThumbCleanerTool.jsx`.
- **Task 2 (Exam suppression & JSON-LD parity):** `src/utils/examSafeMode.js`, `src/components/ui/ToolControls.jsx`, `src/utils/photoChecker.js`, `src/components/PhotoCheckerTool.jsx`, `src/components/ExamKitRichSections.jsx`, `src/components/ToolPageLayout.jsx`, `src/pages/PresetPage.jsx`, `src/pages/StudentToolRoutePage.jsx`, `src/pages/PhotoNameDatePage.jsx`, `src/components/PhotoNameDateTool.jsx`, `src/components/ThumbCleanerTool.jsx`, `src/data/studentTools.js`, `src/data/studentToolContent.js`, `src/data/exams.js`, `src/data/exams/tnpsc.js`, `src/data/exams/tnpsc-group-4.js`, `src/data/pageContent/tnpsc-photo-resizer.js`, `src/data/pageContent/photo-name-date-strip.js`, `src/data/pageContent/ssc-photo-signature.js`, `src/data/pageContent/ibps-po-clerk-kit.js`, `src/data/pageContent/upsc-photo-resizer.js`, `src/data/toolContent.json`, and `src/data/translations.json`.
- **Task 3 & Regression tests:** `src/tests/level25-9-5-blockers.test.jsx` (new, 6 tests), `src/tests/student-tools.test.jsx` (allows `lastVerified: null` for unverified exam-linked tools), `tests/e2e/advanced-images.spec.mjs`, and `tests/e2e/requirements-closure.spec.mjs`.
- Note: `public/sitemap.xml` build timestamp churn was restored after verification; `src/data/verifiedRules.json` remains untouched (`0/231` verified rules).

## 3. Active-Work Protection Evidence (Real Chromium, Two SW Versions `v1` → `v2`)

Served `dist/` on loopback with dynamic `/sw.js` cache-version bump (`formzilo-test-v1` → `formzilo-test-v2`, `retries: 0`):
- **`SW-1` (`width=287` guard):** Entering `287` on `/tnpsc-photo-resizer/`, waiting for `reg.waiting`, and clicking `Update now` showed `"Active work detected (exam preparation progress, unsaved form/numeric input). Updating will reload this tab and discard unsaved in-memory work."` with `Update & reload` and `Keep working`. `performance.timeOrigin` stayed unchanged and `287` remained intact after `Keep working`.
- **`SW-2` (`Update later` collapse):** Collapsed to `Update ready` pill while keeping `287` and `timeOrigin` unchanged; clicking `Update ready` reopened the controls.
- **`SW-3` (`Update when safe`, cancel, & multi-tab isolation):** Clicking `Update when safe` queued the update without reloading while `287` was entered; `Cancel queued update` cancelled cleanly; re-queuing and clearing `287` automatically activated `v2` and reloaded only Tab A (fixed after replacing React-mutated `defaultValue` checks with a `WeakMap` baseline tracker in `offlineManager.js` snapshotting on mount, `focusin`, and `pointerdown`). Tab B did **not** auto-reload and displayed `"activated in another tab"`.
- **`SW-4` (`PhotoChecker` retained result):** Uploading `rotated.jpg` on `/photo-checker/` cleared `<input type="file">` to `0` files while keeping `Checks Passed` visible; clicking `Update now` showed `"Active work detected (retained tool result, unsaved form/numeric input)"`, blocked reload, and preserved `Checks Passed`.
- **`SW-5` (Explicit confirmation):** Clicking `Update & reload` reloaded cleanly to `v2`.

No user files, drafts, or personal values are persisted to survive updates.

## 4. Exam Suppression Evidence (`F4` Remains OPEN: `0/231` Verified)

- **`EXAM-1` (`/photo-checker/` TNPSC Group 4):** Rendered `Conflicting — preset suppressed`, 0 leaked `276 × 354` or `20–50 KB` recommendations, and 3 neutral `data-pass="manual"` checks excluded from scored pass/total counts until manual specs are entered.
- **`EXAM-2` (`/tnpsc-group-4-photo/`):** Rendered DOM contained zero `276 × 354`, `230 × 75`, `200 DPI`, `20–50 KB`, or `10–20 KB` recommendations.
- **`EXAM-3` (`/tnpsc-signature-resizer/`):** Zero `Last verified: 2026-12-08`, empty manual gate (`Apply Manual Requirements`), routed through single-slot `ExamKitWorkspace` in safe mode. (Historical conflict note explicitly cites formerly listed values per `level25-4-rule-ui.test.jsx`.)
- **`EXAM-4` (TA/HI consistency):** Both `/ta/tnpsc-photo-resizer/` and `/hi/tnpsc-photo-resizer/` enforce the manual gate with zero leaked specs or `"Verified Requirement Metadata"` wording.
- **`EXAM-5` (Prerendered HTML + JSON-LD):** Checked 30 exam/TNPSC routes in `dist/`: 0 stale `Last verified:` dates. `check:schema` passed across all **1,548** JSON-LD blocks (caught and resolved 19 initial `FAQPage` parity mismatches in `PresetPage.jsx` plus 1 unverified `20 KB–300 KB` FAQ in `upsc-photo-resizer.js`).
- `check:rules` reports **231 rules across 29 exams (`verified: 0, needs-recheck: 0, unverified: 231`)**. **`F4` remains explicitly OPEN** pending archived official cycle-specific sources, exact citations, and SHA-256 hashes.

## 5. Chromium E2E Dispositions (Initial Failures vs. Final Results)

| Test | Level 25.9.4 Status | Root Cause & Disposition | 5× Repeat Check | Full 128-Case Run |
| --- | --- | --- | --- | --- |
| `advanced-images.spec.mjs:50` (`editor validates main and three alternatives`) | Failed (expected auto-presets) | Reconciled with F4 safe mode (`Multi-exam auto-presets are paused in F4 safe mode`, 0 checkboxes); retained 4-output byte/DPI/pixel validation & invalidation. | **5/5 PASS** | **PASS** |
| `advanced-images.spec.mjs:128` (`photo checker and SSC keep live capture separate`) | Failed (expected immediate editor) | Reconciled with F4 manual gate on SSC signature tab (`Apply Manual Requirements`, manual `140×60`, `10–20 KB`, then `.image-editor` visible). | **5/5 PASS** | **PASS** |
| `advanced-images.spec.mjs:177` (`cleaner exports with synthetic non-biometric marks`) | Intermittent timeout | Removed redundant `page.goto('/signature-cleaner/')` inside loop that wiped hydrated page before `setInputFiles`; added `networkidle` + attached waits. | **5/5 PASS** | **PASS** |
| `requirements-closure.spec.mjs:184` (`05A TNPSC editor takes the checker photo only once`) | Failed (expected immediate source) | Reconciled with F4 manual gate: verifies transferred `Source: rotated.jpg` survives gate entry, disappears after reload + re-entry. | **5/5 PASS** | **PASS** |
| `requirements-closure.spec.mjs:292` (`T115 leap-day calendar differences`) | Intermittent miss | Added `waitForLoadState('networkidle')`, `toBeVisible()`, and `toHaveValue('')` after `start.fill('')` before asserting `Enter both dates.`. | **5/5 PASS** | **PASS** |
| `advanced-images.spec.mjs:225` (`TNPSC signature starter enforces safe-mode gating`) | Previously passed against prefilled preset | Updated for safe mode: asserts no `Last verified: 2026-12-08`, empty manual gate, manual `230×75` / `10–20 KB` entry, and `Download tnpsc-signature.jpg` pixel/byte validation. | **5/5 PASS** | **PASS** |

- **Post-`98b9754` final local correction (study timetable hydration race — both app & test root causes resolved):**
  - Earlier 92-test run (`91/92`) and 128-test run (`127/128`) failed line 380 (`toBeChecked()` after reload). Diagnostics confirmed two combined causes:
    1. **Real app defect (`src/components/StudyTimetableTool.jsx`):** Editing `#st-start` / `#st-exam` while the lazy `StudentToolRoutePage` chunk was still hydrating was silently overwritten back to `todayIso` (`2026-12-26`) on initial controlled mount, saving `2026-12-26-slot-0` instead of `2027-01-01-slot-0`. Fixed with module-level pre-hydration date capture (`el.value !== el.defaultValue` + delegated capture listener removed on mount) and deterministic `data-study-timetable-ready="true"` readiness marker.
    2. **Real test defect (`tests/e2e/requirements-closure.spec.mjs:364`):** `getByText(/Day 96 .*2027-04-06/)` loosely matched the parent scroll container spanning `Day 96 • 2027-03-31` and `Day 102 • 2027-04-06`. Fixed by waiting for `[data-study-timetable-ready="true"]`, tightening the assertion to `/^Day 96 • 2027-04-06\b/`, and asserting `#st-start`/`#st-exam` values before and after reload.
  - **Gated-chunk live Chromium proof:** Held `StudentToolRoutePage-*.js`, verified `data-study-timetable-ready="false"`, edited `#st-start` (`2027-01-01`) and `#st-exam` (`2027-04-07`), released chunk, and confirmed `startVal: "2027-01-01"`, `examVal: "2027-04-07"`, `day96Visible: true`, and `consoleErrors: []`.
  - **5× independent checks (0 retries):** `study-timetable-maker` **5/5 PASS**, `exam-study-planner` **5/5 PASS** (`10/10`, `18.5s`).
  - **Final uninterrupted 128-case Chromium E2E suite (`workers: 2`, `retries: 0`):** **128/128 PASS** (`1.6m`, exit code `0`).

## 6. Final Automated & Browser Verification Summary (Isolated Node `v22.24.0` CI Run)

- **Clean install (`npm ci --no-audit --no-fund`, Node `v22.24.0`, npm `10.9.9`):** **322 packages added in 7s**.
- **Vitest unit suite (`npm test -- --maxWorkers=3 --minWorkers=1`):** **64/64 files, 340/340 tests PASSED** (`42.03s`, including `hydration.test.jsx` 4/4).
- **Production build (`npm run build`):** **PASSED** (591 prerendered routes, 116 canonical sitemap URLs).
- **Rules & content lint (`npm run lint`):** **PASSED** (`check:rules`: 231 rules / 29 exams, `0` verified; `check:content`: 591 HTML files).
- **QA crawl (`npm run qa`):** **10/10 PASS** (116 indexable URLs, 116 sitemap URLs).
- **Parity, links, schema, sitemap, duplicates, placeholders:** **ALL PASS** (`check:parity`: 171 registered / 26 exceptions / 591 routes; `check:links`: 0 broken/chains/orphans; `check:schema`: 1,548 JSON-LD blocks; `check:sitemap`: 116 URLs; `check:duplicates`: 0 issues; `check:placeholders`: 0 issues).
- **Targeted Level 25.9.5 Chromium checks (`verify-25-9-5.mjs`):** **10/10 PASS** (`SW-1`–`SW-5`, `EXAM-1`–`EXAM-5`).
- **Pre-hydration Study Timetable proof & 5× checks:** Gated-chunk proof **PASS** (`consoleErrors: []`); `study-timetable-maker` + `exam-study-planner` **10/10 PASS** (`5/5` each, 0 retries).
- **Uninterrupted 128-case Chromium E2E suite:** **128/128 PASS** (`1.6m`, `workers: 2`, `retries: 0`).

## 7. Remaining Genuine Blockers & Protected Preview Readiness

| Gate | Verdict | Reason |
| --- | --- | --- |
| Local implementation (Level 25.9.5 + final correction) | **Locally green (`128/128` E2E, `340/340` unit on Node `v22.24.0`)** | Active-work SW guard, TNPSC/all-29 exam suppression, and study-timetable pre-hydration race all pass locally with zero retries. |
| Protected verification-only preview | **Eligible pending owner exception** | Separate authenticated origin with enforced `noindex`, synthetic data only, no ads/analytics, and verified anonymous denial still require explicit owner approval before provisioning/sharing. |
| Public production | **Blocked** | **`F4` (`0/231` verified rules)**, **`25A`** (rollback rehearsal + risk disposition), and hosted edge checks (**`13B`/`19B`/`19C`**: MIME, OCR policy, effective headers, redirects, real 404s) remain open. |
| AdSense application | **Hold** | Editorial/authority review, ownership verification, and live trust-page review remain incomplete. |
| Advertising activation | **Blocked** | **`21B`/`21C`**: no authorized publisher/slot setup, certified CMP evidence, or owner activation decision. Keep disabled. |

Carry-forward items unchanged: `F8`, `F9`, `T069`, physical-device/cross-browser checks, print scaling, calendar-client import, IME testing, native Tamil/Hindi review, field Core Web Vitals, and rollback rehearsal evidence.
