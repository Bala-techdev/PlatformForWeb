# 05 · Quality baseline

Linux, Node v24.21.0, npm 11.19.0, Vite 6.4.6. Isolated archive of fa6270d with existing node_modules copied, no installation or changes to the repository. `npm run build` writes public/sitemap.xml and public/robots.txt as well as dist, so repeat only inside a disposable copy. These results are local.

```bash
mkdir ../v3check
git archive fa6270d | tar -x -C ../v3check
cp -a node_modules ../v3check/
cd ../v3check
for t in build test lint qa check:links check:schema check:sitemap check:duplicates check:placeholders; do
  npm run "$t"
done
```

|Command|Observed|
|---|---|
|npm run build|Pass. 585 routes, 116 URLs, zero unfinished Suspense markers. Large chunk and mixed static/dynamic import warnings.|
|npm run test|Pass. Vitest 132/132 in 27 files, 17.29 s. React act environment and router future-flag warnings.|
|npm run lint|Pass. Runs npm run check:rules (231 unverified, no errors) and npm run check:content (585). This is not a general JS linter.|
|npm run qa|Pass. Crawl, metadata, content length, trust, sitemap.|
|npm run check:links|Pass. No broken internals, redirect-source links, chains or indexable orphans.|
|npm run check:schema|Pass. 1,548 parsed JSON-LD blocks. Semantic failure in 03.|
|npm run check:sitemap|Pass. 116 eligible local files. HTTP behavior still needs host checks.|
|npm run check:duplicates|Pass. 115 English indexable pages checked.|
|npm run check:placeholders|Pass. Zero matches. Empty-state copy remains possible.|

Available commands include npm run dev, npm run preview and npm run test:watch. Vitest includes src/tests only. Integration coverage includes component rendering, browser API mocks, hydration, engine and registry checks. tests/e2e/screenshots.spec.mjs and playwright.config.js specify port 4173. `npx --no-install playwright test` would require the missing @playwright/test runner. No install or execution of that suite. No separate integration npm script. No rule-writing or fill commands run.

## Additional experiments

Commands from the surrounding audit workspace used disposable local helper scripts, outside the repo. These are run records, not new npm scripts or required deliverables. Vite preview on 127.0.0.1:4257, headless Chromium via existing Playwright and @sparticuz/chromium, GPU and service workers disabled. Essential Only selected. Fixture steps below allow independent reproduction.

|Exact command|Fixture and outcome|
|---|---|
|node work/browser/v3sweep.mjs|Open all 119 non-Learn registry URLs with trailing slash at 360×800, wait 370 ms after load. No document-width overflow or pageerror observed. This is an initial screen check.|
|node work/browser/v3.mjs|Bundled compression sample on /compress-pdf-to-50kb downloaded PDF. Synthetic UI PNG on /custom-kb-resizer downloaded JPG. TNPSC example generated preview. Age 2000-01-01 to 2026-01-01 downloaded PDF. English OCR returned imperfect text and TXT. Three jsDelivr requests observed. File bytes, exact cap and OCR accuracy not certified.|
|node work/browser/v3zip.mjs|Paste region,id with four keys A B, A-B, A/B, A?B into /split-sheet-by-column. Parse and Split ZIP as CSV. Two entries A_B.csv and A-B.csv instead of four. Two distinct bundled icons named same.png on /png-to-jpg → one same.jpg.|
|node work/browser/v3dl.mjs|Same four keys in DataLab → Parse Data → Split by Col also yielded two files. Instrument createObjectURL and revokeObjectURL, load icon in checker and navigate home through a link. One URL still outstanding.|
|node work/browser/v3pdf.mjs|Two sample inputs named same.pdf on /pdf-compressor yielded one same-compressed.pdf. Checker with PNG retained TNPSC 20–50 KB when changed to UPSC, then showed 20–200 KB on new selection. These are app defaults only.|
|node work/browser/v3stored.mjs|Seed formzilo.countdowns.v1 with one synthetic 2028 countdown and formzilo.typing.history.v1 with one WPM result. Fresh direct navigation to countdown → React #425/#418/#422. Typing → #418/#422. Initial state reads storage before hydration. Control study timetable showed no pageerror. No #419/#421 seen.|
|node work/browser/v3headers.mjs|Replay global dist/_headers rules on same-origin preview responses in a new profile. Chromium reported camera policy false on TNPSC. The same image on /image-to-text now produced worker importScripts failure for jsDelivr and an offline error prompt. CDN is in connect-src but absent from script-src. Verify exact effective directives and worker assets before changing policy. No live edge request implied.|
|node work/browser/v3sig.mjs|Draw one synthetic line in /sign-pdf before choosing a document. The saved signature key existed after drawing, Clear Pad and reload. No genuine signature used.|

Parsing used Node ES modules with parse5 on dist and a local Python join (`python3 v3data.py` in work). Direct Node imports of PDF utilities hit Vite ?url handling and exams hit JSON import attributes. The isolated `node_modules/.bin/vite-node probe.mjs` exercised grouping with JSZip and isExamContentComplete for every exam after resolving those imports. Browser ZIP inspection used JSZip on actual downloads.

## Cost and test boundaries

- Build sizes in decimal kB. Entry 497.11 (142.81 gzip), HEIC 1,352.91 (341.26 gzip), PDF worker 1,271.92 raw, PDF library chunk 491.57, XLSX 429.48, ToolPageLayout 285.14 and StudentToolRoutePage 246.90. Separate chunks do not all load at startup. Static imports of featureRegistry limit deferment. SSR also flagged pdfJsLoader. Profile actual network waterfalls first.
- Lockfile contains multiple versions of lru-cache, glob-parent, nanoid, pako, js-tokens, tr46, webidl-conversions, whatwg-url, picomatch and tslib. No evidence all ship twice. Do not force overrides without impact data.
- Earlier local release evidence for the same app code recorded mobile PDF median 93 → 92, LCP 0.80 s unchanged, TBT 315 → 363 ms, CLS 0 across three runs per version. This is historical lab context, no new Lighthouse or field measurement. Do not infer causation.
- DataLab calls testRegexSafe synchronously in useMemo. Length and match-count guards do not bound a single evaluation. Spreadsheet snapshots, rasterized PDF pages, large image decode and ZIP generation can exhaust mobile memory. Flow queue defaults to two async loops, not proof of two dedicated workers. workerBridge references pixelWorker with fallback. No runtime import of dataWorker.js found. DocumentScannerTool revokes on removal but has no unmount cleanup hook, a suspected second URL retention case (24A). Test failure and cancellation paths with bounded synthetic inputs.
- Existing labeled file inputs, focus return and touch targets are worth preserving. Photo checker errors are plain paragraphs and its hidden input needs visible focus verification. Test live announcements, non-drag ordering, zoom, contrast, dark mode, locale wrapping and screen readers. No physical camera, real exam, account, field performance, live host, new offline install, exhaustive large-file or assistive technology certification.
