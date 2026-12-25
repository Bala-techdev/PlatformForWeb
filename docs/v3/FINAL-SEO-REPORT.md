# Local search and routing evidence

Revision 129effb. See FINAL-TOOL-INVENTORY for every base, registry identity or exception, and localized sitemap state. A second pass over dist/**/index.html extracted language, alternate links, robots, H1 count, title, description, OG URL and canonical tags and joined them with sitemap loc elements.

| HTML | Generated | Sitemap | Noindex |
|---|---:|---:|---:|
| English |197|115|82|
| Tamil |197|1|196|
| Hindi |197|0|197|

The 197 route contracts include 171 registry resources and 26 site, shared-view and alias exceptions. All 591 routes exist. 475 outside the sitemap have noindex. No missing language prefix match. All 116 sitemap documents have a title, description, one H1, matching normalized canonical and og:url, no noindex and reciprocal declared alternate targets. No duplicate titles or descriptions there. This checks declarations, not translation accuracy. The production origin is https://formzilo.in. robots.txt permits crawling and references the sitemap. 63 lastmod entries (44 on 2026-12-08, 12 on 2026-12-09 and 7 on 2026-12-12). scripts/generate-seo-shells.mjs:339 uses resolveRouteLastMod. Actual editorial dates require owner evidence.

The link crawl found zero broken links, redirect chains, links to redirect sources, indexable orphans or eligible pages deeper than three clicks. The duplicate checker compared 115 English self-canonicals, with zero H1 repeats or visible shingle pairs at ≥70%. It does not establish originality across languages or all exam pages. Of 231 rules across 29 exams none is verified. Keep incomplete kits under existing eligibility gates. See src/config/siteConfig.js:43–53. A registry entry alone does not merit indexing.

19A passed locally. scripts/check-schema.mjs:44–55 checks nonempty visible FAQ questions and answers. 1,548 JSON-LD blocks parsed. This does not authenticate individual claims. Sampled browser screens had no observed hydration failures. Hydration of all 591 was not tested.

19B remains external. dist/_headers:45–58 contains /ta/* noindex and /ta/compress-pdf-to-100kb index. Rule order alone does not establish the final HTTP header. Check both slash forms, redirects, the final response and HTML for the pilot and a nonpilot. Reject conflicting noindex on the pilot. 19C remains external. public/_redirects includes localized privacy and legacy guide redirects. Verify the deployed host returns a single intended redirect with queries preserved, a real 404 for unknown paths (local dist/404.html exists), and no SPA fallback masking missing URLs. Verify the production canonical origin on any preview. No live HTTP, Search Console, indexing or ranking claims.
