# Formzilo V3.3.1 — SEO Indexability, 404 Routing & Live Verification Audit

Date: 2026-12-29
Worktree: `/home/balatechdev/Projects/PlatformForWeb-seo-audit`
Branch: `fix/v331-seo-indexing-routing`
Base (`origin/main`): `dc136e3b4756d88855e97258a445191920280cd6` (PR #11 merged)

## Executive summary / root cause

The reported HTML (`<meta name="robots" content="noindex, follow" />`, `<title>Page Not Found | Formzilo</title>`, `<h1>Page Not Found</h1>`, `<p>The requested Formzilo page does not exist.</p>`) is **`public/404.html`** — Formzilo's intentional static 404 fallback served by Cloudflare Workers Static Assets (`"not_found_handling": "404-page"` in `wrangler.jsonc`) **only for nonexistent URLs**.

It is **not** served on any sitemap URL or registered route:
- **0/591** prerendered routes render the 404 template.
- **119/119** live URLs in `https://formzilo.in/sitemap.xml` returned **HTTP/2 200**, zero `noindex` (meta or `X-Robots-Tag`), exact self-canonical URLs, non-empty `<title>`/`<h1>`/`<meta name="description">`, and zero 404 markup.
- A deliberately nonexistent URL (`https://formzilo.in/this-page-should-not-exist-seo-audit-404`) returned **HTTP/2 404** with `public/404.html` (`noindex, follow`) — correct technical SEO behavior.

### Minor gap found and fixed
- **Missing HTTP `X-Robots-Tag` parity on bare `/ta` and `/hi`:** `public/_headers` had `/ta/*` and `/hi/*` (`X-Robots-Tag: noindex, follow`), which did not match bare `/ta` and `/hi` without a trailing slash (confirmed live: HTTP/2 200 with no `x-robots-tag` header). Their HTML `<meta name="robots" content="noindex, follow">` already blocked indexing, so this was not an indexing failure. Added exact `/ta` and `/hi` `X-Robots-Tag: noindex, follow` rules in `public/_headers` for consistent HTTP + meta parity across all 393 localized `noindex` routes.

## Route inventory (591 prerendered HTML routes)

| Classification | Count | Notes |
|---|---:|---|
| Intentionally indexable (`sitemap.xml`) | 119 | 118 English + 1 Tamil pilot (`/ta/compress-pdf-to-100kb`); all HTTP 200, self-canonical, non-redirected |
| Intentionally `noindex, follow` localized (`/ta`, `/hi`, sub-routes) | 393 | Cross-canonical to English URLs; excluded from `sitemap.xml` |
| Intentionally `noindex, follow` English self-canonical | 62 | Content-gated utilities, sub-workspaces, `/my-exams`, `/preset-builder`, `/sitemap`, `/changelog`, `/rule-changes`, `/datalab`, `/smart-fix` |
| Intentionally `noindex, follow` English cross-canonical `/exam-kits/*` | 17 | Aliases pointing to top-level canonical exam routes (e.g., `/exam-kits/gate` → `/gate-photo-resizer`) |
| Unexpected `noindex` | 0 | Before: 0 / After: 0 |
| Unexpected 404 on valid/sitemap routes | 0 | Before: 0 / After: 0 |
| Canonical mismatches on indexable routes | 0 | Before: 0 / After: 0 |
| Broken or redirected internal links | 0 | Checked across all 591 prerendered HTML files |

## Live production HTTP audit (`https://formzilo.in`)

- **Sitemap crawl (concurrency 3, read-only):** **119/119 passed**, 0 errors, 0 problems. Includes all 14 priority URLs: `/`, `/gate-photo-resizer`, `/heic-to-jpg`, `/pdf-to-word`, `/word-to-pdf`, `/pdf-merger`, `/image-to-pdf`, `/document-scanner`, `/visa-photo-resizer`, `/tnpsc-group-4-photo`, `/rrb-photo-resizer`, `/compress-pdf-to-100kb`, `/ta/compress-pdf-to-100kb`, and `/blog/how-to-write-a-fresher-resume`.
- **Tamil pilot header verification:** `https://formzilo.in/ta/compress-pdf-to-100kb` returned `HTTP/2 200` and `x-robots-tag: index, follow` (confirming Cloudflare Workers Static Assets honors `! X-Robots-Tag` detach + override from `dist/_headers`).
- **Redirects:**
  - `https://www.formzilo.in/` → `301` → `https://formzilo.in/`
  - Trailing slash (`/gate-photo-resizer/`, `/compress-pdf-to-100kb/`, `/ta/compress-pdf-to-100kb/`) → `307` → canonical non-slash path (native Cloudflare `html_handling: "drop-trailing-slash"`)
  - Legacy aliases (`/tnpsc-photo-resizer-20kb`, `/guides/pixels-vs-dpi-explained`, `/document-pack/tnpsc`) → `301` → canonical target
- **404 verification:** `https://formzilo.in/this-page-should-not-exist-seo-audit-404` → `HTTP/2 404` with `public/404.html` (`noindex, follow`, 434 B).
- **AdSense verification preserved live:**
  - `https://formzilo.in/` contains `<meta name="google-adsense-account" content="ca-pub-7979282297356581">` exactly once; no `adsbygoogle.js`.
  - `https://formzilo.in/ads.txt` → `HTTP/2 200`, `google.com, pub-7979282297356581, DIRECT, f08c47fec0942fa0`.
- **Live `robots.txt` observation:** `https://formzilo.in/robots.txt` (`3,324` B) prepends Cloudflare Managed AI Crawl Control directives (`Content-Signal: search=yes,ai-train=no,use=reference`, disallowing AI training/agent bots such as `GPTBot`, `ClaudeBot`, `Google-Extended`, `GoogleOther`). It keeps `User-agent: *` `Allow: /` and `Sitemap: https://formzilo.in/sitemap.xml` — **`Googlebot` and `Mediapartners-Google` (AdSense) are not blocked.**
- **Bare `/ta` and `/hi` live headers (before fix):** `HTTP/2 200` with no `x-robots-tag` header (fixed locally in `public/_headers`; takes effect after PR merge & deploy).

## Cloudflare & service worker findings

- `wrangler.jsonc` uses Workers Static Assets (`"not_found_handling": "404-page"`, `"html_handling": "drop-trailing-slash"`), which correctly serves 404s with HTTP 404 status and drops trailing slashes without soft 404s.
- `public/sw.js` uses network-first navigation caching and only caches `response.ok` responses without query parameters; it does not cache 404 responses.
- `public/_headers` total rule count stays well under Cloudflare's 100-rule limit (22 rules + 2 generated pilot rules).

## Before / after summary

| Metric | Before | After |
|---|---:|---:|
| Bare `/ta` and `/hi` `X-Robots-Tag` header | absent (meta `noindex` only) | `noindex, follow` (both HTTP and meta) |
| Automated SEO indexability regression tests | 0 dedicated sitemap-wide suite | 5 tests in `src/tests/v331-seo-indexability.test.js` |
| Total Vitest tests | 510 (82 files) | 515 (83 files) |
| Prerendered routes / sitemap URLs | 591 / 119 | 591 / 119 |
| Unexpected `noindex` / unexpected `404` | 0 / 0 | 0 / 0 |

## Verification results (Node v24.21.0)

- `npm run build`: PASS (591 routes, 119 sitemap URLs)
- `npm test`: PASS (**83/83 files, 515/515 tests**)
- `npm run lint`, `npm run qa`, `npm run check:i18n`, `npm run check:links`, `npm run check:schema` (1,656 JSON-LD blocks), `npm run check:sitemap` (119 URLs), `npm run check:duplicates` (0 SEO map issues), `npm run check:placeholders` (591 routes, 0 issues), `npm audit --omit=dev` (0 vulnerabilities), `git diff --check`: all PASS
- **Headless Chromium** against `dist/` with Cloudflare `_headers` (`!` detach), `_redirects`, `drop-trailing-slash`, and `404-page`: **34/34 passed** (17 routes × desktop `1280×800` and mobile `390×844`, direct load + browser refresh, trailing-slash `307`→`200`, redirect alias `301`→`200`, genuine `404` with `noindex, follow`, bare `/ta` & `/hi` `X-Robots-Tag: noindex, follow`, zero console/hydration/page/forbidden errors).
- *Note:* `wrangler` CLI was not installed globally in this environment, so local preview used an equivalent Node HTTP server implementing Cloudflare `_headers` detach semantics, static `_redirects`, `drop-trailing-slash` `307`, and `404-page` `404` alongside the real live `https://formzilo.in` crawl.

## Google Search Console follow-up actions

1. In GSC **Pages → Excluded by 'noindex' tag** and **Not found (404)**, inspect the exact example URL reported in the notice (likely a nonexistent path, old deleted URL, or an intentionally `noindex` `/ta/*`/`/hi/*` or utility URL).
2. Confirm any affected URL is NOT in the 119 sitemap URLs above; if an external site links to a genuinely moved legacy URL, add a targeted 301 redirect in `public/_redirects`.
3. Use **URL Inspection → Test Live URL** on `/` and `/ta/compress-pdf-to-100kb` to confirm `Page is indexed` / `URL is available to Google` with `index, follow`.
4. Leave `noindex, follow` on `public/404.html`, `/ta/*` (non-pilot), `/hi/*`, and utility/alias routes.

## Remaining owner actions

- Review Cloudflare **AI Crawl Control / Managed `robots.txt`** if you ever want to adjust which AI bots are disallowed (does not currently block `Googlebot` or `Mediapartners-Google`).
- Complete existing pre-AdSense items documented in `docs/v3/34-ADSENSE-AND-I18N-MASTER-PROGRESS.md` (official exam notification evidence for 0/231 F4 rules, native Tamil/Hindi editorial review, privacy/legal sign-off, CMP configuration).
