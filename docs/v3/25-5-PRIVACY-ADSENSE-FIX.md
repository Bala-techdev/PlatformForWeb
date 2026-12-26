# Level 25.5 · Analytics consent and advertising safeguards

The Level 25 reports are historical. This addendum addresses F5 and F6 locally. Advertising and production measurement remain off by default.

## F5 · Consent and event integration (22A)

- The provider previously initialized only on grant. Revocation updated the UI without resetting the module. The event helper had no production callers.
- ConsentContext starts denied, restores only explicit current-version boolean grants, synchronizes tabs and page restoration, and handles local data clearing. Legacy-only decisions require a fresh choice. Failed writes disable optional services and warn the user. If the browser blocks deletion, clear site data before reloading.
- Withdrawal resets consent and duplicate history, aborts pending requests and invalidates asynchronous completions. There is no background event queue, replay, automatic pageview script or unload beacon. Requests already received cannot be recalled.
- Layout records eligible tool views. Search, favourites, language controls, calculator edits, resizer presets, image processing and Flow batches emit the other approved events. Download completion means the browser received the export action. It cannot establish a disk save.
- Only a fixed subset of registry IDs and enumerated properties pass. No raw search, input, filename, file data, OCR, exception text, path, query, hash or referrer is included. Customer sessions are excluded. Identical actions within two seconds are coalesced, which can undercount rapid intentional repeats.
- Optional delivery requires both VITE_ANALYTICS_ENABLED=true and VITE_PLAUSIBLE_DOMAIN=formzilo.in plus a current stored grant. POST uses a constant site root and omits credentials. The recipient would see IP and browser metadata. The former automatic Cloudflare beacon is not loaded by the app.

## F6 · Advertising boundary (21B, 21C)

The old loader accepted any nonempty client and several processing pages mounted bare units. Only the exact guide index, including localized variants without query or fragment, retains a possible slot. The inert frame has a visible label, bounded unit area and reserved space. Disabled placements render nothing. No ad script or live publisher adapter is installed. The application leaves all Google consent signals denied.

Client and slot shape checks, an explicit owner flag, local preference and a separately approved consent adapter are required. Environment values alone cannot activate ads. A pending mount is cancelled on withdrawal or unmount and rechecks eligibility. Tests cover delayed cancellation, malformed settings, blocked paths and a noninteractive frame.

## External steps still on hold

1. Obtain owner authorization and verify the [publisher ID](https://support.google.com/adsense/answer/105516?hl=en), site/account approval, actual unit and seller record. ads.txt remains commented. Syntax checks cannot verify ownership.
2. Google requires a [certified CMP integrated with the IAB TCF](https://support.google.com/adsense/answer/13554116?hl=en) for personalized ads in the EEA, UK and Switzerland. Formzilo blocks all advertising globally pending a reviewed integration, regional consent and withdrawal tests. The local banner cannot supply that certification.
3. Review the [placement rules](https://support.google.com/adsense/answer/1346295?hl=en), real creative dimensions, layout shifts, SPA teardown, auto-placement exclusions and disclosures before activation. Verify that the hosting platform injects no automatic analytics. Provider dashboards and live edge behavior remain untested.

## Local evidence

Node 22, isolated production build and Chromium. For the mock variant build with VITE_ANALYTICS_ENABLED=true, VITE_PLAUSIBLE_DOMAIN=formzilo.in, VITE_ADSENSE_CLIENT=invalid and VITE_ADSENSE_OWNER_AUTHORIZED=true. Run tests/e2e/privacy-consent.spec.mjs with MOCK_ANALYTICS=1 only against that local variant. The fixture blocks service workers and intercepts off-origin traffic. No vendor receives test data.

- First visit and denial produced zero optional requests. The mock captured tool_view, preset_selected once for two quick clicks, then tool_view for Flow. Exact body assertions excluded synthetic query and fragment values. Cookie and Referer were absent.
- Accept All followed by Essential Only stopped further actions in both tabs and remained denied on reload. No ad requests occurred with invalid configuration.
- Starting a customer session with both personal preferences granted produced no additional requests on the resizer, guide index or Flow. No ad element or Google ad script appeared. The personal Flow view before the handoff was the only mock POST.
- All three mock-provider browser tests passed. The default production build used no provider. The timer cancellation, sanitizer, blocked customer marker, aborted fetch, re-grant deduplication reset and stale completion checks passed in Vitest.
- Node 22.24.0 ran 307 passing tests across 57 suites. Production build generated 591 routes and 116 canonical sitemap URLs. Lint, QA crawl, parity, links, schema, sitemap, duplicate and placeholder checks passed. The build still warns about large chunks.
- Final default Chromium run passed 89/89 with two workers. An earlier three-worker run timed out waiting for the customer inactivity indicator. That unchanged test passed three isolated repetitions and the full rerun. The cause of the intermittent timeout is unconfirmed.
