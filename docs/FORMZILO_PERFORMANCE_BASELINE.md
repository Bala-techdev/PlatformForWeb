# FORMZILO Performance Baseline (Phase 1)

Date: 2026-12-14 (local audit run)
Scope: Homepage (`/`) mobile performance baseline capture before optimization
Site: https://formzilo.in/
Repo: Bala-techdev/PlatformForWeb (React + Vite, prerendered static shells, Cloudflare deployment)

## Measurement status (important)

- **Requested Lighthouse/PageSpeed mobile run:** not reproducible inside this container.
  - `npx lighthouse ...` (v13.8.0) could not run because **no Chrome/Chromium executable is installed** (`CHROME_PATH` not set; no system Chrome found).
  - PageSpeed Insights API request returned **HTTP 429 / quota exceeded** (`pagespeedonline.googleapis.com` daily quota = 0 for the available key context).
- Because of this, **no new Lighthouse lab numbers were fabricated** in this audit.
- The user-reported baseline is recorded below and should be replaced with a same-environment Lighthouse/PSI capture from a machine with Chrome (or PageSpeed quota) before/after Phase 2+.

## Reported baseline (user-provided)

| Metric | Value | Source |
|---|---:|---|
| Mobile Performance score | ~78 | User-reported PageSpeed/Lighthouse (mobile) |
| FCP | Not measured in-container | Pending reproducible LH/PSI run |
| LCP | Not measured in-container | Pending reproducible LH/PSI run |
| TBT | Not measured in-container | Pending reproducible LH/PSI run |
| CLS | Not measured in-container | Pending reproducible LH/PSI run |
| Speed Index | Not measured in-container | Pending reproducible LH/PSI run |

## Reproducible artifact baseline (measured locally)

### Build command (measured)
- `npm run build` completed successfully.
- Output: `Pre-rendered static HTML for 822 routes and wrote 69 indexable canonical URLs to sitemap.xml (https://formzilo.in).`

### Homepage initial network payload (from built `dist/index.html`)

| Resource | Bytes | Notes |
|---|---:|---|
| `dist/index.html` | 118,460 | Prerendered homepage shell (includes full above-the-fold + large directory/footer HTML, inline theme script, JSON-LD). |
| `/assets/index-DszsY7dy.css` | 61,556 | Single global Tailwind CSS bundle (all routes/styles). |
| `/assets/index-CfvgA2-D.js` | 492,684 | Main app entry bundle (eager root app + shared modules/data). |
| `/assets/react-vendor-_F0n4zu8.js` | 182,461 | React/react-dom/router/helmet vendor chunk. |
| **Initial JS (HTML-referenced)** | **675,145** | 1 module script + 1 modulepreload. |
| **Initial CSS (HTML-referenced)** | **61,556** | 1 stylesheet. |
| **Initial HTML + JS + CSS** | **855,161** | Excludes favicon/manifest/icons (small) and any lazy chunks loaded later. |

HTML head/network characteristics (measured):
- Module scripts referenced by homepage HTML: **1** (`/assets/index-CfvgA2-D.js`)
- Modulepreloads: **1** (`/assets/react-vendor-_F0n4zu8.js`)
- Stylesheets: **1** (`/assets/index-DszsY7dy.css`)
- Inline scripts in HTML: **5** (theme init + 4 JSON-LD blocks)
- `img` tags in prerendered homepage HTML: **0** (hero uses inline SVG)
- Inline SVG elements in prerendered homepage HTML: **82** (icons/hero/logo/menu/search etc.)
- No web fonts / no `@font-face` / no Google Fonts requests.

### Largest built JS/CSS assets (measured)

| Asset | KB (approx) | Loaded on homepage initial HTML? |
|---|---:|---|
| `heic-vendor-BZXNAhMR.js` | 1321.2 | No (route/feature-specific) |
| `pdf-AVAxhmeW.js` | 489.6 | No |
| `index-CfvgA2-D.js` | 481.1 | **Yes** |
| `pdf-vendor-Ce48wgki.js` | 429.8 | No |
| `xlsx-CbTSpprj.js` | 419.5 | No |
| `jspdf.es.min-BTljn3oh.js` | 381.7 | No |
| `dist-BnO9zoP8.js` | 291.4 | No |
| `StudentToolRoutePage-*.js` | 241.2 | No |
| `index-WyCG0gpr.js` | 208.3 | No |
| `html2canvas.esm-*.js` | 197.6 | No |
| `react-vendor-_F0n4zu8.js` | 178.2 | **Yes (modulepreload)** |
| `index.es-*.js` | 156.1 | No |
| `DocumentToolRoutePage-*.js` | 145.4 | No |
| `ToolPageLayout-*.js` | 139.8 | No |
| `StudentCalculator-*.js` | 119.0 | No |
| `verifiedRules-*.js` | 99.3 | No |
| `zip-vendor-*.js` | 95.4 | No |
| `index-DszsY7dy.css` | 60.1 | **Yes** |

Total JS+CSS assets in `dist/assets`: **6.20 MB** (all routes/chunks combined; not initial load).

### Homepage HTML content weight (measured)

- Prerendered body text: ~1,547 words / ~10,050 chars (includes nav, tool directory, footer, FAQ, etc.).
- Large prerendered sections (approx. HTML size): Quick Access (22.6 KB), All Tools & Exam Presets Directory (28.3 KB), Hero (12.1 KB), FAQ (4.5 KB).
- This is good for crawlability/SEO but increases HTML transfer/parse cost on mobile.

## What can/cannot be concluded from this baseline

Conclusive (measured):
- Initial homepage JS is dominated by `index` + `react-vendor` (~675 KB minified JS) plus 60 KB CSS and 118 KB HTML.
- Homepage has no image LCP candidate; hero is inline SVG.
- Heavy feature/vendor libraries (PDF/XLSX/HEIC/JSPDF/html2canvas) are split into non-initial chunks.
- Service worker and consent-gated ad/analytics loading exist (no ad script injected without consent).

Not conclusive (needs real Lighthouse/PSI/CrUX):
- Actual mobile Performance score, FCP/LCP/TBT/CLS/Speed Index.
- Actual LCP element under Lighthouse mobile emulation.
- Real-user field data (CrUX) for origin/page.

## Baseline capture command to run on a machine with Chrome (recommended)

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
npx lighthouse http://127.0.0.1:4173/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --form-factor=mobile --screenEmulation.mobile=true \
  --throttling-method=simulate \
  --output=json --output=html \
  --output-path=./docs/lighthouse-mobile-home
```

Record the resulting Performance score + FCP/LCP/TBT/CLS/Speed Index and the identified LCP element in this file before Phase 2 changes.
