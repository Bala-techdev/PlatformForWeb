# Formzilo Indexing Recommendations

**Status:** Investigation only. No source changes, deployment, commit, or push were made. These recommendations require owner approval before implementation.

## Priority order

### 1. Align canonical URLs with Cloudflare's live URL normalization

- **Classification:** B. Fix technical SEO
- **Affected URLs:** All 66 non-home sitemap URLs, including `/ssc-photo-signature`, `/pdf-compressor`, and every `/blog/{slug}` page.
- **Current canonical:** No-trailing-slash URLs.
- **Expected canonical:** The direct-200 URL after the chosen edge policy. With the current live behavior, this is the trailing-slash URL; alternatively remove slash normalization and keep no-slash canonicals.
- **Current robots:** `index, follow` on sampled sitemap pages.
- **Should index:** Yes for approved sitemap pages.
- **Evidence:** Every non-home sitemap URL returned a first-hop HTTP 307 to its trailing-slash form; the trailing-slash page returned 200 but still declared a no-slash canonical. The no-slash canonical itself redirects.
- **Files to modify if approved:** `wrangler.jsonc`, `src/components/SeoHead.jsx`, `scripts/generate-seo-shells.mjs`, `public/sitemap.xml`, internal URL helpers.
- **Recommended correction:** Select one URL format and apply it consistently to status/redirect behavior, canonical, `og:url`, hreflang, sitemap, schema URLs, and internal links. Validate canonical URLs return 200 without a redirect. Do not add trailing slashes only to the sitemap while metadata and routing remain unchanged.

### 2. Make redirect rules effective for the actual Cloudflare deployment mode

- **Classification:** B. Fix technical SEO; D. Investigate further
- **Affected URLs:** The 14 configured redirect sources in `public/_redirects`, especially `/privacy`, `/exam-checklist`, `/photo-background`, `/compress-pdf-to-100kb`, `/add-signature-to-pdf`, and `/scan-to-pdf`, plus their listed localized/size variants.
- **Current canonical:** Varies. Some aliases point to a proper tool route; unknown routes returned homepage canonical `/`; some generated alias routes canonicalize to a different tool.
- **Expected canonical:** The single chosen destination for each valid merge. For retired/unrecognized URLs, redirect to a relevant page or return a real 404; never return an indexable homepage as the response.
- **Current robots:** Varies; sampled unknown fallback was `index, follow`.
- **Should index:** Destinations only, where they are approved and indexable.
- **Evidence:** `README.md` and `docs/DEPLOYMENT_AND_ADSENSE.md` describe Workers Static Assets as omitting the Pages-only `_redirects` file and using SPA fallback. Live tests showed several configured redirects served 200 at the source instead. Live `/add-signature-to-pdf` returned 200 with the homepage canonical.
- **Files to modify if approved:** `public/_redirects`, `wrangler.jsonc`, `scripts/generate-seo-shells.mjs`, and possibly the deployment-specific Worker/router.
- **Recommended correction:** Confirm the deployed Cloudflare product, deployed commit, build environment, and published files. Implement the redirect rules using the active runtime's supported mechanism; retain Pages `_redirects` only for Pages deployments. Test every source URL and slash variant with first-hop status and `Location` after deployment.

### 3. Stop serving indexable 200 homepage responses for unknown paths

- **Classification:** B. Fix technical SEO
- **Affected URL:** Any unknown route; verified with `/no-such-formzilo-audit-route`.
- **Current canonical:** `https://formzilo.in/`.
- **Expected canonical:** None pointing to the homepage; the unknown request should return HTTP 404 with a noindex error page.
- **Current robots:** Homepage response returned `index, follow`.
- **Should index:** No.
- **Evidence:** Live unknown route returned HTTP 200 and homepage title, H1, canonical, and robots directive. `wrangler.jsonc` has `not_found_handling: "single-page-application"`; the checked-in `public/404.html` is not served for that request.
- **Files to modify if approved:** `wrangler.jsonc`, `public/404.html`, `src/pages/NotFoundPage.jsx`, and the deployment router.
- **Recommended correction:** Keep the existing prerendered valid routes, but make truly unknown routes return 404 (not a success-shaped homepage). Verify status and robots on both slash forms and a random nonexistent path.

### 4. Resolve the two indexable-but-omitted route conflicts

- **Classification:** B. Fix technical SEO; C. Improve content quality
- **Affected URLs:** `/exam-checklist` and `/photo-background`.
- **Current canonical:** Self-canonical in local prerendered HTML.
- **Expected canonical:** A single approved target after content and redirect decisions. Existing redirect targets are `/document-checklist` and `/background-tools`, both locally noindex.
- **Current robots:** Source routes locally `index, follow`; target routes locally `noindex, follow`.
- **Should index:** Not until either the source is deliberately retained as the canonical or the destination has enough unique content to become indexable.
- **Evidence:** These are the only two local indexable self-canonical routes missing from the 67-entry sitemap. Both are configured as redirect sources, but the target route is noindex and live requests served the source after slash normalization.
- **Files to modify if approved:** `public/_redirects`, `scripts/generate-seo-shells.mjs`, the relevant route pages, and shared content registry.
- **Recommended correction:** Decide for each tool whether to retain one page, merge to another page, or keep it noindexed. Then align route status, canonical, robots, sitemap, and internal links. Do not add either to the sitemap as a shortcut.

### 5. Replace internal links to redirect sources

- **Classification:** B. Fix technical SEO
- **Affected URL targets:** `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb`, `/compress-pdf-to-200kb`, `/photo-background`, and `/exam-checklist`.
- **Current canonical:** PDF aliases canonicalize to `/pdf-compressor`; the two other sources self-canonicalize in local output despite intended redirects.
- **Expected canonical:** Link directly to `/pdf-compressor?target=50|100|200` or to the final approved photo-background/checklist destination.
- **Current robots:** PDF aliases `index, follow` with cross-canonicals; the latter two `index, follow` locally, while their targets are noindex.
- **Should index:** Not as duplicate alias URLs.
- **Evidence:** Local prerendered internal-link analysis found links from roughly 24–56 distinct base routes per redirect source. The current `check:links` validator accepts links to configured redirect sources, so it did not fail this condition.
- **Files to modify if approved:** Relevant tool catalogs, related-link maps, guide content, and shared tool pages; update `scripts/check-links.mjs` to flag internal links to redirects.
- **Recommended correction:** Update anchors to direct destinations after resolving the canonical destination. Extend link checks to reject internal links that cause redirects.

### 6. Make locale canonical, hreflang, and translation coverage consistent

- **Classification:** D. Investigate further; then B if the mismatch is confirmed
- **Affected URL patterns:** `/ta/{path}` and `/hi/{path}`, examples `/ta/ssc-photo-signature`, `/hi/ssc-photo-signature`, `/ta/about`, `/hi/about`.
- **Current canonical:** English/base URL for sampled locale routes.
- **Expected canonical:** Self-canonical locale URL only for a complete translated page; otherwise consolidate to the English page and do not advertise a language alternate that is not meaningfully localized.
- **Current robots:** `index, follow` on sampled locale pages.
- **Should index:** Decide per page/language from actual translation coverage.
- **Evidence:** Local `SeoHead.jsx` emits `en`, `ta`, `hi`, and `x-default` alternate links, but canonical and `og:url` use the base path. Sampled live pages had no `hreflang` tags; localized tool pages had English titles, while localized About pages had translated titles. Locale URLs also redirect to trailing-slash variants.
- **Files to modify if approved:** `src/components/SeoHead.jsx`, `src/context/LanguageContext.jsx`, prerender configuration, and possibly localized content.
- **Recommended correction:** Compare deployed HTML and current source. For each translated route, ensure content, self-canonical, final URL, and reciprocal hreflang agree. Remove hreflang entries for language versions that are not actually available. Do not submit every locale alias to the sitemap by default.

### 7. Keep the existing noindex gate; prioritize content only for pages worth indexing

- **Classification:** A. Keep as intentional exclusion; C. Improve content quality
- **Affected URLs:** The 158 route patterns listed in [`FORMZILO_INDEXING_AUDIT.md`](./FORMZILO_INDEXING_AUDIT.md), including exam variants and standalone tool routes.
- **Current canonical:** Usually self-canonical; some `/exam-kits/{slug}` aliases point to a top-level exam path.
- **Current robots:** `noindex, follow` in the local prerendered output.
- **Should index:** No, until the page meets a clear search intent and has original, accurate, useful content. Personal pages, empty changelog pages, and generated document packs may remain excluded.
- **Evidence:** `SeoHead.jsx` enforces a completeness gate; `PAGE_CONTENT_BY_PATH` contains five page-specific editorial modules. The automated duplicate check passes on indexable pages, but excludes noindex pages and cannot certify uniqueness for those routes.
- **Files to modify if approved:** `src/data/pageContent/index.js`, individual `src/data/pageContent/*.js` modules, page metadata, and potentially `src/components/SeoHead.jsx` only after content validation.
- **Recommended correction:** Preserve the noindex guard. Select priority pages from real Search Console queries, create content specific to their intent, rely on verified rule data for exact requirements, and remove noindex only when the page content and canonical decision are ready. Do not create near-identical exam/size landing pages.

## Existing checks and their limitations

- `npm run check:duplicates` passed for 69 indexable, self-canonical English pages: no exact title, description, or H1 duplicates and no 70%+ text-shingle pairs.
- `npm run check:links` passed for broken links, redirect chains, orphans, depth, and sitemap consistency, but did not flag links to configured redirect sources. It inspects prerendered output, not live HTTP status.
- Both scripts use the existing `dist/` output. This investigation did not run a build because generated artifacts can rewrite sitemap files; no source code or generated sitemap was changed.
- A zero duplicate count on the current indexable set does not establish that every noindex page should be indexed or that each content page is semantically distinct.

## Approval gate

Before any implementation, confirm:

1. Whether production should use Cloudflare Workers Static Assets or Cloudflare Pages.
2. The intended canonical slash convention.
3. Whether Tamil/Hindi versions should be separately indexed and which routes are fully translated.
4. Whether `/document-checklist` and `/background-tools` are intended as noindex destinations or should become the canonical indexable pages.
5. Which currently noindexed tools are business priorities, based on actual Search Console queries.

No recommendation above guarantees Google indexing. The next step is implementation only after these decisions are approved.
