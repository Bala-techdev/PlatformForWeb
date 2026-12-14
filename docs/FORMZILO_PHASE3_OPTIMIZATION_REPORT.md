# FORMZILO Phase 3 Optimization Report (JavaScript & React)

Date: 2026-12-14  
Scope: **Phase 3 only** (JS bundle loading, React rendering/hydration cost related to unnecessary JS, shared data/component loading).  
No image, CSS, network/service-worker, AdSense architecture, or Cloudflare config changes were made.

> **Final verification status (2026-12-14):** Build, tests, route counts, and sitemap passed. Verification found three factual corrections to the earlier report: (1) `DOCUMENT_TOOL_PATHS` contains 6 extra client-side route definitions not backed by tool data (not prerendered, not in the sitemap, not linked; they render blank main content if reached), (2) the navbar static menu differs from the previous registry-derived menu in 16/18 items and includes one broken link, and (3) the homepage's total runtime JS did **not** decrease — the main-entry reduction was offset by route/data chunks the homepage still loads. Details are in sections 4, 5, and 11. **All route/navbar regressions from items (1) and (2) were fixed in Phase 3.1 — see §13.**

## 0. Final verification summary

| Item | Result |
|---|---|
| Git working tree | 6 modified tracked files, 8 untracked files (5 new data modules + 3 docs). No commits/push/deploy. |
| `git diff --check` | PASS (exit 0) |
| Production build | PASS — `822` prerendered routes, `69` indexable canonical URLs |
| Tests | PASS — `18` files / `96` tests |
| Content/rules/duplicates/links checks | PASS |
| Phase 3.1 corrective fixes | **PASS** — document routes 22/22 exact; navbar 18/18 exact; 42 student routes unique; attendance destination verified |
| Chrome/Chromium for Lighthouse | **Unavailable** — no Lighthouse measurement made or claimed |

## 1. Safety / preservation checks

- Inspected `git status --short` before Phase 3 edits: only 2 untracked docs existed (`docs/FORMZILO_PERFORMANCE_AUDIT.md`, `docs/FORMZILO_PERFORMANCE_BASELINE.md`). No other modified/untracked files.
- No destructive git commands. No reverts/overwrites of unrelated work.
- No commits, no push, no deploy.
- Preserved Tailwind classes/config/visual design, routes/URLs, SEO metadata/prerendering, sitemap/canonical strategy, EN/TA/HI translations, dark mode, PWA/SW, consent management, AdSense consent-gated loading, Cloudflare config.
- Final `git diff --check`: clean.
- Final `git status --short`:
  - Modified: `src/components/Layout.jsx`, `src/components/MobileBottomNav.jsx`, `src/components/Navbar.jsx`, `src/data/exams.js`, `src/pages/HomePage.jsx`, `src/routes/AppRoutes.jsx`
  - Untracked: `docs/FORMZILO_PERFORMANCE_AUDIT.md`, `docs/FORMZILO_PERFORMANCE_BASELINE.md`, `docs/FORMZILO_PHASE3_OPTIMIZATION_REPORT.md`, `src/data/documentToolRoutes.js`, `src/data/examRouteSlugs.js`, `src/data/navbarMenuData.js`, `src/data/phase3ToolRoutes.js`, `src/data/studentToolRoutes.js`

## 2. Bottlenecks targeted (evidence)

### Baseline (measured from existing built artifacts)

- `dist/index.html`: **118,460 B**
- `dist/assets/index-CfvgA2-D.js` (main entry): **492,684 B**
- `dist/assets/react-vendor-_F0n4zu8.js`: **182,461 B**
- `dist/assets/index-DszsY7dy.css`: **61,556 B**
- `dist/assets/HomePage-XcLMlLJM.js`: **23,627 B**
- Initial homepage HTML-referenced total (HTML + main JS + react-vendor + CSS): **855,161 B**
- Full homepage runtime JS closure (main + HomePage route chunk + always-rendered lazy assistant + static import closure): **861,514 B**

### Evidence of unnecessary initial JS

- Built `index-CfvgA2-D.js` contained non-home catalog/content strings (e.g. `resume-maker-for-freshers`, `bamini-to-unicode`, `compress-pdf-to-200kb`, `All Student Tools (43)`, exam-kit content).
- `src/routes/AppRoutes.jsx` imported full `DOCUMENT_TOOLS`, `STUDENT_TOOLS`, `PHASE3_TOOLS` catalogs only to map route paths, pulling large data into the client entry graph.
- `src/components/Navbar.jsx` imported `FEATURE_REGISTRY`/`REGISTRY_CATEGORIES` (registry pulls exams/document/student/phase3/calculator guides/guides data) only for the tools dropdown.
- `src/components/Layout.jsx` statically imported `recordFeatureUsage` from `featureRegistry.js` (ran on every route change), and `MobileBottomNav.jsx` statically imported `clearFeatureActivity`; both forced registry into the initial shell.
- `src/components/GlobalSearchModal.jsx` statically imported `searchRegistry` from `featureRegistry.js` and Navbar mounted it eagerly.
- `src/pages/HomePage.jsx` had genuinely unused imports/values: `EXAMS`, `POPULAR_EXAM_SLUGS`, `CALCULATOR_TOOLS`, `DOCUMENT_TOOLS`, `STUDENT_TOOLS`, and unused `popularExams` computation (no references).

## 3. Changes made (small/measurable)

### A. Removed genuinely unused homepage code

- **`src/pages/HomePage.jsx`**
  - Removed unused imports: `EXAMS`, `POPULAR_EXAM_SLUGS`, `CALCULATOR_TOOLS`, `DOCUMENT_TOOLS`, `STUDENT_TOOLS`.
  - Removed unused `popularExams` computation.
  - Kept all rendered content, SEO, prerendered links, translation usage, and used data imports (`TOOL_COUNT`, `guidesData`, `CALCULATOR_GUIDES`).

### B. Split route-path data from full catalogs (routes preserved)

- **`src/routes/AppRoutes.jsx`**
  - Replaced full catalog imports with path/slug-only modules.
  - All original data-backed routes are still generated. One mistake was introduced: 6 extra document path entries are present (see §5.1).
- **New:** `src/data/documentToolRoutes.js` (document tool paths)
- **New:** `src/data/studentToolRoutes.js` (student tool paths)
- **New:** `src/data/phase3ToolRoutes.js` (phase3 tool paths)
- **New:** `src/data/examRouteSlugs.js` (top-level exam SEO route map)
- **`src/data/exams.js`**
  - Re-exports `TOP_LEVEL_EXAM_ROUTES` from `examRouteSlugs.js` to keep one source of truth and existing imports working; exam data unchanged.

### C. Reduced navbar initial data cost

- **New:** `src/data/navbarMenuData.js` (small static 6-category x 3-link menu data)
- **`src/components/Navbar.jsx`**
  - Replaced `FEATURE_REGISTRY`/`REGISTRY_CATEGORIES` import with `NAV_TOOL_CATEGORIES`.
  - Preserved the 6-category × 3-link menu structure.
  - **Correction:** 16/18 item entries changed route/title/order and one was a broken link (`/attendance-calculator-75-percent`). The dropdown is conditionally rendered only while open, so its links were **not** in prerendered HTML before or after this change; crawlable homepage/footer links are unaffected. **Resolved in Phase 3.1 — see §13.**

### D. Deferred non-critical registry/search JS (no SEO content hidden)

- **`src/components/Layout.jsx`**
  - Replaced static `recordFeatureUsage` import with a lazy dynamic `import('../data/featureRegistry.js')` inside `useEffect` (non-blocking, cancelled on unmount). Tracking behavior preserved.
- **`src/components/MobileBottomNav.jsx`**
  - Lazy-imports `clearFeatureActivity` only on user action (Clear Favourites & Recent History). Behavior preserved; non-blocking error handling.
- **`src/components/Navbar.jsx`**
  - Lazy-loads `GlobalSearchModal` (`React.lazy` + `Suspense`) and mounts it only when `searchOpen` is true.
  - Preserves Ctrl+K / `/` / button open behavior and modal functionality.

### What was intentionally NOT changed (to protect SEO/UX)

- Did not lazy-mount/hide `HomeToolsDirectory`, `TopToolsGrid`, `PortalDirectory`, or footer content behind empty placeholders. These contain crawlable internal links/content in prerendered HTML and would risk SEO/layout regressions.
- Did not change CSS, images, SW, consent, AdSense, network headers, or Cloudflare config.
- Did not add dependencies.

## 4. Before/after measurements (exact, final verification build)

### 4.1 HTML-referenced initial resources

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| Main entry JS | 492,684 B (`index-CfvgA2-D.js`) | 122,366 B (`index-CkVNFL3B.js`) | **-370,318 B (-75.2%)** |
| React vendor JS | 182,461 B | 182,461 B | 0 B |
| Homepage-specific JS chunk | 23,627 B (`HomePage-XcLMlLJM.js`) | 23,944 B (`HomePage-BXCghadu.js`) | +317 B |
| Global CSS | 61,556 B | 61,556 B | 0 B |
| Prerendered homepage HTML | 118,460 B | 118,460 B | 0 B |
| Initial JS referenced by homepage HTML (main + react-vendor) | 675,145 B | 304,827 B | **-370,318 B (-54.9%)** |
| Total HTML-referenced resources (HTML + main JS + react-vendor + CSS) | 855,161 B | 484,843 B | **-370,318 B (-43.3%)** |

> These figures are for resources referenced directly by `dist/index.html`. They **exclude** the homepage route chunk and its static data dependencies that the browser loads immediately after the main entry executes.

### 4.2 Actual homepage runtime JavaScript closure (honest homepage metric)

Measured from Vite manifests as the static import closure of `index.html` + `HomePage` route chunk + the always-rendered lazy `FormziloAssistant` chunk (which Layout mounts on initial render):

| Metric | Before | After | Delta |
|---|---:|---:|---:|
| Homepage runtime JS closure (unique chunks) | **861,514 B** | **863,776 B** | **+2,262 B (+0.26%)** |

Main chunks in the after closure (exact sizes):

| Chunk | Bytes |
|---|---:|
| `guides-*.js` | 211,817 |
| `react-vendor-*.js` | 182,461 |
| `index-*.js` (main) | 122,366 |
| `phase3Tools-*.js` | 113,986 |
| `verifiedRules-*.js` | 101,674 |
| `SeoHead-*.js` | 30,487 |
| `calculatorGuides-*.js` | 26,345 |
| `HomePage-*.js` | 23,944 |
| `featureRegistry-*.js` | 17,650 |
| `FormziloAssistant-*.js` | 14,828 |
| Other small chunks | remainder |

**Conclusion:** the main entry reduction is real and benefits the shared shell/non-home routes, but the homepage still loads the registry/guides/tool-data chunks. Total homepage JS did **not** decrease; it increased by ~2.3 KB (0.26%). The earlier report's implication that the homepage became ~370 KB lighter was incorrect.

### 4.3 Chunk-split corrections

- `featureRegistry` now has its own chunk: **17,650 B** (`featureRegistry-CVEU7qr1.js`), not the previously stated ~318,983 B.
- `GlobalSearchModal` client chunk: **3,810 B** (`GlobalSearchModal-IVeV7Jn3.js`), loaded only when search is opened. The earlier ~4,676 B figure was from an intermediate build.
- `featureRegistry` is still in the homepage's static import closure (HomePage imports `TOOL_COUNT`; `HomeToolsDirectory`/`TopToolsGrid` also use it), so it is not "homepage-lazy" in practice.
- Vite still warns that `featureRegistry.js` is both dynamically and statically imported, so the dynamic import does not isolate it from statically importing chunks.

## 5. Route integrity (verified against original data sources)

### 5.1 Document tools

**Phase 3.1 status: RESOLVED.** `DOCUMENT_TOOL_PATHS` now contains **22 unique paths**, exactly matching `DOCUMENT_TOOLS` (22/22, no missing, no extras).

Removed unsupported entries: `/json-to-csv`, `/merge-excel-sheets`, `/remove-duplicate-rows`, `/remove-extra-spaces`, `/tsv-to-csv`, `/xlsx-to-xls`.

Verification after the fix:
- All 22 valid document pages are prerendered and have non-blank H1/content.
- None of the 6 removed paths emits a `dist/<path>/index.html`.
- Server-rendering each removed URL now returns the wildcard `Page Not Found` page with `noindex` and canonical `/404` (verified for all 6).
- No existing valid document route was lost; 822 prerendered routes / 69 canonical URLs are unchanged.

Historical Phase 3 defect: the initial path list had 28 entries with those 6 extras, which matched explicit routes and rendered blank main content. See §13 for the correction.

### 5.2 Student tools

- `STUDENT_TOOLS`: **42** data paths.
- `STUDENT_TOOL_PATHS`: **42 unique** paths; exact match (no missing, no extras). Phase 3.1 removed a duplicate `/png-to-jpg` entry from the Phase 3 list.
- All 42 resolve via `STUDENT_TOOLS_BY_PATH`.

### 5.3 Phase 3 tools

- `PHASE3_TOOLS`: **8** data paths.
- `PHASE3_TOOL_PATHS`: **8** paths; exact match (no missing, no extras).

### 5.4 Exam routes

- Original `TOP_LEVEL_EXAM_ROUTES` (HEAD): **17** entries.
- Current `examRouteSlugs.js`: **17** entries; key/value map is exactly identical.
- All 17 mapped slugs exist in `EXAMS`.
- `/exam-kits/:slug` route and top-level exam routes remain.

### 5.5 No route disappearance

- Prerendered routes: **822** (same as baseline).
- Indexable canonical URLs: **69** (same as baseline).
- Sitemap: **69** URLs; includes `/compress-aadhaar-pdf`; no `/attendance-calculator-75-percent`.
- `/compress-aadhaar-pdf` prerendered page has correct self-canonical and is in the sitemap.
- `/resume-maker` is prerendered, self-canonical, and routable. It is absent from the 69-URL sitemap; `public/sitemap.xml` is unchanged versus HEAD, so this is pre-existing, not a Phase 3 regression.

### 5.6 Navbar menu restoration

**Phase 3.1 status: RESOLVED.** `navbarMenuData.js` now exactly matches the HEAD-derived menu (`REGISTRY_CATEGORIES.slice(0, 6)` + the first 3 `FEATURE_REGISTRY` items per category):

- 6 categories, 18 items, **0 category differences**, **0 item differences** (route, title, category, and order).
- The broken `/attendance-calculator-75-percent` entry is removed; the string no longer exists anywhere in `src`.
- All 18 menu destinations are prerendered and have non-blank content.
- The dropdown remains interaction-only (mounted while open), exactly as before; this is still not a prerendered-link surface.

Historical Phase 3 defect: 16/18 items had drifted and one link was broken. See §13 for the restoration details and the attendance-link note.

## 6. Functionality / lazy-loading verification (code inspection)

| Area | Verification |
|---|---|
| Navbar search | `GlobalSearchModal` is `React.lazy`-loaded and mounted only when `searchOpen` is true. Imports are valid. Ctrl+K and `/` keyboard handlers still toggle `searchOpen`. Escape close behavior remains in the modal. The lazy-loading/search implementation was not changed in Phase 3.1. |
| Navbar search UX | First open fetches the 3,810 B modal chunk plus `featureRegistry` (17,650 B) and its shared data chunks (`guides` 211,817 B, `phase3Tools` 113,986 B, `calculatorGuides` 26,345 B) if the current route has not already loaded them. `Suspense fallback={null}` means a short delay is possible with no visible loading state. Not a functional break. |
| Feature usage tracking | `Layout` dynamically imports `featureRegistry` in `useEffect`, calls `recordFeatureUsage(pathname)`, and cancels stale callbacks. Behavior matches prior localStorage tracking; no synchronous blocking. Dynamic import is cached after first load. |
| Clear activity action | `MobileBottomNav` awaits the dynamic import, calls `clearFeatureActivity()`, then closes the sheet. Behavior preserved; closes slightly later on slow networks. |
| AppRoutes | After Phase 3.1: document 22/22, student 42/42 unique, phase3 8/8, exam 17/17, navbar 18/18. Removed document URLs match the wildcard 404 (`noindex`, canonical `/404`). |
| HomePage | Removed imports/vars have no remaining references; build and tests pass. |
| Feature registry imports | No broken import paths. Vite still reports dynamic+static overlap for `featureRegistry.js`; this is a bundling warning, not a runtime error. |
| PDF.js workers / OffscreenCanvas / object URLs | No changes made in Phase 3; no files related to these were modified. |

## 7. Build / tests / checks (final verification)

- `npm run build` — **PASS**
  - `822` prerendered routes (unchanged)
  - `69` indexable canonical URLs written to sitemap (unchanged)
  - No unexpected build errors
- `npm run test` — **PASS**: 18 files, 96 tests
- `npm run check:content` — **PASS** (0 errors; existing word-count warnings only)
- `npm run check:rules` — **PASS** (0 errors)
- `npm run check:duplicates` — **PASS** (0 duplicate signals; 69 routes compared)
- `npm run check:links` — **PASS** (822 routes checked; 0 broken internal links, 0 redirect chains, 0 sitemap issues). This check inspects prerendered HTML only; the navbar dropdown is interaction-rendered, so its restoration was verified separately against the HEAD registry.
- `git diff --check` — **PASS** (exit 0)
- **Phase 3.1 rerun:** all above checks PASS again; build remains 822 prerendered routes / 69 canonical URLs; route checks are 22/22 document, 42/42 unique student, 8/8 Phase 3, 17/17 exam, 18/18 navbar; removed document paths render the wildcard 404.

Known build warnings (pre-existing/expected, not build failures):

- Large chunks: `heic-vendor-DIuD1BWz.js` 1,352,906 B; `pdf-AVAxhmeW.js` 501,336 B; `pdf-vendor-BCUlHV_d.js` 440,065 B; `xlsx-CbTSpprj.js` 429,521 B.
- Dynamic + static import overlap: `featureRegistry.js`, `pdfJsLoader.js`, `pdfCompressorEngine.js`.

## 8. Files modified / added

### Modified (6)

- `src/pages/HomePage.jsx`
- `src/components/Navbar.jsx`
- `src/components/Layout.jsx`
- `src/components/MobileBottomNav.jsx`
- `src/routes/AppRoutes.jsx`
- `src/data/exams.js`

### Added (5 code/data)

- `src/data/examRouteSlugs.js`
- `src/data/documentToolRoutes.js`
- `src/data/studentToolRoutes.js`
- `src/data/phase3ToolRoutes.js`
- `src/data/navbarMenuData.js`

### Phase 3.1 corrective files (this pass)

- `src/data/documentToolRoutes.js` — removed 6 unsupported paths; now 22 exact.
- `src/data/navbarMenuData.js` — restored the exact HEAD-derived 18-item menu.
- `src/data/studentToolRoutes.js` — removed one duplicate `/png-to-jpg` entry; now 42 unique.
- `docs/FORMZILO_PHASE3_OPTIMIZATION_REPORT.md` — this report.
- No other source files were modified in Phase 3.1.

### Docs

- `docs/FORMZILO_PERFORMANCE_BASELINE.md` (Phase 1)
- `docs/FORMZILO_PERFORMANCE_AUDIT.md` (Phase 1)
- `docs/FORMZILO_PHASE3_OPTIMIZATION_REPORT.md` (this report)

### Build output

- `public/sitemap.xml` is regenerated/normalized by the normal build script. At final verification it is **not** shown as modified in `git status`; its content contains the expected canonical URLs.

## 9. SEO / prerender verification

- Prerender count unchanged: **822** routes.
- Canonical/indexable count unchanged: **69**.
- Sitemap contains expected canonical URLs, including `/compress-aadhaar-pdf`, `/tnpsc-photo-resizer`, `/pdf-compressor`, `/student-tools`, `/blog` guides, and core pages.
- Homepage HTML size unchanged (118,460 B) and still contains prerendered content/links (hero, quick access, directory, guides, FAQ, footer).
- No below-the-fold SEO content was hidden behind empty placeholders in this phase.
- `/compress-aadhaar-pdf` verified with correct self-canonical in prerendered output.
- Phase 3.1: the broken `/attendance-calculator-75-percent` path was removed from source. The valid `/attendance-calculator` page is prerendered with a self-canonical (existing `noindex, follow` behavior) and remains linked from the unchanged `MORE_TOOLS` menu. HEAD's original top-3 Calculators dropdown did not contain attendance, so exact restoration does not place it in the desktop dropdown.

## 10. Lighthouse measurement readiness

- Chrome/Chromium is **not available** in this environment:
  - No `google-chrome`, `chromium`, `chromium-browser`, or `google-chrome-stable` executable found.
  - No Playwright browser cache found.
  - Only AppArmor profile files (`/etc/apparmor.d/chrome`, `/etc/apparmor.d/chromium`) exist, not executables.
- Therefore **no Lighthouse/PageSpeed measurement was run** and **no Lighthouse improvement is claimed**.

Installation requirement (on a Chrome-capable machine):

1. Install Google Chrome stable or Chromium.
2. Ensure the executable is on `PATH` or set `CHROME_PATH` to it.
3. Build and preview, then run Lighthouse:

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
npx lighthouse http://127.0.0.1:4173/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --form-factor=mobile --screenEmulation.mobile=true \
  --throttling-method=simulate \
  --output=json --output=html \
  --output-path=./docs/lighthouse-mobile-home
```

If Chrome is not on `PATH`:

```bash
CHROME_PATH=/path/to/chrome npx lighthouse http://127.0.0.1:4173/ ...
```

## 11. Remaining risks / limitations

1. **Homepage total JS was not reduced.** Main entry is 370,318 B smaller, but the homepage still loads ~864 KB of static runtime JS (guides, phase3Tools, featureRegistry, calculatorGuides, verifiedRules, etc.). Homepage total changed from 861,514 B to 863,776 B (+2,262 B).
2. **Navbar menu is a static snapshot.** It now matches HEAD exactly, but future changes to `REGISTRY_CATEGORIES`/`FEATURE_REGISTRY` top-3 items will not propagate automatically. This is the intentional Phase 3 trade-off for keeping the full registry out of the initial entry.
3. **Attendance dropdown placement:** exact HEAD restoration removed the Phase 3 attendance entry because HEAD's top-3 Calculators menu did not include it. `/attendance-calculator` remains linked in the unchanged `MORE_TOOLS` menu and is prerendered/accessible; adding it to the desktop Tools dropdown would be a content decision requiring approval.
4. **First search open may be delayed** because `GlobalSearchModal` and its dependencies load on demand; fallback is blank. No loading indicator.
5. **Clear activity action closes slightly later** because it awaits the registry chunk import.
6. **Large HTML/DOM and hydration cost remain:** homepage HTML is 118,460 B with 82 inline SVGs; `createRoot` hydration and below-fold interactive sections remain.
7. **CSS is unchanged:** 61,556 B render-blocking global stylesheet.
8. **Feature registry remains heavy** and is still loaded for the homepage and registry-driven pages. Vite's dynamic+static overlap warning remains.
9. **Explicit route-path lists require maintenance:** future tool additions must update the path-only modules, or routes will be missed. Phase 3.1 state: document 22/22 exact, student 42/42 unique, phase3 8/8 exact (the duplicate `/png-to-jpg` was removed).
10. **No Lighthouse/PSI field or lab measurement is available**, so real mobile Core Web Vitals impact of this phase is unverified.

## 12. Recommended next steps

1. **Phase 3.1 corrections are complete** (document routes, navbar restoration, attendance destination, duplicate student route). Await approval before Phase 3B/Phase 4 or any further content/performance change.
2. **Capture a real mobile Lighthouse/PSI baseline** on a Chrome-capable machine using the command in section 10.
3. Retain the route-path split: `AppRoutes` must not import full catalogs, or they re-enter the shared entry. The measured 370 KB entry reduction came mainly from decoupling `featureRegistry` from the initial shell (Navbar/Layout/search), not from the split alone; the homepage still pays for registry data via `TOOL_COUNT`/`HomeToolsDirectory`/`TopToolsGrid`.
4. Then proceed with a scoped Phase 4 (CSS/rendering) or a Phase 3b hydration/DOM-reduction plan that preserves prerendered crawlable links.

## 13. Phase 3.1 — Regression fixes and stabilization (2026-12-14)

Scope: corrective maintenance only. No new optimization work, no architecture/CSS/SEO/translation changes, no commit/push/deploy.

### 13.1 Fix A — Document route definitions

- Compared `src/data/documentToolRoutes.js` against `DOCUMENT_TOOLS` (same 22 paths at HEAD and current).
- Removed exactly the six unsupported entries:
  - `/json-to-csv`
  - `/merge-excel-sheets`
  - `/remove-duplicate-rows`
  - `/remove-extra-spaces`
  - `/tsv-to-csv`
  - `/xlsx-to-xls`
- Result: `DOCUMENT_TOOL_PATHS` = **22 unique paths**, exact match to `DOCUMENT_TOOLS` (22/22, no missing, no extras).
- All 22 document pages are prerendered and have non-blank H1/content.
- None of the six removed paths emits `dist/<path>/index.html`.
- SSR verification for each removed URL: wildcard `Page Not Found` H1, `noindex`, canonical `https://formzilo.in/404` — the existing 404 behavior is restored.
- No new tools or changed tool URLs.

### 13.2 Fix B — Navbar content restoration

The exact HEAD menu is `REGISTRY_CATEGORIES.slice(0, 6)` plus the first three `FEATURE_REGISTRY` items per category. `navbarMenuData.js` was restored to that snapshot:

| Category | Restored items (in order) |
|---|---|
| Exam Photos & Signatures | `/custom-kb-resizer`, `/photo-name-date-strip`, `/thumb-impression-cleaner` |
| PDF Tools | `/image-to-pdf`, `/pdf-tools`, `/pdf-merger` |
| Document Tools | `/datalab`, `/document-tools`, `/text-to-excel` |
| Image Tools | `/flow`, `/dpi-changer`, `/photo-background` |
| Calculators | `/calculators`, `/percentage-calculator`, `/average-marks-calculator` |
| Student Tools | `/student-tools`, `/resume-maker`, `/resume-maker-for-freshers` |

Verification against the HEAD-derived menu:

- Categories: **6**, differences: **0**
- Items: **18**, differences: **0** (route, title, category, order)
- All 18 destinations are prerendered and non-blank.

Lazy loading/search was preserved and `Navbar.jsx` was not modified in Phase 3.1:

- `GlobalSearchModal` remains `React.lazy`-loaded and mounted only while `searchOpen` is true.
- Ctrl+K / `/` open behavior and Escape close behavior remain unchanged.
- Tailwind classes, dark mode, and navbar layout were untouched.

### 13.3 Fix C — Attendance calculator link

- The broken `/attendance-calculator-75-percent` string no longer exists anywhere in `src`.
- HEAD's original top-3 Calculators dropdown did **not** include attendance; attendance was the 4th entry (title `Attendance Calculator`). Exact restoration therefore removes the bad Phase 3 entry rather than inserting a non-original menu item.
- Valid `/attendance-calculator` was verified:
  - Exists as a student tool route (`STUDENT_TOOLS_BY_PATH` and `STUDENT_TOOL_PATHS`).
  - Prerendered at `dist/attendance-calculator/index.html`.
  - H1: `College Attendance Percentage Calculator`.
  - Self-canonical: `https://formzilo.in/attendance-calculator`.
  - Existing `noindex, follow` behavior unchanged.
  - Remains linked from the unchanged `MORE_TOOLS` menu item `/attendance-calculator` (`75% Attendance & GPA Calculators`).
- If a desktop Tools-dropdown attendance item is required, that is a separate content decision, not an exact HEAD restoration.

### 13.4 Additional route integrity correction

The mandated 42-route student verification found `STUDENT_TOOL_PATHS` had **43 entries** with `/png-to-jpg` duplicated. The second duplicate was removed:

- Result: **42 unique paths**, exact match to `STUDENT_TOOLS` (42/42, no missing, no extras).
- All 42 student pages are prerendered and non-blank.
- This was a Phase 3 path-list regression, not a new tool/URL change.

### 13.5 Phase 3.1 verification results

| Check | Result |
|---|---|
| `npm run build` | **PASS** — 822 prerendered routes, 69 indexable canonical URLs |
| `npm run test` | **PASS** — 18 files / 96 tests |
| `npm run check:content` | **PASS** — 0 errors (existing warnings only) |
| `npm run check:rules` | **PASS** — 0 errors |
| `npm run check:duplicates` | **PASS** — 0 duplicate signals |
| `npm run check:links` | **PASS** — 822 routes, 0 broken links/redirect/sitemap issues |
| `git diff --check` | **PASS** (exit 0) |
| Document routes | **22/22** exact, non-blank |
| Student routes | **42/42** unique, non-blank |
| Phase 3 routes | **8/8** exact, non-blank |
| Exam routes | **17/17** exact, non-blank |
| Navbar items | **18/18** exact, all destinations non-blank |
| Removed document URLs | Wildcard 404 with `noindex` + canonical `/404` |
| Attendance destination | Prerendered, self-canonical, linked from `MORE_TOOLS` |
| Broken imports / missing translations | None found; tests and EN/TA/HI prerender pass |

Bundle effect of the cleanup (measured, not a new optimization):

| Metric | Before Phase 3.1 | After Phase 3.1 | Delta |
|---|---:|---:|---:|
| Main entry JS | 122,366 B | 122,222 B | **−144 B** |
| React vendor JS | 182,461 B | 182,461 B | 0 B |
| Homepage chunk JS | 23,944 B | 23,944 B | 0 B |
| Global CSS | 61,556 B | 61,556 B | 0 B |
| Prerendered HTML | 118,460 B | 118,460 B | 0 B |
| HTML-referenced total | 484,843 B | 484,699 B | **−144 B** |

### 13.6 Files modified in Phase 3.1

- `src/data/documentToolRoutes.js` — removed six unsupported paths.
- `src/data/navbarMenuData.js` — restored exact HEAD 18-item menu.
- `src/data/studentToolRoutes.js` — removed duplicate `/png-to-jpg` entry.
- `docs/FORMZILO_PHASE3_OPTIMIZATION_REPORT.md` — this record.

No other source files were modified in Phase 3.1. `Navbar.jsx` retains its Phase 3 lazy-search changes but was not edited in this pass.

### 13.7 Remaining risks after Phase 3.1

1. **Static navbar snapshot:** future `FEATURE_REGISTRY` top-3 changes will not automatically propagate; the data file must be updated intentionally.
2. **Attendance is not in the desktop Tools dropdown:** exact HEAD restoration removed the Phase 3-only entry. `/attendance-calculator` remains reachable via `MORE_TOOLS` and direct URL. Adding it to the desktop dropdown is a separate approved content change.
3. **Phase 3 performance characteristics are unchanged:** homepage runtime JS, hydration cost, CSS, and registry weight were not part of this corrective pass.
4. **No Lighthouse/PSI measurement** is available in this environment; no score improvement is claimed.
5. **Explicit route-path lists require maintenance:** current state is document 22/22, student 42/42 unique, phase3 8/8 exact.

