# Formzilo Global Expansion — QA, Security & Verification Report

**Date:** 2026-12-10  
**Website:** `https://formzilo.in`  
**Branch State:** Working tree on `main` (`.git/` is read-only in this sandbox environment)  

---

## 1. Automated Verification Results (Post-Final-Edit)

| Check | Command | Outcome | Observed Details |
|---|---|---|---|
| Unit & Integration Suite | `npm test` | **PASS** | `Test Files 15 passed (15)`, `Tests 75 passed (75)` (includes `src/tests/flow-datalab.test.jsx` with 7 test blocks covering Flow & DataLab engines + page mounts). |
| Exam Rule Gate | `npm run check:rules` | **PASS** | `0 errors` across all exam rules. |
| Production + SSR Build | `npm run build` | **PASS** | `FlowPage` chunk `48.35 kB` (`13.99 kB` gzip), `DataLabPage` chunk `63.30 kB` (`17.58 kB` gzip). `Pre-rendered static HTML for 237 routes and wrote 176 URLs to sitemap.xml (https://formzilo.in).` |
| Content Check | `npm run check:content` | **PASS** | `Checked 237 pre-rendered HTML files. Content check PASSED with 0 errors.` Remaining warnings (3, >=300w): `/disclaimer` (397w), `/my-exams` (305w), `/rule-changes` (306w). (`/contact` thin-content failure resolved.) |

---

## 2. Security Audit Summary

- **Magic-Byte Inspection (`src/utils/flow/fileDetector.js`):** Validates JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, and PDF leading bytes rather than trusting extension or MIME type alone; rejects empty files, oversized files (50 MB image / 100 MB PDF), and unsupported binaries.
- **No Raw HTML Injection / `eval()` / `Function()`:**
  - DataLab Markdown preview (`parseMarkdownSafeBlocks`) renders structured React elements without `dangerouslySetInnerHTML`.
  - DataLab SQL highlighter (`tokenizeSqlForHighlight`) and Regex highlighter (`testRegexSafe`) render React `<span>`/`<mark>` nodes.
  - YAML parser (`parseYamlSafe`) blocks `!!js/` tags and never uses `eval()`.
  - XML parser (`parseXmlSafe`) uses browser `DOMParser` (`application/xml`) without external entity fetching.
- **ReDoS Guard:** Regex tester caps pattern length at 500 characters and match iterations at 1,000.
- **ObjectURL & Canvas Memory Cleanup:** `FlowWorkspace.jsx` tracks all created `ObjectURL`s in a `Set` and revokes them on item removal, queue clear, and component unmount; intermediate canvases are zeroed (`width = 0; height = 0`) after encoding.
- **No Server Uploads:** Zero user files or DataLab datasets leave the browser.

---

## 3. Checks Not Executed in This Environment & Known Limitations

- **Playwright / Real Browser Visual & Responsive Check:** `@playwright/test` is not installed in `devDependencies`; verify `/flow` and `/datalab` visually at `360px`, `375px`, `768px`, and `1440px` in light/dark mode in browser DevTools.
- **Lighthouse Mobile/Desktop Audit:** Lighthouse CLI is unavailable in this sandbox; measure live scores on `https://formzilo.in` after deployment.
- **Technical Limitations (Disclosed in UI & Specs):**
  - GIF animation is not preserved by HTML5 Canvas (first frame only).
  - AVIF export depends on browser `canvas.toBlob('image/avif')` support (probed at runtime).
  - PDF thumbnail previews in Flow are capped at 12 pages to protect mobile memory.
  - YAML parser implements a safe subset (mappings, sequences, comments, scalars) without anchors/aliases or custom tags.
  - SQL validator checks balanced quotes/parentheses and starting command keywords without executing queries or validating live DB schemas.
  - JSON Schema validator implements a Draft-07 subset (`type`, `required`, `properties`, `enum`, `minimum`, `maximum`, `minLength`, `maxLength`, `pattern`, `items`, `additionalProperties`).
