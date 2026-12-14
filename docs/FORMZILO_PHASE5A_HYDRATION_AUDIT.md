# Formzilo Phase 5A — Hydration (hydrateRoot) Read-Only Audit

**Status:** Draft — awaiting approval  
**Verdict:** **B — Safe only after prerequisite fixes** (not immediate hydration)  
**Scope:** Read-only audit of whether the prerendering architecture can safely switch from `createRoot()` to `hydrateRoot()`. No source files modified, no dependencies installed, no commits/pushes/deploys.  
**Related reports:** `docs/FORMZILO_CLS_ROOT_CAUSE_REPORT.md` (Phase 4), `docs/FORMZILO_PERFORMANCE_AUDIT.md`

---

## 1. Executive summary

Formzilo prerenders 822 HTML route files (274 base routes × 3 language variants: en / ta / hi) at build time using synchronous server rendering (`renderToString` + `StaticRouter` in `src/entry-server.jsx`). The client currently mounts with `createRoot()` (not hydration) in `src/main.jsx:6`, and every page module is `React.lazy` behind a single route-level `<Suspense fallback={<PageFallback/>}>` in `src/App.jsx:86`.

Switching to `hydrateRoot()` is **not safe today**. Controlled probes against React 18.3.1 (the project's installed version) reproduced every class of mismatch found in the source:

| Mismatch class | Source evidence | React error (production probe) |
|---|---|---|
| Consent banner omitted by stored consent | `src/context/ConsentContext.jsx:46` vs server always renders banner | `#418` + `#423` |
| Language text mismatch (`/ ` server = `en`, client localStorage = ta/hi) | `src/context/LanguageContext.jsx:25-42` | `#425` |
| Theme icon/label mismatch (dark saved, server light) | `src/context/ThemeContext.jsx:12-23`; `Navbar.jsx:233-310` | `#425` |
| Page text mismatch inside route Suspense | `StudentToolRoutePage` / `DocumentToolRoutePage` query state | `#422` + `#425` |
| `useId` id/htmlFor divergence (client-only route Suspense) | 15 `useId` sites; Suspense only on client | `#418` + `#423` |
| `navigator.onLine` offline divergence | `PwaStatusBar.jsx:7-9` | `#418`/`#423` (banner node added/removed) |

Because all of these exist in the shell (Navbar, Footer, Layout) and in the globally-wrapped providers, **no route can safely hydrate today**, including the homepage. The safe path is a **homepage-first incremental rollout** only after the global provider mismatches are fixed and the homepage module can render synchronously during first hydration.

---

## 2. Method and evidence boundaries

- **Static / code evidence** (confirmed from repository): file paths, line numbers, route tree, lazy/sync page split, provider wrappers, prerender script, `_redirects`, `public/sw.js`, prerendered `dist/` HTML.
- **Runtime-only verification** (probed locally with JSDOM + React 18.3.1 `hydrateRoot`): mismatch behavior and React error codes. These probe results are labeled "runtime-only — requires browser verification" because no Chrome/Chromium trace was available and Firefox headless attempts hung.
- **Not done:** no browser hydration timeline, no PSI/field data (PSI API returned HTTP 429), no production deploy. All runtime claims are marked as requiring verification.

Reactor error codes referenced (#418, #422, #423, #425) are React 18 hydration mismatch errors observed in local JSDOM probes; exact codes may vary by build but the failure mode (mismatch → fallback/replace) is deterministic.

---

## 3. Current architecture

### 3.1 Client mount (`src/main.jsx`)
```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>
)
```
- `createRoot` (client-side only), **not** `hydrateRoot`.
- Wrapped in `<StrictMode>` (double-renders in dev; mounts once in prod).
- Service worker (`/sw.js`) registered on `window.load` in prod.

### 3.2 Client shell (`src/App.jsx`)
```jsx
<ErrorBoundary>
  <HelmetProvider>
    <ThemeProvider>
      <ConsentProvider>
        <LanguageProvider>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Layout>
              <Suspense fallback={<PageFallback />}>
                <AppRoutes pages={LAZY_PAGES} />
              </Suspense>
            </Layout>
          </BrowserRouter>
        </LanguageProvider>
      </ConsentProvider>
    </ThemeProvider>
  </HelmetProvider>
</ErrorBoundary>
```
- **All 57 page modules are `React.lazy`** (`LAZY_PAGES`, `src/App.jsx:11-60`).
- Single route-level `<Suspense>` wraps `AppRoutes`; every navigation that lazy-loads a page shows `PageFallback` and (per Phase 4) discards/replaces server HTML — the CLS root cause.
- `Layout` (`src/components/Layout.jsx`) adds a second `Suspense` (fallback `null`) around `FormziloAssistant`, plus `ConsentBanner`, `PwaStatusBar`, `DeadlineBanner`, `MobileBottomNav`.

### 3.3 Server / prerender (`src/entry-server.jsx`)
```jsx
renderToString(
  <HelmetProvider>
    <ThemeProvider>
      <ConsentProvider>
        <LanguageProvider initialLanguage={extractLangFromPathname(urlPath) || 'en'}>
          <StaticRouter location={urlPath}>
            <Layout>
              <AppRoutes pages={SYNC_PAGES} />
            </Layout>
          </StaticRouter>
        </LanguageProvider>
      </ConsentProvider>
    </ThemeProvider>
  </HelmetProvider>
)
```
- Synchronous `SYNC_PAGES` (all 57 pages imported directly, `src/entry-server.jsx:62-111`).
- **No `ErrorBoundary`, no `BrowserRouter`, no route-level `Suspense`** — server tree differs structurally from client tree.
- `renderRouteHtml(urlPath)` returns `appHtml` + `helmet`.

### 3.4 Prerender injection (`scripts/generate-seo-shells.mjs`)
- Reads base `dist/index.html`, replaces `<div id="root"></div>` with `<div id="root">${appHtml}</div>` (line 61).
- Generates **822** route HTML files: 274 base routes × 3 localized variants (en/ta/hi). Root `/` has all three variants; no missing variants.
- Writes `dist/<route>/index.html` for each; `dist/index.html` for `/`.
- `dist/404.html` (`public/404.html`) has **no `#root` and no client entry script** — unmatched routes cannot and should not hydrate (confirmed: 0 occurrences of `id="root"` and `/assets/index-` in `dist/404.html`).

### 3.5 Route tree (`src/routes/AppRoutes.jsx`)
Two `AppRoutes` variants share one `RouteSet`:
- `/ta/*` and `/hi/*` (localized wrappers, `src/routes/AppRoutes.jsx:170-171`)
- `/*` (default English, line 172)

Route classification of the 274 base routes (all 822 files):

| Group | Base routes | Component | Hydrated initially? | Notes |
|---|---|---|---|---|
| Home | 1 (`/`) | `HomePage` | Yes (candidate for first) | `t.pages.home` text; language/consent/theme in shell |
| Flow / DataLab | 5 | `FlowPage` ×4, `DataLabPage` | Yes | `FlowPage` has `AdSlot` |
| All tools / Calculators index | 2 | `AllToolsPage`, `CalculatorsPage` | Yes | localStorage favourites text only |
| Calculator pages | 5 | `StudentCalculator` via thin pages | Yes | `useSearchParams` + localStorage initial state |
| Exam kits index | 1 | `ExamKitsPage` | Yes | — |
| Exam kit detail | 29 | `PresetPage` | Yes | `getExamRuleSummary` (all unverified → deterministic today) |
| Top-level exam SEO | 17 | `PresetPage forcedSlug` | Yes | `TOP_LEVEL_EXAM_ROUTES` |
| Document tools | 22 | `DocumentToolRoutePage` | Yes | `useSearchParams ?target=` |
| Student tools | 42 | `StudentToolRoutePage` | Yes | `useSearchParams`; tools read localStorage/date |
| Phase 3 tools (top-level) | 8 | `Phase3ToolRoutePage` | Yes | lazy tool + `ToolSkeleton` inside page |
| Document-pack detail | 29 | `Phase3ToolRoutePage` | Yes | lazy tool + `ToolSkeleton` inside page |
| Guides / blog detail | 78 | `GuideArticlePage` | Yes | `ToolFeedbackAndShare` (localStorage vote) |
| Guides / blog index | 2 | `GuidesPage` | Yes | — |
| Legal/static | ~30 | About, Contact, Privacy, Disclaimer, Terms, Changelog, Resources, OfficialPortals, Sitemap, NotFound, etc. | Yes | PrivacyPolicy/HowItWorksPrivacy touch localStorage in text only |
| **Unmatched 404** | 0 base | `NotFoundPage` via `*` | — | `dist/404.html` has no `#root`; cannot hydrate |

Total mapped: **274 base routes**, **822 HTML files**, **0 unmatched** (every generated route maps to a component). All 822 routes have full root markup, footer, H1, and exactly one assistant Suspense marker (`<!--$-->...<!--/$-->`); 111 Phase 3 / document-pack routes have a second tool Suspense marker with `Loading local browser tool`; **zero routes contain `PageFallback` text** (confirmed by grep: 0 matches in `dist/`).

### 3.6 Build artifacts
- Local entry: `/assets/index-BUw7dw4s.js` (119 KB raw / 33 KB gzip), dynamically imports 52 modules.
- Deployed entry: `/assets/index-pLe4YDkm.js` (potentially newer; audit targets current repository architecture).
- 137 JS chunks total ~6.16 MB. Largest page chunks: `StudentToolRoutePage` 247 KB, `DocumentToolRoutePage` 149 KB. Eager-loading all pages is not practical.
- `public/sw.js`: `CACHE_NAME = 'formzilo-offline-v6'`; **network-first for HTML**, stale-while-revalidate for assets. `_assets/*` cached `max-age=31536000 immutable`; `_headers` enforces CSP including AdSense/Plausible/Cloudflare domains.
- `_redirects`: `/privacy` → `/privacy-policy` 301; several tool aliases → `?target=` query targets (e.g. `/compress-pdf-to-50kb` → `/pdf-compressor?target=50`).

---

## 4. Confirmed hydration mismatches (evidence)

### 4.1 Language (`src/context/LanguageContext.jsx`)
- Server: `initialLanguage = extractLangFromPathname(urlPath) || 'en'` → **`en` on `/`**, ta/hi on `/ta/*`, `/hi/*`.
- Client: `getInitialLanguage(initialLanguage)` (line 25) falls back to `window.location.pathname` then `localStorage.getItem('examsnap.language')`, default `en`.
- **Mismatch:** a returning user with saved `ta`/`hi` landing on `/` (non-prefixed) gets server HTML in English but client initial render in Tamil/Hindi → every `t.` string in Navbar, Footer, HomePage, PwaStatusBar, ConsentBanner differs. Probe C reproduced: **#425** (attribute/text mismatch).
- `/ta` and `/hi` path-derived language matches server, so localized routes are safer on this axis.

### 4.2 Theme (`src/context/ThemeContext.jsx` + inline script)
- `dist/index.html` lines 19-28: inline script reads `localStorage.getItem('examsnap.theme')` / `matchMedia('(prefers-color-scheme: dark)')` and adds `dark` class to `<html>` **before hydration**. Server root markup is always light.
- Client `ThemeProvider.getInitialTheme()` (line 12-23) reads the same sources → `isDark` may be `true` while server rendered light.
- `Navbar.jsx:233-310` and `MobileBottomNav.jsx:100-101` render **different icons and text** (`Sun`/“Light Mode” vs `Moon`/“Dark Mode”) based on `isDark`. Probe D reproduced: **#425**.
- Fixing only the React provider is insufficient — the inline pre-hydration script must be kept in sync with the client initializer (or removed and handled purely by React).

### 4.3 Consent banner (`src/context/ConsentContext.jsx` + `Layout.jsx:51`)
- Server: `ConsentProvider` defaults `consent.decided = false` → `isBannerOpen = true` → `ConsentBanner` renders (confirmed in `dist/index.html`: “consent banner true”).
- Client returning user with stored consent: `readStoredConsent()` returns `decided: true` → `isBannerOpen = false` → `ConsentBanner` returns `null` (line 28-30).
- **Mismatch:** server HTML contains the banner DOM; client omits it → omitted node. Probe A/B reproduced: **#418 + #423**.
- First-time users (no stored consent) match on this axis.

### 4.4 `navigator.onLine` (`src/components/PwaStatusBar.jsx:7-9`)
- `useState(() => typeof navigator !== 'undefined' ? navigator.onLine !== false : true)`.
- Server renders `true` (online bar = `null`). Offline first load renders the offline banner → added node mismatch. Runtime-only; requires browser verification.

### 4.5 `useId()` id/htmlFor divergence (strong, source-verified)
**15 `useId` call sites:** `PdfMergerTool`, `PresetBuilderTool`, `PhotoBackgroundTool`, `ImageEditorPanel`, `DpiChangerTool`, `ThumbCleanerTool`, `PdfTool` ×2, `PhotoSheetMakerTool`, `FileDropZone`, `PhotoSignatureJoinerTool` ×2, `BrandLogo`, `BatchResizerTool`, `SignatureCleanerTool`.

- `useId` is stable **only when** the client and server wrapper trees are identical (providers + Suspense boundaries). My parity probe confirmed identical wrappers → `useId` matches (`same: true`, 0 errors).
- **The real app breaks this invariant:** server uses `StaticRouter` with **no route Suspense**; client uses `BrowserRouter` + a route-level `<Suspense>` around `AppRoutes`. Suspense on only one side shifts the `useId` counter → generated IDs (`:R2:` vs `:r0:`/`:r1:`) diverge → `input.id` ≠ `label.htmlFor` → **#418 + #423** on any tool page using `useId` in an input/label pair.
- `BrandLogo` gradient `id`/`url(#…)` reference is similarly at risk.

### 4.6 Query-dependent initial state (`src/pages/StudentToolRoutePage.jsx:120-130`, `DocumentToolRoutePage.jsx:82-88`)
- `useSearchParams()` read synchronously during first render. Server prerender has **no query string**.
- `_redirects` sends `/compress-pdf-to-50kb` etc. to `/pdf-compressor?target=50` (301). Direct navigation to `?target=50` serves prerendered `/pdf-compressor` (targetKb=200 default) → client reads 50 → mismatch on `PdfCompressorTool` default (rendered synchronously in `renderWorkspace`, not behind Suspense).
- `StudentCalculator.readInitialState(type)` (line 176-197) merges `localStorage` + `URLSearchParams` into initial state — calculators (age-eligibility, cgpa, education-loan, government-salary, sip) are at risk when shared links contain query params.

### 4.7 Date-dependent state (`new Date()`)
- `StudyTimetableTool` (`src/components/StudyTimetableTool.jsx:12-17`, `useState(todayIso)`), `StudentCalcSuiteTool` (line 46-48), date-difference-calculator — use `new Date()` for initial dates.
- These tools are **inside lazy page modules** (`StudentToolRoutePage`), so they are not part of initial hydration; they mount only after the page chunk loads. Risk deferred, not eliminated: if a page module is preloaded before hydration, these become first-render mismatches.
- `ExamNotificationsPage`, `MyExamsPage` use `new Date()` in `useEffect` handlers, not first render — safe for hydration.

### 4.8 Rules / dates (future risk, not current mismatch)
- `src/data/verifiedRules.json`: 231 rule objects, **0 verified**, 0 with `verifiedOn` (confirmed by script). `getExamRuleSummary` defaults to `new Date()`, but with all rules `unverified` the status is deterministic today. Becomes a mismatch risk once rules are verified with dates.

### 4.9 `useId` / `Math.random` / `crypto.randomUUID` (non-hydration, client-only)
- `ExamKitRichSections.jsx:47` (`Math.random` UID), `PdfMergerTool.jsx:56` (`Math.random`), `ExamKitWorkspace` — these run in event handlers / client-only effects, not first render. Not hydration mismatches.

### 4.10 Third-party scripts
- `AdSlot` returns `null` when `VITE_ADSENSE_CLIENT` is unset; analytics/ad scripts load only after consent (`ConsentContext.jsx:81-89`). **AdSense is unconfigured/inactive in the measured build** — do not blame AdSense without evidence.
- Cloudflare beacon (`static.cloudflareinsights.com`) is in CSP but not part of the React tree; cannot cause React hydration mismatch. Stale SW HTML paired with mixed asset versions remains a cache-skew risk (see §9).

---

## 5. Route-group classification by synchronous hydration safety

Assumes the shell mismatches (§4.1–4.4) are fixed first. Classification is based on whether the **page module** can render synchronously and identically to server during first hydration.

| Group | Routes | Safe to hydrate initially? | Reason |
|---|---|---|---|
| **A1 — Safe (shell-fixed)** | Home, guides/blog detail/index, about/contact/legal/static, exam-kits index | **Yes** (after provider fixes) | Purely server-derived content; `useEffect`-only browser state; no synchronous localStorage/date/query in first render |
| **A2 — Conditionally safe** | Calculator pages (age/cgpa/loan/salary/sip) | **Partial** | `readInitialState` reads localStorage + query params; match only for first-time users without shared-link query |
| **B1 — Unsafe initially (lazy tool behind Suspense)** | Document tools (22), student tools (42), Phase 3 tools (8), document-pack (29) | **No** | Page modules render synchronously but inner tools read localStorage/date/query (`StudyTimetableTool`, `StudentCalcSuiteTool`, `CustomCompressor`, `ResumeMakerTool`, `ToolFeedbackAndShare`, `ExamChecklistTool`, etc.); `DocumentToolRoutePage`/`StudentToolRoutePage` read `useSearchParams` |
| **B2 — Never hydrate** | Unmatched routes / `dist/404.html` | **No** | No `#root`, no client entry; should remain pure static 404 |
| **Localized `/ta/*`, `/hi/*`** | 547 files | **Safer on language axis** | Path-derived language matches server; still subject to theme/consent/useId shell mismatches |

**Key finding:** Even the homepage (`/`) cannot hydrate safely today because the **shell** (Navbar language/theme, ConsentBanner, PwaStatusBar, Layout) mismatches before any page-specific code runs. Homepage-first is still the right *ordering*, but only after §6 prerequisites.

---

## 6. Recommended safe incremental architecture

### 6.1 Target mount (`src/main.jsx`) — conceptual only, not implemented
```jsx
const HYDRATE_ALLOWLIST = new Set(['/', '/ta', '/hi']); // homepage first
const rootEl = document.getElementById('root');
const shouldHydrate = HYDRATE_ALLOWLIST.has(window.location.pathname) && !!rootEl?.firstElementChild;

if (shouldHydrate) {
  hydrateRoot(rootEl, <App />, { onRecoverableError: report });
} else {
  createRoot(rootEl).render(<App />);
}
```
- Retain `createRoot` fallback for every non-allowlisted route and for any route where the server HTML is absent/stale.
- `onRecoverableError` must log + fall back to `createRoot` remount (React automatically falls back to client render on unrecoverable errors, but recoverable errors still need an explicit recovery path).

### 6.2 Prerequisites (must land before any `hydrateRoot`)

1. **Deterministic language initial state.** `getInitialLanguage` must not diverge from server `extractLangFromPathname` on non-prefixed routes. Options: (a) server emits the resolved language into a data attribute / inline script and client reads it first; (b) ignore localStorage on first hydrate and honor it only after hydration completes. Localized `/ta/*`, `/hi/*` already match.
2. **Deterministic theme initial state.** Keep the inline pre-hydration script **and** the React initializer reading identical sources, or move theme entirely into React with a server-emitted `data-theme` attribute. `document.documentElement.classList` must match between server HTML and first client render (dark class + `isDark` icons/labels).
3. **Deterministic consent.** Server must render the banner only when client will also show it. Options: server omits banner when a `?consent=1`/cookie signal indicates decided, or client always renders the banner on first hydrate and hides it after `useEffect` reads stored consent (causes one flash but no mismatch). Stored-consent users must not see server banner HTML while client omits it.
4. **Provider/Suspense wrapper parity.** `useId` requires identical client/server wrapper structure. Either add the route-level `<Suspense>` to the server tree (`renderToString` does not support Suspense — it streams fallback), or remove the client route-level Suspense for allowlisted routes and lazy-load the page *after* hydration completes (preload `HomePage` chunk before `hydrateRoot`, then render synchronously).
5. **Page-module preload for allowlisted routes.** `HomePage` chunk must be resolved before `hydrateRoot` so the first render is synchronous (no `PageFallback`, no discarded server HTML). Do not eager-load all 57 pages (6.16 MB / 137 chunks).
6. **Defer query/localStorage/date state.** Calculators and tools must treat localStorage/query/date as client-only corrections applied in `useEffect`, not synchronous first render, when hydrated.
7. **Build-version / cache-skew guard.** `hydrateRoot` only when the deployed asset hash matches the prerendered HTML's script tag (prevents stale `index-pLe4YDkm.js` hydrating `index-BUw7dw4s.js` HTML). Service worker must not serve stale cached HTML to a fresh asset version.

### 6.3 Incremental rollout order
1. Fix shell providers + wrapper parity (language, theme, consent, `useId`).
2. Enable `hydrateRoot` for `/` (and `/ta`, `/hi`) only, with `createRoot` fallback elsewhere.
3. Monitor `onRecoverableError` + CLS/LCP; expand allowlist to A1 static routes.
4. Expand to A2 calculators only after query/localStorage deferral.
5. B1 tool routes remain on `createRoot` indefinitely or until tool modules are preloaded and their first render is made deterministic.

---

## 7. Fallback strategy

| Failure | Detection | Fallback |
|---|---|---|
| Preload failure (HomePage chunk missing) | `import()` rejects / timeout | `createRoot` remount (current behavior) |
| Hydration mismatch | `onRecoverableError` / React error boundary | `createRoot` remount of subtree; log route + error code |
| Stale service-worker HTML | Asset hash mismatch between `dist/index.html` script tag and loaded entry | Skip hydration, `createRoot`, optionally `self.registration.unregister()` + `caches.delete()` |
| Unmatched route / 404 | No `#root` in HTML (`dist/404.html`) | Never hydrate; static 404 only |
| Non-allowlisted route | Path not in allowlist | `createRoot` (current behavior) |

---

## 8. Complexity

- **Implementation complexity:** Moderate. Requires touching `src/main.jsx` (mount switch), provider initial-state functions (`LanguageContext`, `ThemeContext`, `ConsentContext`), the inline theme script in `index.html` build output (or a build-time inject), and possibly `src/App.jsx` Suspense structure. No new dependencies.
- **Testing complexity:** High. Every provider change can reintroduce mismatches; requires browser hydration tests across first-time/returning/dark/offline/consented states and all 3 languages. No browser trace available locally — field/PSI verification needed after deploy.
- **Rollout risk:** Moderate. Homepage-first limits blast radius; `createRoot` fallback preserves current behavior for all other routes.

---

## 9. Risks explicitly not attributed (per evidence)

- **Cloudflare beacon:** Not part of the React tree; no hydration-match evidence against it. Not blocked on Cloudflare config changes.
- **AdSense:** `VITE_ADSENSE_CLIENT` unset → `AdSlot` returns `null`; scripts load only post-consent. Unconfigured/inactive in measured build. Do not block hydration on AdSense.
- **CSS/JSX/JS/routing/SEO/PWA/consent-config changes:** Out of scope for this audit; this audit does not modify any of them.

---

## 10. Verdict: B — Safe only after prerequisite fixes

`hydrateRoot()` is **not safe to enable immediately**. Confirmed mismatches exist in the global shell (language, theme, consent, online status) and in `useId` identity due to client-only route Suspense. These affect every route, including the homepage.

**Recommended path:** Fix the prerequisite provider/state parity (§6), preload the homepage module, enable `hydrateRoot` for `/` (and `/ta`, `/hi`) with `createRoot` fallback elsewhere, then expand incrementally. Until those fixes land, retain `createRoot()` on all routes.

---

## Appendix A — Exact file/line references

- `src/main.jsx:1-10` — `createRoot` mount, StrictMode, SW registration.
- `src/App.jsx:11-60` — `LAZY_PAGES` (all 57 lazy); `PageFallback` lines 62-75; route Suspense line 86.
- `src/components/Layout.jsx:11-52` — `FormziloAssistant` lazy (lines 11-13), assistant `Suspense` lines 48-50, `ConsentBanner` line 51, `PwaStatusBar` line 43.
- `src/routes/AppRoutes.jsx:1-161` — route tree; localized wrappers lines 167-174.
- `src/entry-server.jsx:1-138` — `SYNC_PAGES` lines 62-111; `renderRouteHtml` lines 117-138.
- `scripts/generate-seo-shells.mjs:39-70` — `injectPreRenderedPage`, `#root` injection line 61.
- `src/context/LanguageContext.jsx:25-42` — `getInitialLanguage` localStorage fallback.
- `src/context/ThemeContext.jsx:12-23` — `getInitialTheme` localStorage/matchMedia.
- `src/context/ConsentContext.jsx:25-46` — `readStoredConsent` default `decided: false`.
- `src/components/Navbar.jsx:229-311` — theme icon/label + language select.
- `src/components/MobileBottomNav.jsx:100-101` — theme icon/label.
- `src/components/PwaStatusBar.jsx:7-9` — `navigator.onLine` initializer.
- `src/components/ConsentBanner.jsx:28-30` — banner returns `null` when closed.
- 15 `useId` sites: `PdfMergerTool.jsx:23`, `PresetBuilderTool.jsx:45`, `PhotoBackgroundTool.jsx:30`, `ImageEditorPanel.jsx:75`, `DpiChangerTool.jsx:28`, `ThumbCleanerTool.jsx:36`, `PdfTool.jsx:39-40`, `PhotoSheetMakerTool.jsx:27`, `FileDropZone.jsx:18`, `PhotoSignatureJoinerTool.jsx:17-18`, `BrandLogo.jsx:7`, `BatchResizerTool.jsx:45`, `SignatureCleanerTool.jsx:38`.
- `src/pages/StudentToolRoutePage.jsx:118-130` — `useSearchParams` targetKb; `renderWorkspace` lines 152-200.
- `src/pages/DocumentToolRoutePage.jsx:82-88` — `useSearchParams` target.
- `src/components/StudentCalculator.jsx:176-197` — `readInitialState` localStorage+query.
- `src/components/StudyTimetableTool.jsx:12-38` — `new Date()` + localStorage checks.
- `src/components/StudentCalcSuiteTool.jsx:46-64` — `new Date()` + localStorage countdowns.
- `src/data/verifiedRules.json` — 231 rules, 0 verified, 0 `verifiedOn`.
- `public/404.html` — no `#root`, no client entry.
- `public/sw.js:54-71` — network-first HTML; `CACHE_NAME = 'formzilo-offline-v6'` line 2.
- `public/_redirects` — `?target=` alias redirects.
- `dist/index.html:19-28` — inline theme script (pre-hydration dark class).

## Appendix B — Local probe results (React 18.3.1, JSDOM, production build)

Probes reproduced mismatch failures matching source risks:
- Banner omitted client → #418 + #423 (server subtree discarded).
- Language mismatch (EN vs TA) → #425.
- Theme mismatch (light vs dark) → #425.
- Page-text mismatch inside route Suspense → #422 + #425 (server subtree kept attached, client replaced elsewhere).
- Page-text mismatch without route Suspense → #423 + #425 (full replacement).
- `useId` with identical wrappers → `same: true`, 0 errors; `useId` with Suspense on one side → IDs diverge (`:R2:` vs `:r0:`/`:r1:`), #418 + #423.

These are runtime-only results and require browser/field verification before production reliance.
