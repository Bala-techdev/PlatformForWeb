# 03 · Search surface

L08 update · Added the PDF Health Checker to discovery, the route baseline and prerender list. The English, Tamil and Hindi routes follow the existing noindex tool policy. The local build produces 591 HTML routes and retains 116 indexable sitemap URLs. The original baseline follows.

Evidence is from the isolated static build. No Search Console, server access logs or deployed response headers were available for this comparison. Eligibility here means what the files declare. Google indexing, impressions and selected canonicals are unknown.

|HTML language|Generated|Index + self canonical|Noindex self|Noindex other|
|---|---:|---:|---:|---:|
|English|195|115|63|17|
|Tamil|195|1|0|194|
|Hindi|195|0|0|195|
|Total|585|116|63|406|

**Accounting** · [01](01-TOOL-INVENTORY.md) enumerates every base path and variant. Beyond the 169 registry destinations are 17 kit aliases, three Flow entry tabs, background-tools and document-checklist, root, resources, official-portals and changelog. The 116 sitemap URLs match the checked-in URL set. These include 64 non-Learn English registry paths. 469 noindex documents are intentional or gated candidates for review, not 469 missing search results. All 29 exam data files pass isExamContentComplete. PresetPage still gates incomplete content and noncanonical kit aliases. None of the current primary kits failed that structural check. Rule verification is independent.

**Head and graph** · All 585 have title, description, canonical, one nonempty H1, and no unfinished Suspense marker. 116 distinct sitemap titles and descriptions. The English duplicate check compares 115 pages and reports zero duplicate H1s or ≥70% visible shingle pairs. Across languages the English and Tamil 100 KB pages share their English H1. check:links found zero broken, redirected or orphaned indexable destinations, no chains and no indexable pages deeper than three clicks. A separate all-page scan excluding self links found 403 paths without other incoming page anchors (20 EN, 191 TA, 192 HI), all excluded from indexing. This does not count navigation via buttons, alternate tags or dynamic links. Do not add links just to raise this number.

## Findings and gates

1. **19A — invalid FAQ objects.** 1,548 blocks parsed. 564 BreadcrumbList, 411 FAQPage, 402 WebApplication, 117 Article, 30 HowTo, 18 CollectionPage, three each WebSite and Organization. Question names matched normalized main text on 408 FAQ pages. On /photo-name-date-strip and both locales, four items per page have missing name and answer text. src/pages/PhotoNameDatePage.jsx reads q/a while src/data/toolContent.json has question/answer. ToolPageLayout can prefer pageContent over toolEditorial. Generate from the actual visible set and check answers and expandable state. Passing JSON syntax did not catch this. Other types were counted, not individually certified for semantic accuracy or rich results.
2. **19B, 20A — Tamil pilot.** src/components/SeoHead.jsx emits en/x-default and adds ta for the 100 KB family. No Hindi alternate emitted. dist/_headers contains both a wildcard Tamil noindex and a specific index rule for /ta/compress-pdf-to-100kb. Verify final headers including slash variants before expansion. Native review TODO remains in DocumentToolRoutePage. Normalized main text is identical to English on 22 pages per language including Flow, DataLab and contact. 91 Tamil and 139 Hindi pages have fewer than 100 respective script characters. This heuristic is a review queue, not a translation quality score. Registry navigation can drop prefixes. Keep localization gates.
3. **19C — direct entry.** public/robots.txt allows crawling and names the sitemap. public/_redirects has 124 rules, including six wildcard rules. AppRoutes handles legacy privacy, guide and document-pack URLs, KB presets, typing and other shortcuts. Two literal aliases lack both localized host equivalents: /compress-pdf-under-200kb and /jpg-to-pdf-under-100kb. End-to-end host results unknown. The 200 KB path maps to /pdf-compressor?size=200kb, while 50 and 100 KB have their own HTML. Test incoming slash and query preservation. The JPG shortcut only targets image-to-pdf, verify any promised default.
4. **19C — soft 404 exposure.** public/404.html and NotFoundPage are noindex. wrangler.jsonc requests 404-page. Router fallback or local preview cannot certify HTTP status for unknown slugs. Test invalid exam, guide, localized and wildcard targets at the edge. Never turn missing paths into a generic success page.
5. **18A — overlap.** Compare PDF targets and identity variants, WordCounter modes, student presets and kit aliases by task, not headline alone. Preserve existing canonicals, useful guides and cross-links. Seven phase-three pages render a loading fallback for interactive controls on the server. Confirm their surrounding explanatory copy remains useful without JS.

## Direct-route parity appendix

Base client redirects below run within each prefix. H means the literal path is present in the host rules. A dash calls for a direct-request test. Host wildcard families are /guides/* → /blog/:splat and /document-pack/* → /exam-kits/:splat, including both localized prefixes. Explicit historic slugs and trailing slash pairs remain enumerated in public/_redirects.

| Client route | Target before locale prefix | EN/TA/HI |
|---|---|---|
| /compress-pdf-under-200kb | /pdf-compressor?size=200kb | H/–/– |
| /compress-pdf-to-200kb | /pdf-compressor?size=200kb | H/H/H |
| /resize-photo-20kb | /custom-kb-resizer?size=20kb | H/H/H |
| /resize-photo-50kb | /custom-kb-resizer?size=50kb | H/H/H |
| /resize-signature-10kb | /signature-cleaner?size=10kb | H/H/H |
| /resize-signature-20kb | /signature-cleaner?size=20kb | H/H/H |
| /tnpsc-photo-resizer-20kb | /tnpsc-photo-resizer | H/H/H |
| /typing-test-for-exams | /typing-test | H/H/H |
| /tamil-typing-online | /tamil-typing-test | H/H/H |
| /jpg-to-pdf-under-100kb | /image-to-pdf | H/–/– |
| /document-pack | /exam-kits | H/H/H |
| /guides | /blog | H/H/H |
| /privacy | /privacy-policy | H/H/H |
