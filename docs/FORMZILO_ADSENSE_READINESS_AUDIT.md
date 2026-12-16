# Formzilo — Google AdSense Readiness Audit (STEP 1 Only)

**Audit Date:** 2026-12-15  
**Mode:** Strictly Read-Only Audit (zero source, config, `ads.txt`, `_headers`, or HTML files modified)  
**Reported Baseline Targets:** Mobile PageSpeed `99`, Desktop PageSpeed `100`, CLS `0` (regression targets to protect during STEP 2; not independently measured in this sandbox).

---

## Executive Summary & Items Requiring User Input

Formzilo already has strong AdSense foundations (all 5 trust pages present and linked in the footer, `ConsentBanner` fixed-position overlay, `AdSlot` with `min-height` reservation and `VITE_ADSENSE_CLIENT` gating, `0` broken links, `0` duplicate titles/descriptions across `87` sitemap URLs). Before STEP 2 implementation, review the gaps below and provide any missing `[USER INPUT REQUIRED]` details.

### `[USER INPUT REQUIRED]` Checklist
1. **Google AdSense Publisher ID (`ca-pub-XXXXXXXXXXXXXXXX` / `pub-XXXXXXXXXXXXXXXX`):** Needed for `VITE_ADSENSE_CLIENT` and `public/ads.txt` (currently commented `# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0`). **Must not deploy placeholder IDs.**
2. **Author / Publisher Verification Details (`src/data/site.js`):** Currently configured with `AUTHOR_NAME = 'Bala S'`, `CONTACT_EMAIL = 'contactformzilo@gmail.com'`, GitHub `https://github.com/bala-techdev`, and `SITE_REVIEWED_ON = ''`. Confirm whether these are final or provide any additional business/contact/review-date details you want displayed (never invented).
3. **EEA/UK/Switzerland Ad Serving (`ConsentBanner.jsx` line `9`):** `ConsentBanner` uses a custom local consent store (`examsnap.consent.v1`), **not** a Google-certified TCF v2.2 CMP. Confirm if you plan to restrict personalized ads until a certified CMP is added or integrate Google Funding Choices.
4. **Trust Page Copy / Legal Text:** Prompt Step 2 mentions *"using the text I provide"* — please confirm whether to keep/expand the existing trust pages or supply custom legal text for any `[USER INPUT REQUIRED]` fields.

---

## 1. Trust Pages Audit

| Page | Route | Words (`dist/`) | Indexable & In Sitemap | Linked in Footer Sitewide | Gaps / Notes |
| --- | --- | ---: | :---: | :---: | --- |
| Privacy Policy | `/privacy-policy` | 749 | Yes | Yes | Comprehensive (`localStorage`, AdSense/DoubleClick opt-out, consent reset). |
| About | `/about` | 635 | Yes | Yes | `SITE_REVIEWED_ON` in `src/data/site.js:27` is empty `''`; uses `Bala S` + GitHub. |
| Terms of Use | `/terms` | 414 | Yes | Yes | Complete and clear. |
| Disclaimer | `/disclaimer` | 397 | Yes | Yes | Triggers `check:content` `< 400` word warning (`397` words); clear non-affiliation wording. |
| Contact | `/contact` | 333 | Yes | Yes | Has `contactformzilo@gmail.com` mailto form & copy helper; `< 400` words (`333`). |

**Verdict:** All 5 pages exist, are reachable from `Footer.jsx` (`LEGAL_LINKS`) on every page, and are `index, follow` in `sitemap.xml`. `/contact` (`333` words) and `/disclaimer` (`397` words) can be modestly expanded (`> 400` words) in STEP 2 to clear `check:content` warnings.

---

## 2. Thin Content Audit (`dist/` Scan Across 822 Pre-Rendered Routes)

- **Pages under `300` words (English):**
  1. `/changelog` — **38 words** (currently `noindex`) -> **Recommendation: Keep `noindex`**.
  2. `/rule-changes` — **281 words** (currently `noindex`) -> **Recommendation: Keep `noindex`** (unless rule changelog entries grow substantially).
- **All `9` `check:content` Warnings (`300–399` words):**
  1. `/disclaimer` (`397` words, indexable) -> **Expand** slightly past 400 words.
  2. `/official-portals` (`369` words, indexable) -> **Expand** with brief guidance on verifying official domains/notifications.
  3. `/ta/calculators` (`398` words, localized) -> **Keep canonicalized to English** (`398` words due to mixed UI chrome).
  4. `/ta/contact` (`333` words, localized) & `/hi/contact` (`333` words, localized) -> Automatically resolved when `/contact` is expanded.
  5. `/ta/disclaimer` (`397` words) & `/hi/disclaimer` (`397` words) -> Automatically resolved when `/disclaimer` is expanded.
  6. `/ta/official-portals` (`369` words) & `/hi/official-portals` (`369` words) -> Automatically resolved when `/official-portals` is expanded.
- **Intentionally Gated `noindex` Groups:** `24` incomplete exam kits (`40` routes), `30` `/document-pack/*` routes, and `70` non-shortlisted/alias tool routes remain `noindex` to avoid AdSense "Low Value Content" rejections.

---

## 3. Duplicate or Near-Duplicate Pages

- `npm run check:duplicates` passed with **`0` duplicate titles, `0` duplicate descriptions, `0` duplicate H1s, and `0` shingle pairs `>= 70%`** across all **`87`** indexable self-canonical routes.
- **Canonicalized / Excluded Near-Duplicates (Already Handled):**
  - `40` `/guides` & `/guides/*` legacy routes canonicalize to `/blog` & `/blog/:slug`.
  - `548` `/ta/*` & `/hi/*` localized shells canonicalize to English (`rel="canonical"`) with conflicting `hreflang="ta"`/`"hi"` already removed.
  - `/background-tools` & `/document-checklist` (exact duplicates of `/photo-background` & `/exam-checklist`) are `noindex`.
  - `24` incomplete exam kits are `noindex` until per-exam unique sections are populated.

---

## 4. Placeholder or Broken Content

- **`public/ads.txt` (`lines 3–5`):** Contains commented placeholder `# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0` (`[USER INPUT REQUIRED]` real Publisher ID).
- **`src/components/ConsentBanner.jsx` (`line 9`):** Developer comment `TODO: Integrate a Google-certified TCF v2.2 CMP...`.
- **`src/data/site.js` (`lines 17–18, 27`):** `TODO:` guard checks pass (`AUTHOR_NAME = 'Bala S'`), `SITE_REVIEWED_ON = ''`.
- **Pre-rendered HTML & Links:** `npm run check:placeholders` (`0` issues across `402` indexable pages) and `npm run check:links` (`0` broken links across `822` routes) both pass.

---

## 5. Official-Site Confusion Audit

- **`Footer.jsx` (`lines 201–206`):** Includes a clear `"Independent Platform Disclaimer"` stating Formzilo is not affiliated with TNPSC, UPSC, SSC, IBPS, SBI, NTA, RRB, GATE, Protean/NSDL, UTIITSL, Passport Seva, or the Government of India.
- **Gap Found on Exam Kit Pages (`ToolPageLayout.jsx` & `PresetPage.jsx`):** Searching both files for `"affiliated"` returned **0 matches**. While `Footer.jsx` appears at the bottom of the page, exam kit pages (`/tnpsc-photo-resizer`, `/ssc-photo-signature`, `/ibps-po-clerk-kit`, `/upsc-photo-resizer`, `/neet-ug-photo-signature`, etc.) do not currently display a concise `"Not affiliated with any government body or exam authority"` notice near the top/preset specification area. **Recommend adding this notice directly in `ToolPageLayout.jsx` when `exam` is present.**

---

## 6. Privacy & "100% Client-Side / Files Never Leave Your Device" Claims Check

| Tool / Feature | Actually Browser-Local? | Findings & Caveats |
| --- | :---: | --- |
| Image Resizer, KB Compressor, DPI Changer, Signature Cleaner, Thumb Cleaner, Name/Date Strip, Photo Background, Photo Sheet, Batch Resizer, HEIC/WebP/PNG/BMP Converters | **Yes** | Processed entirely via Canvas, `ImageData`, Web Workers, `heic2any`, and `jszip` in browser RAM. Zero file uploads. |
| PDF Compressor, PDF Merger, Image to PDF, Split/Rotate/Watermark/Unlock/Sign PDF, Document Scanner | **Yes** | Processed locally via `pdf-lib` and `pdfjs-dist`. Zero file uploads. |
| Word/Excel/CSV Tools, Resume Maker, Calculators, QR Generators, Study Planner, Checklist | **Yes** | Processed locally via `mammoth`, `docx`, `xlsx`, `qrcode`, and JS calculations. |
| **OCR Tools (`OcrTool.jsx:24`, `pdfToWord.js:15`)** | **Yes (with CDN asset fetch caveat)** | User images/PDFs are **never uploaded**; recognition runs locally in WASM via `tesseract.js`. **However**, unless traineddata/WASM files are self-hosted in `public/`, `tesseract.js` downloads language models from `cdn.jsdelivr.net` on first run (note: `public/_headers` CSP does not currently list `cdn.jsdelivr.net`). |
| **Formzilo Assistant (`FormziloAssistant.jsx:102`, `assistantConfig.js:7`)** | **Yes (Layer A default)** | Layer A runs 100% offline/locally. Layer B (`/api/assistant`) is **OFF by default** (`VITE_ASSISTANT_AI === 'true'`). |

---

## 7. Third-Party Scripts, Consent Architecture & Storage Keys

### Third-Party Scripts
1. **Google AdSense (`src/utils/adScriptLoader.js`):**
   - Loads `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=...` **only** if `VITE_ADSENSE_CLIENT` is non-empty **and** `consent.ads === true` (`ConsentContext.jsx:81–85`).
   - **Gaps for STEP 2:**
     1. Does **not** initialize Google Consent Mode v2 defaults (`ad_storage: 'denied'`, `ad_user_data: 'denied'`, `ad_personalization: 'denied'`, `analytics_storage: 'denied'`) before loading/updating consent.
     2. Does **not** defer AdSense script injection until `window.load` + first user interaction or a 3-second idle timer (needed to keep Mobile `99` / Desktop `100` PageSpeed).
     3. AdSense domain verification crawlers typically inspect `<head>` for the `adsbygoogle.js` tag (gated/deferred non-render-blocking load via `ADSENSE_CLIENT_ID` when configured).
2. **Optional Privacy Analytics (`src/utils/analytics.js`):**
   - Consent-gated (`consent.analytics === true`): Cloudflare Web Analytics (`https://static.cloudflareinsights.com/beacon.min.js` if `VITE_CF_ANALYTICS_TOKEN` set) or Plausible (`https://plausible.io/js/script.js` if `VITE_PLAUSIBLE_DOMAIN` set).

### Cookies & Browser Storage
- **First-party cookies set by Formzilo JS:** None (`0` `document.cookie` calls in `src/`).
- **`localStorage` keys:**
  - `examsnap.theme` (light/dark mode)
  - `examsnap.consent.v1` (`decided`, `ads`, `analytics`, `updatedAt`)
  - `examsnap.history.v1` & `examsnap.ratings.v1`
  - `examsnap.myexams.v1` & `examsnap.profile.v1`
  - `examsnap.calculator.*` (calculator inputs)
  - `examsnap.feature.*` (usage counts, favorites, recents)
  - `examsnap.assistant.*` (assistant UI/feedback state)
  - `StudyTimetableTool` & `WordFormatterTool` local preset/checkbox keys.

---

## 8. Content Security Policy (`public/_headers` line `6`) Audit

Currently `public/_headers` allows:
- `script-src`: `'self' 'unsafe-inline' https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://www.googletagservices.com https://fundingchoicesmessages.google.com https://static.cloudflareinsights.com https://plausible.io`
- `frame-src`: `https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://fundingchoicesmessages.google.com`
- `img-src`: `'self' data: blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com`
- `connect-src`: `'self' data: blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://fundingchoicesmessages.google.com https://cloudflareinsights.com https://plausible.io`

**Minimal Exact Additions Needed in STEP 2 for AdSense:**
- `script-src`: add `https://adservice.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google`
- `connect-src`: add `https://adservice.google.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google`
- `frame-src`: add `https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google`
- *(Note: If self-hosting Tesseract WASM/traineddata is deferred, `connect-src` can optionally include `https://cdn.jsdelivr.net` for offline OCR model downloads.)*

---

**STOPPING AFTER STEP 1 AS INSTRUCTED.** No source, config, `ads.txt`, `_headers`, or HTML files were modified. Please confirm your `[USER INPUT REQUIRED]` choices and approve STEP 2 to proceed.
