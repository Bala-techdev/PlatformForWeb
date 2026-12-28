# AdSense and multilingual master progress

Updated: 2026-12-27. Audit evidence is from reports dated 2026-12-27 and should be rechecked before external submission. This handoff tracks work; it does not certify AdSense approval.

## AdSense remediation checklist

Severity labels below are the audit team's prioritization. They are not Google-issued severity ratings. Official policy requirements are identified separately from internal quality recommendations.

### P0

- [x] **P0-1 — Visible developer TODO copy.** Replaced the four visitor-facing TODO messages in the typing, Hindi typing, date-difference, and timetable content. Expanded `check:placeholders` to include noindex prerendered pages. Local verification passed; this fix is not deployed.
- [ ] **P0-2 — `www.formzilo.in` DNS failure (deferred for owner action).** Audit reported NXDOMAIN. Requires a proxied Cloudflare `www` DNS record and permanent redirect to the canonical host, then live HTTP verification. No repository or production setting was changed.

### P1

- [x] **P1-1 — Tamil pilot localization quality (code complete).** Translated the route heading/badge, instructions, controls, validation, errors, review details, sample states, FAQs, share copy, and accessibility labels using the V3.3 locale infrastructure. English functionality is preserved. Translation and hydration tests pass; rendered desktop and 390×844 mobile previews were inspected. Human native review and the owner’s indexing disposition remain pending; existing canonical/hreflang/sitemap behavior was preserved.
- [ ] **P1-2 — Official exam rule verification.** Audit baseline: 0/231 rules verified. Verify prioritized presets only against current official notices and retain source/date evidence; do not infer requirements.
- [x] **P1-3 — Privacy and consent code improvements (code complete).** Updated the privacy notice and preference UI in English, Tamil, and Hindi; added Google partner-sites and Cloudflare privacy links; clarified current browser-local processing, storage/deletion limits, hosting metadata, and disabled ad/analytics state. Ad consent signals remain denied and the local preference panel cannot load AdSense. Analytics remains disabled by configuration and requires stored consent. Owner/legal review remains pending; no legal-compliance claim is made.
- [ ] **P1-4 — Hindi route content/UI.** Audit reported mixed English/Hindi on `/hi/*`. Finish route-specific localization and review generated routes; existing noindex safeguards remain in force.
- [x] **P1-4A — Hindi shared interface localization (code complete).** Verified desktop/mobile navigation and menus, home headings and FAQs, route/category/discovery cards, search and empty state, footer/breadcrumbs, language/theme controls, shared dialog/upload/download/progress/error copy, accessibility strings, offline notices and 404 against the existing locale catalogs. Added localized homepage FAQs and switched guide-card summaries to existing locale hints. Hindi and Tamil share-key parity is retained; no individual tool content was localized in this stage.
- [x] **P1-4B — Tamil/Hindi shared hub and collection localization (code complete).** Completed shared visitor-facing copy for All Tools, Document Tools, Student Tools, Exam Kits, Exam Notifications, Official Portals, Resources, Calculators, and the Blog/Guides index. Localized headings, explanatory guidance, card descriptions, comparison/warning copy, filters, FAQs, and guide summaries. Dynamic notification, portal-scope, resource-description, and preset-category labels now use locale copy. Updated in-scope internal navigation uses language-preserving links. Individual tool interfaces and full blog articles remain out of scope. Native editorial approval remains pending.
- [x] **P1-4C1 — Custom KB Resizer, Batch Image Resizer, and DPI Changer (three assigned routes complete).** Fully localized their Tamil/Hindi page content, diagrams, tables, FAQs, shared controls, dynamic errors/results, related links, and structured page content. The wider original P1-4C1 route family remains open: no independent Image Compressor route/component was found (compression is integrated into Custom KB Resizer); exam-specific Photo Resizer preset pages are covered by P1-4C2, including the destination of `/tnpsc-photo-resizer-20kb`. `/resize-photo-20kb` and `/resize-photo-50kb` resolve to the localized Custom KB Resizer.
- [x] **P1-4C3 — Remaining image and signature tools (code complete).** Tamil and Hindi are complete for seven tool families across nine registered routes. Native editorial review and visual browser checks remain pending.
- [ ] **P1-5 — Local E2E and performance evidence.** Run the scoped Playwright and Lighthouse checks from the audit on supported Node 22+ after implementation is ready. Earlier audit environment results are not current verification.
- [ ] **P1-6 — Ad consent and activation readiness.** Before serving personalized ads in EEA/UK/Switzerland, use a Google-certified CMP supporting the applicable TCF version. The custom banner is not such a CMP. Keep publisher ID, verification tag, and ad activation unset until account setup and consent architecture are ready.

### P2

- [x] **P2-1 — Differentiate near-duplicate exam page pairs (code complete; internal recommendation).** Kept both route pairs and their current indexing/canonical behavior. Added distinct application-review sections, conditional examples, troubleshooting, FAQs, and relevant internal links. See evidence below.
- [x] **P2-2 — Reduce `/all-tools` raw HTML size (implemented and measured).** Internal performance recommendation, not a Google requirement. Preserved each of the 171 resource cards and its single crawlable destination; moved the visible “Open Tool” CTA into its card's existing anchor to remove one duplicate same-destination anchor per card. Evidence and verification are below.
- [ ] **P2-3 — Contact route.** Consider domain email routing or a working form; requires owner/Cloudflare setup if routing is chosen.
- [x] **P2-4 — Repository `robots.txt` review complete; Cloudflare owner verification pending.** Source and generated files allow public crawling and declare the canonical sitemap. The live endpoint could not be fetched from this environment; Cloudflare-managed directives still require owner dashboard verification (evidence below).
- [x] **P2-5 — Repository security-header hygiene reviewed; one CSP permission removed.** Removed Plausible from `script-src` because source uses it only as a consent-gated `fetch()` endpoint; retained it in `connect-src`. Existing HSTS scope stays unchanged; confirm live edge headers and all intended subdomains before any HSTS expansion (owner action).

### P3

- [ ] **P3-1 — Calculator date edge cases.** Review UTC-versus-local date handling and zero attendance target.
- [ ] **P3-2 — Selective blog FAQ structured data.** Add only where visible page content supports it.
- [ ] **P3-3 — Publisher context.** Add factual location context without implying unverified corporate registration.

### P2-1 evidence and remaining scope

- The audit pairs were `/exam-kits/ssc-chsl` ↔ `/exam-kits/ssc-gd` and `/exam-kits/rrb-group-d` ↔ `/rrb-photo-resizer`. CHSL guidance now centers on its own active notice, OTR/profile consistency, post and skill-test fields; GD guidance centers on its distinct application, portal choices, certificate claims, and live capture. Group D guidance is tied to the active Level 1 CEN; NTPC guidance distinguishes the selected CEN/post group and its own application checklist. The new examples use conditional notice-reading steps and introduce no numeric requirements or eligibility conclusions.
- Both pages in each pair gained distinct practical checklists, troubleshooting guidance, and two FAQs. Internal links now point to relevant notices/official portals and supporting tools. Existing shared editor behavior and F4 manual safe mode were not changed.
- Similarity evidence: the existing AdSense Content Audit recorded `0.322`/`0.303` five-word-shingle similarity and `0.561`/`0.567` word overlap. Since that audit snapshot, the pre-edit generated site had already changed. Recomputed with the same visible-main-text extraction and five-word-shingle Jaccard on the current pre-edit build, the pairs measured `0.2809`/`0.2601` shingle and `0.5426`/`0.5449` unique-word Jaccard. After edits they measure `0.2141`/`0.1959` shingle and `0.5206`/`0.5298` unique-word Jaccard. Using `check:duplicates`'s editorial-only comparison source, shingle similarity changed `0.1438 → 0.0861` and `0.1556 → 0.0927`. The pairs are more distinct under both local comparisons; the historic audit figures are retained as historical evidence, not presented as the current pre-edit baseline.
- Verification on Node v24.21.0: 3 focused P2-1 content tests passed; production build passed with 591 prerendered routes; `check:duplicates` passed across 118 indexable English routes with 0 duplicate titles/descriptions/H1s, 0 shingle pairs ≥70%, 0 exam-name-only pairs ≥70%, and 0 SEO-map issues; `check:sitemap` passed with 119 indexable, non-redirected, self-canonical URLs; `git diff --check` passed.

### P2-2 evidence and verification

- The audit cited 479,366 bytes of raw `/all-tools` HTML. Before this change, the local v24.21.0 build measured EN 480,483 raw / 30,144 gzip bytes, TA 550,219 / 26,974, and HI 520,035 / 26,278. The three pages each had 3,083 elements, 470 anchors (468 internal), 362 SVGs, and two JSON-LD blocks.
- After the change, generated HTML measured EN 474,154 raw / 29,377 gzip bytes, TA 543,377 / 26,220, and HI 513,193 / 25,558. Each has 2,912 elements (171 fewer), 299 anchors (171 fewer, all duplicate card destinations), 297 internal anchors, 362 SVGs, and the same two schemas. Raw reductions are 6,329 / 6,842 / 6,842 bytes; gzip reductions are 767 / 754 / 720 bytes. Each locale still renders all 171 registry cards. Repeated card classes and favorite/CTA SVGs are required visible UI; no excess inline data or redundant structured data was found, so these were retained.
- The focused static rendering test passed for EN/TA/HI, asserting one localized crawlable link per registry card. Hydration test passed for all 9 covered routes, including all three `/all-tools` variants. Production build passed and prerendered 591 routes; `check:sitemap` passed with 119 URLs; `check:i18n` and `git diff --check` passed.
- Follow-up root causes and fixes: `translateContent` translated structural `featuredGuides.to` paths into localized display titles, creating broken relative links on Batch Resizer/DPI Changer in English, Tamil, and Hindi. Structural destination fields now bypass copy translation. `DiscoveryLink` also stripped explicit `/ta/...` and `/hi/...` destinations through `withLangPrefix`; explicit locale targets now remain intact, restoring discovery of the indexable Tamil pilot from English content. `buildDocumentToolJsonLd` previously hardcoded English `Home` and `Document Tools` breadcrumb labels/URLs; the Tamil pilot now supplies its visible Tamil labels and `/ta` parent paths. FAQPage remains present and its visible Tamil questions/answers are unchanged.
- Verification after those fixes on Node v24.21.0: production build passed (591 routes); `check:links` passed with 0 broken links, redirecting links, redirect chains, orphans, pages beyond 3 clicks, and sitemap issues; `check:schema` passed across 1,656 JSON-LD blocks; `check:sitemap` passed (119 URLs); `check:i18n` passed; 6 focused link/schema/All Tools tests and 9 hydration tests passed; `git diff --check` passed. Canonical, hreflang, indexing, F4, privacy, and advertising settings were not changed.

### P2-4 robots and crawler access

- `public/robots.txt` contains only `User-agent: *`, `Allow: /`, and `Sitemap: https://formzilo.in/sitemap.xml`. Generated `dist/robots.txt` matches byte-for-byte. There are no repository `Disallow` directives, crawler-specific overrides, private-route allowances, or asset restrictions. Googlebot, Googlebot-Image, Mediapartners-Google, AdsBot-Google, Google-InspectionTool, and Bingbot therefore inherit the wildcard allow rule. Sitemap URL and host are correct.
- The 2026-12-27 technical audit observed Cloudflare Managed Content prepended with named AI crawler blocks (including Google-Extended, GoogleOther, Google-CloudVertexBot, Google-Agent, ClaudeBot, and GPTBot). The audit reported Googlebot and Mediapartners-Google remained allowed under the wildcard group; none of the six requested crawler names was listed in the managed block set. Intentional AI crawler restrictions are preserved.
- A live fetch was attempted via the web reader and `curl`; the reader could not access the URL and the worktree environment returned `Could not resolve host: formzilo.in`. Current production/Cloudflare content is therefore not independently verified in this session. No repository robots change was needed. Verification: focused robots policy test passed (2 tests); production build retained 591 routes and 119 sitemap entries; `check:sitemap` and `git diff --check` passed.

### P2-5 security header hygiene

- `public/_headers` and generated `dist/_headers` were inspected. The only safe, confirmed repository reduction was `https://plausible.io` in `script-src`: application code sends a consent-gated `fetch()` to Plausible and does not load a Plausible script. Its `connect-src` permission remains. Advertising/CMP origins, Cloudflare Insights origins, `unsafe-inline`, `wasm-unsafe-eval`, `worker-src blob:`, `data:`/`blob:` image support, and same-origin camera permission remain for existing/future compatibility. No CSP directive is duplicated.
- HSTS has one `Strict-Transport-Security: max-age=31536000` directive, without `includeSubDomains` or `preload`. X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy are present once. Service worker uses `no-cache, no-store, must-revalidate`; immutable caching is limited to versioned/static asset and sample/font paths. Generated headers preserve these settings and append only the route-specific Tamil pilot `X-Robots-Tag` override. `wrangler.jsonc` only configures static assets and does not duplicate headers.
- Verification on Node v24.21.0: production build passed (591 routes); targeted security, OCR/PWA and hydration tests passed (23 tests); `check:sitemap` passed (119 URLs); generated CSP matches source with unique directives and service-worker cache rule; `git diff --check` passed. Wrangler is not installed in the existing worktree, so no dry-run was available. No live Cloudflare header verification was possible here.
- No routes were consolidated, redirected, removed, or noindexed. Added wording still defers to each active official CEN/notice; external rule verification, deadlines, fees, eligibility, and upload specifications remain outside this code correction.

Official policy anchors from the audit include Google's publisher-content and site-readiness policies, privacy disclosure requirements, and EU User Consent Policy. Word-count, traffic, page-count, diagnostic scores, duplicate thresholds, and the roadmap severity labels are internal assessments, not stated Google approval thresholds. Recheck all policy details against current official documentation before ad activation.

## Multilingual stages

- [x] **Stage 0 / Batch 0:** Locale foundations, lazy namespaces, language routing/preference, SSR preload, interpolation/plurals, locale helpers, English fallback, and focused translation checks.
- [x] **Stage 1 / Batch 1:** Shared navigation, footer, search, homepage controls, common dialogs, file flows, validation/errors, consent, and privacy UI.
- [ ] **Batch 2:** Remaining shared-tool UI coverage and native review.
- [ ] **Batch 3:** High-traffic pilot tools.
- [ ] **Batch 4:** Image tools, exam kits, and checklist.
- [ ] **Batch 5:** Calculators and student hub.
- [ ] **Batch 6:** Trust, legal, and hub pages.
- [ ] **Batch 7:** Flow, DataLab, and utilities.
- [ ] **Batch 8:** Selected blog guides.
- **Safeguards:** Tamil and Hindi copy needs native editorial review. Preserve canonical/hreflang/noindex behavior, the existing Tamil pilot decision, F4 manual safe mode, and the 0/231 official exam-rule status until evidence is recorded. No localized indexing expansion is planned.

## Completed and pending verification

- Existing V3.3 Batch 0/1 implementation and glossary are recorded in `33-MULTILINGUAL-PROGRESS.md` and `33-TRANSLATION-GLOSSARY.md`; preserve all working-tree changes.
- P0-1 verification: production build passed; affected and focused tests passed (8/8 across 2 files); `check:placeholders` passed across 591 generated HTML routes including noindex pages; all 12 existing English/Tamil/Hindi variants of the four affected routes were inspected for visible TODO markers and none were found; `git diff --check` passed. The build still reports the baseline 591 routes and 119 sitemap URLs. Existing working-tree sitemap changes were preserved; this task introduced no route/indexing change.
- P1-1 verification: production build passed on Node v24.21.0; targeted Tamil pilot content, SEO rendering, and hydration tests passed. `check:i18n`, `check:placeholders`, and `git diff --check` passed. Generated target HTML contains Tamil localized content and review markers with no unexpected English author/review fallback or SSR error. Preview was inspected at desktop and 390×844 mobile size. Scripted Playwright could not run because `@playwright/test` is not installed and registry access is unavailable (`EAI_AGAIN`). The build and generated sitemap remain at 591 prerendered routes and 119 sitemap URLs; no localized indexing behavior was changed.
- P1-3 verification: production build passed; 14 focused privacy, consent, advertising, and translation tests passed; `check:i18n` and `git diff --check` passed. English, Tamil, and Hindi privacy-policy HTML prerendered with their localized disclosure text and no SSR error. The build retained 591 prerendered routes and 119 sitemap URLs. Ad signals remained denied even for local ads acceptance; no AdSense script mounted. Analytics remains gated by consent and the false-by-default config. No full regression suite was run.
- P1-4A verification: production build passed; 7 focused shared-locale/route tests and Hindi plus Tamil SSR hydration tests passed; `check:i18n` and `git diff --check` passed. Browser preview confirmed direct `/hi/`, Hindi-to-Tamil language switching, Tamil after refresh, translated mobile menus/tabs/search suggestions/empty state, and no horizontal overflow at a 390px viewport. All 171 registry route titles and hints have Hindi and Tamil entries. The generated build retained 591 routes and 119 sitemap URLs. No Playwright dependency was installed; full cross-browser and additional breakpoint checks remain unverified.
- P1-4B final verification: Node v24.21.0; production build passed and generated 591 routes with 119 sitemap URLs; `check:i18n` passed; 37 targeted P1-4A/P1-4B rendering and hydration tests passed; `git diff --check` passed. Generated Tamil and Hindi HTML was checked across eight affected hub/index routes; sampled shared guidance and data-driven copy had no English fallback. The local preview server could not bind (`listen EPERM`), and browser policy blocked direct local-file inspection, so fresh desktop/mobile visual checks for this pass remain unverified. Earlier Document Tools preview evidence is retained. No indexing, F4, ads, or analytics settings changed. Node 22 parity remains unavailable.
- Environment note: this workspace has Node v24.21.0 and no Node 22 runtime. Verification was therefore performed with the available Node 24 runtime; Node 22 parity remains unverified and does not block the code work.
- Audit baseline: 591 prerendered routes and 119 sitemap URLs. Do not expand indexing.
- Advertising and analytics remain disabled. Existing PDF worker dependency repair is already resolved; do not repeat it.
- P1-3 official policy check (2026-12-27): Google's [required privacy-policy content](https://support.google.com/adsense/answer/1348695?hl=en) calls for disclosures about third-party advertising cookies, prior visits, and an opt-out link. Google's [publisher CMP requirements](https://support.google.com/adsense/answer/13554116?hl=en) require a Google-certified TCF CMP for personalized ads in the EEA, UK, and Switzerland. Google's [TCF transition notice](https://support.google.com/adsense/answer/16942036?hl=en) names v2.3 as required by 2026-03-01; its newer [European regulations message guidance](https://support.google.com/adsense/answer/10961068?hl=en) says Google messages support v2.4. Owner must confirm the applicable live CMP/version in AdSense before any ad integration. Google's [partner-sites data-use disclosure](https://policies.google.com/technologies/partner-sites) is linked from the policy page. These sources do not establish legal compliance for Formzilo.

## Manual Owner Actions

- **P0-2 — DNS/redirect:** Configure and verify the proxied `www` record and canonical 301 in Cloudflare.
- **P1-1 — editorial approval and indexing disposition:** Have a qualified native Tamil editor review the pilot route and generated metadata/content. Keep both source review markers until approval. The owner then decides whether the route remains indexable or becomes noindex and leaves the sitemap. No decision has been made in this work.
- **P1-3 — privacy/legal approval:** Review localized privacy/consent wording and confirm hosting log settings and retention with the account owner before treating the policy as final. This code change is not legal approval.
- **Other Tamil/Hindi editorial review:** Native speakers must review localized copy before it is represented as approved. No official or human verification is claimed by this implementation.
- **P1-2 — authenticated official evidence if needed:** Supply access or official notification PDFs if the prioritized exam requirements are not publicly accessible; never infer missing requirements.
- **P1-6 — AdSense/account access:** Account setup, publisher identity, Google-certified CMP configuration, site verification, and any ad activation require owner account access and explicit authorization. Ads and analytics remain disabled.
- **P2-3 — contact email:** Cloudflare Email Routing and a destination inbox require owner configuration.
- **P2-4 — crawl policy:** In Cloudflare dashboard, review current Managed Content and verify that the six intended crawler identities remain allowed; confirm live `https://formzilo.in/robots.txt` and crawler behavior in the owner's Search Console. Repository configuration has no blocking directives.
- **P2-5 — HSTS/edge verification:** Verify current Cloudflare-delivered security headers and confirm every intended subdomain supports HTTPS before considering `includeSubDomains` or preload. Repository HSTS remains `max-age=31536000` only.
- **Release authorization:** Any production deployment or external setting change remains an owner action.

## External and human requirements

- **Cloudflare/owner:** P0-2 DNS and redirect; P2-3 email routing if selected; P2-4 current Managed Content/live crawler verification; P2-5 live security-header review and HSTS decision after subdomain readiness. No DNS, dashboard, or production setting changes are part of this repository task.
- **Human editorial:** Native Tamil review for the indexable pilot and native Tamil/Hindi review of localized copy. Do not remove human-review markers or claim approval without that review.
- **Official source verification:** Exam rule claims require current official source documents and dated evidence.
- **Ad account:** CMP selection, publisher identity, site verification, and ad activation depend on the owner's AdSense account and intended regions.
- **P1-3 — policy approval and operational facts:** Owner/legal reviewer must approve privacy wording and confirm actual Cloudflare log configuration/retention before representing it as final. No fixed log-retention period is claimed by code.

## V3.3.1 Stage 1 — Final Pre-AdSense Editorial Quality, Accuracy and Trust Remediation

Worktree: `/home/balatechdev/Projects/PlatformForWeb-v3-3-1` on branch `fix/v331-adsense-final-quality`, created from `origin/main` (`8bfcf5d818cfc4145d0117744173a85932f84aee`). All prior worktrees and checkpoints were preserved untouched.

### Completed changes
- **A. Tamil pilot editorial cleanup (`/ta/compress-pdf-to-100kb`):** Refined Tamil phrasing for natural readability by Tamil Nadu students; replaced the public translation-pending notice with the approved visitor guidance wording (`விண்ணப்பிக்கும் இணையதளத்தில் அனுமதிக்கப்பட்ட கோப்பு அளவைச் சரிபார்க்கவும். ...`); retained the internal `// TODO(human-review)` source marker until actual native sign-off; added clickable localized link support `{ to, label }` in `PageContentSections.jsx` so comparison table entries link directly to `/ta/compress-pdf-to-50kb` and `/ta/pdf-compressor` instead of displaying raw paths; clarified `Strong` vs `Light` compression modes and that reaching 100 KB depends on the source document, scan quality, and page count; preserved QR, readability, privacy, canonical, hreflang, sitemap, and `index, follow` signals.
- **B. Typing test content accuracy:** Removed `"placeholder"` wording from `typingPassages.js`, `TypingTestTool.jsx`, and `studentToolContent.js`; explicitly distinguished optional user-configurable practice settings and illustrative calculations from official recruitment benchmarks in `typing-test.js` and `hindi-typing-test.js`. Typing engine behavior unchanged.
- **C. Exam guidance & trust review:** Scanned priority exam datasets/guides (TNPSC, SSC, UPSC, IBPS, RRB, NEET, JEE) for unsupported guarantees or conflicting specifications — 0 unsupported `100% accepted` / `guaranteed` / hardcoded-spec claims found. No primary official PDFs were archived in this session, so `verifiedRules.json` remains strictly in F4 manual safe mode (`0/231` verified).
- **D. Privacy & trust disclosures:** Aligned with Google AdSense Help Center required-content guidance (`1348695`). Added working links for the Google Privacy Policy (`https://policies.google.com/privacy`) and Digital Advertising Alliance opt-out choices (`https://optout.aboutads.info/`) alongside existing partner-sites, Google Ads Settings, and Cloudflare privacy links across English, Tamil, and Hindi. Updated `Last updated` on `/privacy-policy` to `2026-12-28`. Advertising, analytics, and ad consent signals remain disabled/denied; no CMP, ad scripts, or publisher IDs added.
- **E. Changelog & trust content:** Replaced the thin placeholder changelog with dated, visitor-facing release notes grounded strictly in verified `origin/main` Git merges (`2026-12-28`, `2026-12-27`, `2026-12-26`, `2026-12-23`). Preserved `noindex`, removed internal jargon, and preserved working Gmail contact routing.
- **Tests:** Updated `phase5-tamil-pilot.test.jsx`, `v3-1-seo-content.test.jsx`, and `p1-3-privacy-disclosure.test.jsx` to match the updated disclosures and clickable links; added `src/tests/v3-3-1-editorial-quality.test.jsx` (5 focused regression tests).

### Verification (Node v24.21.0, `npm ci`)
- `npm run build` / `check:rules`: PASS (591 prerendered routes, 119 sitemap URLs, 0/231 verified rules)
- `npm test`: PASS (**82/82 test files, 506/506 tests**)
- `npm run lint` (`check:rules` + `check:content`): PASS (0 errors)
- `npm run qa`: PASS (all 10 QA crawl checks, 0 issues across 119 indexable URLs)
- `npm run check:i18n`, `check:links` (0 broken/redirect/chain/orphan/>3 clicks), `check:schema` (1,656 JSON-LD blocks), `check:sitemap` (119 URLs), `check:duplicates` (0 duplicates, 0 shingles ≥70%, 0 SEO map issues), `check:placeholders` (591 routes, 0 issues), `check:parity` (171 registered, 26 exceptions, 591 HTML routes): all PASS
- `npm audit --omit=dev`: 0 vulnerabilities
- `git diff --check`: PASS
- Generated HTML inspection: 0 issues across `/ta/compress-pdf-to-100kb`, `/typing-test`, `/hindi-typing-test`, `/privacy-policy`, `/ta/privacy-policy`, `/hi/privacy-policy`, and `/changelog`.

### Evidence-needed list for P1-2 official exam rule verification (0/231)
Primary official notification PDFs (with publication date, active cycle, relevant page numbers, and SHA-256 hash) are needed before marking any rule verified:
1. TNPSC (OTR & Group IV active notification PDF from `tnpsc.gov.in`)
2. SSC (CGL, CHSL, GD active notification PDFs from `ssc.gov.in`)
3. UPSC (CSE/OTR active notification PDF from `upsc.gov.in`)
4. IBPS (PO & Clerk active notification PDFs from `ibps.in`)
5. RRB (NTPC & Group D active CEN PDFs from official RRB portals)
6. NTA (NEET UG & JEE Main active information bulletins from `nta.ac.in` / `exams.nta.ac.in`)

## V3.3.1 Stage 2 — Final Technical Cleanup, Performance and Browser Verification

Status: completed locally on branch `fix/v331-adsense-final-quality` (uncommitted; no push, merge, deploy, or ad activation). All Stage 1 edits preserved.

### Changes implemented
- **Security & CSP (`public/_headers`, `src/tests/level24-production-hardening.test.jsx`):** Verified zero runtime references to `cdn.jsdelivr.net` (Tesseract.js v7 worker, WASM core, and `eng`/`tam`/`hin` traineddata are 100% self-hosted via `scripts/ocr-assets.mjs`). Removed `https://cdn.jsdelivr.net` from `connect-src` and added a regression assertion verifying it stays absent. Preserved `wasm-unsafe-eval`, `worker-src 'self' blob:`, `data:`, `blob:`, `camera=(self)`, `plausible.io` in `connect-src`, and existing ad/CMP origins while ads/analytics stay disabled.
- **Performance (`src/styles/controls.css`, `src/components/ui/index.jsx`, `src/components/Layout.jsx`, `src/components/MobileBottomNav.jsx`, `src/locales/runtime.js`):** Extracted shared `.fz-tool*` and `.fz-badge*` CSS classes for `ToolCard` (171 cards per `/all-tools` page) without changing DOM semantics, crawler links, SSR, or hydration. Switched `featureRegistry.js` dynamic imports to static (preserving idle deferral in `Layout.jsx`) and returned statically imported `english` from `legacy.en` in `runtime.js` (keeping `ta`/`hi` lazy-loaded), removing client mixed-import warnings for both modules (3 SSR-bundle warnings remain for lazy PDF modules: `pdfJsLoader.js`, `pdfProcessor.js`, `pdfCompressorEngine.js`). Updated `src/tests/p2-2-all-tools-links.test.jsx` to match exact class token `fz-tool` instead of substring `fz-tool`.
- **Sitemap build stability (`scripts/generate-seo-shells.mjs`):** Ordinary builds now always write `dist/sitemap.xml` and `dist/robots.txt`, and only overwrite tracked `public/sitemap.xml` / `public/robots.txt` when `UPDATE_PUBLIC_SITEMAP=1` is set or the file is missing. Verified `git diff public/sitemap.xml` stayed unchanged (68 lines from Stage 1) across rebuild.
- **Hydration bug discovered & fixed (`src/entry-server.jsx`, `src/tests/hydration.test.jsx`):** Real headless Chromium caught React hydration crashes (`#425`, `#418`×4, `#422`) across non-directory Tamil and Hindi PDF routes (e.g., `/hi/pdf-compressor`, `/ta/pdf-compressor`, `/hi/pdf-merger`, `/ta/image-to-pdf`, `/hi/word-to-pdf`, `/hi/pdf-to-word`, `/hi/watermark-pdf`, `/hi/unlock-pdf`, `/hi/compress-pdf-to-50kb`, `/hi/compress-pdf-to-100kb`). Root cause: `entry-server.jsx` rendered `<LanguageProvider initialLanguage={initialLang}>` with default `directory={true}`, merging `home.json` over `catalog.json` during SSR while CSR used `isDirectory(location.pathname)` (`false`). Where `home.json` and `catalog.json` differed (e.g., `"How we verify rules"` in Hindi/Tamil), hydration failed and fell back to client rendering. Fixed by passing `directory={isDirectory(urlPath)}` in `entry-server.jsx`, and expanded `src/tests/hydration.test.jsx` to call `prepare(...)` matching `src/main.jsx` and cover `/hi/pdf-compressor`, `/ta/pdf-compressor`, `/hi/pdf-merger`, and `/ta/image-to-pdf`.

### `/all-tools` HTML size measurements (before → after)
- `dist/all-tools/index.html`: raw `480,397 → 339,762 B` (−140,635 B, −29.3%), gzip `29,744 → 27,528 B`, brotli `21,132 → 20,527 B`
- `dist/ta/all-tools/index.html`: raw `552,965 → 412,330 B` (−140,635 B, −25.4%), gzip `27,916 → 26,006 B`, brotli `18,328 → 17,869 B`
- `dist/hi/all-tools/index.html`: raw `522,573 → 381,938 B` (−140,635 B, −26.9%), gzip `27,087 → 24,900 B`, brotli `17,673 → 17,172 B`

### Dependency audit
- `npm audit --omit=dev`: **0 vulnerabilities**.
- `npm audit`: **5 dev-only advisories** (1 moderate `@vitest/mocker`, 2 high `jsdom`/`parse5`, 2 critical `tinypool`/`vitest`). All require semver-major upgrades (`vitest@5.1.2`, `jsdom@31.3.0`); no `--force` or major migrations run. Exposure is dev/test-time only and excluded from `dist/`.

### Real Chromium verification (headless Chromium against `dist/` with real CSP from `dist/_headers`)
- **Route matrix:** **58/58** checks passed (29 routes × desktop `1280×800` & mobile `390×844`, including EN/TA/HI home & all-tools, English/Tamil/Hindi PDF tools, TNPSC/SSC exam kits, custom KB resizer, PDF merger, OCR, spreadsheet, typing test, privacy, contact, blog). Zero console errors, zero hydration warnings, zero page errors, zero horizontal overflow, zero error boundaries, zero failed local assets, zero forbidden ad/analytics/jsDelivr/cloudflareinsights requests.
- **Interactive workflows (8/8 passed):**
  - Language switch & persistence: `/` → `/ta` (`localStorage` persisted, reload redirected to `/ta`) → `/hi` (`document.documentElement.lang` updated).
  - Consent & keyboard: Tab focused `<a>`; `Manage` → `Essential Only` saved `analytics: false, ads: false`.
  - Tamil 100 KB pilot: new visitor guidance visible, old pending notice absent, clickable `/ta/compress-pdf-to-50kb` and `/ta/pdf-compressor` links present.
  - Tamil PDF compression download: `sample-kyc-2page-compressed.pdf` (`101,570 B`).
  - PDF merger download: `formzilo-merged.pdf` (`551,362 B`).
  - Image resizer (`/custom-kb-resizer`) download: `formzilo-photo-413x531.jpg` (`50,008 B`).
  - Typing test live stats: passed (`Gross WPM` and `Accuracy` rendered live).
  - Spreadsheet (`/text-to-excel`) parse & `.xlsx` download: 9 editable grid cells populated, `formzilo-cleaned-data.xlsx` (`16,339 B`).
  - OCR (`/image-to-text`): auto-ran locally, extracted `448` chars (`100%`), loaded 6 self-hosted `/assets` & `/ocr/v7-1/*` assets, 0 external requests, 0 CSP errors.

### Verification suite (Node v24.21.0, `npm ci`)
- `npm run build`: PASS (`591` prerendered routes, `119` canonical sitemap URLs, `0/231` verified rules; `public/sitemap.xml` diff unchanged).
- `npm test`: `81/82` files (`507/510` tests) passed on full run; fixed exact-token class matcher in `src/tests/p2-2-all-tools-links.test.jsx`, then re-ran `p2-2-all-tools-links.test.jsx` (`3/3` PASS → **82/82 files, 510/510 tests** across both runs; full single-command rerun not repeated after the test-only edit).
- `npm run lint`, `npm run qa`, `npm run check:i18n`, `npm run check:links`, `npm run check:schema` (`1,656` JSON-LD blocks), `npm run check:sitemap` (`119` URLs), `npm run check:duplicates`, `npm run check:placeholders`, `npm audit --omit=dev` (`0` vulnerabilities), `git diff --check`: all PASS.

### Remaining genuine blockers & AdSense readiness concerns
- **F4 exam verification (`0/231` verified):** No active primary official PDFs archived with source URL, cycle, page numbers, and SHA-256 hash; manual safe mode remains active.
- **Native editorial review:** Tamil and Hindi translations (including `/ta/compress-pdf-to-100kb`) still await genuine human native-speaker sign-off (`// TODO(human-review)` retained).
- **Duplicate/divergent locale keys across namespaces:** `common.json`, `catalog.json`, and `home.json` still contain several divergent translations for the same keys in `ta` and `hi` (e.g., `"How we verify rules"`, `"Merge PDFs"`, `"Compress PDF"`, `"All tools"`, `"Clear"`). SSR/CSR hydration now matches everywhere via `directory={isDirectory(urlPath)}`, but unifying shared-key wording would prevent subtle copy shifts when navigating client-side between `/` and tool pages.
- **Owner/AdSense prerequisites:** Legal/owner approval of privacy policy text, actual Cloudflare log retention facts, CMP selection, publisher identity/ads.txt/verification, and separate decision before enabling ads or analytics.
- **Dev dependency advisories:** 5 dev-only advisories (`vitest`/`tinypool`/`@vitest/mocker`/`jsdom`/`parse5`) remain until a planned major test-tooling upgrade.

## V3.3.1 Stage 3 — Final Release Verification and GitHub Preparation

Status: verified locally on branch `fix/v331-adsense-final-quality` against `origin/main` (`8bfcf5d818cfc4145d0117744173a85932f84aee`). Uncommitted; no push, merge, deploy, or AdSense application performed. All Stage 1 and Stage 2 changes preserved.

### Changes completed
- **Code & security review:** Reviewed full `git diff origin/main` across all modified and untracked files. Confirmed zero accidental deletions, zero weakened regression tests, zero secrets/credentials/env files, zero stray generated artifacts, and privacy copy consistent with browser-local processing and disabled ads/analytics.
- **Locale consistency (`src/locales/{ta,hi}/{common,catalog,home}.json`):** Aligned 28 divergent shared keys (17 in Tamil across `common`/`catalog`/`home`, 11 in Hindi across `catalog`/`home`), bringing divergent shared keys across `en`/`ta`/`hi` to **0**. Used majority repo terminology (`PDF-ஐச் சுருக்கு`, `PDF-களை இணை`, `அனைத்துக் கருவிகள்`, `PDF संपीड़ित करें`, `PDF जोड़ें`, `விதிகளை எப்படிச் சரிபார்க்கிறோம்`, `हम नियम कैसे जाँचते हैं`) and kept `Clear` vs `Remove` distinct. All `// TODO(human-review)` markers preserved; no native approval claimed.
- **Sitemap & build stability:** Verified all 8 changed `lastmod` values in `public/sitemap.xml` are genuine Git commit dates (`git log -1 --format=%cs`) from `origin/main` commits (`ab0395d`, `d14ba27`, `ddd1d80`). Confirmed ordinary `npm run build` left `public/sitemap.xml` and `public/robots.txt` byte-for-byte unchanged (SHA-256 identical) and matching `dist/sitemap.xml` and `dist/robots.txt` identically.

### Final clean single-run verification (Node v24.21.0)
- `npm run build`: **PASS** (`591` prerendered routes, `119` indexable canonical sitemap URLs, `0/231` verified rules; `public/sitemap.xml` and `public/robots.txt` unchanged).
- `npm test`: **PASS — 82/82 test files, 510/510 tests** in one clean run (25.73s).
- `npm run lint`: **PASS** (591 pre-rendered HTML files, 0 errors).
- `npm run qa`: **PASS** (all QA crawl checks passed).
- `npm run check:i18n`, `npm run check:links`, `npm run check:schema` (`1,656` JSON-LD blocks), `npm run check:sitemap` (`119` URLs), `npm run check:duplicates` (0 SEO map issues), `npm run check:placeholders` (591 routes, 0 issues), `npm audit --omit=dev` (`0` vulnerabilities), `git diff --check`: **all PASS**.
- Prior Stage 2 real Chromium verification remains valid (`58/58` desktop/mobile route checks, all interactive workflows including PDF compress/merge, image resizer, `.xlsx` export, typing test, self-hosted OCR, consent, keyboard focus, and language switching; zero hydration/console/CSP/ad requests). Note: Chromium was not re-run after Stage 3 JSON string alignment; SSR/CSR hydration parity for those keys is verified by `src/tests/hydration.test.jsx` inside the 510/510 run.

### Genuine release blockers vs future improvements
- **Blockers for AdSense / verified-exam claims (NOT code blockers for merging V3.3.1):**
  - F4 exam verification remains `0/231` (manual safe mode active); primary official notification PDFs with cycle, page numbers, and SHA-256 hashes must be archived before any rule is marked verified.
  - Native Tamil and Hindi editorial sign-off remains pending (`// TODO(human-review)` retained).
  - Owner/legal actions remain pending: approve privacy policy wording, confirm actual Cloudflare log retention facts, select CMP, configure publisher identity/`ads.txt`/site verification, and explicitly authorize any future ad/analytics activation.
- **Future improvements (non-blocking):**
  - Upgrade dev-only test tooling (`vitest@5.1.2`, `jsdom@31.3.0`) in a dedicated PR to clear the 5 dev-only advisories (0 production exposure).
  - Optionally revisit the 3 remaining SSR-bundle mixed-import warnings for lazy PDF modules (`pdfJsLoader.js`, `pdfProcessor.js`, `pdfCompressorEngine.js`).

### Release recommendation
- **Code/PR release to `main` (ads & analytics kept disabled, F4 safe mode active): GO** — ready to commit and open PR after owner review.
- **AdSense application / activating ads or claiming verified exam specs: NO-GO** until owner prerequisites, native review, and official exam evidence are completed.

## Exact next task

P1-4C1 three-route verification: Node v24.21.0 `check:i18n` and production build passed; build retained 591 prerendered routes and 119 sitemap URLs. Seven focused localization/render/hydration tests and the focused JPEG DPI patch test passed. Exact source-copy scans across all six generated Tamil/Hindi pages found zero fallback matches in page-content modules or scoped component translation keys. `git diff --check` passed. Desktop/mobile visual preview is pending because local preview binding returned (`listen EPERM`); Node 22 parity and native review remain pending. No image input was supplied for an end-to-end crop/compress interaction check.

P1-4C2 shared preset layer: localized titles, descriptions, shared workspace controls, F4 notices, manual input/errors, and generic document guidance for all 29 registered canonical preset routes in Tamil and Hindi (58 generated pages). Production build passed on Node v24.21.0 and retained 591 routes / 119 sitemap URLs; `check:i18n`, `check:links` (591 routes; zero broken links/redirect sources/orphans), `check:schema` (1,656 JSON-LD blocks), `check:sitemap` (119 indexable URLs), and `git diff --check` passed. 25 focused translation/rendering/F4 tests passed. All 58 generated localized files were present. F4 remains 0/231 verified.

`/tnpsc-photo-resizer` initial editorial pass: localized in Tamil and Hindi for its introduction, four main steps, rejection guidance, upload checks, mistakes, device tips, sample/visual copy, FAQs, deep dive, and related guides. The generated Tamil and Hindi pages each had all 61 rendered editorial source strings represented in locale catalogs and 0 exact English fallback matches. Focused P1-4C2 tests passed (6); production build passed on Node v24.21.0 with 591 routes / 119 indexable sitemap URLs; `check:i18n` passed. Both generated pages retain localized metadata and existing noindex behavior; F4/manual safe mode is unchanged. Native editorial approval and visual browser checks remain pending.

`/tnpsc-group-4-photo` completion: localized its distinct Group IV / VAO OTR guidance, official-portal steps, PSTM/community/SSLC certificate checks, rejection causes, mistakes, device tips, FAQs, related guides, and F4 manual-safe badge in Tamil and Hindi. The source has no worked-example, table, or visual-guide fields. Focused rendering/fallback tests passed (10 total); production build passed with 591 routes / 119 sitemap URLs; `check:i18n` passed. Generated Tamil and Hindi pages each scanned 39 source/content-status strings with 0 exact English fallbacks. Localized title/description, canonical path, existing `noindex, follow`, and official TNPSC URLs were confirmed. F4 manual safe mode and English functionality are unchanged. `git diff --check` passed; native review and browser visual checks remain pending.

- Completed Tamil and Hindi editorial localization for `/ssc-photo-signature`, `/exam-kits/ssc-chsl`, and `/exam-kits/ssc-gd`. The CGL signature and permitted-upload guidance, CHSL post and skill-test review, and GD preference and certificate guidance retain their distinct source content. Translated the rich guides, example labels, status copy, metadata, and HowTo and FAQ content. All six generated pages retain their canonical and `noindex, follow` settings and suppress static upload on the live photo tab. F4 still gates the CGL proportion diagram.
- Node v24.21.0 verification passed for the production build, `check:i18n`, 24 focused rendering and F4 tests, `check:links`, `check:schema`, and `git diff --check`. The build retained 591 routes and 119 sitemap URLs. Each of the three routes had 0 Tamil and 0 Hindi English fallback matches in the generated main content and its labels. The scan excluded proper names, URLs, and technical identifiers. Metadata, HowTo steps, and FAQ pairs were checked separately. Native editorial review and browser checks remain deferred.

- Completed Tamil and Hindi editorial localization for UPSC (`/upsc-photo-resizer`), IBPS PO (`/ibps-po-clerk-kit`), IBPS Clerk (`/exam-kits/ibps-clerk`), SBI PO / Clerk (`/sbi-po-clerk-kit`), and LIC AAO / ADO (`/lic-photo-resizer`). The translations cover the separate preparation workflows, rich exam guides, metadata, structured copy, example controls, and visual labels. The IBPS PO declaration example retains its exact English wording and is marked as English for assistive technology. Current official notices remain the source for required wording and values.
- Production verification on Node v24.21.0 passed the build, `check:i18n`, 32 focused localization and F4 tests, `check:links`, `check:schema`, and `git diff --check`. The build retained 591 prerendered routes, 119 sitemap URLs, and 0/231 verified rules. All ten generated pages kept their canonical URLs and `noindex, follow`. Each of the five routes had 0 Tamil and 0 Hindi English fallback strings in rendered main content and its accessibility labels, excluding preserved names, technical terms, URLs, and the verbatim declaration. Titles, descriptions, HowTo steps, and FAQ copy were verified separately. Native language review and browser checks remain deferred.

- Completed Tamil and Hindi editorial localization for RRB NTPC (`/rrb-photo-resizer`), RRB Group D (`/exam-kits/rrb-group-d`), NEET UG (`/neet-jee-photo`), JEE Main (`/exam-kits/jee-main`), GATE (`/gate-photo-resizer`), and CUET (`/cuet-photo-resizer`). NTPC retains its CEN and post-group checks. Group D retains its separate Level 1 workflow with zone, scribe, and certificate checks. Localized the existing guides, examples, document labels, metadata, and structured copy.
- Production verification on Node v24.21.0 passed the build, `check:i18n`, 44 focused localization and F4 tests, `check:links`, `check:schema`, and `git diff --check`. The build retained 591 prerendered routes, 119 sitemap URLs, and 0/231 verified rules. Each of the six routes had 0 Tamil and 0 Hindi unintended English fallbacks in generated main content and its labels. The scan excludes official names, URLs, and technical identifiers. All twelve pages retained their canonical URLs and `noindex, follow`, with localized metadata, HowTo steps and FAQ pairs. Tests confirmed that RRB photo slots still require live capture and all six kits keep F4 manual safe mode. Native editorial review and unavailable browser checks remain deferred.

- Completed Tamil and Hindi editorial localization for India Post GDS (`/exam-kits/india-post-gds`), PAN via Protean/NSDL (`/exam-kits/pan-nsdl`), PAN via UTIITSL (`/exam-kits/pan-utiitsl`), Passport Seva (`/passport-seva-photo`), TNEA (`/exam-kits/tnea`), TNUSRB SI / PC (`/tnusrb-photo-resizer`), and Tamil Nadu TRB (`/trb-photo-resizer`). The PAN guides keep their separate portals, submission modes, and tracking references. Passport Seva keeps the distinction between counter capture and requested attachments.
- Node v24.21.0 verification passed the production build, `check:i18n`, 58 focused localization and F4 tests, `check:links`, `check:schema`, and `git diff --check`. The build retained 591 routes, 119 sitemap URLs, and 0/231 verified rules. Each of the seven routes had 0 Tamil and 0 Hindi unintended English fallbacks in the generated main content and labels, excluding official names, URLs, and technical terms. All fourteen pages retained canonical URLs, `noindex, follow`, and official links. Localized metadata, HowTo steps, and FAQ content were checked separately. Native review, browser checks, and manual owner actions remain deferred.

**P1-4C2 final status:** All 29 registered exam kits have completed Tamil and Hindi editorial localization, with zero kits remaining. The `/tnpsc-photo-resizer-20kb` redirect and existing hreflang policy are preserved.

- Completed distinct Tamil and Hindi editorial copy for US DS-160 (`/visa-photo-resizer`), UK Passport (`/exam-kits/uk-passport`), Schengen Visa (`/exam-kits/schengen-visa`), Canada IRCC (`/exam-kits/canada-ircc`), Australia (`/australia-photo-resizer`), and UAE (`/uae-photo-resizer`). The guides retain each route’s separate application process, digital and printed photo guidance where present, official links, and technical references. The two TNPSC secondary guides also received missing translations found during the all-kit inspection.
- Final verification on Node v24.21.0 covered the production build, `check:i18n`, 77 localization and F4 regression tests, `check:links`, `check:schema`, `check:sitemap`, and `git diff --check`. All 58 generated Tamil and Hindi kit pages had zero unintended English fallback in rendered copy and accessibility labels. The inspection also confirmed localized titles, descriptions, social metadata, and visitor-facing JSON-LD, with existing canonical URLs and `noindex, follow`. Official names, technical terms, URLs, language choices, and the verbatim declaration were retained. The build generated 591 routes and 119 sitemap URLs. F4 manual safe mode remains in effect with 0/231 verified rules. Native editorial review, unavailable browser checks, and manual owner actions remain deferred.


## P1-4C3 final status

Completed Tamil and Hindi localization for `/photo-name-date-strip`, `/signature-cleaner`, `/thumb-impression-cleaner`, `/photo-signature-joiner`, `/passport-photo-sheet`, `/photo-background`, `/background-tools`, `/photo-checker`, and `/exam-photo-checker`. The 18 generated pages showed 0 unintended English fallbacks per locale on every route. The scan included accessibility labels, metadata, and existing structured content. See `33-MULTILINGUAL-PROGRESS.md` for the route record.

The Node 24.21.0 production build, `check:i18n`, 40 focused localization, image processing, and F4 tests, `check:links`, `check:schema`, `check:sitemap`, and `git diff --check` passed. The build retained 591 routes and 119 sitemap URLs. The checker still runs in F4 manual safe mode with 0/231 verified rules. Native editorial review and unavailable visual browser checks remain pending.

## P1-4C4 remaining image utilities and PDF tools final status

Completed Tamil and Hindi localization across 27 canonical routes (54 generated pages) in Phases 1–3:
- Phase 1 (9 image utility routes): `/heic-to-jpg`, `/webp-to-jpg`, `/png-to-jpg`, `/jpg-to-png`, `/image-to-webp`, `/bmp-to-jpg`, `/tnpsc-signature-resizer`, `/preset-builder`, `/smart-fix`, plus remaining controls in `ImageEditorPanel.jsx`, `SampleImageExample.jsx`, and `src/locales/smartFixMessages.js`.
- Phase 2 (11 PDF compression & conversion routes): `/pdf-compressor`, `/compress-pdf-to-50kb`, `/compress-pdf-to-100kb` (existing Tamil pilot preserved), `/compress-aadhaar-pdf`, `/compress-pan-card-pdf`, `/compress-marksheet-pdf`, `/image-to-pdf`, `/pdf-to-jpg`, `/word-to-pdf`, `/pdf-to-word`, `/document-scanner`.
- Phase 3 (7 PDF editing & productivity routes): `/pdf-tools`, `/pdf-merger`, `/add-page-numbers-pdf`, `/watermark-pdf`, `/unlock-pdf`, `/sign-pdf`, `/pdf-health-checker`, plus `PdfReview.jsx`, `SamplePdfExample.jsx`, and `src/locales/pdfMessages.js`.

Merged 2,218 new Tamil and 2,218 new Hindi strings (6,018 catalog keys each, exact parity). Generated-page scan across all 54 Tamil/Hindi pages found 0 suspicious English segments (visible content, accessibility attributes, metadata, and JSON-LD) and 3,543–14,970 target-script characters per page. Build retained 591 routes, 119 sitemap URLs, F4 manual safe mode (0/231 verified), disabled ads/analytics, and existing canonical/hreflang/noindex rules (including the indexable `/ta/compress-pdf-to-100kb` pilot). `check:i18n`, `check:links`, `check:schema`, `check:sitemap`, `check:placeholders`, and 201/201 targeted Vitest tests passed. `check:duplicates` reported 0 duplicate titles/descriptions/H1s/shingles and 2 pre-existing SEO-map title diffs (`/ibps-po-clerk-kit`, `/tnpsc-photo-resizer`). `git diff --check` could not access the external worktree `.git` pointer in the sandbox; direct trailing-whitespace check passed (0 issues). Live Chrome visual verification was unavailable (`DevToolsActivePort ENOENT`) despite preview binding cleanly on `http://127.0.0.1:4173/`. Next unfinished localization task: OCR, spreadsheet/Word utilities, student tools, calculators, exam checklist, trust/legal pages, Flow/DataLab, and blog guides. Native Tamil/Hindi editorial review remains pending.

## SEO title and sitemap corrections after P1-4C4

- Aligned the SEO map and preset title metadata with the existing English titles for `/ibps-po-clerk-kit` and `/tnpsc-photo-resizer`. The IBPS PO and TNPSC titles match the photo and signature tools on their respective pages.
- Restored the 23 `lastmod` entries removed by the previous build. The URL list matched the checkpoint, and generated date churn is excluded from the worktree.
- The production build, `check:duplicates` (zero SEO-map issues), `check:sitemap`, `check:links`, `check:schema`, `check:i18n`, and `git diff --check` passed. The build retained 591 routes and 119 sitemap URLs. The six English, Tamil, and Hindi outputs for those routes retained their titles, descriptions, canonical, robots, and alternate-language tags. F4 remains at 0/231 verified rules.
- The focused run passed 23 tests. One existing consent test still expects local preferences to grant ad storage. It also fails at checkpoint `d14ba27`, where ad storage is already kept denied.

## Consent Mode regression correction

- Reproduced the `seo-completion.test.jsx` failure at checkpoint `d14ba27`. Its expectation that local preferences grant `ad_storage` predates the disabled advertising safeguards. The implementation matches the privacy disclosure. Advertising signals stay denied, and the local preference panel cannot authorize advertising.
- Updated the regression to assert denied advertising signals at startup, after local opt-in, and after withdrawal. It checks that AdSense cannot load and that analytics consent signals respond to an explicit grant and withdrawal. Existing tests verify that analytics does not send with providers disabled and that withdrawal aborts requests in a configured test integration. Production consent and integration code are unchanged.
- All 20 tests in the six focused suites passed. The separate legacy Phase 4 legal and AdSlot test still expects the word “DoubleClick” in the privacy policy. That assertion also failed on `d14ba27`.
- On Node 24.21.0, the production build, `check:i18n`, `check:sitemap`, and `git diff --check` passed. The build retained 591 routes, 119 sitemap URLs, and F4 at 0/231 verified rules. The tracked sitemap retained its intentional `lastmod` entries.

## Consolidated V3.3 regression verification

- Replaced the legacy “DoubleClick” assertion with checks for the current advertising-cookie disclosure, the conditions for future third-party advertising, and the linked Google and Cloudflare privacy controls. The test still verifies that gated ad slots do not mount and the explicit frame is inert.
- The first full suite passed 495 of 499 tests. It found English portal categories and document-slot labels displaying internal catalog keys introduced in the V3.3 checkpoint. Restored readable English labels and strengthened the portal test to check F4 and official source metadata. Updated three stale assertions for translated F4 notes, localized privacy controls, and formatted image dimensions.
- Final run on Node 24.21.0 built production first and passed all 499 tests in 80 files, with zero failures. Lint, `check:i18n`, `check:links`, `check:schema`, `check:sitemap`, `check:duplicates`, `check:placeholders`, and `git diff --check` passed. The built exam directory showed readable category and document labels in all three languages.
- The build retained 591 routes and 119 sitemap URLs. The tracked sitemap matches the checkpoint, including intentional `lastmod` entries. F4 remains at 0/231 verified rules. Advertising and analytics remain disabled.

## Production dependency security hotfix

- Pinned React Router and React Router DOM to 7.18.8 and migrated the SSR router import to the v7 entry point. Pinned SheetJS CE 0.20.3 to the official CDN tarball and verified its published checksum and npm lockfile integrity. Spreadsheet parsing and export still run locally in the browser.
- The production audit went from three advisories to zero. The Node 24.21.0 production build passed before all 499 unit tests in 80 files, including synthetic XLSX import and export, localized router navigation, and hydration. Lint, i18n, links, schema, sitemap, route parity, QA, and `git diff --check` passed. The build retained 591 routes, 119 sitemap URLs, and F4 at 0/231 verified rules.
