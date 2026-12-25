# Verification log · 129effb6b1e5458fc1a55403d263b00d56c9ccce

Local Linux, Node v24.21.0 and npm 11.19.0. package.json declares no engines. CI specifies Node 22, so this run is not exact CI parity. AGENTS.md and playwright.config.js reviewed. The source was clean. From the repository, isolated with `mkdir ../audit25 && git archive HEAD | tar -xC ../audit25`. The following ran in that directory. Every listed command exited 0.

```
npm ci --no-audit --no-fund
npm run build
npm run test
npm run lint
npm run qa
npm run check:parity
npm run check:links
npm run check:schema
npm run check:sitemap
npm run check:duplicates
npm run check:placeholders
```

319 packages installed. npm flagged deprecated whatwg-encoding and script approval notices for core-js, esbuild and tesseract.js. No dependency vulnerability clearance implied. Lint includes check:rules and check:content. Build also checks rules. No fill:exam or verify:rule writes. Vitest 53 files, 294 passed, 0 failed or skipped. React server useLayoutEffect warnings from MemoryRouter contexts. No changed expectations in existing expect lines found in the post-L08 test diff. Historical totals reproduced. See FINAL-SEO-REPORT for crawl details.

## Browser reproduction

Playwright missing from clean dependencies. Installed only in temporary tooling with `npm install --prefix ../runner25 --no-audit --no-fund @playwright/test@1.66.1`. Linked that package into the isolated node_modules/@playwright/test. Used a temporary configuration equivalent to the following, keeping all test files and assertions intact.

```js
export default {testDir:'tests/e2e',timeout:30000,use:{baseURL:'http://127.0.0.1:4173',launchOptions:{args:['--disable-gpu'],executablePath:'/tmp/chromium'}}}
```

Started `npm run preview -- --host 127.0.0.1 --port 4173` as a local service. Ran `../runner25/node_modules/.bin/playwright test -c local.config.mjs --workers=3` once, exit 0. Chromium 72 passed, 0 failed or skipped in 41.6s. No snapshot changes. No secondary engine or physical device run.

| Suite under tests/e2e | Passed | Evidence boundary |
|---|---:|---|
| advanced-images |18|Codec decoding and pixels, EXIF orientation, camera denial/cleanup, alternative exports, signature transfer and batch size exclusions. No biometric or current notice certification.|
| flow-pipelines |5|Starters, inert imports, incompatible inputs, retry, cancellation and scanner transfer. Does not prove shared-machine isolation.|
| pdf-health |11|One uninterrupted suite. Mixed, malformed, protected, denied-permission, wrong-password, authorized copy, merge, ZIP, marksheet bytes, scanner, numbering, watermark, Word/table and signing. Main JS heap about 6.4 → 10.7 → 7.5 MB before 60 previews, after, then after clearing and GC. Excludes native and worker allocations.|
| smart-fix |2|Downloaded JPEG checks, stale invalidation, PDF page count and invalid replacement.|
| screenshots |36|Six paths at three widths and two requested theme settings. Asserts visible H1 and overflow, not pixel fidelity or effective theme.|

## Independent probes outside existing tests

Temporary scripts in sibling runner25, run as node probe.mjs, node extra.mjs, node session.mjs and node finish.mjs. Raw local logs ../25probe, ../25extra, ../25session, ../25finish, ../25browser and ../25codes are ephemeral. Successful script exit does not mean individual probes passed. The following evidence supersedes initial harness errors (including a hidden mobile footer match corrected by selecting the visible button).

- At 360×800, 390×844, 768×1024, 1366×768 and 1920×1080 resized Chromium on /, smart-fix, flow (Browsing Centre), custom-kb-resizer, pdf-health-checker, exam-kits, calculators, resume-maker, image-to-text, csv-to-excel, datalab, my-exams, qr-code-generator, ta/compress-pdf-to-100kb, hi/hindi-ocr and attendance-calculator. All 80 width checks passed with H1 presence per route and no sampled console/page error. Localized H1s sampled were English. No blanket clipping, phone keyboard, language switch, history or translation certification.
- Enter on Tools focused the first menu item, ArrowDown changed item and Escape restored the trigger. Ctrl+K opened search. “Compress PDF below 200 KB” returned PDF Compressor first. axe-core on desktop found serious label-content-name-mismatch on all four scanned pages (home, Flow, checker, resume). Resume also had heading-order. No full screen-reader, contrast, reduced-motion or zoom sign-off.
- Merged two single-page generated PDFs after moving Beta above Alpha. pdfinfo reported two pages, 1,039 bytes. pdftotext read Beta then Alpha. CSV to Excel downloaded mix.xlsx. Python zipfile CRC and sheet1 XML confirmed 00123, 2024-02-29 and தமிழ் हिंदी preserved literally. Does not test formula behavior, full Office fidelity or fonts.
- Node ESM calls into academicSuite.js:164,456 returned 70% and two more classes for 7/10 targeting 75% (9/12). Feb 28–Mar 3 2024 inclusive returned three weekdays and two weekend days. Invalid 2023 leap day and reversed interval rejected. No UI/export equivalence assumed.
- Browser session isolation failed. See F1. With generated CSP on document responses, third-party requests intercepted, upload a synthetic PNG separately on /image-to-text, /tamil-ocr and /hindi-ocr. All failed importing the jsDelivr Tesseract v7 worker, absent from script-src. Generic offline guidance was shown. This tests constrained cold startup, not unrestricted CDN availability. Warm OCR, PDF OCR and script accuracy under real headers remain open.
- SW controlled localhost, cache formzilo-offline-7f0d87eca34389ff, visited Smart Fix then ?audit=synthetic, zero matching cache keys. Offline reload showed Smart Fix H1. CLEAR_CACHES removed the sole app cache. No upgrade from a previous build, physical installation, offline processing, stale exam notice or language-pack proof.
- Single local Lighthouse mobile homepage run via Node lighthouse API on port 9338, performance 93, accessibility 100, LCP 0.9 s, TBT 330 ms, CLS 0. No field inference. axe findings remain open. Vite warned about chunks over 500 kB. Entry 518.06 kB / 150.00 gzip vs L00 497.11 / 142.81. CSS 85.92 / 16.95. StudentToolRoutePage 278.37 / 82.36 vs historical 246.90 raw. Matches L24. Initial homepage JS included assistant, guides and rule modules but no HEIC, PDF or XLSX chunk. Main-thread cost needs profiling before attributing it to bundle growth.
- Not covered comprehensively: oversized and malformed inputs per engine, drag/drop across devices, every control, QR round trips, profile export fidelity, all cancellations, font conversion, large DataLab responsiveness and host/service behavior. No live advertising, analytics or production data used.
