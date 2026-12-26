# Level 25.1 · Customer session isolation

**F1 resolved in local Chromium testing.** Applies to 17A, 21A, 23A, T001, T022 and T084–086. This does not close 25A or the other release findings. The original audit is unchanged. Development branch formzilo-v2-premium-indigo, base e793bfe (only the eight audit documents differ from 129effb).

## Before and after

Before editing, ran the production preview of 129effb and entered Synthetic25 in /resume-maker → Full Name. Opened /flow → Browsing Centre → New Customer Session and reopened the editor. Chromium returned Synthetic25. The panel cleared its own queue and recent history but left other tools mounted or able to restore independent browser drafts. ResumeMakerTool writes the entire saved list automatically. The exam profile and career versions use additional keys. The old panel timer also disappeared when the panel unmounted.

After the change the same pre-existing personal name no longer appeared in the shared editor. It remained intact in personal storage. A separate customer Alpha251 entered only after starting shared mode did not reappear for Beta251. Neither customer name was found in localStorage or sessionStorage in the tested tabs.

## Operator procedure and scope

1. Use a dedicated browser profile or Guest window. Before entering any customer information, open Flow → Browsing Centre → New Customer Session. Check for the temporary-draft notice. A transition affects other open Formzilo tabs in this origin and can discard unsaved work.
2. End Session from any tool or start the next customer from Flow. Verify the new page and check other tabs. If an isolation warning appears, do not hand over the browser. Close all Formzilo windows and use a clean Guest environment.
3. Shared mode stays enabled across reloads and after End Session. This prevents an unauthenticated handoff from revealing the operator's saved personal workspace. There is no in-app unlock. Use a separate personal profile. An operator intentionally restoring an existing profile must close all app tabs and remove only the formzilo.sharedDevice.v1 marker in browser storage before reopening. Do not do that on a public terminal.
4. Downloads, browser history, autofill, clipboard, OS print queues and printer history require separate operator cleanup. Browser storage is not a security boundary against someone with developer tools. Prior personal data was not erased. Data entered before starting the first session cannot reliably be distinguished from personal drafts.

## Implementation and investigation

- src/utils/customerSession.js and src/main.jsx bind a document to an opaque generation, session counter and active or ended flag. The marker contains no customer content. Handoff disables storage access, clears memory, unmounts React, verifies the marker write, removes the current URL payload and reloads the Flow centre. A failed transition shows a blocking warning. Other tabs compare the marker on storage, focus and visibility events. Page cache restoration forces reload. Shared inputs request autocomplete off.
- A document lifetime bounds React contexts, file transfers, QR/Wi-Fi/UPI inputs, OCR results, spreadsheet cells, editor state, images and PDF previews. Unmount runs workspace cancellation and URL cleanup. Document replacement discards remaining dedicated workers, timers and object URLs. No claim of physical memory erasure. Shared drafts do not survive a full document navigation. Per-tab inactivity timers apply beyond the Flow panel. An idle tab can end the shared generation across tabs.
- src/utils/localStorageCompat.js routes current and legacy entries through customerStorage. In shared mode only consent, language and theme use the persistent preference path. Career versions, applications, custom presets, document recipes, DataLab settings and Flow recipes use the same boundary even when bypassing the compatibility helper. Personal mode keeps its original stores. Device operator rates and centre preferences remain separate.
- No application customer-data IndexedDB or sessionStorage writer was identified. No origin-wide deletion or unrelated database purge was added. Existing OCR language assets, PWA caches, user preferences and unrelated keys remain. The OCR test edits output directly and does not establish OCR engine availability (F2).
- src/components/Layout.jsx exposes the session action. src/components/flow/BrowsingCentrePanel.jsx and FlowWorkspace.jsx use the central handoff and centre landing tab. src/utils/browsingCentre.js re-exports operatorPreferences.js. The legacy queue helper is not the handoff. Both privacy pages route shared-mode clearing to End Session rather than deleting personal keys.

## Evidence

Local isolated Vite production build, Node 22.24.0, external Playwright runner and Chromium. No repository dependency changes.

- Before implementation, the original audit browser probe returned “after session Synthetic25”.
- Initial focused suites (levels 2, 12 and 17) passed 19/19. src/tests/customer-session.test.js adds memory and legacy isolation, denied reads and stale-generation writes.
- npm run build generated 591 routes and 116 sitemap URLs. npm run lint, npm run qa, and check:parity, check:links, check:schema, check:sitemap, check:duplicates and check:placeholders all exited 0. Entry bundle 522.89 kB raw, 151.88 kB gzip. Existing chunk size and SSR test warnings remain.
- First npm test alongside the browser suite passed 295/297 with a route timeout and subsequent missing Tools button assertion in phase5-launch. Repeating the full suite with npm test -- --maxWorkers=3 --minWorkers=1 passed 297/297 across 54 files. No assertions or timeouts changed.
- Playwright test -c local.config.mjs --workers=3 passed 75/75, including three tests in tests/e2e/customer-isolation.spec.mjs. The additional inactivity scenario passed separately (76 distinct Chromium cases). The local config uses preview on 127.0.0.1:4173 and a local Chromium executable.
- Two-tab scenario covered personal data preservation, temporary résumé versions, exam profile, Wi-Fi, UPI, editable OCR output, Word text, spreadsheet input, generated PDF preview, customer switch, reload, back and forward. The failure case simulated a throwing marker write. The Flow case verified the old blob URL could no longer be fetched and a delayed synthetic timer could not write after handoff. The clock case kept the exam field at nine minutes and expired it after ten minutes. This is not a stress test of every third-party processor.
- Still pending physical Safari, Android, suspended and restored browser processes, old clients from before this update, and deployed service-worker upgrade checks. Close older clients before operational use. No merge, push or deployment.
