# Formzilo Indexing Audit

**Audit date:** 2026-12-14
**Scope:** Read-only review of sitemap, robots, SEO metadata, prerendered routes, Cloudflare configuration, internal links, and selected live URLs. No application source was changed.

## Important context

The Search Console figures in the request (96 indexed, 409 not indexed, 15 excluded by `noindex`, 48 crawled-not-indexed, 44 alternate canonical, and 59 redirect URLs) are user-provided observations. They were not queried or independently verified, and the categories may overlap or represent a different date range than this code/live audit.

## Executive findings

| Check | Finding |
|---|---|
| Tracked sitemap | `public/sitemap.xml` has 67 absolute HTTPS URLs on `formzilo.in`, with no query strings and no `<lastmod>` values. The sitemap is available live and returned HTTP 200. |
| Sitemap reachability | All 67 sitemap URLs returned HTTP 200 after following redirects. The homepage returned 200 directly; the other 66 first returned HTTP 307 to a trailing-slash URL. |
| Canonical alignment | Sitemap `<loc>` values and returned canonical strings use no trailing slash, but the live canonical URL itself redirects to a trailing-slash URL. The final 200 page therefore does not have a canonical URL that is itself a direct 200 URL. |
| Robots | `public/robots.txt` allows all user agents and declares the sitemap. Live `robots.txt` returned HTTP 200. No disallow rule explains the reported exclusions. |
| Local generated HTML | Existing `dist/` contains 822 prerendered route files. Of these, 69 English/non-localized routes are `index,follow` and self-canonical; 67 are listed in the sitemap. The other two are `/exam-checklist` and `/photo-background`, each also named as a redirect source. |
| Noindex | The local prerendered output contains 474 `noindex,follow` HTML route variants (158 unprefixed route patterns, with their `/ta/` and `/hi/` versions where generated). Most are tool routes gated on missing complete, unique editorial content. |
| Metadata duplicates | The local duplicate check found no exact duplicate title, description, or H1 groups among 69 indexable self-canonical English routes, and no five-word-shingle similarity pairs at or above 70%. This does not evaluate semantic similarity on `noindex` routes. |
| Live unknown URL | A nonexistent path returned HTTP 200 with the homepage title/content, canonical `https://formzilo.in/`, and an index directive. This is a soft-404/crawlability risk. |
| Redirect configuration | `public/_redirects` lists 15 redirect rules, but live behavior did not consistently apply them. The repository documentation identifies the configured deployment as Workers Static Assets, where the Pages `_redirects` file is omitted and `wrangler.jsonc` enables the SPA fallback. |
| Hreflang | `SeoHead.jsx` emits `en`, `ta`, `hi`, and `x-default` alternates locally. Sampled live responses did not include `hreflang` links. Verify which source revision is deployed before using the repository output to explain live tags. |

## Method and evidence

- Read `public/sitemap.xml`, `public/robots.txt`, `public/_redirects`, `public/404.html`, `wrangler.jsonc`, `SeoHead.jsx`, route data, and the prerendering and SEO audit scripts.
- Parsed the existing `dist/**/index.html` output without rebuilding. Compared routes, robots directives, canonicals, titles, descriptions, H1s, and internal hrefs.
- Ran `npm run check:duplicates` and `npm run check:links` against the existing prerendered output. Both passed according to their current scope.
- Requested all 67 sitemap URLs from `https://formzilo.in` with redirect following. Final responses were HTTP 200 and their canonical strings matched the sitemap `<loc>` strings. A second first-hop check found 66 HTTP 307 redirects to trailing-slash URLs.
- Checked redirect samples, slash variants, localized samples, `robots.txt`, `sitemap.xml`, and a nonexistent URL directly against the live site. These are point-in-time HTTP observations, not a Googlebot fetch or a guarantee about all edge regions.

## Findings and classification

### A. Keep as intentional exclusion

#### A1. Content-gated tool pages

| Affected URL(s) | Current canonical | Current directive | Should be indexed? | Evidence | Files / recommendation |
|---|---|---|---|---|---|
| All routes in the noindex inventory below; examples: `/custom-kb-resizer`, `/pdf-tools`, `/image-to-pdf`, `/document-scanner`, `/upsc-photo-resizer`, `/resize-photo-50kb` | Usually self-canonical; some exam-kit aliases point to a main exam route. See inventory and alias notes below. | `noindex, follow` in local prerendered HTML | Not until each page has enough distinct, useful, accurate content. Keep tools and URLs functional. | `SeoHead.jsx` applies `noindex` when a route is in `TOOL_SEO_PATHS` but does not have complete page content. `PAGE_CONTENT_BY_PATH` currently has five content records. The gating criteria include a 30–60-word intro, instructions, original information gain, example asset, 5–8 FAQs, and at least 450 words. | `src/components/SeoHead.jsx`, `src/data/pageContent/index.js`. Keep this guard; add a page to indexable coverage only after its content is genuinely complete and checked. |
| `/my-exams` and localized variants | Self-canonical | `noindex, follow` | No, while the route is a personal tracker rather than a unique public landing page. | It is explicitly included in `TOOL_SEO_PATHS`; tracker state is user-specific. | `src/data/pageContent/index.js`, `src/pages/MyExamsPage.jsx`. Keep excluded unless the page purpose/content changes. |
| `/rule-changes` and localized variants | Self-canonical | `noindex, follow` when the changelog has no public verified rule changes | No while there are no substantive public rule-change entries. | `RuleChangesPage.jsx` derives noindex from `changes.length === 0`; this avoids indexing an empty log. | `src/pages/RuleChangesPage.jsx`, `src/data/ruleChanges.json`. Keep the condition; do not add a date or update solely to make the page indexable. |
| `/changelog` and localized variants | Self-canonical | `noindex, follow` | No while the page has no dated public release entries. | `ChangelogPage.jsx` intentionally passes `noindex`; its visible copy says no dated release notes are recorded. | `src/pages/ChangelogPage.jsx`. Keep excluded until real release history is available. |
| `/document-pack` and `/document-pack/{exam}` variants | Self-canonical | `noindex, follow` | Not as separate search pages without distinct, complete public content. | The document-pack route is generated for many exams; `Phase3ToolRoutePage.jsx` explicitly noindexes document-pack routes. | `src/pages/Phase3ToolRoutePage.jsx`, `scripts/generate-seo-shells.mjs`. Keep excluded unless a separate content review justifies these routes. |

#### A2. Complete local noindex route-pattern inventory

The following are the distinct English/base path patterns found in the local prerendered output. Corresponding `/ta/` and `/hi/` variants are also generated where applicable and carry `noindex, follow`. This is a technical inventory, not a recommendation to remove the directive.

```text
/add-page-numbers-pdf
/assignment-format-tool
/ats-friendly-resume-builder
/attendance-calculator
/australia-photo-resizer
/average-marks-calculator
/background-tools
/bamini-to-unicode
/batch-resizer
/bmp-to-jpg
/case-converter
/changelog
/character-counter
/compress-marksheet-pdf
/compress-pan-card-pdf
/countdown-to-exam
/csv-cleaner
/csv-to-excel
/cuet-photo-resizer
/custom-kb-resizer
/datalab
/date-difference-calculator
/document-checklist
/document-pack
/document-pack/australia
/document-pack/canada-ircc
/document-pack/cuet
/document-pack/gate
/document-pack/ibps-clerk
/document-pack/ibps-po
/document-pack/india-post-gds
/document-pack/jee-main
/document-pack/lic
/document-pack/neet-ug
/document-pack/pan-nsdl
/document-pack/pan-utiitsl
/document-pack/passport-seva
/document-pack/rrb-group-d
/document-pack/rrb-ntpc
/document-pack/sbi
/document-pack/schengen-visa
/document-pack/ssc-cgl
/document-pack/ssc-chsl
/document-pack/ssc-gd
/document-pack/tnea
/document-pack/tnpsc
/document-pack/tnpsc-group-4
/document-pack/tnusrb
/document-pack/trb
/document-pack/uae
/document-pack/uk-passport
/document-pack/upsc
/document-pack/us-ds-160
/document-scanner
/dpi-changer
/exam-kits/australia
/exam-kits/canada-ircc
/exam-kits/cuet
/exam-kits/gate
/exam-kits/ibps-clerk
/exam-kits/india-post-gds
/exam-kits/jee-main
/exam-kits/lic
/exam-kits/neet-ug
/exam-kits/pan-nsdl
/exam-kits/pan-utiitsl
/exam-kits/passport-seva
/exam-kits/rrb-group-d
/exam-kits/rrb-ntpc
/exam-kits/sbi
/exam-kits/schengen-visa
/exam-kits/ssc-chsl
/exam-kits/ssc-gd
/exam-kits/tnea
/exam-kits/tnpsc-group-4
/exam-kits/tnusrb
/exam-kits/trb
/exam-kits/uae
/exam-kits/uk-passport
/exam-kits/upsc
/exam-kits/us-ds-160
/exam-photo-checker
/exam-study-planner
/excel-csv-merger
/excel-to-csv
/flow
/flow/batch-processing
/flow/image-workspace
/flow/pdf-workspace
/gate-photo-resizer
/gpa-calculator
/heic-to-jpg
/hindi-ocr
/hindi-typing-test
/image-to-pdf
/image-to-text
/image-to-webp
/jpg-to-png
/justify-text-online
/lic-photo-resizer
/my-exams
/neet-jee-photo
/passport-photo-sheet
/passport-seva-photo
/pdf-merger
/pdf-table-to-excel
/pdf-to-jpg
/pdf-to-word
/pdf-tools
/percentage-calculator
/photo-checker
/photo-name-date-strip
/photo-signature-joiner
/png-to-jpg
/preset-builder
/qr-code-generator
/remove-duplicates-excel
/remove-line-breaks
/resize-photo-20kb
/resize-photo-50kb
/resize-signature-10kb
/resize-signature-20kb
/resume-maker
/resume-maker-for-freshers
/rrb-photo-resizer
/rule-changes
/sbi-po-clerk-kit
/sign-pdf
/signature-cleaner
/split-sheet-by-column
/study-timetable-maker
/tam-to-unicode
/tamil-font-converter
/tamil-ocr
/tamil-typing-online
/tamil-typing-test
/text-cleaner
/text-to-excel
/thumb-impression-cleaner
/tnpsc-group-4-photo
/tnpsc-photo-resizer-20kb
/tnpsc-signature-resizer
/tnusrb-photo-resizer
/trb-photo-resizer
/typing-test
/typing-test-for-exams
/uae-photo-resizer
/unicode-to-bamini
/unlock-pdf
/upi-qr-code-generator
/upsc-photo-resizer
/visa-photo-resizer
/watermark-pdf
/webp-to-jpg
/wifi-qr-code-generator
/word-counter
/word-document-formatter
/word-to-pdf
```

#### A3. Intentional aliases, merged targets, and locale variants

These are not missing independent sitemap entries merely because their routes have a non-self canonical:

| Affected URL pattern | Current canonical | Current directive | Should this URL itself be indexed? | Evidence and file |
|---|---|---|---|---|
| `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-200kb` | `/pdf-compressor` | `index, follow` on aliases in local prerendered HTML | No separate indexed size pages while the compressor selector is the shared target. | The tool accepts a target-size query; `DOCUMENT_TOOLS` declares canonical paths. `src/data/documentTools.js`, `src/pages/DocumentToolRoutePage.jsx`. |
| `/exam-kits/{slug}` where a canonical top-level exam route exists | Corresponding exam landing route, e.g. `/exam-kits/ssc-cgl` → `/ssc-photo-signature` | Depends on content completeness; some are noindex | No separate entry if the top-level exam page is the selected canonical. | `PresetPage.jsx`, `src/data/exams.js`. |
| `/guides/{slug}` | Corresponding `/blog/{slug}` | `index, follow` in local HTML, but non-self canonical | No separate indexed duplicate when `/blog/{slug}` is the canonical article. | `GuideArticlePage.jsx`, `scripts/generate-seo-shells.mjs`. |
| `/privacy` | `/privacy-policy` | `index, follow` in local HTML, but non-self canonical | No separate indexed duplicate. | `AppRoutes.jsx`, `SeoHead.jsx`, `public/_redirects`. |
| `/ta/{path}` and `/hi/{path}` | English/base `/{path}` for the sampled routes | Often `index, follow` but cross-canonical to English | Needs a language-content decision; see finding B3. | `LanguageContext.jsx`, `SeoHead.jsx`; sampled live locale pages also canonicalized to English. |

### B. Fix technical SEO

#### B1. Sitemap/canonical URI is redirected by Cloudflare's slash handling

| Affected URL | Current canonical URL | Expected canonical URL | Current directive | Should be indexed? | Evidence | Files and recommended correction |
|---|---|---|---|---|---|---|
| All 66 non-home sitemap URLs (examples: `https://formzilo.in/ssc-photo-signature`, `https://formzilo.in/pdf-compressor`, `https://formzilo.in/blog/why-exam-photos-get-rejected`) | No-slash URL from `SeoHead.jsx` and sitemap | The stable, direct-200 URL. With current live behavior, that is the trailing-slash URL; alternatively, change edge routing so the no-slash canonical is directly served. | `index, follow` on sampled pages | Yes, for sitemap pages that remain approved index targets | All 67 sitemap entries returned 200 after following redirects. On first hop, the 66 non-home entries returned 307 with `Location: /<path>/`. The resulting 200 page still declared `https://formzilo.in/<path>` as canonical, which itself redirects. | `wrangler.jsonc`, `src/components/SeoHead.jsx`, `scripts/generate-seo-shells.mjs`, `public/sitemap.xml`, and internal URL generation. Choose one slash policy across delivery, canonical, `og:url`, hreflang, sitemap, and links; ensure canonical URLs resolve directly with 200. Do not mix the current no-slash metadata with a slash-redirecting asset configuration. |

This affects every non-root `<loc>` listed in `public/sitemap.xml`; the complete URL list is in the sitemap itself. `/` returned 200 directly and was self-canonical.

#### B2. Configured redirects conflict with generated routes and deployment mode

| Affected URL(s) | Current canonical URL / live behavior | Expected canonical URL | Current directive | Should be indexed? | Evidence | Files and recommended correction |
|---|---|---|---|---|---|---|
| `/privacy` → `/privacy-policy` | Local route canonicalizes to `/privacy-policy`; live `/privacy` first redirects to `/privacy/`, then serves 200. | `/privacy-policy` direct 200 (with the chosen slash policy) | Local alias is indexable but non-self-canonical | No separate alias index | `public/_redirects` requests 301, but live alias behavior did not apply that rule. The generated alias route and redirect rule compete. | `public/_redirects`, `src/routes/AppRoutes.jsx`, `src/components/SeoHead.jsx`, `wrangler.jsonc`. Choose a single alias mechanism: a working permanent redirect or a canonical alias that is deliberately served. |
| `/exam-checklist` → `/document-checklist` | Local `/exam-checklist` metadata is self-canonical and indexable; `/document-checklist` is `noindex, follow`. Live `/exam-checklist/` served 200. | If merged, `/document-checklist` only after deciding its indexability; otherwise preserve a single intended route. | Source route locally `index, follow`; target `noindex, follow` | Do not index the alias and noindex target as if the redirect were complete. Resolve destination and content policy first. | `public/_redirects` requests 301. Prerendered source says `index,follow` and self-canonical; destination says `noindex,follow`. The live request did not return the configured 301. | `public/_redirects`, `src/pages/ExamChecklistPage.jsx`, `src/components/SeoHead.jsx`, `scripts/generate-seo-shells.mjs`, `wrangler.jsonc`. Avoid redirecting an indexable source into a noindex destination without an explicit decision. |
| `/photo-background` → `/background-tools` | Local `/photo-background` is self-canonical and indexable; `/background-tools` is `noindex, follow`. Live `/photo-background/` served 200. | If merged, `/background-tools` only after deciding its indexability; otherwise preserve one intended route. | Source locally `index, follow`; target `noindex, follow` | Same as above | Same redirect/indexability conflict as `/exam-checklist`. | `public/_redirects`, `src/pages/PhotoBackgroundPage.jsx`, `src/components/SeoHead.jsx`, `scripts/generate-seo-shells.mjs`, `wrangler.jsonc`. |
| `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-200kb` | Live aliases served 200 after slash normalization and canonicalized to `/pdf-compressor`; local aliases remain `index,follow` and are non-self-canonical. | `/pdf-compressor?target=50`, `?target=100`, or `?target=200` as a working redirect target, with the canonical on the destination set to `/pdf-compressor` | `index, follow` on aliases | No separate indexed alias URLs | `public/_redirects` defines 301s, but live samples served the alias route instead of sending the configured destination. | `public/_redirects`, `src/data/documentTools.js`, `src/pages/DocumentToolRoutePage.jsx`, `wrangler.jsonc`, `scripts/generate-seo-shells.mjs`. Ensure the selected deployment runtime actually applies these redirect rules, or use one route strategy only. |
| `/add-signature-to-pdf`, `/scan-to-pdf`, `/jpg-to-pdf-under-100kb` and localized legacy variants | Live samples without a matching prerendered route returned 200 with the homepage canonical rather than the configured redirect destination. | The corresponding current tool route: `/sign-pdf`, `/document-scanner`, or `/image-to-pdf` (with locale policy separately decided) | Homepage fallback returns `index, follow` | No; legacy URL should redirect or return a real 404, never an indexable homepage response | The sources exist in `public/_redirects`. Live `/add-signature-to-pdf` returned 200 with canonical `/`, and the repository's Workers config uses an SPA fallback. | `public/_redirects`, `wrangler.jsonc`, `scripts/generate-seo-shells.mjs`, `src/routes/AppRoutes.jsx`. Make redirect processing active in the actual deployment mode; test every source path and slash variant after deployment. |

The checked-in documentation says the project can deploy as Pages or Workers Static Assets, that Workers omit the Pages-only `_redirects`, and that the Workers build uses SPA fallback (`README.md`, `docs/DEPLOYMENT_AND_ADSENSE.md`). The live responses match the Workers/SPA behavior more than the Pages redirect behavior. Confirm the production deployment mode and deployed commit.

#### B3. Locale canonicals and hreflang are not aligned

| Affected URL(s) | Current canonical URL | Expected canonical URL | Current directive | Should be indexed? | Evidence | Files and recommended correction |
|---|---|---|---|---|---|---|
| Examples: `/ta/ssc-photo-signature`, `/hi/ssc-photo-signature`, `/ta/about`, `/hi/about`; pattern applies to localized prerendered routes | English/base URL, e.g. `/ssc-photo-signature` or `/about` | For genuinely translated, indexable pages: the final 200 URL for that language as self-canonical. For pages without a complete localized experience: consolidate to English and do not declare a misleading language alternate. | Sampled live pages were `index, follow` | Decide per language/page based on actual localized content | Source `SeoHead.jsx` emits four hreflang alternates but uses `canonicalBaseUrl` for canonical and `og:url`. Local output shows English canonical for localized URLs. Sampled live responses had no `hreflang` attributes, despite source code emitting them. Live locale paths also use trailing slash while canonical URLs do not. | `src/components/SeoHead.jsx`, `src/context/LanguageContext.jsx`, `scripts/generate-seo-shells.mjs`, `wrangler.jsonc`. Verify deployed HTML, then make locale canonical, hreflang, content, and slash policy consistent. Do not add locale URLs to sitemap solely because they exist. |

#### B4. SPA fallback serves indexable 200 homepage for unknown paths

| Affected URL | Current canonical URL | Expected canonical URL | Current directive | Should be indexed? | Evidence | Files and recommended correction |
|---|---|---|---|---|---|---|
| Any nonexistent path; tested `/no-such-formzilo-audit-route` | Homepage canonical `/` in the returned HTML | No canonical homepage response for an unknown URL; return a real 404 response with a noindex 404 document | Live fallback HTML says `index, follow` | No | Live unknown URL returned HTTP 200 and homepage title/H1/content, canonical `/`, and index directive. `wrangler.jsonc` sets `not_found_handling` to `single-page-application`; `public/404.html` is a noindex 404 document but is not what the live fallback returned. | `wrangler.jsonc`, `public/404.html`, `src/pages/NotFoundPage.jsx`, and deployment routing. Preserve static prerendered valid routes, but ensure genuinely unknown paths return HTTP 404 rather than the indexable homepage. |

#### B5. Internal links point to redirect sources

| Internal href target | Intended destination | Current directive/canonical on local route | Should the source be indexed? | Evidence | Files / recommended correction |
|---|---|---|---|---|---|
| `/compress-pdf-to-200kb` | `/pdf-compressor?target=200` | Alias is indexable but canonical to `/pdf-compressor` | No separate alias | Found in links from about 30 distinct base route paths in local prerendered HTML, including the homepage, PDF tools, and PDF guides. | Tool cards, content related links, and document tool data. Link directly to the target selector. |
| `/compress-pdf-to-100kb` | `/pdf-compressor?target=100` | Same | No | Found from about 26 distinct base route paths. | Same. |
| `/compress-pdf-to-50kb` | `/pdf-compressor?target=50` | Same | No | Found from about 24 distinct base route paths. | Same. |
| `/photo-background` | `/background-tools` | Source self-canonical/indexable locally; target noindex | Not until canonical/content decision is resolved | Found from about 56 distinct base route paths, including exam presets and guides. | Related-tool maps, article metadata, and exam content data. Point links to the chosen canonical route after resolving the target's noindex status. |
| `/exam-checklist` | `/document-checklist` | Source self-canonical/indexable locally; target noindex | Not until canonical/content decision is resolved | Found from about 51 distinct base route paths. | Related-tool maps and tool metadata. Point links to the chosen canonical route after resolving the target's noindex status. |

The counts fold `/ta/` and `/hi/` prefixes into a base route key. The current `check:links` script reports broken links and redirect chains but treats a link to a configured redirect source as acceptable; it does not fail on internal links that cause a redirect.

### C. Improve content quality before expanding index coverage

| Affected URL(s) | Current canonical | Current directive | Should be indexed? | Evidence | Files / recommendation |
|---|---|---|---|---|---|
| High-value tool pages currently noindexed, including `/custom-kb-resizer`, `/image-to-pdf`, `/pdf-tools`, `/pdf-merger`, `/document-scanner`, `/sign-pdf`, `/upsc-photo-resizer`, `/sbi-po-clerk-kit`, `/neet-jee-photo`, and `/rrb-photo-resizer` | Mostly self-canonical; exam aliases can point to another exam route | `noindex, follow` | Only after page-specific content is complete and accurate | The shared tool-page content registry currently has five page-content records. `check:duplicates` passes only for indexable self-canonical routes, so it does not establish that the many excluded exam/tool pages are sufficiently unique. | `src/data/pageContent/index.js`, `src/data/pageContent/`, tool route data and shared page layout. Add original, verified content per high-priority page; keep exam requirements neutral unless the verification dataset says verified. |
| Exam preset families: `/exam-kits/{slug}` and top-level routes such as `/upsc-photo-resizer`, `/sbi-po-clerk-kit`, `/gate-photo-resizer`, `/neet-jee-photo`, and `/rrb-photo-resizer` | Several aliases canonicalize to a top-level exam route; others are self-canonical but noindexed | Mostly `noindex, follow` for incomplete pages; some alias canonicals point to target routes | Do not index thin near-duplicates. Index only pages with a distinct real search intent and unique verified content. | These routes share `PresetPage` and common preset templates. Only a small subset has custom page-content modules. Rule data currently marks rules unverified; numeric requirements should not be used as evidence of uniqueness. | `src/pages/PresetPage.jsx`, `src/data/exams.js`, `src/data/pageContent/index.js`, verification data. Continue using the completeness gate; prioritize content for pages with actual demand. |
| PDF target-size aliases: `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-200kb` | `/pdf-compressor` | `index, follow` but non-self-canonical in local output | No separate pages while all three variants use the same compressor selector | Similar intent is handled by the same target-size UI and all alias canonicals point to `/pdf-compressor`. | `src/data/documentTools.js`, `src/pages/DocumentToolRoutePage.jsx`, `public/_redirects`. Keep them consolidated; do not create repetitive size pages. |
| The two sitemap-omitted paths `/exam-checklist` and `/photo-background` | Local canonical is self; redirect file targets noindex paths `/document-checklist` and `/background-tools` | Local source `index, follow`; target `noindex, follow` | Not until the redirect/canonical and content decisions are resolved | Both are the only indexable self-canonical local routes absent from the 67-entry sitemap. Both also have configured redirect rules. | `scripts/generate-seo-shells.mjs`, `public/_redirects`, shared page-content registry. Decide if either merits a distinct indexable page, then align its routing, robots, canonical, sitemap, and link graph. |

The rendered main-text word-count probe found no indexable self-canonical English page under 300 words, but this count includes visible tool UI and is not a measure of unique editorial words. It must not be used as proof that all pages have adequate unique content.

### D. Investigate further

| Affected URL(s) | Current canonical | Expected canonical | Current directive | Should be indexed? | Evidence | Files / next investigation |
|---|---|---|---|---|---|---|
| Production deployment as a whole; specifically `/add-signature-to-pdf`, `/scan-to-pdf`, `/privacy`, `/exam-checklist`, `/photo-background` | Varies: homepage canonical for an unknown alias fallback; self/cross canonical for generated aliases | Depends on whether Pages redirects or Workers Static Assets are the production target | Varies | Depends on actual route and intent | Repository says Workers Static Assets use SPA fallback and omit Pages `_redirects`; production live paths do not consistently follow the rules in `public/_redirects`. | Confirm Cloudflare project type, deployed commit, build command/environment, and published `dist` contents. Then test every redirect from the live deployment. |
| `/ta/{path}`, `/hi/{path}` | English/base canonical in source for sampled tool/legal routes | Language-specific self-canonical only for complete localized pages; otherwise English-only canonical without language alternate | `index, follow` on sampled paths | Per-page decision | Local titles differ for some legal/home pages but remain English for tool pages. Source emits hreflang; sampled live HTML lacked it. Sitemap excludes localized variants. | Compare live HTML with built HTML for representative routes and verify translation coverage before deciding the intended locale index set. |
| `/exam-checklist`, `/photo-background` | Self-canonical in local prerendered HTML | Unknown until redirect target indexability is decided | `index, follow` locally | Unresolved; do not add to sitemap yet | Locally indexable but omitted from sitemap; redirect file targets are noindex. Live request serves the source route after slash normalization instead of the configured redirect. | Decide whether to retain, merge, or keep these tools noindexed; then align source route metadata and Cloudflare behavior. |
| Any `noindex` URL reported as indexed in Search Console, and the converse | See local route inventory | N/A until matched to the exact GSC URL and selected canonical | Local output has `noindex, follow` on listed patterns | Verify exact URL, locale, slash form, and last crawl date | The GSC counts are user-provided and not directly accessible here; production and local route behavior differ. | Export the exact GSC examples and inspect URL Inspection's user-declared canonical, Google-selected canonical, last crawl, and live test result. |

### E. No action required from this evidence

| Affected URL(s) | Current canonical | Current directive | Should be indexed? | Evidence | Files / recommendation |
|---|---|---|---|---|---|
| All entries in `public/sitemap.xml` | No-slash URL in sitemap and rendered canonical | `index, follow` in sampled HTML | Yes, if the page remains an approved index target | The XML has 67 unique absolute HTTPS URLs on the correct host. All returned HTTP 200 after following redirects; the final HTML's canonical string matched the `<loc>`. The redirect/canonical URI instability is tracked in B1. | `public/sitemap.xml`, `public/robots.txt`. No need to add `<lastmod>` without a trustworthy per-page modification date. |
| Canonical English pages checked by `npm run check:duplicates` | Self-canonical | Indexable for the checker’s 69-page scope | Yes where content policy approves | Zero exact duplicate titles, descriptions, H1s, and zero 70%+ shingle pairs among indexable self-canonical English routes. No generated pages were modified during this investigation. | Existing script is useful as a regression check; do not treat it as a semantic or noindex-page audit. |
| `robots.txt` | N/A | `User-agent: *`, `Allow: /` | Crawling allowed | Live response was HTTP 200 and points to `https://formzilo.in/sitemap.xml`. | No robots change is justified by this audit. |

## Sitemap URL inventory

The authoritative current list is [`public/sitemap.xml`](../public/sitemap.xml). It has 67 entries: `/` plus 66 non-root routes. All use `https://formzilo.in`, without trailing slashes, and none contains a query string or `<lastmod>`.

The two locally indexable, self-canonical paths not represented in that sitemap are `/exam-checklist` and `/photo-background`. Do not add them until their redirect targets and indexability are resolved; those targets are noindex locally.

## Audit boundaries

- This review does not access the Google Search Console account and cannot verify the user-provided counts.
- Live responses are point-in-time checks. They do not prove Googlebot sees the same edge response in all regions or after later deployments.
- The repository was clean at investigation start. Only the two requested audit documents are intended to be added; no source, route, or deployment behavior has been changed.
