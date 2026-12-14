# Formzilo Routing Regression Report

## Test environment

The production build was served locally with Wrangler Workers Static Assets using the checked-in `wrangler.jsonc` and generated `dist/` output. This was not a production deployment. The live site therefore retains its pre-change behavior until the owner approves and deploys the changes.

## Route and HTTP results

### Sitemap and canonical responses

The generated sitemap contains 69 unique HTTPS URLs on `formzilo.in`. Each was requested locally without following redirects.

- 69/69 sitemap URLs returned HTTP 200 directly.
- 69/69 HTML responses declared a canonical URL exactly matching the sitemap location.
- None of the 69 responses had a `noindex` robots directive.
- The sitemap remains no-trailing-slash, matching canonical metadata.
- A trailing-slash request such as `/pdf-compressor/` returns HTTP 307 to `/pdf-compressor`; the canonical no-slash URL returns HTTP 200 directly.

Before the fix, the investigation recorded 67 production sitemap URLs: one direct HTTP 200 and 66 first-hop HTTP 307 redirects to trailing-slash versions. The post-change counts above are local-preview results, not live production measurements.

### Direct routes, aliases, and exclusions

| Request | Local result | Verification |
|---|---|---|
| `/` | 200 | Homepage |
| `/pdf-compressor` | 200 | Canonical route |
| `/exam-checklist` | 200 | Self-canonical and indexable |
| `/photo-background` | 200 | Self-canonical and indexable |
| `/document-checklist` | 200 | Existing `noindex, follow` preserved |
| `/background-tools` | 200 | Existing `noindex, follow` preserved |
| `/scan-to-pdf` | 301 to `/document-scanner` | Legacy redirect resolves directly |
| `/add-signature-to-pdf` | 301 to `/sign-pdf` | Legacy redirect resolves directly |
| `/compress-pdf-to-200kb` | 301 to `/pdf-compressor?target=200` | Legacy target-size redirect resolves directly |
| Random nonexistent path | 404 | Error document includes `noindex` |

The removed checklist/background redirects were intentionally not replaced: their destinations remain noindex, while the source pages are indexable and self-canonical.

### Localized pages

The following English/Tamil/Hindi paths returned HTTP 200 directly:

- `/ta/about`
- `/hi/about`
- `/ta/pdf-compressor`
- `/hi/pdf-compressor`

Their existing canonical and hreflang output was preserved. The locale pages currently canonicalize to the English URL and emit four hreflang alternates; that pre-existing behavior was not changed in this routing-only task.

### Prerendering and internal links

- 822 prerendered `index.html` files were present after the build; the route output count was preserved.
- 474 prerendered route variants retained `noindex`, matching the existing 158-pattern strategy across generated locales.
- `dist/_redirects` was present, and Wrangler parsed 12 redirect rules.
- `npm run check:links` checked all 822 routes and found 0 broken internal links, 0 links to redirect sources, 0 redirect chains, 0 indexable self-canonical orphans, 0 indexable pages beyond 3 clicks, and 0 sitemap validation issues.

## Regression test results

| Command | Result |
|---|---|
| `npm test` | Passed: 96 tests across 18 files |
| `npm run build` | Passed: 822 HTML routes; 69 sitemap URLs |
| `npm run check:content` | Passed with 0 errors and 9 length warnings |
| `npm run check:rules` | Passed: 231 rules, 29 exams |
| `npm run check:duplicates` | Passed: 69 pages checked; no duplicate metadata or 70%+ visible-text pairs |
| `npm run check:links` | Passed with all route/link/sitemap counts above |
| `git diff --check` | Passed |
| Wrangler local HTTP smoke tests | Passed for sitemap entries, canonical matches, redirects, locale samples, noindex destinations, and unknown-route 404 |

## Remaining limitations

- No post-change production requests were made because the website was not deployed.
- The live site may continue to exhibit the previously observed redirects and homepage fallback until deployment.
- Wrangler's local preview does not validate Cloudflare account settings, deployed commit selection, cache propagation, or behavior at production edge locations.
- Locale canonical/hreflang policy remains as it was and should be reviewed separately if the owner authorizes that SEO change.
- Build output included Vite chunk-size and mixed dynamic/static-import warnings; the build still succeeded.

No commit, push, or deployment was performed.
