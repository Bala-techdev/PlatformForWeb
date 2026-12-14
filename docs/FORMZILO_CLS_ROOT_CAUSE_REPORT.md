# Formzilo Phase 4 — Mobile CLS Root-Cause Report

Date: 2026-12-14  
Scope: **investigation only** — mobile CLS of **0.482** reported by PageSpeed Insights for https://formzilo.in/  
Status: **No source, CSS, JSX, JS, HTML, routing, SEO, AdSense, PWA, consent, or Cloudflare configuration was changed.** No commit, push, deploy, reset, or revert was performed.

Inputs supplied with the request:

| Signal | Value |
|---|---|
| Mobile Performance score | 79 |
| CLS | 0.482 |
| Layout Shift Culprit (PSI) | `<footer class="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">` |
| LCP element | Homepage H1: “Prepare Exam Photos, Signatures & PDFs — Privately in Your Browser” |
| LCP render delay | 270 ms |
| Render-blocking requests | 12.1 KiB, ~120 ms estimated savings |
| TBT | 10 ms |
| Third party in dependency tree | Cloudflare beacon |

> **Deployment vs workspace:** PSI measured the deployed build (`/assets/index-pLe4YDkm.js`). The workspace contains the uncommitted Phase 3/3.1 changes. The files that create the CLS mechanism — `src/main.jsx`, `src/App.jsx`, `src/components/Footer.jsx`, `src/entry-server.jsx`, and `scripts/generate-seo-shells.mjs` — are unchanged versus `HEAD`. The uncommitted `HomePage.jsx`/`Layout.jsx` edits remove unused imports and lazy-load usage tracking; they do not change homepage/footer layout. `Footer.jsx` hash matches `HEAD` exactly.

---

## 1. Executive summary

The footer is **not growing or changing height**. It is the element that **moves** because the page above it shrinks and then grows during the client-side boot sequence:

1. The build writes the full homepage, including the footer, into `<div id="root">` (`scripts/generate-seo-shells.mjs:61`).
2. The production client entry mounts with **`createRoot`**, not `hydrateRoot` (`src/main.jsx:3-10`). React therefore discards the prerendered DOM and renders a fresh client tree.
3. `HomePage` is **`React.lazy`** (`src/App.jsx:12`). On the first client commit the route is not available yet, so the `<Suspense>` boundary renders the short `PageFallback` skeleton (`src/App.jsx:62-75, 86-88`).
4. `Footer` is **outside** that Suspense boundary (`src/components/Layout.jsx:42-47`). It is therefore rendered immediately under the ~280 px skeleton, placing it inside the 412 × 823 mobile viewport.
5. The lazy homepage graph then loads — `HomePage` 23,944 B raw / 6,910 B gzip plus dependencies including `guides` 211,817 B raw / 73,998 B gzip and `featureRegistry` — and the full homepage replaces the skeleton. The footer is pushed by the full page height, far below the viewport.
6. PSI reports the footer as the shifted node. The arithmetic strongly matches: **0.482 × 823 px ≈ 397 px**, a realistic mobile footer height (three accordion rows + disclaimer + copyright). If the footer is the only visible shifted element and it moves fully out of view, the CLS contribution is approximately `footer height ÷ viewport height`.

**Confidence:** high that this skeleton → full-page replacement is the dominant CLS source. The exact painted frames and LCP attribution still require a Chrome trace; no browser trace could be captured in this environment.

The footer’s own content is static and hydration-safe: the mobile accordion groups are closed `<details>` elements, the SVG is fixed at `width="32" height="32"`, and there are no web fonts or homepage `<img>` elements above it. The footer is a victim, not the cause.

CSS contributes to the **LCP render delay**, not to the footer CLS. The 12.1 KiB render-blocking resource is the single global Tailwind stylesheet, not AdSense or the Cloudflare beacon.

---

## 2. Confirmed findings (artifact-level evidence)

### 2.1 The page is prerendered, but the client does not hydrate it

| Finding | Evidence |
|---|---|
| Full homepage and footer are in the built HTML | `dist/index.html` `<div id="root">` contains the complete Layout, main content, and `<footer>`. Live homepage HTML fetched from `https://formzilo.in/` is 118,306 B and also contains exactly one `<footer>`. |
| The build injects that HTML into the root | `scripts/generate-seo-shells.mjs:39-69`, especially `.replace('<div id="root"></div>', ...)` at line 61. |
| The client entry replaces the root | `src/main.jsx:3-10` imports `createRoot` and calls `createRoot(document.getElementById('root')).render(...)`. The built entry `dist/assets/index-BUw7dw4s.js` contains `createRoot`; it contains no `hydrateRoot`. The deployed entry `/assets/index-pLe4YDkm.js` likewise contains `createRoot` and no `hydrateRoot`. |
| React’s own guidance | `createRoot` is for client-only apps; server-rendered HTML requires `hydrateRoot`. Using `createRoot` on prerendered markup discards/recreates the DOM. |

This mismatch alone explains why the prerendered footer is not preserved. It is not the only ingredient of the shift — the lazy route supplies the short intermediate layout that puts the footer on screen.

### 2.2 The initial route is lazy and has a short fallback

- `src/App.jsx:11-13`:
  ```js
  const LAZY_PAGES = {
    HomePage: lazy(() => import('./pages/HomePage.jsx')),
  ```
- `src/App.jsx:62-75` defines `PageFallback`: three pulsing blocks (`h-6`, `h-4`, `h-40`) in a `p-6` card with `space-y-4`.
  - Approximate rendered height: 24 + 16 + 160 + 32 gaps + 48 padding ≈ **280 px**, plus borders.
- `src/App.jsx:85-89` places the Suspense boundary inside `Layout`:
  ```jsx
  <Layout>
    <Suspense fallback={<PageFallback />}>
      <AppRoutes pages={LAZY_PAGES} />
    </Suspense>
  </Layout>
  ```
- `src/components/Layout.jsx:40-47` renders Navbar → DeadlineBanner → `main` (which contains the Suspense fallback) → **Footer**.
- Therefore the short skeleton cannot move the footer inside a Suspense boundary; the footer renders immediately beneath it.

### 2.3 The homepage chunk is not preloaded

`dist/index.html` contains only one `modulepreload` (React vendor) and one stylesheet. The homepage chunk is fetched only after the entry module executes.

`dist/assets/HomePage-BsYTUI-N.js` statically imports:

- `featureRegistry-BKa5Xdsi.js`
- `guides-DSTBqDLe.js` — 211,817 B raw / 73,998 B gzip
- `calculatorGuides-DflVuIfN.js`
- `historyStore`, icon chunks, `SeoHead`, `AdSlot`, `phase3Tools`, and the main entry itself

The deployed homepage chunk is 7,050 B brotli, but its dependency graph is much larger. On a throttled mobile profile this makes a painted skeleton frame likely, not theoretical. That also aligns with the 270 ms LCP render delay: the client must download and evaluate the page graph before the H1 is re-created.

### 2.4 The footer is static and does not change its own height

`src/components/Footer.jsx` (hash matches `HEAD`):

- Footer root: line 62 — the exact class in the PSI culprit.
- Mobile groups: lines 65-92 — three native `<details>` elements, **closed by default**, with no JS auto-open.
- Desktop grid: line 94 — `hidden ... md:grid`; not active at the 412 px mobile viewport.
- Bottom row: lines 199-210 — static disclaimer and copyright.
- Logo: `src/components/ui/BrandLogo.jsx:11-36` — SVG with explicit `width="32" height="32"` and `viewBox="0 0 36 36"`.
- No `<img>`, no webfont, no data-dependent content, no dimensions that depend on JavaScript.

The CSS responsible for the footer’s own layout is exclusively Tailwind classes in `Footer.jsx` (`border-t`, `bg-white`, `py-10`, `space-y-2`, `md:hidden`, `md:grid`, etc.). There is no late footer stylesheet, no font swap, and no image decode.

`<details>` expansion is user-initiated and therefore excluded from CLS by the `hadRecentInput` rule.

### 2.5 Responsive breakpoints are CSS-only

- Navbar logo text switches at `min-[380px]`; PSI’s 412 px viewport is above that breakpoint both before and after hydration.
- Footer switches from mobile accordions to the desktop grid at `md` (768 px); no runtime resize occurs.
- `HomeToolsDirectory` has a sticky filter block at `top-[62px]`; its position is static at first render.
- No component listens to `resize` to change layout on the homepage.

### 2.6 No font or image shift is evidenced on mobile

- Tailwind’s sans stack is `Inter, system-ui, -apple-system, ...` (`tailwind.config.js`); **no `@font-face`, Google Fonts link, or font file exists in `dist`** (`find dist/assets -name '*.woff*'` returned none).
- `src/styles/tokens.css:27` defines `--es-font-sans` with “Plus Jakarta Sans”, but it is not used to load a webfont and no network font request is made.
- The homepage has no `<img>` elements above the footer. The hero uses an inline SVG (`src/components/ui/Illustrations.jsx:4-32`) and is hidden below `lg` (`src/pages/HomePage.jsx:264-266`), so it is not rendered at the PSI mobile viewport.
- The footer SVG has explicit intrinsic dimensions.
- No image dimension shift is supported by the artifacts.

### 2.7 The H1 is server-rendered, then re-created on the client

- H1 markup: `src/pages/HomePage.jsx:212-214`.
- Text source: `src/data/translations.json:77` (`heroTitle`).
- The H1 is present in `dist/index.html` and in the deployed HTML.
- It is removed when `createRoot` replaces the prerendered DOM with the lazy fallback, then re-created when `HomePage` resolves.
- The only render-blocking resource is the global stylesheet. The 270 ms render delay therefore has two plausible contributors: (a) network/parse of that stylesheet (~120 ms estimated by PSI), and (b) the lazy homepage graph delaying the re-created H1. A trace is required to split them precisely.

### 2.8 The 12.1 KiB render-blocking request is the global Tailwind stylesheet

| Property | Value |
|---|---|
| Built file | `dist/assets/index-DszsY7dy.css` (same hash referenced by the live site) |
| Raw size | 61,556 B |
| Local gzip | 10,677 B |
| Live Cloudflare brotli download | 10,660 B |
| Source | `src/styles/index.css` → `@import './tokens.css'` + `@tailwind base/components/utilities` + print styles |
| Link | The only `<link rel="stylesheet">` in `dist/index.html`; `crossorigin`, no `media` attribute |
| Other render-blocking JS | None: the entry is `type="module"` (deferred); `react-vendor` is `modulepreload`, not render-blocking |

PSI’s 12.1 KiB estimate is consistent with this stylesheet’s transfer size plus request/estimate overhead. It is not AdSense, and it is not a second hidden stylesheet.

### 2.9 AdSense is not present in the measured page

- `src/components/AdSlot.jsx:37-39` returns `null` when `ADSENSE_CLIENT` is empty.
- `src/config/siteConfig.js:25-26` reads `VITE_ADSENSE_CLIENT`; no `.env.production` is present in the repo.
- The fetched live homepage contains no `adsbygoogle`, no `<ins>`, and no `ca-pub-...` string.
- `HomePage.jsx:311` renders `<AdSlot label="Advertisement" />`; in the measured build it produces nothing.
- If ads are enabled later, `AdSlot` reserves only `min-h-[100px]` and the actual responsive ad can be taller; that is a future CLS risk after ad consent, but it is not the current PSI culprit.

### 2.10 Consent, PWA, service worker, and Cloudflare beacon

- **Consent banner:** `ConsentBanner.jsx:32-35` is `position: fixed` at `bottom-0`. It can overlay content but cannot push the footer.
- **Deadline banner:** `DeadlineBanner.jsx:7-21` starts `null` and only appears after an effect if the user has saved exams closing within 3 days. It is in normal flow above `main` when present.
- **PWA status:** `PwaStatusBar.jsx:5-11, 37-42` starts hidden and can add a normal-flow banner inside `main` after `beforeinstallprompt` or an offline event.
- **Service worker:** registered on `window.load` (`src/main.jsx:12-21`); service workers cannot modify the DOM. `public/sw.js` is network-first for HTML and does not inject elements. It cannot explain a first-load footer shift.
- **Cloudflare beacon:** `src/utils/analytics.js:22-29` injects `https://static.cloudflareinsights.com/beacon.min.js` with `defer` **only after analytics consent**. A Cloudflare edge-injected beacon is also possible. The fetched live HTML does not contain it. It is asynchronous, outside layout flow, and does not render visible content. Its presence in the network dependency tree is not evidence that it causes CLS. **Do not remove it without a trace showing an actual layout or blocking effect.**

### 2.11 CLS arithmetic cross-check

PSI mobile viewport is 412 × 823 CSS px. If a fully visible footer of height `H` moves completely out of the viewport, with no other visible shifted elements, the expected CLS is approximately `H / 823`.

Observed CLS `0.482` → `H ≈ 397 px`.

The mobile footer is expected to be in that range:

- 3 closed accordion summaries × ~40 px = ~120 px, plus gaps/margins
- bottom row: `mt-10` + `pt-6` + a 6-8 line 11 px disclaimer + copyright
- container `py-10`

This match is strong supporting evidence. It is not a substitution for a trace: other shifted elements (if any) and partial visibility can change the exact accounting.

---

## 3. Root cause ranked by confidence

### Rank 1 — **High confidence:** prerender discarded + lazy homepage skeleton puts footer in view, then homepage mount pushes it down

This is the only identified sequence that explains all of the following simultaneously:

- The culprit is the footer rather than a content block.
- CLS is large (0.482), far larger than a banner-sized shift.
- TBT is only 10 ms, so this is not a long-task/JS-blocking artefact.
- The homepage H1 is the LCP element and has a 270 ms render delay despite being present in the initial HTML.
- The build contains a fully prerendered page, yet the deployed JS uses `createRoot` and a lazy `HomePage`.

Step-by-step expected frame sequence:

```
T0  HTML + CSS          full homepage DOM, footer far below viewport; H1 painted
T1  module executes     createRoot replaces the full prerender
T2  first client commit Layout + PageFallback skeleton + Footer
                        footer now near y≈350-450, inside 412×823 viewport
T3  HomePage chunk      HomePage + featureRegistry + guides + calculatorGuides load
T4  Suspense resolves   full homepage replaces skeleton
                        footer moves thousands of px down, fully out of viewport
                        => LayoutShift entry attributed to <footer>
```

Why the footer is selected: it is the only in-flow element that is visible in both T2 and T4 at different positions. The skeleton blocks are replaced in place by the hero, so they do not move the top of the page; the footer is below them and is displaced by the entire homepage height.

This affects every prerendered route with a lazy page component; the homepage is simply the route where the short skeleton brings the footer into the viewport.

### Rank 2 — **Medium confidence (real-session contributors, not evidenced in the fresh PSI run):** post-mount in-flow height changes

These can add CLS for returning users, and must be considered when validating the fix:

| Component | Behaviour | Why it can shift the footer |
|---|---|---|
| `src/pages/HomePage.jsx:140-145, 270-306` | `recentItems` starts `[]`; effect loads localStorage and conditionally inserts a “Recently Used Settings” section after the hero | Adds a section above the directory/footer after first paint |
| `src/components/DeadlineBanner.jsx:7-21` | Starts `null`; effect loads saved exams and conditionally renders a normal-flow banner above `main` | Pushes the entire page down |
| `src/components/PwaStatusBar.jsx:5-11, 37-42` | Starts hidden; `beforeinstallprompt`/offline events add a normal-flow banner at the top of `main` | Pushes content/footer down |
| `ConsentContext` / `LanguageContext` / `ThemeContext` | Initial state reads localStorage (language, theme) or consent state during render | Safe while using `createRoot`; **becomes a hydration-mismatch/CLS risk if `hydrateRoot` is introduced without changing the initializers** |

A fresh PSI profile has no saved exams, recent history, prior language, or consent, which is why Rank 1 remains the primary explanation for the reported 0.482. Real users may see additional shifts from Rank 2.

### Rank 3 — **Low, conditional:** AdSense slot expansion after consent

Not present in the measured page (`AdSlot` renders nothing when `VITE_ADSENSE_CLIENT` is unset). If enabled later, `min-h-[100px]` does not guarantee the final ad height. This is a future risk, not the current cause.

### Rank 4 — **Low, desktop-only:** hero SVG has no intrinsic `width`/`height`

`HeroIllustration` has `viewBox="0 0 320 220"` and `className="h-auto w-full max-w-[300px]"`, but no `width`/`height` attributes (`src/components/ui/Illustrations.jsx:6-11`). It is inside `hidden justify-center lg:flex` (`HomePage.jsx:264-266`), so it is not rendered at the PSI mobile viewport. A desktop pre-CSS resize is possible in principle; it is not the mobile CLS evidence.

### Rank 5 — **Not supported by evidence:** footer internals, fonts, images, Cloudflare beacon, service worker, CSS transitions

- Footer SVG: fixed 32 × 32.
- No web fonts are loaded.
- No homepage images above the footer.
- Mobile footer accordions are closed and require user input to expand.
- Cloudflare beacon is async and layout-neutral.
- Service worker does not alter DOM.
- No transition/animation changes footer height.

### What the footer is doing

The footer is **not** resizing. It is shifted by an upstream layout change: the main area goes from ~280 px (skeleton) to the full homepage height. The footer’s static content is identical in SSR and client markup (only `useId`-generated SVG gradient IDs differ, which do not affect dimensions).

---

## 4. Potential causes requiring browser trace verification

These are not claimed as causes; they are the checks needed to close the remaining uncertainty:

1. **LayoutShift timeline and sources.** Capture a Lighthouse/Chrome trace on a throttled mobile profile and inspect `PerformanceObserver` entries for `layout-shift`. Confirm the footer’s first painted position, its second position, and that no other in-flow element contributes.
2. **Whether a skeleton frame is painted.** On a fast/cached load the two React commits may occur within one frame. The PSI cold-load trace should show whether `PageFallback` was painted and for how long.
3. **LCP candidate changes.** Check whether LCP changes from the initial SSR H1 to the re-created H1, and how much of the 270 ms is CSS versus the lazy homepage graph.
4. **Hydration mismatch warnings.** Although the current entry uses `createRoot`, console warnings can reveal future `hydrateRoot` blockers (theme/language/consent initialisers, `FormziloAssistant` Suspense template).
5. **Returning-session state.** Test with saved language (`ta`/`hi`), dark theme, consent, saved exams, recent history, and PWA install prompt to quantify Rank 2.
6. **Cloudflare beacon.** Identify whether it is edge-injected or application-injected, whether it is `defer`/async, and whether it appears before first paint. No removal should be considered unless it blocks rendering or injects visible DOM.
7. **Service worker control.** Test a cold load, a repeat load, and an offline-fallback load. The HTML path is network-first, but a stale cached HTML/JS combination can produce different boot behaviour.
8. **Ad/consent state.** Confirm the PSI run had no ad consent and no `VITE_ADSENSE_CLIENT`; test a consented run separately before/after any ad change.

### Suggested capture commands (Chrome-capable machine; do not run against production without approval)

```bash
# Local production build preview
npm run build
npm run preview -- --port 4173

# Lighthouse mobile, cold profile, 3 runs
npx lighthouse http://localhost:4173/ \
  --only-categories=performance \
  --preset=desktop=false \
  --form-factor=mobile \
  --screenEmulation.mobile=true \
  --throttling-method=simulate \
  --output=json --output-path=./tmp/lh-mobile.json

# Then inspect:
#   audits['layout-shifts'].details.items
#   audits['layout-shift-elements'].details.items
#   audits['largest-contentful-paint-element'].details.items
#   audits['render-blocking-resources'].details.items
```

No Chromium is available in this environment, so no new Lighthouse trace was produced here. The PSI API also returned HTTP 429 (quota exceeded) when queried without a key.

---

## 5. Exact component and file references

| Area | File | Lines / detail |
|---|---|---|
| Client mount | `src/main.jsx` | 3-10 — `createRoot(...).render(...)` |
| Lazy initial route | `src/App.jsx` | 12 — `HomePage: lazy(...)` |
| Skeleton fallback | `src/App.jsx` | 62-75 — `PageFallback`; ~280 px |
| Suspense placement | `src/App.jsx` | 85-89 — boundary inside `Layout` |
| Footer outside boundary | `src/components/Layout.jsx` | 42-47 — `main`, `Footer`, `MobileBottomNav` |
| Prerender injection | `scripts/generate-seo-shells.mjs` | 39-69 — full HTML into `#root` |
| SSR tree | `src/entry-server.jsx` | 117-137 — `renderToString`, `SYNC_PAGES`, no client Suspense wrapper |
| Footer root | `src/components/Footer.jsx` | 62 — exact PSI culprit class |
| Mobile accordions | `src/components/Footer.jsx` | 65-92 — closed native `<details>` |
| Desktop footer | `src/components/Footer.jsx` | 94 — `hidden ... md:grid` |
| Footer logo | `src/components/ui/BrandLogo.jsx` | 11-36 — fixed 32 × 32 SVG |
| H1 | `src/pages/HomePage.jsx` | 212-214 |
| H1 copy | `src/data/translations.json` | 77 — `heroTitle` |
| Recent history insertion | `src/pages/HomePage.jsx` | 140-145, 270-306 |
| Ad slot | `src/components/AdSlot.jsx` | 37-42 (null when unconfigured), 52-60 (consent) |
| Consent banner (fixed) | `src/components/ConsentBanner.jsx` | 28-35 |
| Deadline banner (flow) | `src/components/DeadlineBanner.jsx` | 7-26 |
| PWA status (flow) | `src/components/PwaStatusBar.jsx` | 5-42 |
| Service worker registration | `src/main.jsx` | 12-21 |
| Service worker fetch logic | `public/sw.js` | 43-89 |
| Analytics beacon (consent-gated) | `src/utils/analytics.js` | 22-29 |
| Global CSS source | `src/styles/index.css` | 1-53; imports `tokens.css`; Tailwind layers |
| Global CSS build | `dist/assets/index-DszsY7dy.css` | 61,556 B raw / 10.66 KiB br |
| Homepage chunk | `dist/assets/HomePage-BsYTUI-N.js` | 23,944 B raw / 6,910 B gzip |
| Guides dependency | `dist/assets/guides-DSTBqDLe.js` | 211,817 B raw / 73,998 B gzip |
| Deployed entry | `https://formzilo.in/assets/index-pLe4YDkm.js` | Contains `createRoot`, no `hydrateRoot` |
| Deployed homepage chunk | `https://formzilo.in/assets/HomePage-CQeKV12H.js` | 7,050 B br; lazy-loaded |

---

## 6. Recommended minimal fixes

**Do not implement yet.** These are ordered by leverage and risk. The first two address the actual mechanism; the rest are secondary or defensive.

### 6.1 Structural fix (recommended): restore hydration and keep the initial route synchronous

This is the only fix that addresses the root cause and the LCP/SEO regression together.

1. **Switch the production mount to `hydrateRoot`:**
   ```js
   // src/main.jsx
   import { hydrateRoot } from 'react-dom/client';
   hydrateRoot(document.getElementById('root'), <StrictMode><App /></StrictMode>);
   ```
   This preserves the prerendered homepage instead of clearing it.

2. **Make the initially matched route synchronous.** At minimum, import `HomePage` eagerly in `App.jsx` (or build per-route hydration entries that statically include the matched page). Keep other pages lazy. If `HomePage` remains lazy, hydration will suspend and the same skeleton/footer shift can occur.
   - Trade-off: the homepage chunk (~6.9 KiB gzip) and its synchronous dependency graph move into/attach to the entry. That partially reverses Phase 3’s entry-size win. It is the price of stable first paint; a per-route entry or a resolved-chunk preload can recover some of it.
   - Do not “preload only” while keeping `React.lazy` and assume hydration will not suspend; verify with a trace. The lazy promise still suspends on first read in the tested React version.

3. **Align SSR and client trees.** `entry-server.jsx` renders `Layout > AppRoutes` without the client `<Suspense>` wrapper. Add the same boundary around `AppRoutes` on the server (safe because `SYNC_PAGES` resolves immediately), or remove the client boundary for the matched eager route. The goal is no hydration mismatch and no fallback on first load.

4. **Remove the server-unfinished Suspense boundary for `FormziloAssistant`.** `renderToString` emitted a `<!--$!--><template data-msg="The server did not finish this Suspense boundary...">` marker in `dist/index.html`. Render the assistant client-only after a mount effect (matching server and first client render), or switch to a streaming SSR API that supports Suspense. This is a hydration blocker even if it is visually fixed-positioned.

5. **Make localStorage-backed initial state hydration-safe.** This is mandatory before shipping `hydrateRoot`:
   - `LanguageContext.getInitialLanguage` currently falls back to `localStorage` during the first client render (`src/context/LanguageContext.jsx:25-42`). A returning user with `ta`/`hi` saved but `/` in the URL would get different text on the client than the SSR’s English tree → hydration mismatch, fallback to full client render, and the CLS returns. Use the pathname-derived language for the first render and apply the saved preference in an effect (or redirect to the prefixed URL).
   - `ThemeProvider.getInitialTheme` reads `localStorage`/`matchMedia` during render (`src/context/ThemeContext.jsx:12-27`). The inline script already sets `html.dark` before paint; the React state should start from a stable value and sync in an effect.
   - `ConsentProvider` reads storage during render (`src/context/ConsentContext.jsx:25-46`); server renders the banner, a returning client may not. Start with the server-compatible default and hydrate the stored state in an effect, or supply the state via an inline bootstrap script.

6. **Verify no hydration warnings.** Add a test that mounts the production HTML with `hydrateRoot` and fails on hydration mismatch. React silently falling back to a client render would recreate the original CLS.

**Expected result:** the footer remains below the viewport from first paint through hydration; the H1 LCP is the original SSR node; no skeleton frame is visible on the homepage.

### 6.2 Quick CLS mitigation (if hydration must wait): reserve viewport height during suspension

If a full hydration refactor is deferred, the smallest change that removes the *footer* shift is to keep the footer below the fold while the skeleton is showing:

- Give `PageFallback`/the Suspense fallback a viewport-height reserve, e.g. `min-h-[calc(100vh-...)]`, or add a min-height to `main` while the initial route is unresolved.
- Alternatively, render the footer inside the same Suspense boundary (or omit it until the initial route resolves), so it is not visible in the short state.

This prevents the footer from being visible during the skeleton frame. It is a **mitigation, not the root fix**: the prerendered page is still discarded, the H1 is still re-created, and the site still depends on JS for first paint. It may reduce CLS without improving LCP.

### 6.3 Secondary in-flow shifts for real users

- **DeadlineBanner:** reserve a fixed slot, render it as an overlay/toast, or bootstrap saved-exam state before first paint; do not insert a normal-flow banner after the first frame without reserving space.
- **Recent history:** load into a reserved container or move the entry point below the fold; or bootstrap from an inline pre-hydration script. A conditional section inserted near the top has a large shift potential.
- **PWA install prompt:** render as a fixed toast or reserve its height; `beforeinstallprompt` is inherently post-load.
- **Language/theme/consent:** follow 6.1.5 regardless of whether hydration is adopted; stable first render is good practice.

### 6.4 AdSense (future, only if enabled)

- Reserve the actual ad format height per breakpoint (not just `min-h-[100px]`), or use a fixed-height container for the chosen format.
- Keep the non-consented placeholder the same height as the consented slot.
- Do not let the ad script insertion happen above the footer without a reserved box.
- This is not part of the current PSI evidence; no ad markup was present in the measured page.

### 6.5 LCP / render-blocking quick wins (separate from CLS)

- The 270 ms H1 render delay is dominated by the single render-blocking stylesheet and the lazy homepage re-render. Inline critical above-the-fold CSS and load the remainder without blocking, or reduce the Tailwind payload.
- Add explicit `width="320" height="220"` to `HeroIllustration` for desktop robustness.
- Keep `modulepreload` for the React vendor; consider preloading the homepage chunk only as part of the hydration plan, not as a standalone fix.

---

## 7. Potential regressions and testing requirements

### 7.1 Regressions to watch when implementing hydration

| Risk | Why | Required test |
|---|---|---|
| Main-entry JS grows | Eager `HomePage` pulls its graph into/attached to the entry | Compare bundle sizes; keep the homepage graph out of non-home routes; verify Phase 3 wins are understood |
| Hydration mismatch from language storage | SSR `/` is English; saved `ta`/`hi` changes first client render | Test `/`, `/ta`, `/hi` with each saved language; zero hydration warnings |
| Hydration mismatch from theme storage | SSR light default vs saved dark theme | Test dark/light/system; verify only colors change, no layout |
| Hydration mismatch from consent | Server renders banner; returning user has consent | Test first visit, accepted, essential-only, custom; verify banner is fixed and no in-flow shift |
| Suspense template for assistant | `renderToString` cannot finish the lazy assistant boundary | Test production HTML hydration; no `<!--$!-->` template mismatch; assistant still opens |
| Lazy routes other than home | Every prerendered route currently has the same structural issue | Direct-load test all route groups; measure CLS on a sample of long pages |
| Footer visibility | Quick mitigation could hide the footer for crawlers/users | Ensure prerendered footer remains in HTML; no permanent `display:none`; accessibility and internal-link checks |
| Service worker stale shell | Cached HTML with new hashed assets | Cold, repeat, and offline loads; cache version bump if needed |
| SEO/Helmet | Hydration changes head handling | Re-run canonical/sitemap/links checks; ensure no duplicate title/meta/JSON-LD |
| Homepage LCP | Eager import changes the waterfall | Lighthouse mobile: LCP element remains the H1; LCP time does not regress; TBT stays low |
| Ad/consent behaviour | Hydration-safe consent refactor could break gating | Verify no AdSense/analytics before consent; verify ad load after consent |

### 7.2 Required verification after any fix

1. `npm run build`, `npm run test`, `npm run check:content`, `npm run check:rules`, `npm run check:duplicates`, `npm run check:links`, `git diff --check`.
2. Route counts preserved: 22 document, 42 student, 8 Phase 3, 17 exam, 18 navbar entries; 822 prerendered routes / 69 canonical URLs.
3. Lighthouse mobile, cold profile, **3 runs**:
   - CLS < 0.1 (target; ideally < 0.05).
   - Footer is not a layout-shift source.
   - H1 remains the LCP element; render delay is understood.
   - TBT/INP not regressed.
4. Trace check: `layout-shift` entries show no footer movement; no other source > 0.05.
5. Fresh-profile run and returning-profile run (language, theme, consent, saved exams, recent history, PWA prompt).
6. Direct-load checks on `/`, `/ta`, `/hi`, a document route, a student route, an exam route, and a 404; verify no blank main content and no hydration console errors.
7. Verify prerendered HTML still contains the h1, footer, and internal links; `check:links` and sitemap unchanged.
8. Verify service worker offline fallback and Cloudflare beacon/AdSense behaviour are unchanged.
9. Desktop and tablet spot checks (hero SVG dimensions, footer breakpoints).

### 7.3 Rollback

Keep the fix isolated to the client mount/initial-route/hydration-safety changes. A rollback should restore the current `createRoot` + lazy state exactly; do not combine this with Phase 3.1 route/navbar changes or Phase 4 visual work.

---

## 8. Quick wins vs structural fixes

| Type | Change | Fixes footer CLS? | Fixes LCP? | Risk / note |
|---|---|---|---|---|
| **Structural** | `hydrateRoot` + eager initial route + SSR/client Suspense parity | **Yes** | **Yes** (preserves SSR H1) | Requires hydration-safe state refactor; main-entry size trade-off |
| **Structural** | Per-route hydration entries / resolved initial route | Yes | Yes | More build complexity; best long-term for 822 routes |
| **Mitigation** | Reserve viewport height in `PageFallback`/main while suspending | Likely (keeps footer below fold) | No | Hides symptom; prerender still discarded |
| **Mitigation** | Move/hide footer during initial suspension | Likely | No | Must not affect crawlers/accessibility; not a root fix |
| **Secondary** | Reserve/overlay DeadlineBanner, recent history, PWA prompt | Real-user CLS only | No | Needed for field CLS |
| **Quick win** | Inline critical CSS / defer non-critical CSS | No | Helps ~120 ms | Avoid FOUC/CLS regression; test |
| **Quick win** | Explicit hero SVG width/height | No (desktop only) | No | Low risk |
| **Quick win** | Preload homepage chunk | No | Small | Skeleton still paints; not a fix |
| **Future** | Fixed-height AdSense containers | Future ad CLS | No | Not active today |

---

## 9. What not to do

- **Do not remove or delay the Cloudflare beacon based on this evidence.** It is async, layout-neutral, and not present in the fetched origin HTML; the network tree alone is not proof of causation.
- **Do not hide the footer permanently** or remove it from prerendered HTML. That would trade CLS for SEO/accessibility/content loss.
- **Do not add arbitrary `min-height` values to the footer.** The footer is not resizing; the main area is.
- **Do not switch to `hydrateRoot` alone.** Without eager route content and hydration-safe initial state, it can produce the same skeleton swap or a full client fallback with hydration errors.
- **Do not make the global stylesheet asynchronous without a critical-CSS plan.** That would likely create a flash of unstyled content and a much larger CLS.
- **Do not claim a Lighthouse/CLS improvement until measured.** No Chrome/Chromium trace is available in this environment, and the PSI API returned a 429 quota error.

---

## 10. Investigation status

- Source files modified: **none**.
- Git operations: **none** (no commit, push, deploy, reset, revert).
- Existing uncommitted Phase 3/3.1 work: preserved and untouched.
- New file created: **this report only** (`docs/FORMZILO_CLS_ROOT_CAUSE_REPORT.md`).
- Browser trace: **not captured** (no Chromium available; PSI API quota exceeded). Findings are based on source inspection, the built artifacts, the deployed HTML/JS, the supplied PSI numbers, and the CLS arithmetic.
- **STOP.** Await approval before implementing any fix.
