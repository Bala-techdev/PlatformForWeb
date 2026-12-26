# Level 25.7 · Performance and Bundle Optimization (`F11`)

**Date:** 2026-12-26
**Branch:** `formzilo-v2-premium-indigo`
**Base checkpoint:** `e9bbf50aa4f3c830a2edf534f87938899b43e1f8` (plus uncommitted Level `25.5` and `25.6` edits preserved untouched)

> **Lab vs Field Disclaimer:** All Lighthouse measurements below are local **laboratory** runs against `vite preview` on this desktop host (simulated 4× CPU / mobile throttling). They are **not** real-user CrUX / field Core Web Vitals (`LCP`, `INP`, `CLS`). Field `INP` cannot be claimed from Lighthouse alone.

## 1. Fresh Pre-Optimization Baseline (Decimal kB, Current Build)

### Homepage Cold-Load Preload Assets (`dist/index.html`)
| Asset | Raw | Gzip |
| --- | ---: | ---: |
| `/assets/index-CZhElPtI.js` | 530.88 kB | 154.81 kB |
| `/assets/react-vendor-DEtOSIro.js` | 182.40 kB | 60.05 kB |
| `/assets/index-9-8x0-XR.css` | 87.06 kB | 17.14 kB |
| **Total (3 assets)** | **800.34 kB** | **231.99 kB** |

*(Also checked across all 10 representative routes — `/`, `/all-tools`, `/smart-fix`, `/flow`, `/pdf-compressor`, `/custom-kb-resizer`, `/image-to-text`, `/resume-maker`, `/calculators`, `/datalab`: all share the identical 3-asset static HTML preload shell; heavy engines `heic-vendor`, `pdfjs-dist`, `pdf-vendor`, `xlsx`, `jspdf`, `html2canvas`, `jszip`, and `tesseract.js` load on demand only when a route/action needs them.)*

### Lighthouse Mobile Bootup Breakdown (Before Edits, `/`)
- `unused-javascript`: **0 flagged items**
- `scriptParseCompile`: **12.3 ms**
- `scriptEvaluation`: **480.2 ms** (simulated 4× CPU mobile throttle — `react-vendor` hydration)
- `styleLayout`: **499.0 ms** (simulated 4× CPU mobile throttle — full homepage DOM including `HomeToolsDirectory`)

## 2. Optimization Experiments & Evidence

### A. Rejected Experiment (Reverted) — `catalog-data` Split
- Tested splitting `featureRegistry.js`, `documentTools.js`, `studentTools.js`, `phase3Tools.js`, `examsMeta.js`, `guidesMeta.js`, and `calculators/` into a separate `catalog-data` chunk.
- **Measured result:** `index-*.js` shrank (`530.88 → 437.34 kB`), **but** Rollup pulled additional catalog metadata into the startup preload, **regressing total homepage preload from `800.34 kB` raw (`231.99 kB` gz) to `861.41 kB` raw (`251.30 kB` gz) — `+61.07 kB` raw / `+19.31 kB` gz.**
- **Decision:** Reverted immediately per evidence-only rule.

### B. Retained Changes
1. **Isolated `student-content` chunk (`vite.config.js`):**
   - Split static prose module `src/data/studentToolContent.js` out of `StudentToolRoutePage`.
   - `StudentToolRoutePage` UI chunk dropped **`278.30 kB → 159.46 kB` raw (`−118.84 kB` / `−42.7%`)**; gzip **`82.37 kB → 44.74 kB`**.
   - Static `student-content` chunk is **`118.90 kB` raw (`37.90 kB` gz)** — combined total is flat (`278.36 kB` raw / `82.64 kB` gz) with independent long-term HTTP caching across UI-only deploys.
2. **Below-the-fold `content-visibility: auto` (`src/styles/controls.css`, `src/pages/HomePage.jsx`):**
   - Added `.cv-auto` (`content-visibility: auto; contain-intrinsic-size: auto 320px;`) to the three below-the-fold homepage sections (`featured-guides`, `privacy-band`, `home-faq`).
   - Preserves **100% of DOM content** for crawlers, screen readers, and in-page search while allowing browsers to skip offscreen layout/paint work during initial load (`CLS` stayed **`0`**).
3. **Idle-deferred background hooks (`src/components/Layout.jsx`, `src/components/PwaStatusBar.jsx`):**
   - Deferred non-critical `recordFeatureUsage(pathname)` and `navigator.serviceWorker.getRegistration()` via `requestIdleCallback` (with `setTimeout(..., 0)` fallback) so they do not compete with initial hydration.

## 3. Before / After Measurements

### Bundle Sizes (Decimal kB)
| Chunk | Level 0 (`fa6270d`) | Fresh Baseline (Pre-25.7) | After 25.7 | Delta vs Pre-25.7 |
| --- | ---: | ---: | ---: | ---: |
| Entry `index-*.js` | 497.11 raw / 142.81 gz | 530.88 raw / 154.81 gz | 531.43 raw / 155.01 gz | +0.55 raw / +0.20 gz |
| `react-vendor-*.js` | — | 182.40 raw / 60.05 gz | 182.40 raw / 60.05 gz | 0 |
| `index-*.css` | — | 87.06 raw / 17.14 gz | 87.13 raw / 17.18 gz | +0.07 raw / +0.04 gz |
| Total homepage preload | — | 800.34 raw / 231.99 gz | 800.96 raw / 232.24 gz | +0.62 raw / +0.25 gz |
| `StudentToolRoutePage-*.js` | 246.90 raw | 278.30 raw / 82.37 gz | **159.46 raw / 44.74 gz** | **−118.84 raw / −37.63 gz (−42.7%)** |
| `student-content-*.js` (new) | — | (inside route chunk) | 118.90 raw / 37.90 gz | Cache-isolated prose chunk |

### 3-Run Mobile Lighthouse Median on `/` (Same Machine, `vite preview`)
| Metric | Pre-25.7 Runs (Median) | Post-25.7 Runs (Median) | Assessment |
| --- | --- | --- | --- |
| Performance | `93, 96, 96` (**96**) | `93, 96, 97` (**96**) | Equal median; peak run `97` |
| Accessibility | `100, 100, 100` (**100**) | `100, 100, 100` (**100**) | Preserved |
| SEO | `100, 100, 100` (**100**) | `100, 100, 100` (**100**) | Preserved |
| FCP / LCP | `912, 937, 910` (**912 ms**) | `911, 927, 952` (**927 ms**) | Well under `2.5 s` target |
| TBT | `332, 220, 220` (**220 ms**) | `302, 236, 196` (**236 ms**) | Within run-to-run lab noise (~15–30 ms) |
| CLS | `0, 0, 0` (**0**) | `0, 0, 0` (**0**) | Preserved |
| Total Byte Weight | **351 kB** | **351 kB** | Zero regression |

## 4. Regression Verification (All Exit 0)

- `npm run build` — PASS (`591` prerendered HTML routes, `116` sitemap URLs)
- `npm test` — PASS (**58/58** test files, **311/311** tests)
- `npm run lint` — PASS (`231` unverified rules, `0` errors; `591` HTML files)
- `npm run qa` — PASS (`10/10` checks)
- `npm run check:parity` — PASS (`171` registered, `26` exceptions, `591` HTML routes)
- `npm run check:links`, `check:schema` (`1,548` blocks), `check:sitemap` (`116` URLs), `check:duplicates`, `check:placeholders` — ALL PASS

## 5. Unchanged Issues, Trade-offs & Outstanding Field Checks

- Entry `index-*.js` remains slightly above Vite's `500 kB` informational warning (`531.43 kB` raw / `155.01 kB` gz), driven by shared shell + `HomePage` + `featureRegistry` + all 3 UI locale maps (`translations.json`). Reducing this materially without hurting SSR hydration or increasing total transferred bytes would require a larger architectural split of `HomeToolsDirectory` and per-locale dynamic translation bundles.
- No heavy libraries (`heic2any`, `pdf-lib`, `pdfjs-dist`, `xlsx`, `jspdf`, `html2canvas`, `jszip`, `tesseract.js`) ship on the homepage cold load.
- Real-user field Core Web Vitals (`LCP`, `INP`, `CLS` via CrUX / Search Console) remain unavailable locally and must be collected post-deployment.
- No merge, push, or deploy performed.
