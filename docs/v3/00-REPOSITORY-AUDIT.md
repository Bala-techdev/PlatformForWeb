# 00 · Formzilo V3 Level 0

**Decision** · Keep the current stack and approved interface. Prioritize protection of local drafts and export correctness over new destinations. This audit changes documentation only.

## Baseline and method

Local main `fa6270d` was the latest available checkout. Compared it to the active release worktree `5ffaf09` where these documents live. The entire tree difference before review was three lastmod substitutions in public/sitemap.xml. Audited a git archive of main in isolation using the existing installed modules. No remote branch or production state inferred. No tracked AGENTS.md found. Read README.md and docs/ASSISTANT_SETUP.md as leads. Historical audits and readiness labels were not used to mark a tool working.

1. Import FEATURE_REGISTRY and group distinct routes by category. Join against AppRoutes, document/student/phase3 path lists, exams, component dispatch, utility imports and test references.
2. Build in isolation. Parse each dist/**/index.html with parse5, normalizing the root, trailing slash and locale. Compare metadata, links, schema, rendered main text and sitemap. Count 404.html separately.
3. Exercise fresh routes plus selected input, download and returning-user paths. [Inventory](01-TOOL-INVENTORY.md) separates tested behaviors from implementation evidence. [Quality](05-QUALITY-BASELINE.md) records exact command scope.

## Ownership map

|Area|Evidence and implications|
|---|---|
|Runtime|package.json and package-lock.json, React 18, Router 6, Vite 6, JavaScript modules, Tailwind/PostCSS, Lucide, Helmet. One npm lock. src/App.jsx eagerly imports HomePage and splits other pages.|
|Rendering|src/routes/AppRoutes.jsx shares RouteSet under three prefixes. src/entry-server.jsx and scripts/generate-seo-shells.mjs produce static route HTML. src/main.jsx selects hydrateRoot or createRoot. components/ClientSuspense.jsx delays unresolved children. Maintain deterministic first render.|
|Catalog|src/data/featureRegistry.js combines standalone, examsMeta, documentTools, studentTools, phase3Tools, calculators and guide metadata. Routing lists are separate. Registry status is editorial. Cross-check both lists before adding a URL.|
|Localization|src/context/LanguageContext.jsx, src/data/translations.json and calculator UI copy coexist with hard-coded English page content. Preserve URL language, theme and consent restoration.|
|UI|src/styles/tokens.css and index.css, tailwind.config.js, components/ui, Layout, Navbar, Footer, MobileBottomNav, GlobalSearchModal, ToolPageLayout, ToolWorkspace, FileDropZone and DocumentToolShell. Extend the approved patterns. Flow/DataLab have their own surfaces.|
|Files|src/utils/validation.js, imageProcessor.js, workerBridge.js, workers under src, Canvas/OffscreenCanvas, HEIC and react-easy-crop. pdf-lib writes, PDF.js renders, jsPDF generates, JSZip packages. Mammoth/docx and XLSX process structured files. Tesseract.js uses worker/WASM assets. qrcode creates local output.|
|Storage|src/utils/localStorageCompat.js migrates examsnap keys. Preferences, history, profiles and drafts use localStorage. Browser cache and service worker Cache Storage have separate lifetimes. See 02 and 04.|
|Hosting|wrangler.jsonc serves dist with 404-page and drop-trailing-slash. public/_headers, _redirects and generated HTML support static hosting. .github/workflows/verify-and-deploy.yml triggers on main or manual dispatch. The observed verification job does not establish a live Pages deployment.|
|Optional services|workers/monitor has a public watchlist and scheduled checks. workers/assistant is separate from the browser pixel worker. src/config/assistantConfig.js defaults guided mode on and AI off. Optional AI sends question and context snippets. ContactPage can POST report fields if configured. No need for a file backend.|
|SEO and monetization|SeoHead, data/seoMap.js, toolSeo, documentSeo and build generator control search outputs. ConsentContext, siteConfig, analytics, adScriptLoader and AdSlot are conditional. See 03–04.|

## Preserve

Keep the browser-local engines, exam warnings, canonical gates, alias routes, guide text, FAQs, translations, approved typography and layout, app cache versioning, local search, restore safeguards and free exports. Test improvements against existing behavior. No dependency migration, mandatory accounts, server uploads or paid API dependency justified.

Continue with [workflows](02-WORKFLOW-AUDIT.md), [SEO](03-SEO-AUDIT.md), [advertising](04-ADSENSE-READINESS.md), [plan](06-MASTER-BACKLOG.md), [matrix](07-REQUIREMENTS-TRACEABILITY.md) and [status](08-IMPLEMENTATION-STATUS.md).
