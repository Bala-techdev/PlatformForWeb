# Formzilo — AdSense Regression & Production Readiness Report (Phase 5)

**Audit Date:** 2026-12-11  
**Site:** `https://formzilo.in` (`Bala-techdev/PlatformForWeb`)  
**Scope:** Comprehensive regression & readiness audit after Phases 2, 3, and 4 across AdSense, SEO, Privacy & Security, UX/Accessibility, and Performance.

---

## 1. AdSense Readiness Findings

- **Dormant Publisher Configuration (`src/config/siteConfig.js`, `.env.example`):** `ADSENSE_CLIENT` reads `import.meta.env.VITE_ADSENSE_CLIENT || ''` (currently unset/empty in `.env.example`). No placeholder or fabricated `ca-pub-*` ID is hardcoded in client code.
- **`AdSlot` Behavior (`src/components/AdSlot.jsx`):**
  - Returns `null` when `VITE_ADSENSE_CLIENT` is empty, preventing empty ad boxes or fake advertisements before publisher approval.
  - Reserves fixed vertical space (`min-h-[100px]` horizontal, `min-h-[250px]` sidebar) to avoid layout shift (CLS) when active.
  - Labeled `Advertisement` inside an `<aside aria-label={label}>`, contains zero buttons/links/inputs, and renders `<ins className="adsbygoogle">` only when `consent.ads === true`.
- **Consent Gating & Script Deduplication (`src/context/ConsentContext.jsx`, `src/components/ConsentBanner.jsx`, `src/utils/adScriptLoader.js`):**
  - `loadAdSenseScriptIfConsented(hasConsent)` injects `adsbygoogle.js` only when both `hasConsent === true` and `ADSENSE_CLIENT` is non-empty, and guards against duplicate injection via `adScriptInjected` and `script[data-examsnap-adsense="true"]`.
  - `ConsentBanner.jsx` provides `Essential Only`, `Save Preferences`, and `Privacy Policy` (`/privacy-policy`) controls, and documents the `TODO` to integrate a Google-certified TCF v2.2 CMP if serving personalized ads to EEA/UK/Switzerland users.
- **`public/ads.txt`:** Present with the commented placeholder `# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0` ready for activation after AdSense approval.
- **Placement Separation (`src/components/ToolPageLayout.jsx`, `src/components/StudentCalculator.jsx`, pages):** Ad slots are placed below intros, in editorial sidebars, or after main workspaces—never inside tool upload dropzones or adjacent to download buttons.
- **Policy Disclosures (`src/pages/PrivacyPolicyPage.jsx`):** Explicitly covers third-party vendors including Google, DoubleClick / advertising cookies, web beacons/pixels, opt-out links (`adssettings.google.com`), 100% client-side file processing, zero server retention, and a one-click local storage clear button.

---

## 2. SEO Audit Results

- **Centralized Metadata (`src/components/SeoHead.jsx`, `src/config/siteConfig.js`):** Every route uses `SeoHead` with `SITE_ORIGIN` (`https://formzilo.in`), unique `<title>`, `<meta name="description">`, canonical URL, `hreflang` alternates (`en`, `ta`, `hi`, `x-default`), Open Graph tags, Twitter Card tags, and JSON-LD structured data.
- **Pre-rendering & Sitemap (`npm run build` / `scripts/generate-seo-shells.mjs`):** Pre-rendered **237 static HTML routes** into `dist/` and generated `sitemap.xml` with **176 indexable URLs** (`https://formzilo.in`).
- **`public/robots.txt`:** Allows crawling (`Allow: /`) and points to `Sitemap: https://formzilo.in/sitemap.xml`.
- **Automated Content & Route Verification (`npm run check:content` + `src/tests/phase5-launch.test.jsx`):**
  - `npm run check:content` checked **237** pre-rendered HTML files with **0 errors** (every indexable route has `<title>`, `<meta name="description">`, `<h1>`, and >= 300 words).
  - 3 pre-existing non-error warnings remain for utility/legal pages under 400 words: `/disclaimer` (397 words), `/my-exams` (305 words), and `/rule-changes` (306 words).
  - `src/tests/phase5-launch.test.jsx` verified all routes mount cleanly with zero `console.error`, unique SEO titles (`<= 60` chars), meta descriptions (`<= 160` chars), and semantic landmarks.
- **Exam Rule Integrity (`npm run check:rules`):** Checked **225 rules** across **27 exams** with **0 errors** (`verified: 0`, `needs-recheck: 0`, `unverified: 225`); no rules were fabricated or falsely marked verified.

---

## 3. Privacy & Security Findings

- **Zero Server File Uploads:** Outbound `fetch(` scan across `src/` found only:
  1. `src/components/SignPdfTool.jsx` (`fetch(sigDataUrl)` on an in-memory `data:` URL).
  2. `src/components/FormziloAssistant.jsx` (Layer B AI chat endpoint, disabled by default and text-only).
  All 10 target tools process files 100% locally in the browser.
- **XSS / HTML Preview Safety (`src/utils/wordToPdf.js`, `src/components/WordToPdfTool.jsx`):** `WordToPdfTool.jsx` uses `dangerouslySetInnerHTML` only on `result.htmlPreview`, which is passed through `sanitizeHtmlPreview()` (`DOMParser` stripping `<script>`, `<iframe>`, `<object>`, `<embed>`, `<style>`, `<link>`, `<meta>`, `<base>`, `on*` handlers, and `javascript:`/`vbscript:`/`data:text/html` URIs).
- **Security Headers (`public/_headers`):** Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a strict `Content-Security-Policy` (`object-src 'none'`, `base-uri 'self'`, `worker-src 'self' blob:`).
- **ObjectURL & LocalStorage Hygiene:** `CustomCompressor.jsx`, `ImageEditorPanel.jsx`, `DpiChangerTool.jsx`, and `BatchResizerTool.jsx` revoke temporary `ObjectURL` instances on reset/clear/unmount. `ResumeMakerTool.jsx` stores drafts strictly in `localStorage` on-device, and `PrivacyPolicyPage.jsx` provides a one-click button to clear all `formzilo*`/`exam*` `localStorage` keys.
- **No Exposed Secrets:** `.env.example` and `siteConfig.js` contain no API keys or private credentials.

---

## 4. Mobile & Accessibility Findings

- **Tool Coverage Across All 10 Targets:**
  - `Custom KB Resizer` (`CustomCompressor.jsx`) + `Exam Kits` (`ExamKitWorkspace.jsx`): URL query deep-linking (`?width=...&height=...&minKB=...&maxKB=...&dpi=...&format=...`) and `"Copy Preset URL"`.
  - `PDF Compressor` & `Image to PDF` (`PdfTool.jsx`): Quality presets, per-page 90° rotation, Page Layout Preview, and `formzilo-*` filenames.
  - `Signature Cleaner` (`SignatureCleanerTool.jsx`): `cropPadding` slider and dynamic faint-ink warning.
  - `PDF Merger` (`PdfMergerTool.jsx`): Per-file `Pages:` range selection, combined byte size readout, encrypted PDF `/unlock-pdf` link, and dark mode pills.
  - `DPI Changer` (`DpiChangerTool.jsx`): Lossless PNG `pHYs` + JPEG `APP0` patching.
  - `Batch Resizer` (`BatchResizerTool.jsx`): Per-file overrides, `"Reset Saved Settings"`, and per-item error isolation.
  - `Document Tools` (`DocumentToolsPage.jsx`): Guided task selector, live filter, and OCR/Word-to-PDF accuracy disclosure.
  - `Resume Builder` (`ResumeMakerTool.jsx`): Local JD keyword analyzer and local `pdfjs-dist` ATS readability test with DOCX variance note.
- **Dark Mode & Landmarks:** Dark mode classes verified across updated components (`CustomCompressor.jsx`, `ExamKitsPage.jsx`, `PdfMergerTool.jsx`, `ToolPageLayout.jsx`); semantic landmarks (`header`, `main`, `footer`, `nav`), skip link, breadcrumbs, and `min-h-[44px]` touch targets preserved.

---

## 5. Performance Findings

- **Code Splitting & Vendor Chunking (`vite.config.js`):** Heavy dependencies (`pdf-lib` → `pdf-vendor`, `jszip` → `zip-vendor`, `heic2any` → `heic-vendor`, `react-easy-crop` → `crop-vendor`, `react` → `react-vendor`) are split into separate chunks; `pdfjs-dist`, `jspdf`, `xlsx`, and `docx` are dynamically imported.
- **Confirmed Bundle Observations (`vite build`):**
  - Initial core chunks remain compact (`HomePage` 23.32 kB / 6.62 kB gzip; `react-vendor` 181.54 kB / 59.75 kB gzip).
  - Heavy lazy chunks (`pdf` 501.34 kB / 150.11 kB gzip; `heic-vendor` 1,352.91 kB / 341.26 kB gzip) trigger Vite's >500 kB chunk notice only when those specific tools are opened.
  - Minor Vite SSR reporter note: `src/utils/pdfJsLoader.js` is both dynamically imported (`pdfFlowEngine.js`, `resumeEngine.js`) and statically imported (`OcrTool.jsx`, `SignPdfTool.jsx`, `dataCleaner.js`, `pdfCompressorEngine.js`, `pdfToWord.js`), which only affects bundling of the loader helper itself (`pdfjs-dist` inside it remains dynamically imported).
- **Worker & Memory Handling:** `SignatureCleanerTool.jsx` / `workerBridge.js` use Web Worker / `OffscreenCanvas` with main-thread fallback; `pdfCompressorEngine.js` disposes temporary canvases per page/scale iteration.
- **Core Web Vitals:** Real-device Lighthouse / CrUX scores are **not** fabricated here and must be measured against the deployed Cloudflare URL.

---

## 6. Verification Comparison vs. Phase 1 Baseline

| Check | Phase 1 Baseline | Phase 5 Post-Audit | Delta / Status |
| :--- | :--- | :--- | :--- |
| `npm test` | `15` files / `75` tests passed | **`18` files / `87` tests passed** | **+3 files, +12 tests, 0 failures** |
| `npm run build` | `237` pre-rendered HTML, `176` sitemap URLs | **`237` pre-rendered HTML, `176` sitemap URLs** | **Preserved, 0 errors** |
| `npm run check:content` | `237` files, `0` errors, `3` warnings | **`237` files, `0` errors, `3` warnings** | **Preserved, 0 errors** |
| `npm run check:rules` | `225` rules / `27` exams, `0` errors | **`225` rules / `27` exams, `0` errors** | **Preserved, 0 errors** |

---

## 7. Confirmed Issues & Recommended Actions (Non-Blocking)

1. **Pre-existing Content Warnings (Low):** `/disclaimer` (397 words), `/my-exams` (305 words), and `/rule-changes` (306 words) are just under the 400-word warning threshold (above the 300-word error floor). Expanding each by ~20–100 words would eliminate all warnings.
2. **AdSense Activation Prerequisites (Manual):** Before enabling ads on live traffic, set `VITE_ADSENSE_CLIENT` in Cloudflare, uncomment `public/ads.txt` with your real publisher ID, and configure a Google-certified TCF v2.2 CMP if serving EEA/UK/Switzerland users.
3. **Unverified Exam Rules (Manual):** All `225` rules across `27` exams remain `unverified`; verify against official notifications using `npm run verify:rule` prior to launch.

---

## 8. Manual Verification Requirements & Final Assessment

- **Manual Browser / Device Checks Remaining:**
  - Run mobile Lighthouse (Performance, Accessibility, Best Practices, SEO) and real-device Android Chrome tests across `/custom-kb-resizer`, `/pdf-compressor`, `/image-to-pdf`, `/signature-cleaner`, `/dpi-changer`, `/batch-resizer`, and `/ats-friendly-resume-builder`.
  - Confirm `ContactPage` email (`contactformzilo@gmail.com`) receives mail and test `"Test ATS Readability"` with a real PDF export in a browser.
- **Final Production-Readiness Assessment:** **READY (Conditional on Manual Rule Verification & Publisher Config).** Zero regressions were introduced across Phases 2–4; all 18 test suites (87 tests), SSR pre-rendering (237 routes), content checks, and rule integrity checks pass cleanly, with AdSense strictly dormant and consent-gated until configured.
