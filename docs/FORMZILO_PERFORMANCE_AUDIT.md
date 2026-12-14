# FORMZILO Performance Audit (Phase 1 — No Code Changes)

Date: 2026-12-14
Target: Mobile homepage https://formzilo.in/
Stack: React 18 + Vite 6, React Router, react-helmet-async, Tailwind (existing), prerendered static HTML shells (`scripts/generate-seo-shells.mjs`), PWA service worker, Cloudflare static deploy.
Constraint: Audit only. No source changes applied.

## 1. Audit method & evidence

### Commands run (local)
- `npm run build` (passes; prerendered 822 routes, 69 indexable canonical URLs)
- `npx -y lighthouse --version` => `13.8.0` available via npx
- `npx lighthouse https://formzilo.in/ ...` **failed**: no Chrome/Chromium installed in container (`CHROME_PATH` required)
- PageSpeed Insights API call **failed**: 429 quota exceeded (no usable quota)
- Static evidence collected from `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/routes/AppRoutes.jsx`, `src/pages/HomePage.jsx`, `src/components/{Layout,Navbar,Footer,TopToolsGrid,HomeToolsDirectory,AdSlot,ConsentBanner,FormziloAssistant,SeoHead}.jsx`, `src/context/*`, `src/utils/{adScriptLoader,analytics}.js`, `public/{sw.js,manifest.webmanifest,_headers,robots.txt}`, and built `dist/index.html` + `dist/assets/*`.

### Evidence limitation
No trustworthy Lighthouse lab trace could be produced in-container (no Chrome; PSI quota blocked). Findings below are evidence-based from build artifacts + source inspection. The exact LCP element/TBT/CLS must be confirmed with a real Lighthouse run on a Chrome-capable machine (command included in baseline doc).

## 2. What is already good (preserve)

- **Route-level code splitting is in place.** `src/App.jsx` lazy-loads every page via `React.lazy()` + `Suspense`; only the current route page chunk loads.
- **Heavy feature libs are split into separate chunks.** Built assets show `heic-vendor` (1.32 MB), `pdf-vendor/pdf` (~0.9 MB total), `xlsx` (420 KB), `jspdf` (382 KB), `html2canvas` (198 KB), `zip-vendor` (95 KB) as non-initial chunks.
- **AdSense/analytics are consent-gated.** `ConsentProvider` loads scripts only after explicit consent (`loadAdSenseScriptIfConsented`, `initPrivacyAnalyticsIfConsented`); `AdSlot` renders `null` when no client configured and reserves space when enabled.
- **No third-party font/network dependency on initial render.** No Google Fonts, no `@font-face`, no external CSS/font preconnects; icons are inline SVG/lucide components.
- **Homepage contains no `<img>` LCP candidate.** Hero is inline SVG (`HeroIllustration`) with explicit `viewBox`/max width; this avoids image-fetch LCP and image CLS.
- **PWA/SW uses safe strategy.** HTML is network-first; static assets stale-while-revalidate; SW registered on `window.load` in production only.
- **SEO prerendering exists.** 822 prerendered HTML routes + canonical/hreflang/JSON-LD/meta in `dist/index.html`.
- **CSS is small for the site size.** Single 61.6 KB Tailwind CSS file.

## 3. Measured baseline (artifact-based)

| Item | Measured |
|---|---:|
| Homepage HTML (`dist/index.html`) | 118,460 bytes |
| Initial JS (`index` + `react-vendor`) | 675,145 bytes (492,684 + 182,461) |
| Initial CSS | 61,556 bytes |
| Initial HTML+JS+CSS | 855,161 bytes |
| Modulepreloads | 1 (`react-vendor`) |
| Stylesheets | 1 |
| Inline scripts | 5 (theme init + 4 JSON-LD) |
| `<img>` tags in prerendered home HTML | 0 |
| Inline SVGs in prerendered home HTML | 82 |
| Built JS+CSS total (all chunks) | ~6.20 MB |
| Homepage prerendered sections (largest) | Tools directory 28.3 KB, Quick Access 22.6 KB, Hero 12.1 KB, FAQ 4.5 KB |
| Build/prerender | passes (`npm run build`) |

## 4. Primary bottlenecks (ranked by likely mobile impact)

### B1 — Main app bundle is too large for a content/utility homepage (HIGH)
Evidence:
- `dist/assets/index-CfvgA2-D.js` = **481 KB minified** and is loaded on every page.
- It contains strings/content from many non-home feature datasets (exam-notifications, TNPSC, Bamini, resume-maker-for-freshers, blog text etc.), confirmed by string search inside the built index bundle.
- `HomePage.jsx` imports large data modules (`featureRegistry`, `exams`, `guides.json`, `calculatorGuides`, `calculators`, `documentTools`, `studentTools`) even though **some imported values are unused** (`popularExams`, `CALCULATOR_TOOLS`, `DOCUMENT_TOOLS`, `STUDENT_TOOLS`).

Why it matters on mobile:
- Large JS increases download + parse/compile/eval + hydration cost; this is a common cause of high TBT and delayed LCP/INP on mid-range phones.

### B2 — Homepage renders a very large DOM/HTML shell (HIGH)
Evidence:
- `dist/index.html` = **118 KB**; prerendered body contains nav + hero + recent block placeholder area + 15-card quick grid + full searchable directory accordions/lists + guides + FAQ + full footer link sets.
- 82 inline SVG nodes in the HTML; many repeated icon SVGs (cards/tabs/buttons/footer/mobile nav).
- `HomeToolsDirectory` renders category accordions and (when opened/searching) maps full tool lists from `FEATURE_REGISTRY` (large dataset) into DOM.

Why it matters:
- Large HTML and DOM increase parse/style/layout cost and memory on mobile; can hurt FCP/Speed Index/TBT and make INP worse.

### B3 — Hydration cost is paid for visible + non-visible UI (HIGH)
Evidence:
- `main.jsx` uses `createRoot(...).render(...)` (client-side render/hydration of prerendered markup) for the whole app.
- `Layout` always mounts `Footer`, `MobileBottomNav`, `ConsentBanner`, and lazy `FormziloAssistant` (lazy helps download, but component still mounts after idle/load in many cases).
- `HomeToolsDirectory` mounts interactive search/filter/accordion state for a long list below the fold.
- `Navbar` imports `FEATURE_REGISTRY` and builds a Tools mega-menu with category slices.

Why it matters:
- Even with prerendered HTML, React must hydrate/attach handlers; heavy component trees below the fold compete with main-thread work during load.

### B4 — Global CSS is route-agnostic and moderately large (MEDIUM)
Evidence:
- Single `index-DszsY7dy.css` (61.6 KB) loaded on all pages, includes Tailwind utilities for the whole app.
- No critical CSS extraction / route-level CSS split configured.

Why it matters:
- Render-blocking stylesheet on mobile; 60 KB is not catastrophic but contributes to FCP.

### B5 — Third-party/ad infrastructure exists but is mostly dormant (LOW, but verify)
Evidence:
- AdSense script loader and analytics loader are consent-gated; no AdSense client env set in source defaults (`ADSENSE_CLIENT` default empty).
- `AdSlot` reserves space and avoids layout shift when not configured (returns `null`).
- CSP in `public/_headers` already allowlists Google/analytics domains (harmless if unused, but indicates future third-party risk).

Why it matters:
- No current initial-load third-party penalty observed in code path; future enablement can heavily hurt mobile performance if not carefully scheduled.

### B6 — Service worker precaches core shell only (LOW)
Evidence:
- `public/sw.js` precaches `/`, `/index.html`, `/document-tools`, `/student-tools`, manifest/icons; runtime caches same-origin assets stale-while-revalidate.
- Registration happens on `load` (good).

Why it matters:
- Small risk: precache includes `/` and `/index.html` fetches during install; generally minor, but should be checked against first-visit mobile TBT/network.

## 5. Likely LCP element (hypothesis — must confirm with Lighthouse)

Most likely LCP on mobile homepage (based on prerendered HTML order/size):
1. **Hero H1/hero text block** (`h1` "Prepare Exam Photos, Signatures & PDFs..." + subtitle/CTA row) — probable LCP because there is no hero image and this is the largest above-the-fold text block.
2. **Hero card/section container** paint (less common than text).
3. On some mobile emulations, the large above-the-fold section background/SVG + heading combination may be measured as LCP; confirm in LH trace.

Not the LCP:
- No `<img>` elements on homepage.
- Below-fold sections (directory/FAQ/footer) are unlikely LCP.

## 6. Root-cause hypotheses for reported mobile score ~78

Given measured artifacts (no lab trace), the most plausible causes are:
- **TBT / main-thread cost** from parsing+executing ~675 KB initial JS and hydrating a large React tree (index bundle is 481 KB).
- **LCP/Speed Index delay** from render-blocking CSS (62 KB) + JS execution/hydration before the page feels fully ready; HTML is also large (118 KB).
- **Potential CLS risk is low** (no images, ad slot null without client, fixed icon SVGs), but must be verified by Lighthouse.
- **Unused data imports in HomePage** and large shared index bundle suggest avoidable bytes on the homepage route.

## 7. Recommended optimization plan (safe, phased)

### Phase 2 — Image optimization (low risk, but limited homepage impact)
- Homepage currently has **no raster images**. Only favicon/icon PNGs/manifest icons exist.
- Verify `icon-192.png`/`icon-512.png`/`apple-touch-icon.png` dimensions/compression; keep PNG for manifest/apple-touch compatibility but ensure they are not preloaded and are reasonably sized.
- For future/homepage images: add width/height/aspect-ratio, use WebP/AVIF where safe, lazy-load below-fold only, never lazy-load true LCP.
- **Do not** convert inline SVG hero/logo to raster unless Lighthouse proves SVG paint is the issue.

### Phase 3 — JavaScript & React optimization (highest ROI)
- Remove/avoid unused homepage imports (`popularExams`, `CALCULATOR_TOOLS`, `DOCUMENT_TOOLS`, `STUDENT_TOOLS`) and confirm tree-shaking/bundle impact.
- Split homepage-only heavy data from the main entry: move large registry/catalog datasets behind lazy-loaded below-fold components (directory/quick grid can lazy-mount when near viewport) while keeping SEO links in prerendered HTML.
- Defer non-critical UI hydration: lazy-mount `HomeToolsDirectory` (below fold), `FormziloAssistant` on interaction/idle, and consider deferring Footer/mobile extras where safe.
- Audit `index` chunk composition (Vite visualizer/rollup output) to find why large data strings land in main bundle; split by route/data.
- Keep existing route lazy-loading and tool functionality intact.

### Phase 4 — CSS/fonts/rendering
- Keep current font stack (system/Noto names, no downloads) and Tamil/Hindi support.
- Check Tailwind safelist/purge coverage (content paths already correct) and remove truly unused global CSS only with proof.
- Consider critical CSS only if measured necessary; avoid risky CSS splitting that breaks route styles.
- Ensure `prefers-reduced-motion` is respected for any animated UI (audit animated pulse/skeleton/transition usage).

### Phase 5 — Network/third-party
- No AdSense/analytics scripts load before consent (preserve). Verify no hidden third-party requests on fresh load.
- Keep `_headers` CSP/security; avoid adding preconnects for unused ad domains.
- Review SW precache list so install doesn't fetch unnecessary HTML during first-load idle.

### Phase 6 — Core Web Vitals/mobile
- Confirm actual LCP element via Lighthouse trace.
- Prioritize reducing main-thread JS (TBT) and above-the-fold render cost.
- Re-test CLS after any layout changes (ad slot/accordion/font/icon swaps).

## 8. Files inspected (evidence)

Config/build: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `public/_headers`, `public/robots.txt`, `public/manifest.webmanifest`, `public/sw.js`
App/runtime: `src/main.jsx`, `src/App.jsx`, `src/routes/AppRoutes.jsx`, `src/entry-server.jsx`, `src/pages/HomePage.jsx`
UI/layout: `src/components/Layout.jsx`, `src/components/Navbar.jsx`, `src/components/Footer.jsx`, `src/components/TopToolsGrid.jsx`, `src/components/HomeToolsDirectory.jsx`, `src/components/PortalDirectory.jsx`, `src/components/AdSlot.jsx`, `src/components/ConsentBanner.jsx`, `src/components/FormziloAssistant.jsx`, `src/components/PwaStatusBar.jsx`, `src/components/DeadlineBanner.jsx`, `src/components/MobileBottomNav.jsx`, `src/components/SeoHead.jsx`, `src/components/ui/Illustrations.jsx`
State/utils: `src/context/ConsentContext.jsx`, `src/context/LanguageContext.jsx`, `src/context/ThemeContext.jsx`, `src/utils/adScriptLoader.js`, `src/utils/analytics.js`, `src/config/siteConfig.js`
Data size hotspots: `src/data/guides.json` (241 KB), `src/data/studentToolContent.js` (134 KB), `src/data/studentTools.js` (42 KB), `src/data/translations.json` (34 KB), `src/data/exams.js` (32 KB), `src/data/calculatorGuides.js` (28 KB), `src/data/featureRegistry.js` (23 KB)
Build artifacts: `dist/index.html`, `dist/assets/*`

## 9. Acceptance gate for Phase 2

Before any code change:
- Capture a real mobile Lighthouse/PSI baseline on Chrome (same machine/profile/network mode for before/after).
- Record score + FCP/LCP/TBT/CLS/Speed Index + LCP element screenshot/trace reference.
- Then implement only the highest-ROI, low-regression fixes from Phase 3 first (JS/hydration) after user approval.
