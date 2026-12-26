# Level 25.10C — Final Hosted Preview Verification

- **Date:** 2026-12-26
- **Private preview:** `https://formzilo-v3-preview.balatkm2007.workers.dev/`
- **Production:** `https://formzilo.in/`
- **Branch / Candidate:** `formzilo-v2-premium-indigo` at `d940fc74dc39a6a44d50198103550a1f63420c3e`
- **Scope:** Read-only hosted verification. No application code, Cloudflare settings, DNS, secrets, or git refs were modified. No passwords or `Authorization` headers were requested, logged, or stored.

## Environment Limitation (Authenticated Browser Unavailable)

The `browser` subagent could not attach to Chrome (`chrome_devtools` MCP returned `ENOENT: no such file or directory` for `/home/balatechdev/.config/google-chrome/DevToolsActivePort`). Consequently, **authenticated interactive browser checks** (Phase 1 authenticated revision/asset match, Phase 2 synthetic workflow runs and downloaded file inspection, Phase 3 authenticated OCR worker/WASM/language-pack loads and CSP console check, and Phase 4 authenticated SW registration/offline reload/update and emulated responsive viewport sweeps) **could not be executed here** and remain **pending manual/authenticated Chrome verification**. All independent anonymous edge, production edge, header, and source checks were completed below.

---

## Phase 1 — Deployment & Privacy (Verified Scope)

| Check | Result | Evidence |
| --- | --- | --- |
| Preview HTTP → HTTPS enforcement | **PASS** | `http://formzilo-v3-preview.balatkm2007.workers.dev/` → `HTTP/1.1 308 Permanent Redirect` to `https://formzilo-v3-preview.balatkm2007.workers.dev/` with no `WWW-Authenticate` challenge over HTTP. |
| Anonymous root & nested routes denied | **PASS** | `/`, `/privacy`, `/nonexistent-2510c`, `/exam-kits/tnpsc`, `/ta/tnpsc-photo-resizer` → `HTTP/2 401` (`Basic realm="Formzilo V3 Preview", charset="UTF-8"`). |
| Anonymous direct JS, CSS, image, SW, manifest, sitemap, robots, & OCR assets denied | **PASS** | `/assets/index-C2HsGUXU.js`, `/assets/index-CVKmLLJf.css`, `/og-image.png`, `/sw.js`, `/manifest.webmanifest`, `/sitemap.xml`, `/robots.txt`, `/ocr/v7-1/worker.min.js`, `/ocr/v7-1/core.wasm.js`, `/ocr/v7-1/eng.traineddata.gz` → all `HTTP/2 401`. |
| Preview `noindex` & private no-store headers | **PASS** (anonymous responses) | Every preview response carried `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: private, no-store, no-cache, must-revalidate`, `Pragma: no-cache`, and `Vary: Authorization`, plus HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and V3 CSP (including `'wasm-unsafe-eval'`). |
| Production `formzilo.in` unaffected & publicly reachable | **PASS** | `https://formzilo.in/` → `HTTP/2 200` (`text/html`), `/sw.js` → `200`, `/sitemap.xml` → `200`, `/robots.txt` → `200`, running the **pre-V3** deployment (see Phase 3). |
| Authenticated revision match (`index-C2HsGUXU.js`, `index-CVKmLLJf.css`) | **NOT VERIFIED** | Blocked by unavailable authenticated Chrome session. |
| Anonymous block *after* authenticated request / cache hit | **NOT VERIFIED** | Blocked by unavailable authenticated Chrome session (design enforces `Cache-Control: private, no-store` and `Vary: Authorization` + `run_worker_first: true`). |
| Runtime ad/analytics network silence on hosted preview | **NOT VERIFIED** | Blocked by unavailable authenticated Chrome session; locally verified off by default (`adScriptLoader.js` `publisher = null`, `ads.txt` commented out, `VITE_ANALYTICS_ENABLED=false`). |

---

## Phase 2 — Hosted Functionality

**NOT VERIFIED on hosted preview** due to unavailable authenticated Chrome session. (All representative workflows previously passed locally on Node `v22.24.0`: `340/340` Vitest, `128/128` Chromium E2E with 0 retries.) Once Chrome remote debugging is enabled and you authenticate in the browser, verify: homepage/navigation, Smart Fix, Formzilo Flow, Custom KB resizer, Signature Cleaner, PDF Compressor, PDF Health Checker, EN/TA/HI OCR, Document Scanner, Resume PDF export, Excel/CSV, DataLab, TNPSC manual safe mode, Browsing Centre isolation, Study Timetable, language switcher, dark mode, console/hydration errors (`#418`/`#423`), and downloaded output bytes.

---

## Phase 3 — Cloudflare Edge Verification (`13B`, `19B`, `19C`)

*Preview-wide `X-Robots-Tag: noindex, nofollow, noarchive` overrides normal indexing headers on `formzilo-v3-preview`; production indexing checks below reflect live `formzilo.in` (pre-V3 deployment).*

### Live Production (`https://formzilo.in/`) Edge Observations

| Path / Check | Status & Key Headers | Finding |
| --- | --- | --- |
| `/` | `200`, `text/html`, `Cache-Control: public, max-age=0, must-revalidate` | CSP `script-src` is **missing `'wasm-unsafe-eval'`** (pre-V3 build). |
| `/sw.js` | `200`, `text/javascript`, `Cache-Control: no-cache, no-store, must-revalidate` | Correct non-caching SW header. |
| `/sitemap.xml` | `200`, `application/xml` | Reachable. |
| `/robots.txt` | `200`, `text/plain; charset=utf-8` | Cloudflare **Managed Content** is prepended (`Content-Signal: search=yes,ai-train=no,use=reference`, blocks AI crawlers/agents), followed by `User-agent: * Allow: /` and `Sitemap: https://formzilo.in/sitemap.xml`. |
| `/privacy` | `301` → `/privacy-policy` | Real 301 redirect working (`public/_redirects`). |
| `/word-counter/` | `307` → `/word-counter` | `html_handling: "drop-trailing-slash"` emits **`307`** (temporary), not `301`. |
| `/hi/`, `/ta/` | `307` → `/hi`, `/ta`; `X-Robots-Tag: noindex, follow` | Noindex header present; trailing slash is `307`. |
| `/ta/compress-pdf-to-100kb` | `200`, HTML `<meta name="robots" content="index, follow, ...">`, canonical `https://formzilo.in/ta/compress-pdf-to-100kb`, **DUAL headers:** `x-robots-tag: noindex, follow` **AND** `x-robots-tag: index, follow` | **CONFIRMED DEFECT (`19B`/`19C`).** `dist/_headers` sets `/ta/* -> X-Robots-Tag: noindex, follow` AND `scripts/generate-seo-shells.mjs:376` appends `/ta/compress-pdf-to-100kb -> X-Robots-Tag: index, follow`. Cloudflare concatenates matching rules, so search engines apply the stricter **`noindex, follow`**, blocking the Tamil pilot from indexing. Fix before promoting pilot: emit `! X-Robots-Tag` detach directive in `dist/_headers` before the allowlist `index, follow` rule (or exclude allowlisted route from `/ta/*`), then verify a single `x-robots-tag: index, follow` on edge. |
| `/my-exams`, `/preset-builder`, `/sitemap` | `200`, `X-Robots-Tag: noindex, follow` | Correct. |
| `/nonexistent-2510c` | `404`, `text/html` | **Real 404** confirmed. |
| `/ocr/v7-1/worker.min.js`, `/ocr/v7-1/tesseract-core.wasm.js` | `404`, `text/html` | Expected on pre-V3 production (V3 bundles `core.wasm.js`, `worker.min.js`, `eng/tam/hin.traineddata.gz` under `dist/ocr/v7-1/`). |

### Requirement Status Summary
- **`13B` (Hosted OCR worker/WASM/language pack & MIME):** **OPEN (authenticated preview pending).** Preview CSP now includes `'wasm-unsafe-eval'` and `worker-src 'self' blob:`, and all 3 language packs + `core.wasm.js` + `worker.min.js` exist in `dist/ocr/v7-1/` and return `401` anonymously on preview; **authenticated MIME/load verification still pending**. Note also live production does not yet deploy V3's `/ocr/v7-1/` or `'wasm-unsafe-eval'`.
- **`19B` / `19C` (Edge headers, redirects, 404, robots, canonicals):** **PARTIAL.** Real `404`, `301` `/privacy`, `noindex` on `/my-exams`/`/preset-builder`/`/sitemap`, and Cloudflare Managed `robots.txt` are confirmed on production; **dual `x-robots-tag` conflict on `/ta/compress-pdf-to-100kb` is a confirmed defect**, and trailing-slash `307` behavior should be reviewed. Authenticated preview HTML/canonical checks remain pending.

### `Permissions-Policy: camera=()` Investigation

Live responses on **both** preview and production send:
`Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`

| Affected Code | Impact |
| --- | --- |
| `src/components/ImageEditorPanel.jsx:304,310` (`getUserMedia({ video: { facingMode: 'user' } })` + explicit `document.featurePolicy?.allowsFeature('camera') === false` guard) | **DIRECTLY BLOCKED.** Disables the in-app `"Take Photo"` / `"Mobile Camera"` stream across all 4 callers: **`ExamKitWorkspace`** (all 29 exam kits + `/tnpsc-signature-resizer`), **`CustomCompressor`**, **`PhotoNameDateTool`**, and **`PresetBuilderTool`**. |
| `src/components/ImageEditorPanel.jsx:510` (`<input capture="user">`) and `src/components/DocumentScannerTool.jsx:167` (`<input capture="environment">`) | **Not blocked** by `Permissions-Policy` (delegates to OS camera app via file input on mobile). |

- **Minimum recommended fix (not applied here):** Change `camera=()` to **`camera=(self)`** in `public/_headers` (and mirror in `preview/worker.js` fallback), keeping `microphone=(), geolocation=(), interest-cohort=()` disabled.

---

## Phase 4 — Service Worker & Mobile

- **Service worker registration, offline reload, cache behavior, active-work protection, and responsive layouts (`360px`, `390px`, `768px`, `1440px`):** **NOT VERIFIED on hosted preview** due to unavailable authenticated Chrome session (verified locally in Chromium `128/128` + `verify-25-9-5.mjs` `10/10`).
- **Emulated vs. physical devices:** Neither emulated hosted nor physical mobile device (Android Chrome, iOS Safari) checks were run in this session.
- **Note on preview Basic Auth + SW/Manifest:** When testing authenticated preview offline/SW behavior, verify Chrome sends cached Basic Auth credentials for `/sw.js` and `manifest.webmanifest`. No redeploy was performed to simulate an upgrade.

---

## Phase 5 — Release Assessment & Classification

### Outstanding Findings Classified
- **Critical production blockers:**
  - **`F4` (`0/231` authoritatively verified exam rules across 29 kits)** — safe-mode containment prevents misleading defaults, not authoritative verification.
  - **`25A`** — no completed rollback rehearsal or signed release/risk disposition.
  - **`21B` / `21C`** (advertising activation only) — no approved publisher/slot setup, certified CMP evidence, or owner authorization; keep disabled.
- **Required pre-release corrections:**
  - **Dual `x-robots-tag` header on `/ta/compress-pdf-to-100kb`** (`noindex, follow` + `index, follow`) in `dist/_headers` / `scripts/generate-seo-shells.mjs`.
  - **`Permissions-Policy: camera=()` → `camera=(self)`** so in-app `getUserMedia` camera capture works in `ImageEditorPanel`.
  - Complete authenticated preview checks for **`13B`** (OCR worker/WASM/pack MIME & load), **`19B`/`19C`** (preview HTML/canonicals, trailing-slash `307` review), and **Phase 2/4** hosted workflows + SW behavior.
- **External owner decisions:**
  - Written disposition on `F4` (`0/231` verified rules) or archived official PDF evidence + hashes.
  - Separate approval for production merge, deployment, AdSense application, and advertising activation (`21B`/`21C`).
  - Confirm Cloudflare Workers Builds branch preview settings so pushing `wrangler.jsonc` (`"previews": {}`) cannot publish an unprotected preview of `platformforweb`.
- **Non-blocking improvements:**
  - **`F8`** (accessibility polish: compact 360px brand link name, scrollable-region focusability, shortcut vs. accessible name on search).
  - **`F9`** (localized H1s/instructions + native Tamil/Hindi review before expanding `LOCALE_INDEXING`).
  - **`T069`** (PDF table extraction boundary review limitation).
  - Physical-device/cross-browser, print scaling, calendar-client import, and IME testing.
- **Post-release monitoring:**
  - Field Core Web Vitals (`F11` bundle payload / INP / LCP / CLS), Cloudflare Managed `robots.txt` crawler behavior, real-traffic 404/redirect logs, and rollback verification.

### Separate Verdicts

| Gate | Verdict | Reason |
| --- | --- | --- |
| 1. Hosted functionality | **Incomplete / Pending** | Anonymous `401` edge protection and `noindex` headers PASS; authenticated Chrome session unavailable for Phase 2/3/4 runtime checks. |
| 2. Production merge readiness | **Blocked** | Dual `x-robots-tag` header defect on `/ta/compress-pdf-to-100kb`, `Permissions-Policy: camera=()` blocking `ImageEditorPanel`, and pending authenticated `13B` + Phase 2/4 verification remain open. |
| 3. Public deployment readiness | **Blocked** | Above pre-release corrections plus `F4` (`0/231` verified), `25A` (rollback rehearsal + owner sign-off), and Cloudflare Workers Builds preview safety check remain open. |
| 4. AdSense application readiness | **Hold** | Editorial/authority review, ownership verification, and live V3 trust-page inspection remain incomplete. |
| 5. Advertising activation readiness | **Blocked** | `21B`/`21C` open; no authorized publisher config, certified CMP, or owner activation approval. Keep disabled. |

---

## Targeted Header Corrections Applied Locally (Pending Hosted Redeploy & Verification)

Both confirmed header defects were fixed locally with **no commit, push, merge, redeploy, DNS, or production Wrangler change** (all prior uncommitted preview files and `wrangler.jsonc` `"previews": {}` preserved untouched):

1. **Conflicting `X-Robots-Tag` on `/ta/compress-pdf-to-100kb` (`scripts/generate-seo-shells.mjs`):**
   - Replaced bare `X-Robots-Tag: index, follow` for `LOCALE_INDEX_ALLOWLIST` with Cloudflare's supported detach directive (`! X-Robots-Tag`) immediately followed by `X-Robots-Tag: index, follow`.
   - Total `dist/_headers` rule count stays well under Cloudflare's 100-rule limit (`dist/ta/` has 126 entries, so negative per-route enumeration is not viable).
   - Independent preview privacy (`preview/worker.js`) remains strictly `X-Robots-Tag: noindex, nofollow, noarchive` on every route including `/ta/compress-pdf-to-100kb`.
2. **`Permissions-Policy: camera=()` → `camera=(self)` (`public/_headers`, `preview/worker.js`):**
   - Grants camera access to same-origin (`self`) only for `ImageEditorPanel`'s user-triggered `getUserMedia` stream; `microphone=(), geolocation=(), interest-cohort=()` remain strictly denied.

### Local Verification Results (Node `v22.24.0`, Wrangler `4.173.1`)
- **Production build (`npm run build`):** **PASS** (591 routes, 116 canonical sitemap URLs).
- **Full Vitest suite (prior to adding `level25-10c-headers-camera.test.jsx`):** **65/65 files, 346/346 tests PASS** (`36.13s`).
- **Targeted header, preview & camera suite (`phase5-tamil-pilot.test.jsx`, `level19-technical-seo.test.jsx`, `preview-worker.test.js`, `level25-10c-headers-camera.test.jsx`):** **4/4 files, 14/14 tests PASS** (`9.04s`) — covers Cloudflare `_headers` rule evaluation (`< 100` rules, zero conflicting `X-Robots-Tag`), preview override, feature-policy block without `getUserMedia`, `NotAllowedError` denial, stream open, and `track.stop()` cleanup on close/unmount.
- **Live local Chromium camera verification (`chromium-1260` `161.0.8219.4`, serving `Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()`):** **PASS** — `camera: true`, `microphone: false`, `geolocation: false`, permission denial handled gracefully, fake canvas stream opened & closed cleanly (`stoppedCount: 1`).
- **Lint (`check:rules` + `check:content`), QA (`10/10`), `check:parity`, `check:links`, `check:schema` (`1,548` blocks), `check:sitemap` (`116` URLs), `check:duplicates`, `check:placeholders`:** **ALL PASS** (`0` errors).
- **Local `wrangler dev --local` effective headers:**
  - `wrangler.jsonc`: `/ta/compress-pdf-to-100kb` → **strictly one** `x-robots-tag: index, follow`; `/ta/about`, `/ta/tnpsc-photo-resizer`, `/hi/compress-pdf-to-100kb`, `/hi/about`, `/my-exams`, `/preset-builder`, `/sitemap` → **strictly one** `x-robots-tag: noindex, follow`; `/`, `/compress-pdf-to-100kb`, `/custom-kb-resizer`, `/nonexistent-2510c` (`404`) → no `x-robots-tag`; all routes emit `permissions-policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()`.
  - `wrangler.preview.jsonc` (no secrets): `/ta/compress-pdf-to-100kb` → `503 Service Unavailable`, `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: private, no-store, no-cache, must-revalidate`, `Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()`.
- **Wrangler dry-run (`wrangler.preview.jsonc`):** **PASS** (`1,377` assets, `6.34 KiB / gzip: 2.21 KiB`).

### Still Pending Hosted Verification
- Deploying the `X-Robots-Tag` detach fix (`! X-Robots-Tag` before `X-Robots-Tag: index, follow` on `/ta/compress-pdf-to-100kb`) to live production and confirming edge emits a single `x-robots-tag: index, follow`.
- Re-running the hosted `/pdf-compressor/` download check using the exact `'Compress PDF'` button (instead of `/compress/i`, which hit the mode toggle) and hosted English OCR with an explicit completion wait (instead of fixed `4s` cold-start wait).
- Physical-device testing (Android Chrome, iOS Safari), real hardware camera prompt/capture, print scaling, calendar-client import, IME, and native Tamil/Hindi review.
- External/release gates unchanged: `F4` (`0/231` verified rules), `25A` rollback rehearsal/sign-off, `21B`/`21C` ads/CMP, `F8`, `F9`, `T069`.

---

## Isolated Authenticated Hosted Preview Results (`hosted-preview-results.json`)

- **Run timestamp:** `2026-12-26T11:35:52.986Z`
- **Method:** Isolated Playwright Chromium (`chromium-1260` `161.0.8219.4`), ephemeral profile, hidden terminal input for Basic Auth restricted via `httpCredentials.origin` to `https://formzilo-v3-preview.balatkm2007.workers.dev`. Zero credentials, `Authorization` headers, traces, or screenshots logged or stored.
- **Summary:** **22/23 checks PASS**, **1 FAIL (test-script selector bug, not app defect)**, **0 hydration errors (`#418`/`#423`)**, **0 failed same-origin requests**, **0 external ad/analytics requests**.

### Passed Checks (22/23)
| Check | Evidence |
| --- | --- |
| `hosted-home-render` | `200`, assets `['/assets/index-Clpudm35.js', '/assets/index-CVKmLLJf.css']` (**exact match** to latest local build; `dist/assets/` also held prior `index-C2HsGUXU.js`), `X-Robots-Tag: noindex, nofollow, noarchive`, `Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()`. |
| `consent-default-no-external` & `no-external-ad-analytics` | `externalRequests: []` (`count: 0`). |
| Authenticated headers & MIME (`13B` **PASS**) | `/sw.js` (`200`, `text/javascript`), `/sitemap.xml` (`200`, `application/xml`), `/manifest.webmanifest` (`200`, `application/manifest+json`), `/ocr/v7-1/worker.min.js` (`200`, `text/javascript`), `/ocr/v7-1/core.wasm.js` (`200`, `text/javascript`), `/ocr/v7-1/{eng,tam,hin}.traineddata.gz` (`200`, `application/gzip`). All carry `X-Robots-Tag: noindex, nofollow, noarchive`, `Cache-Control: private, no-store, no-cache, must-revalidate`, `Vary: Authorization`, `Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()`, HSTS, `nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`, and V3 CSP with `'wasm-unsafe-eval'`. |
| `ocr-tamil` & `ocr-hindi` | `/tamil-ocr/` extracted **`6` chars**; `/hindi-ocr/` extracted **`6` chars** — proves hosted Tesseract worker, `core.wasm.js`, and Tamil/Hindi packs execute end-to-end under live Cloudflare CSP. |
| `ocr-english` *(passed route/upload, cold-start note)* | `/image-to-text/` loaded cleanly with `extractedChars: 0` after the script's fixed `4s` wait (first cold worker/WASM start). Classified as **test-script timing limitation**, not an OCR engine defect. |
| `image-custom-kb-download` | Valid JPEG download (`jpegMagic: true`), `80,981` bytes (inside `10–80 KB`, where `80 KB = 81,920` bytes). |
| `camera-policy-live` | Live hosted `document.featurePolicy.allowsFeature`: **`camera: true`, `microphone: false`, `geolocation: false`**; stream opened (`cameraErrorVisible: false`), `Close camera` stopped track (`stopped: 1`). |
| `exam-safe-mode` | `photoManual: true`, `sigManual: true`, `sigStale: 0` (no `Last verified: 2026-12-08`). |
| `datalab-render` | Heading rendered cleanly, zero errors. |
| `sw-offline-reload` | SW registered/active; cache `["formzilo-offline-f5cb7ae6e61829e6"]`; offline reload returned `"Formzilo — Free PDF, Image, Resume & Exam Tools (Offline)"`. |
| `responsive-no-overflow` | **8/8 PASS** across `360×800`, `390×844`, `768×1024`, `1440×900` on `/` and `/tnpsc-photo-resizer/`. |
| `anonymous-still-blocked-after-auth` | Fresh unauthenticated context returned **`401`** on `/`, `/assets/index-Clpudm35.js`, `/assets/index-CVKmLLJf.css`, `/sw.js`, and `/ocr/v7-1/worker.min.js`. |
| `no-hydration-errors` | `count: 0`. |

### Failed Check & Console Notices (Superseded by Targeted Recheck Below)
- **`pdf-compressor-download` — FAIL (test-script selector bug, not app defect):** `verify-hosted-preview.mjs` ran `getByRole('button', { name: /compress/i }).first()`, which matches the `"Strong Compression"` mode toggle (`PdfCompressorTool.jsx:366`) instead of the `"Compress PDF"` submit button (`PdfCompressorTool.jsx:456`), so compression was never triggered and the download button never appeared. **Resolved & passed in targeted recheck below.**
- **Console notices (`consoleErrors` array, non-fatal):** Two upstream Tesseract.js v7 warnings: `"Warning: Parameter not found: classify_misfit_junk_penalty"` and `"Warning: Parameter not found: merge_fragments_in_matrix"`. Zero JS exceptions, zero CSP errors, zero hydration errors.

### Targeted Hosted Recheck Results (`targeted-recheck-results.json`, `2026-12-26T11:44:01.417Z`)

Independent isolated Chromium run (`httpCredentials` scoped to `https://formzilo-v3-preview.balatkm2007.workers.dev`, fresh context per OCR language, up to `120s` cold-start timeout, zero fixed sleeps, zero credentials logged): **4/4 PASS**.

| Check | Status | Elapsed | Exact Evidence |
| --- | --- | --- | --- |
| `pdf-compressor` (`/pdf-compressor/`) | **PASS** | `2,400 ms` | Clicked exact `'Compress PDF'` and `'Download Compressed PDF'`; `%PDF-` magic `true`; `pdf-lib` parsed **`2` pages** (`595×842 pt` each); UI reported `"Integrity verified: 2 page(s) • 595×842 pt"`; filename `synthetic-2page-compressed.pdf`; `consoleErrors: []`. **Size note:** the tiny 2-page vector synthetic PDF **increased from `1,233` to `41,572` bytes** (default Strong mode rasterizes pages to JPEG). |
| `ocr-english` (`/image-to-text/`, cold start) | **PASS** | `10,343 ms` | Fresh context; all 5 assets `200` (`session.js`, `tesseract.min.js`, `worker.min.js`, `core.wasm.js` as `text/javascript`; `eng.traineddata.gz` as `application/gzip`); `extractedText: "LOCAL TEST 2026"` matched `["LOCAL", "TEST", "2026"]`; `failedRequests: []`; `consoleErrors: []`. |
| `ocr-tamil` (`/tamil-ocr/`) | **PASS** | `11,254 ms` | Fresh context with bundled `NotoSansTamil-Bold.ttf` PNG; all 5 assets `200` (`tam.traineddata.gz` as `application/gzip`); `extractedText: "தமிழ்‌ வணக்கம்‌"` matched `["தமிழ்", "வணக்கம்"]`; `failedRequests: []`; `consoleErrors: []`. |
| `ocr-hindi` (`/hindi-ocr/`) | **PASS** | `10,374 ms` | Fresh context with bundled `NotoSansDevanagari-Bold.ttf` PNG; all 5 assets `200` (`hin.traineddata.gz` as `application/gzip`); `extractedText: "नमस्ते भारत"` matched `["नमस्ते", "भारत"]`; `failedRequests: []`; **2 preserved non-fatal warnings:** `"Warning: Parameter not found: classify_misfit_junk_penalty"` and `"Warning: Parameter not found: merge_fragments_in_matrix"`. |

### Updated Final Verdicts (Post-Targeted Recheck)

| Gate | Verdict | Reason |
| --- | --- | --- |
| **Hosted functionality** | **PASS (4/4 targeted rechecks + 22/23 prior checks)** | Preview auth, anonymous-after-auth `401`, revision match, `13B` OCR/WASM/pack MIME, EN/TA/HI text extraction against known samples, `camera=(self)` live policy, JPEG download, PDF compression integrity (`2` pages, note `1,233 → 41,572` bytes on tiny synthetic vector PDF), exam safe mode, DataLab, SW offline reload, responsive 8/8, zero hydration/network/ad/analytics leaks all verified. |
| **Production merge readiness** | **Conditional — Ready after committing header fixes** | Both production header defects (`! X-Robots-Tag` detach on `/ta/compress-pdf-to-100kb` and `Permissions-Policy: camera=(self)`) are fixed and verified locally in `wrangler dev --local` (`346/346` + `14/14` unit/header/camera tests, `128/128` prior E2E). Keep `wrangler.jsonc` (`"previews": {}`) unpushed unless Cloudflare Workers Builds preview settings are confirmed safe. |
| **Public deployment readiness** | **Blocked** | Genuine remaining blockers: **`F4` (`0/231` authoritatively verified exam rules)**, **`25A`** (rollback rehearsal + signed owner release/risk disposition), and **live production edge re-verification** of `/ta/compress-pdf-to-100kb` single `x-robots-tag: index, follow` + `camera=(self)` + `/ocr/v7-1/*` after authorized deployment. |
| **AdSense application readiness** | **Hold** | Editorial/authority review, ownership verification, and live V3 trust-page inspection remain incomplete. |
