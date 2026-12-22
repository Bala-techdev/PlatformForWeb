# Formzilo — SSG, Prerendering & Hydration Audit Report

**Audit Date:** 2026-12-22  
**Repository:** `/home/balatechdev/Projects/PlatformForWeb`  
**Scope:** Read-only architecture, `dist/` output, metadata, Open Graph, JSON-LD, hydration safety, and code-splitting audit. No source files were modified.

---

## 1. Executive Verdict

**Do NOT replace the existing Vite + React architecture.** Formzilo already implements build-time Static Site Generation (SSG / static HTML prerendering) with `hydrateRoot()` client hydration, route-level `React.lazy` code splitting, and per-route SEO/JSON-LD injection.

| Requirement | Status | Summary |
|---|---|---|
| Build-time SSG / static HTML per route (`579` routes) | **Already implemented correctly** | `vite build` + `vite build --ssr src/entry-server.jsx` + `scripts/generate-seo-shells.mjs` writes full HTML inside `<div id="root">` for all `579` routes. |
| Client-side `hydrateRoot()` & hydration safety | **Already implemented correctly** | `src/main.jsx` calls `hydrateRoot(rootEl, appTree)` when `#root` has child nodes; `hydration.test.jsx` passes with zero `#418`/`#423`/`#425` mismatches. |
| Unique `<title>`, `description`, `canonical`, `og:title/description/url` | **Already implemented correctly** | `SeoHead.jsx` + `HelmetProvider` inject unique metadata per route; `npm run qa` and `check:duplicates` verify `0` duplicates across `113` indexable URLs. |
| `og:image` `1200×630` asset | **Missing** | `SeoHead.jsx` line 60 and `index.html` line 18 use `https://formzilo.in/icon-512.png` (`512×512`). No `1200×630` image exists in `public/`. |
| `twitter:card="summary_large_image"` | **Missing** | `SeoHead.jsx` line 79 outputs `<meta name="twitter:card" content="summary" />`. |
| JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`, `Article`, `Organization`) | **Partially implemented** | Implemented on Home, Tools, Exam Kits, Calculators, and Blog posts (`1530` JSON-LD blocks). Trust pages (`/about`, `/contact`, `/privacy-policy`) emit `[]` (no `BreadcrumbList`). |
| Heavy-library lazy loading (`heic2any`, `pdf-lib`, `pdfjs`, `tesseract.js`, `xlsx`) | **Already implemented correctly** | `App.jsx` lazy-loads route pages; `dist/index.html` and route HTML files load only `/assets/index-DNIwvir_.js` (`489 KB`) initially. |

---

## 2. Core Architecture & Hydration Inspection

1. **Vite & Build Pipeline (`vite.config.js`, `package.json`):**
   - `npm run build` runs `npm run check:rules && vite build && vite build --ssr src/entry-server.jsx --outDir .ssr-tmp && node scripts/generate-seo-shells.mjs`.
   - `vite.config.js` configures manual vendor chunks (`pdf-vendor`, `zip-vendor`, `heic-vendor`, `crop-vendor`, `react-vendor`) for client builds while keeping SSR dependencies (`react-helmet-async`, `react-easy-crop`, `lucide-react`) bundled cleanly for Node SSR.
2. **SSR & Static Shell Generation (`src/entry-server.jsx`, `scripts/generate-seo-shells.mjs`):**
   - `entry-server.jsx` imports all 48 page modules synchronously (`SYNC_PAGES`) and renders each route via `renderToString` + `StaticRouter` + `HelmetProvider`.
   - `generate-seo-shells.mjs` writes `dist/index.html` and `dist/<route>/index.html` across `579` routes (`193` English + `193` `/ta/*` + `193` `/hi/*`), inlines compiled Tailwind CSS (`<= 80,000` bytes), strips fallback `<title>`/`description`/`og:*` tags, and injects Helmet output.
3. **Client Hydration (`src/main.jsx`, `src/App.jsx`):**
   - `src/main.jsx` uses `hydrateRoot(rootEl, appTree)` whenever `rootEl.hasChildNodes()` is true (falling back to `createRoot` only if `#root` is empty).
   - `ThemeContext.jsx`, `LanguageContext.jsx`, and `ConsentContext.jsx` defer browser-only `localStorage` reads to `useEffect` (with theme class applied pre-hydration in `index.html`), and `useId()` (used in `PdfMergerTool`, `PresetBuilderTool`, `PhotoBackgroundTool`, `ImageEditorPanel`, `DpiChangerTool`) hydrates cleanly under matching React 18 trees.

---

## 3. Inspection of 16 Representative Routes in `dist/`

All 16 routes below were verified directly in `dist/` HTML output:

| Route | HTML in `dist/` | Meaningful `#root` Content | Metadata (`title` / `desc` / `canonical`) | `og:image` / `twitter:card` | JSON-LD Schemas | Initial `<script type="module">` |
|---|---|---|---|---|---|---|
| `/` | Yes (`182,910 B`) | Yes | `61` / `152` chars, self-canonical | `icon-512.png` / `summary` | `WebSite`, `Organization`, `WebApplication`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/pdf-compressor` | Yes (`144,007 B`) | Yes | `48` / `148` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/resume-maker` | Yes | Yes | `45` / `143` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/custom-kb-resizer` | Yes | Yes | `48` / `142` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/ta` | Yes | Yes | `65` / `120` chars, canonical → `/` (`noindex`) | `icon-512.png` / `summary` | `WebSite`, `Organization`, `WebApplication`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/ta/tnpsc-photo-resizer` | Yes | Yes | `57` / `148` chars, canonical → `/tnpsc-photo-resizer` (`noindex`) | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage`, `HowTo` | `/assets/index-DNIwvir_.js` only |
| `/hi` | Yes | Yes | `52` / `118` chars, canonical → `/` (`noindex`) | `icon-512.png` / `summary` | `WebSite`, `Organization`, `WebApplication`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/hi/pdf-compressor` | Yes | Yes | `48` / `148` chars, canonical → `/pdf-compressor` (`noindex`) | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/tnpsc-photo-resizer` | Yes | Yes | `57` / `148` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage`, `HowTo` | `/assets/index-DNIwvir_.js` only |
| `/exam-kits/tnea` | Yes | Yes | `45` / `146` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `BreadcrumbList`, `FAQPage` | `/assets/index-DNIwvir_.js` only |
| `/age-eligibility-calculator` | Yes | Yes | `59` / `155` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `FAQPage`, `BreadcrumbList` | `/assets/index-DNIwvir_.js` only |
| `/cgpa-to-percentage-calculator` | Yes | Yes | `39` / `140` chars, self-canonical | `icon-512.png` / `summary` | `WebApplication`, `FAQPage`, `BreadcrumbList` | `/assets/index-DNIwvir_.js` only |
| `/blog/how-to-compress-aadhaar-pdf-safely` | Yes (`129,359 B`) | Yes | `58` / `146` chars, self-canonical | `icon-512.png` / `summary` | `BreadcrumbList`, `Article` | `/assets/index-DNIwvir_.js` only |
| `/privacy-policy` | Yes | Yes | `45` / `152` chars, self-canonical | `icon-512.png` / `summary` | `[]` (none) | `/assets/index-DNIwvir_.js` only |
| `/about` | Yes | Yes | `43` / `150` chars, self-canonical | `icon-512.png` / `summary` | `[]` (none) | `/assets/index-DNIwvir_.js` only |
| `/contact` | Yes | Yes | `50` / `141` chars, self-canonical | `icon-512.png` / `summary` | `[]` (none) | `/assets/index-DNIwvir_.js` only |

---

## 4. Code Splitting & Heavy Library Isolation (`dist/assets/`)

- Initial entry script: `dist/assets/index-DNIwvir_.js` (`489 KB` uncompressed).
- Heavy libraries are split into on-demand chunks loaded only when their routes are visited:
  - `heic-vendor-COof1AyF.js` (`1.3 MB`)
  - `pdf-DbAJQO4X.js` (`481 KB`)
  - `pdf-vendor-oHZSR_Lv.js` (`429 KB`)
  - `xlsx-DmfUrazE.js` (`420 KB`)
  - `jspdf.es.min-D66ugwXK.js` (`382 KB`)
  - `guides-xmb033rd.js` (`234 KB`)
  - `html2canvas.esm-B0tyYwQk.js` (`198 KB`)

---

## 5. Gaps & Safe Recommendations

1. **Missing `1200×630` `og:image` + `twitter:card="summary_large_image"`:**
   - Add a `1200×630` `public/og-image.png` asset and update `SeoHead.jsx` (`ogImage`, `twitter:card`, `og:image:width`/`height`) and `index.html`.
2. **Trust Pages `BreadcrumbList` JSON-LD (Optional):**
   - Add `BreadcrumbList` structured data to `/about`, `/contact`, `/privacy-policy`, `/terms`, and `/disclaimer` if desired.
3. **Localized `/ta` Homepage Title Length:**
   - `/ta` rendered `<title>` at `65` chars (because Tamil brand/subtitle wording is slightly longer, though `/ta` is `noindex` and canonicalizes to `/`).
4. **Unsafe to Change Without Additional Work:**
   - Do **not** switch `HomePage` in `src/App.jsx` to `React.lazy` without preloading before `hydrateRoot`, as lazy-loading the `/` entry component causes hydration suspense mismatches (`#418`/`#423`).
