# Formzilo — Google Search Console Indexing Investigation

**Investigation Date:** 2026-12-15  
**Mode:** Strictly Read-Only (zero source, metadata, sitemap, `robots.txt`, `_redirects`, or configuration files modified)  
**Scope:** Cross-referencing the provided GSC dashboard screenshots (`96 indexed`, `409 not indexed` across 6 reasons; `https://formzilo.in/sitemap.xml` with `69` discovered pages) against `public/sitemap.xml`, `public/robots.txt`, `public/_redirects`, `wrangler.jsonc`, `scripts/generate-seo-shells.mjs`, `src/components/SeoHead.jsx`, `src/data/pageContent/index.js`, `src/data/seoMap.js`, and all `823` pre-rendered HTML files in `dist/`.

---

## Final Verdict

**2. Sitemap is correct; specific indexing issues need attention.**

### Evidence Behind the Verdict
1. **`public/sitemap.xml` (`69` URLs) matches 100% of currently indexable, self-canonical English routes:** Direct verification of `dist/` shows `69` self-canonical, indexable English pages (`indexableSelfCanonMissingFromSitemap: 0`, `sitemapNotSelfCanonIndexable: 0`). None of the `409` non-indexed URLs in GSC belong in `sitemap.xml` as-is (`47` are canonical aliases, `158` English + `316` localized routes are `noindex`, `548` localized `/ta/*` & `/hi/*` routes canonicalize back to English, and `12+` paths are `301` redirects).
2. **However, two site-level indexing configuration issues warrant attention** (without altering the sitemap's `noindex`/canonical exclusion rules blindly):
   - **Flagship tools gated by `TOOL_SEO_PATHS` (`noindex`):** High-value tools including `/custom-kb-resizer`, `/image-to-pdf`, `/pdf-tools`, `/pdf-merger`, `/signature-cleaner`, `/dpi-changer`, `/passport-photo-sheet`, `/batch-resizer`, `/flow`, `/datalab`, `/resume-maker`, `/word-to-pdf`, `/pdf-to-word`, and `/unlock-pdf` are currently outputting `noindex, follow` because `SeoHead.jsx` enforces `TOOL_SEO_PATHS.has(basePath) && !hasCompletePageContent(PAGE_CONTENT_BY_PATH[basePath])`, even though those pages already render `toolContent.json` / `documentToolContent.js` / `studentToolContent.js` editorial content.
   - **Localized `hreflang` vs. cross-language `canonical` tension (`SeoHead.jsx` lines 50–54):** All `274` `/ta/*` and `274` `/hi/*` routes set `<link rel="canonical" href="https://formzilo.in/<basePath>" />` (pointing to English) while also emitting `<link rel="alternate" hrefLang="ta|hi" href=".../{ta|hi}/..." />`. That explains why GSC reports `150` *"Alternate page with proper canonical tag"* AND `44` *"Duplicate, Google chose different canonical than user"*.

---

## 1. Site & Build Inventory (`dist/` vs. `sitemap.xml` vs. GSC)

| Metric | Observed Count | Details |
| --- | ---: | --- |
| `public/sitemap.xml` URLs | **69** | Matches `dist/sitemap.xml` byte-for-byte; GSC `Submitted sitemaps` shows `Success`, `69` discovered pages (last read `Dec 14, 2026`). |
| Total pre-rendered routes | **822** | `274` base routes × 3 language trees (`en`, `/ta/*`, `/hi/*`), plus `dist/404.html` (`823` HTML files total). |
| English self-canonical indexable | **69** | `100%` covered in `public/sitemap.xml` (`0` missing, `0` extra). |
| English alternate-canonical indexable | **47** | `40` `/guides` & `/guides/*` -> `/blog/*`; `3` `/compress-pdf-to-50kb/-100kb/-200kb` -> `/pdf-compressor`; `3` `/exam-kits/{tnpsc,ssc-cgl,ibps-po}` -> top-level exam routes; `1` `/privacy` -> `/privacy-policy`. |
| English `noindex` routes | **158** | `30` `/document-pack/*` + `40` incomplete exam routes (`24` incomplete kits) + `88` tools/utilities/aliases gated by `TOOL_SEO_PATHS` or `noindex` flags. |
| Tamil (`/ta/*`) pre-rendered routes | **274** | `116` `index, follow` (canonical -> English), `158` `noindex, follow`, `0` self-canonical. |
| Hindi (`/hi/*`) pre-rendered routes | **274** | `116` `index, follow` (canonical -> English), `158` `noindex, follow`, `0` self-canonical. |
| GSC `Indexed pages` (user screenshots) | **96** | Reflects the `69` primary canonical pages plus previously/alternatively indexed routes crawled before canonical folding or `noindex` gating. |
| GSC `Not indexed pages` (user screenshots) | **409** | Breakdown across 6 reasons in GSC screenshot: `150 + 59 + 15 + 93 + 48 + 44 = 409`. |

---

## 2. Classification of All Routes & GSC Reasons

### Category A — Intentionally Excluded (Expected & Healthy)
1. **Localized alternate-canonical routes (`232` indexable `/ta/*` + `/hi/*` pages -> GSC `150` *"Alternate page with proper canonical tag"*):**
   - `SeoHead.jsx` canonicalizes `/ta/*` and `/hi/*` back to the primary English URL so translated UI shells do not compete as duplicate thin copies in search results.
2. **Legacy & alias canonical routes (`47` English routes -> also contributes to GSC *"Alternate page with proper canonical tag"*):**
   - `/guides` and `/guides/*` (`40` routes) -> `/blog` and `/blog/:slug`.
   - `/exam-kits/tnpsc`, `/exam-kits/ssc-cgl`, `/exam-kits/ibps-po` -> `/tnpsc-photo-resizer`, `/ssc-photo-signature`, `/ibps-po-clerk-kit`.
   - `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-200kb` -> `/pdf-compressor`.
   - `/privacy` -> `/privacy-policy`.
3. **Redirects (`12` rules in `public/_redirects` + trailing-slash normalization -> GSC `59` *"Page with redirect"*):**
   - `public/_redirects` defines `301` redirects for legacy paths (`/privacy`, `/add-signature-to-pdf`, `/scan-to-pdf`, `/compress-pdf-to-50kb/100kb/200kb`, `/jpg-to-pdf-under-100kb`, etc.).
   - `wrangler.jsonc` sets `"html_handling": "drop-trailing-slash"`, causing Cloudflare Assets to redirect any `/path/` or `/index.html` requests to `/path`.
4. **Intentional `noindex` utility, pack, alias, and incomplete exam pages (contributes to GSC `15` *"Excluded by 'noindex' tag"*):**
   - `30` `/document-pack/*` routes (`Phase3ToolRoutePage.jsx` sets `noindex={tool.kind === 'document-pack'}`).
   - `40` incomplete exam-kit / top-level exam routes (`24` kits missing full `applicationSteps` / `preparationTips` / `commonRejectionReasons` / `faqs` in `src/data/exams/*.js`).
   - Alias/internal/user-state pages: `/404`, `/my-exams`, `/changelog`, `/rule-changes`, `/background-tools`, `/document-checklist`.

### Category B — Potential Indexing Problems (Real Config/Architecture Findings)
1. **Flagship Standalone, Document & Student Tools Marked `noindex` (`88` non-exam/non-pack English `noindex` routes):**
   - `src/components/SeoHead.jsx` (`line 28-31`) marks any route in `TOOL_SEO_PATHS` (`src/data/pageContent/index.js`) as `noindex, follow` unless a matching entry exists in `PAGE_CONTENT_BY_PATH`.
   - Currently `PAGE_CONTENT_BY_PATH` only has `2` tool files (`pdf-compressor.js`, `compress-aadhaar-pdf.js`), causing major search-intent tools (`/custom-kb-resizer`, `/image-to-pdf`, `/pdf-tools`, `/pdf-merger`, `/signature-cleaner`, `/dpi-changer`, `/passport-photo-sheet`, `/batch-resizer`, `/photo-signature-joiner`, `/photo-name-date-strip`, `/thumb-impression-cleaner`, `/flow`, `/datalab`, `/resume-maker`, `/word-to-pdf`, `/pdf-to-word`, `/unlock-pdf`, `/heic-to-jpg`, `/qr-code-generator`, etc.) to emit `noindex, follow` despite already rendering 500–700+ words of editorial content and `FAQPage` + `WebApplication` JSON-LD.
   - *Note:* No pages appear blocked by `public/robots.txt` (`Allow: /`), `npm run check:links` reports `0` broken internal links, and `wrangler.jsonc` uses `"not_found_handling": "404-page"`.
2. **Incomplete `24` Exam Kits (`40` `noindex` exam/alias routes):**
   - Kits such as `sbi`, `ssc-chsl`, `ibps-clerk`, `jee-main`, `gate`, `cuet`, `rrb-ntpc`, `tnpsc-group-4`, `us-ds-160`, etc. remain intentionally `noindex` until their `src/data/exams/*.js` entries are completed; this is protective against "Thin/Low Value Content" rejections, though completing priority kits is an important growth opportunity.
3. **`hreflang` + Cross-Language Canonical Signal Mismatch (`SeoHead.jsx`):**
   - Emitting `<link rel="alternate" hrefLang="ta" href="https://formzilo.in/ta/..." />` alongside `<link rel="canonical" href="https://formzilo.in/..." />` sends mixed canonical signals for localized URLs, directly explaining some of the `44` *"Duplicate, Google chose different canonical than user"* entries.

### Category C — Google Indexing Decisions (No Sitemap Fix Required)
1. **`Discovered - currently not indexed` (`93` pages — Source: Google systems):**
   - Expected for a site whose sitemap was first submitted **Dec 9, 2026** (~6 days before this investigation). Googlebot has queued discovered URLs (including `/ta/*`, `/hi/*`, `/guides/*`, and internal links) and has not allocated crawl budget to fetch them all yet.
2. **`Crawled - currently not indexed` (`48` pages — Source: Google systems):**
   - Common on newly launched sites (`21` clicks over `Dec 8–12`). Google crawled non-sitemap or localized variants and deferred indexing while evaluating site authority and internal linking. Note that P2 guide internal linking (already planned separately) will help strengthen signals to priority tools and guides.
3. **`Duplicate, Google chose different canonical than user` (`44` pages — Source: Google systems):**
   - Triggered when Google sees `/ta/*`, `/hi/*`, `/guides/*`, or alias URLs with nearly identical English body text and `hreflang` alternates pointing to themselves, and chooses a canonical independently.

---

## 3. Verification of `robots.txt`, `_redirects`, and Canonical Consistency

- **`public/robots.txt`:** `User-agent: *`, `Allow: /`, `Sitemap: https://formzilo.in/sitemap.xml`. Zero unintended disallows.
- **`public/_redirects`:** `12` valid `301` rules; `0` conflicts with `public/sitemap.xml`; `0` internal links pointing to redirect sources (`npm run check:links`).
- **Canonical vs. Sitemap:** All `69` URLs in `public/sitemap.xml` are self-canonical (`canon === loc`), indexable (`index, follow`), return pre-rendered HTML with valid `<h1>` and JSON-LD, and match `seoMap.js` (`0` duplicate titles, descriptions, or H1s).

---

## 4. Recommended Actions (No Changes Made)

| Priority | Finding | Recommended Action | Should Sitemap Change Now? |
| --- | --- | --- | --- |
| **Keep Excluded** | `30` `/document-pack/*`, `12` `_redirects` rules, `47` `/guides/*` & alias canonicals, `/my-exams`, `/changelog`, `/rule-changes`, `/404` | **No change.** Keep excluded from `sitemap.xml`. | No |
| **No Action (Wait)** | `93` *"Discovered - currently not indexed"*, `48` *"Crawled - currently not indexed"*, `150` *"Alternate page with proper canonical tag"*, `59` *"Page with redirect"* | **Do not add to sitemap.** Allow normal Googlebot recrawling after deploying P0/P1 changes; use GSC URL Inspection on priority URLs only if needed. | No |
| **Review (High Value)** | `88` tool routes (e.g., `/custom-kb-resizer`, `/image-to-pdf`, `/pdf-merger`, `/signature-cleaner`, `/dpi-changer`, `/flow`, `/datalab`, `/resume-maker`, `/word-to-pdf`, `/pdf-to-word`) gated `noindex` by `TOOL_SEO_PATHS` | In a dedicated follow-up, audit whether `hasCompletePageContent` or `TOOL_SEO_PATHS` should recognize existing `toolContent.json` / `documentToolContent.js` / `studentToolContent.js` content (or add `pageContent/*.js` files) so priority standalone tools become `index, follow` and enter `sitemap.xml`. | Only *after* unlocking those tools as `index, follow` |
| **Review (Medium)** | `44` *"Duplicate, Google chose different canonical than user"* from `/ta/*` & `/hi/*` `hreflang` vs. English canonical | Decide whether `/ta/*` and `/hi/*` should omit self-`hreflang` while canonicalizing to English, **or** become self-canonical once full page bodies are translated. | No |
| **Editorial Growth** | `24` incomplete exam kits (`sbi`, `ssc-chsl`, `ibps-clerk`, `jee-main`, `gate`, `cuet`, etc.) | Keep `noindex` until their `src/data/exams/*.js` sections are completed; they will auto-enter `sitemap.xml` once complete. | Only *after* completing each kit |
