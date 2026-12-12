# Formzilo SEO Handoff Playbook

This playbook supports the current sitemap and code-side SEO safeguards. Google Search Console submission, monitoring, and outreach require account access and are not performed by the build.

## First URLs to inspect/request in Search Console

Submit the sitemap first. Then use URL Inspection for these 20 important canonical URLs, prioritizing the first ten. Before requesting indexing, confirm the URL is present in `dist/sitemap.xml`, returns the intended page on deployment, has a self-canonical URL, and does not have `noindex`.

1. `https://formzilo.in/`
2. `https://formzilo.in/ssc-photo-signature`
3. `https://formzilo.in/ibps-po-clerk-kit`
4. `https://formzilo.in/tnpsc-photo-resizer`
5. `https://formzilo.in/pdf-compressor`
6. `https://formzilo.in/compress-aadhaar-pdf`
7. `https://formzilo.in/document-tools`
8. `https://formzilo.in/exam-kits`
9. `https://formzilo.in/student-tools`
10. `https://formzilo.in/calculators`
11. `https://formzilo.in/blog/why-exam-photos-get-rejected`
12. `https://formzilo.in/blog/reduce-photo-to-50kb`
13. `https://formzilo.in/blog/ssc-signature-size-rules`
14. `https://formzilo.in/blog/exam-application-document-checklist`
15. `https://formzilo.in/blog/how-to-compress-aadhaar-pdf-safely`
16. `https://formzilo.in/blog/how-to-compress-pdf-to-specific-size`
17. `https://formzilo.in/blog/merge-pdfs-for-exam-uploads`
18. `https://formzilo.in/how-we-verify`
19. `https://formzilo.in/how-it-works-privacy`
20. `https://formzilo.in/about`

These are prioritization candidates, not a guarantee of indexing or ranking.

## Weekly Search Console review

- Review Page indexing reasons: crawled-not-indexed, discovered-not-indexed, duplicate/canonical selection, blocked, and excluded by `noindex`.
- Compare sitemap URLs with Google's selected canonical; investigate mismatches rather than repeatedly requesting indexing.
- Inspect queries and pages with impressions; improve the page that best satisfies the observed intent instead of creating a near-duplicate landing page.
- Review CTR by query and page. Update titles/descriptions only when the page itself supports the promise.
- Check newly published or materially updated pages for prerendered text, correct canonical, internal links, and official sources.
- Record any rule corrections with the official source and verification date; do not mark a rule verified without the verification workflow.
- Check Search Console mobile usability/Core Web Vitals reports and reproduce problems locally before changing layouts.

## 12-week content and quality calendar

| Week | Work |
|---|---|
| 1 | Submit sitemap; inspect homepage, SSC, IBPS, TNPSC and PDF compressor canonical/indexing signals. |
| 2 | Review the photo-rejection guide against current source policy; remove or qualify any unsupported exam-specific numbers. |
| 3 | Improve Android photo preparation guidance with original screenshots from the actual tool; avoid asserting portal-specific requirements. |
| 4 | Refresh the Aadhaar PDF safety guide and explain local processing, password handling, readability and official destination limits. |
| 5 | Improve the photo-versus-signature troubleshooting content and link to the matching exam tools. |
| 6 | Expand the document checklist guide with a reusable, non-exam-specific preparation workflow and official-notice caveats. |
| 7 | Review PDF compression examples using synthetic documents and disclose that target sizes are user-selected examples. |
| 8 | Review image-conversion guides and test each described workflow on current mobile browsers. |
| 9 | Review calculator articles for assumptions, date-sensitive claims, and links to the actual calculators. |
| 10 | Audit internal links from guides to tools and hubs; fix any newly introduced orphans or redirect links. |
| 11 | Review page titles/descriptions against actual GSC queries; update only pages with a clear intent mismatch. |
| 12 | Re-run the build, content, duplicate, schema, links, sitemap and test checks; record outcomes before requesting re-indexing. |

Existing guide routes already cover several proposed topics. Write a new guide only when it adds original, tested information not already present; do not create a second page merely to target another size or exam-name variant.

## Performance log

Fill from Search Console exports; no metrics are fabricated here.

| Week ending | Page | Impressions | Clicks | CTR | Average position | Query notes / next action |
|---|---|---:|---:|---:|---:|---|
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |

## Release checks

Run `npm run build`, `npm run check:content`, `npm run check:duplicates`, `npm run check:schema`, `npm run check:links`, `npm test`, `npm run lint`, and `git diff --check` before deploying. The audit scripts inspect generated HTML; run them after the latest build.
