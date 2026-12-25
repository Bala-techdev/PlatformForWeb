# 24 · Production Hardening Report (`24A`)

**Date:** 2026-12-25
**Branch:** `formzilo-v2-premium-indigo`
**Comparison Baseline:** Level 0 (`fa6270d`) in `docs/v3/05-QUALITY-BASELINE.md`

> **Measurement honesty note:** No Lighthouse 100 score is claimed or guaranteed. Field Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`) require real-user CrUX / Search Console traffic after deployment and cannot be certified from local build output alone.

## 1. Performance & Bundle Comparison (Decimal kB, Local Build)

| Chunk / Artifact | Level 0 Baseline (`fa6270d`) | Current Build (Pre-`24A` / `24A` Verified) | Notes |
|---|---|---|---|
| Entry JS (`index-*.js`) | 497.11 kB raw (142.81 kB gz) | 518.06 kB raw (150.00 kB gz) | +20.95 kB raw (+7.19 kB gz) across Levels 9–23 features |
| `heic-vendor-*.js` | 1,352.91 kB raw (341.26 kB gz) | 1,352.91 kB raw (341.25 kB gz) | Lazy-loaded on HEIC input only |
| `pdf-*.js` (`pdfjs-dist`) | 491.57 kB raw | 491.56 kB raw (147.32 kB gz) | Lazy-loaded on PDF render/OCR |
| `pdf-vendor-*.js` (`pdf-lib`) | — | 438.67 kB raw (181.62 kB gz) | Lazy-loaded via `manualChunks` |
| `xlsx-*.js` | 429.48 kB raw | 429.48 kB raw (143.08 kB gz) | Lazy-loaded on spreadsheet tools |
| `jspdf.es.min-*.js` | — | 390.82 kB raw (128.84 kB gz) | Lazy-loaded on PDF export |
| `ToolPageLayout-*.js` | 285.14 kB raw | 283.01 kB raw (76.05 kB gz) | −2.13 kB raw |
| `StudentToolRoutePage-*.js` | 246.90 kB raw | 278.37 kB raw (82.36 kB gz) | +31.47 kB raw from Levels 11–13 academic/career/OCR workflows |
| `react-vendor-*.js` | — | 182.40 kB raw (60.05 kB gz) | Shared React/Router/Helmet chunk |
| `zip-vendor-*.js` | — | 97.71 kB raw (30.40 kB gz) | Lazy-loaded on ZIP export |
| Total split JS/CSS assets | — | 152 files (7,264.46 kB raw) | Code-split per route & heavy library; never fetched all at once |

### Existing Performance Protections Verified
- **Route & library code splitting:** Heavy engines (`heic2any`, `pdf-lib`, `pdfjs-dist`, `xlsx`, `jspdf`, `jszip`, `tesseract.js`, `mammoth`, `docx`) remain lazy-loaded or isolated in `manualChunks`.
- **Worker/cancellation lifecycle:** `createLocalWorkspace()` in `src/utils/localTask.js` owns `AbortController` lifetimes and preview object URL revocation.
- **Object URL cleanup spot-check:**
  - `DocumentScannerTool.jsx` uses `createLocalWorkspace()` with `useEffect(() => workspace.reset, [workspace])` (resolves the Level 0 baseline suspicion).
  - `OcrTool.jsx`, `DataChartPanel.jsx`, and `ExamKitRichSections.jsx` revoke temporary `blob:` URLs after load, error, or download.
- **Cache strategy (`public/_headers`):**
  - `/` and `/*.html`: `public, max-age=0, must-revalidate`
  - `/sw.js`: `no-cache, no-store, must-revalidate`
  - `/assets/*`, icons, `/samples/*`: `public, max-age=31536000, immutable`
- **Fonts & layout stability:** Latin cold loads prioritize `'Plus Jakarta Sans', 'Inter', system-ui` ahead of Indic fallback fonts (`src/styles/tokens.css`).

## 2. Core Web Vitals Targets (Lab vs Field)

| Metric | Good Target | Status |
|---|---|---|
| LCP | ≤ 2.5 s | Historical local mobile PDF lab median was `0.80 s` (`docs/v3/05-QUALITY-BASELINE.md`); field CrUX data **not available** locally. |
| INP | ≤ 200 ms | Requires real-user interaction field data; no fabricated score reported. |
| CLS | ≤ 0.1 | Historical local mobile lab median was `0`; reserved ad-slot dimensions preserved in `AdSlot.jsx`. Field data pending deployment. |

## 3. Accessibility (WCAG 2.2 AA Check)

- **Fixed in `24A`:** Added `file-drop focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2` to the `<label>` wrapping the `sr-only` file input in `src/components/PhotoCheckerTool.jsx` so keyboard focus is clearly visible (closing the Level 0 baseline item).
- **Verified already present:**
  - Skip-to-main-content link (`#main-content`) and `<main>` landmark in `src/components/Layout.jsx`.
  - Global `:focus-visible` `3px solid var(--es-focus)` outline with `outline-offset: 3px` and `scroll-padding-block` in `src/styles/controls.css`.
  - Minimum touch target token `--es-target: 2.75rem` (44 px).
  - `@media (prefers-reduced-motion: reduce)` rule in `src/styles/tokens.css` and reduced-motion guard before `document.startViewTransition` in `src/components/Layout.jsx`.
  - `role="alert"` error reporting in `PhotoCheckerTool.jsx`.
- **Remaining manual checks:** Physical mobile `360px` device pass, screen-reader announcement sweep (NVDA/TalkBack/VoiceOver), and zoom/reflow testing remain documented manual verification items.

## 4. Security & Privacy Hardening Applied in `24A`

1. **DOCX HTML preview sanitizer (`src/utils/wordToPdf.js`, exported `sanitizeHtmlPreview`):**
   - Only `dangerouslySetInnerHTML` sink in `src/` (excluding tests) is `src/components/WordToPdfTool.jsx:258`, fed by `sanitizeHtmlPreview`.
   - Expanded stripped tag list to include `svg`, `math`, `form`, `input`, `button`, `textarea`, `select`, `template`, `noscript`, `applet`, `audio`, `video`, `source`, `track`, `marquee`.
   - Strips all `on*` handlers plus `style`, `srcdoc`, `formaction`, `action`, `background`, `poster`, `data`, `xlink:href`.
   - Normalizes whitespace/control characters before scheme validation so `java\tscript:` and `data:image/svg+xml` cannot bypass checks.
   - Allows `src` only for `data:image/(png|jpeg|jpg|gif|webp);base64,` and allows `href` only for `http:`, `https:`, `mailto:`, `#`, or same-origin relative paths.
   - Hardened the non-`DOMParser` SSR fallback against unquoted `on*` handlers and unsafe URL schemes.
2. **Untrusted filename hardening (`src/utils/download.js` & `src/utils/securityHardening.js`):**
   - Strips DEL (`\x7F`), zero-width chars (`\u200B-\u200F`, `\uFEFF`), and BiDi override/isolate spoofing chars (`\u202A-\u202E`, `\u2066-\u2069`).
   - Collapses `..` traversal sequences and prefixes Windows reserved device names (`CON`, `PRN`, `AUX`, `NUL`, `COM1–9`, `LPT1–9`) with `file-`.
   - Added `sanitizeUntrustedFilename` with explicit length cap preserving file extensions, `isSafeExternalUrl`, `hasAllowedMagicBytes` (reusing `detectFormatFromBytes`), and `formatSafeUserError` (redacts local paths and stack traces).
3. **Security headers (`public/_headers`):**
   - Unchanged and **not weakened**. Verified invariants: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, CSP `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`.
4. **Dependencies & Privacy:**
   - Zero new npm dependencies added in `24A`.
   - Level 21 consent race fix, Level 22 privacy-safe allowlisted analytics, and Level 23 SW cache safety (never caching `/api/` or `?query` URLs) remain intact.

## 5. Remaining Open / Deferred Items

- **`13B`:** Live Cloudflare edge verification of OCR worker loading under effective CSP headers.
- **`20A`:** Native Tamil/Hindi editorial review and physical `360px` device checks.
- **Live field metrics:** Post-deployment CrUX / Search Console Core Web Vitals and fresh Lighthouse CI runs on the deployed URL.
