# Level 25.9.2 — P1 Service Worker Lifecycle Correction (`23A` / `F10`)

**Branch:** `formzilo-v2-premium-indigo` (base `a037d37`; existing uncommitted Level 25.9.1 `T066` changes preserved untouched)
**Scope:** Service worker update lifecycle, controlled activation, active-work protection, multi-tab coordination, reload-loop prevention, and safe cache cleanup. No merge, push, or deployment.

## 1. Reproduced Defect (Before)

Running headless Chromium against the previous `dist/sw.js` (`v1 = formzilo-offline-831e4a4e1f7851fd`) and swapping the server to a distinct `v2 = formzilo-offline-831e4a4e1f7851fd-v2` without clicking any control reproduced Level 25.9's exact failure:

- `install` in `public/sw.js` called `self.skipWaiting()` unconditionally, booting out the active worker during an open session.
- `activate` called `self.clients.claim()` unconditionally and deleted `formzilo-offline-831e4a4e1f7851fd` immediately (`cacheKeys: ["unrelated-app-cache-v1", "formzilo-offline-831e4a4e1f7851fd-v2"]`).
- `controllerchange` fired immediately (`controllerChangesCount: 1`).
- `registration.waiting` was already `null` (`hasWaiting: false`), yet `PwaStatusBar.jsx` kept showing the stale `"Update now"` button (`updateBannerVisible: true`).
- `PwaStatusBar.jsx` had no `controllerchange` listener, no active-work check, no multi-tab coordination, no reload-loop guard, and no reload after explicit acceptance.

## 2. Changes Implemented

| File | Change |
| --- | --- |
| `public/sw.js` | Removed unconditional `self.skipWaiting()` from `install` (updates now remain in `waiting` state until user approval or all old tabs close). In `activate`, scoped `self.clients.claim()` strictly to true first installations (`obsoleteAppCaches.length === 0 && controlledClients.length === 0`) so first-visit offline tools (including OCR) continue working while active sessions are never hijacked on updates. Always deletes legacy `examsnap-offline-*` caches; defers deleting prior `formzilo-offline-*` caches when `controlledClients.length > 1` so un-reloaded tabs keep their cached assets during a multi-tab transition. Added same-origin source validation (`isSameOriginSource`) on `SKIP_WAITING` and `CLEAR_CACHES`. Unrelated caches and non-cacheable requests (`/api/`, cross-origin, partial 206, query strings) remain untouched. |
| `src/main.jsx` | Registered `/sw.js` with `{ updateViaCache: 'none' }` so update checks bypass the HTTP cache. |
| `src/utils/offlineManager.js` | Added `setActiveWorkBusy`, `clearActiveWorkFlags`, `detectActiveWork` (checks registered busy flags, active Browsing Centre customer session via `activeCustomer()`, visible `[role="progressbar"]`, selected `<input type="file">`, and dirty editable inputs excluding search boxes / `[data-sw-ignore-dirty]`), `recordUpdateReloadIntent`, `canReloadForControllerChange`, `markControllerReloadExecuted` (30 s `sessionStorage` reload-loop guard storing only non-personal `{ scriptKey, reloadedAt }`), and `reloadCurrentPage`. |
| `src/components/PwaStatusBar.jsx` | Attached `controllerchange` synchronously inside `useEffect`; inspected both `reg.waiting` and `reg.installing` on registration lookup; ignored first-install `clients.claim()` transitions; cleared stale `waitingWorker` banner immediately on `controllerchange`. On `"Later"`, collapses to a discoverable `"Update ready"` pill while leaving the worker waiting. On `"Update now"`, checks `detectActiveWork()` and prompts inline confirmation (`"Update & reload"` / `"Keep working"`) when active work exists. Only the tab that explicitly accepted reloads once on `controllerchange` (loop-guarded); other open tabs never auto-reload and instead show a non-disruptive notice (`"A newer version of Formzilo was activated in another tab. Refresh when you are ready."`) with a manual `"Refresh page"` button. |
| `src/tests/level25-9-2-sw-lifecycle.test.jsx` | Added 4 unit/regression tests covering `sw.js` install/activate invariants, `main.jsx`/`PwaStatusBar.jsx` wiring, `detectActiveWork` (busy flags, progressbars, dirty fields, searchbox exclusion), and `canReloadForControllerChange` loop protection. |

## 3. Real-Browser Lifecycle Verification (Chromium + Distinct Local SW Versions)

Tested against the compiled production `dist/` served over HTTP with `public/_headers` rules and `Cache-Control: no-cache, no-store, must-revalidate` on `/sw.js`. Three distinct worker versions (`v1 = formzilo-offline-73079339c1da0ecd`, `v2 = formzilo-offline-73079339c1da0ecd-v2`, `v3 = formzilo-offline-73079339c1da0ecd-v3`) were served dynamically.

| Scenario | Verified Result |
| --- | --- |
| First installation | `activeState: "activated"`, `waitingState: null`, `cacheKeys: ["formzilo-offline-73079339c1da0ecd", "unrelated-app-cache-v1"]`. |
| Sensitive query URL privacy | Navigated to `/word-counter?text=secret-user-input-123`; `hasQueryCached: false` across all caches. |
| New worker installation & waiting state | Switched server to `v2`, called `reg.update()` without clicking: `hasActive: true`, `hasWaiting: true`, `waitingState: "installed"`, `controllerChangesCount: 0`, `v1` cache preserved alongside `v2` and unrelated cache, `"Update now"` banner visible. |
| User postpones update | Clicked `"Later"`: collapsed to visible `"Update ready"` pill; `waitingStillPresent: true`. |
| Active work protection | Typed unsaved draft in `<textarea>`, clicked `"Update now"`: inline warning visible (`activeWorkWarningVisible: true`), `waitingAfterGuard: true`; clicked `"Keep working"`: `draftPreserved: true`. |
| Multiple tabs + user accepts in Tab A | Opened Tab B with its own unsaved draft. Clicked `"Update now"` → `"Update & reload"` in Tab A. **Tab A:** `tabAReloads: 1` (single reload, no loop), `hasWaiting: false`, `hasController: true`, `v1` cache retained temporarily while Tab B stayed open. **Tab B:** `navigations: 0`, `draftIntact: true`, `staleUpdateBtnVisible: false`, `otherTabNoticeVisible: true`, `refreshBtnVisible: true`. |
| Offline reload | Closed Tab B, set offline, reloaded Tab A: loaded cached `/` fallback shell (because the query-string route was never cached) with `offlineNoticeVisible: true`. |
| Manual cache clearing | Clicked `"Clear application cache"` on `/privacy-policy/`: `cacheKeys: ["unrelated-app-cache-v1"]`, `unrelatedStorage: "keep-this-value"`. |
| Single-tab `v3` update cleanup | Seeded `formzilo-offline-obsolete-v0` and `examsnap-offline-legacy-v0`, switched to `v3`, clicked `"Update now"`: reloaded cleanly, `cacheKeys: ["unrelated-app-cache-v1", "formzilo-offline-73079339c1da0ecd-v3"]` (obsolete & legacy app caches deleted; unrelated cache and `localStorage` preserved). |

`consoleErrors: []` across the entire run. Note: the offline reload fell back to `/` specifically because the preceding URL carried `?text=secret-user-input-123` and was excluded from caching; clean-URL offline caching remains intact.

## 4. Automated Checks

- `npm test -- --maxWorkers=3 --minWorkers=1`: **62/62 test files, 328/328 tests passed** (includes new `src/tests/level25-9-2-sw-lifecycle.test.jsx` plus existing `level23-pwa-offline.test.jsx` and `level25-6-medium-fixes.test.jsx`).
- `npm run build`: **PASSED** (591 prerendered HTML routes, 116 indexable canonical sitemap URLs).
- `npm run lint`: **PASSED** (`check:rules`: 231 rules across 29 exams, 0 verified / 0 needs-recheck / 231 unverified; `check:content`: 591 HTML files).
- `npm run qa`: **10/10 PASS** (116 indexable URLs, 116 sitemap URLs).
- `npm run check:parity`, `check:links`, `check:schema` (1,548 JSON-LD blocks), `check:sitemap` (116 URLs), `check:duplicates`, `check:placeholders`: **ALL PASS**.

## 5. Outstanding Hosted Verification & Limits

- **No hosted Cloudflare Pages verification performed:** Real edge `Cache-Control` headers for `/sw.js`, CDN caching behavior, real deployment transitions across live hashes, and rollback rehearsal remain open under `25A` / `13B` / `19B` / `19C`.
- **Cross-browser / device checks:** Verified locally in headless Chromium on Linux only; Firefox, Safari/WebKit, iOS/Android PWAs, and real assistive technologies remain untested.
- **Unrelated Level 25.9 findings remain open:** `F4` (0/231 exam rules verified), `F8`, `F9`, `T069`, `21B`/`21C`, and `25A`. (Level 25.9.1 `T066` remains locally fixed in the working tree awaiting independent re-verification.)
- **Deferred multi-tab cache cleanup:** When Tab A updates while Tab B stays open, prior `formzilo-offline-*` caches are intentionally retained until the next single-tab/no-client activation or manual cache clear.
