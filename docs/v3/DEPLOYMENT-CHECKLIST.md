# 25A · deployment held

For a later authorized release only. Nothing here grants permission to publish.

- [ ] Record candidate hash, owner, outstanding gates and evidence. Resolve F1 first with two users and a synthetic profile, then F2 with real headers. Close or formally disposition every P0/P1 matrix row. Keep provider integrations off. No unreviewed exception for customer exposure.
- [ ] Reproduce FINAL-TEST-RESULTS on Node 22 and the candidate lockfile in a clean workspace. Build before distribution checks. .github/workflows/verify-and-deploy.yml:17–24 tests before build. src/tests/level19-technical-seo.test.jsx:33 conditionally inspects dist. Require the post-build checks independently.
- [ ] Confirm intended Cloudflare project, production branch, permissions, build environment, origin, output dist and actual hosting mode. wrangler.jsonc:7–10 describes static assets with 404-page and drop-trailing-slash. Do not infer Pages rule behavior from Vite. Inspect environment overrides privately. Avoid automatic production triggers.
- [ ] Capture prior immutable deployment ID and related headers, redirects, SW and asset manifest. Rehearse ROLLBACK-PLAN. Obtain separate permission for a restricted preview with synthetic data.
- [ ] On authorized preview test cold and warm CSP/worker behavior, consent revocation, local reset, two-user isolation, downloads and offline upgrade. Verify 19B and 19C as described in FINAL-SEO-REPORT, including 404 response status. Test mobile Safari and Android Chrome, real camera, keyboard, screen reader, 200% zoom and dark mode.
- [ ] Obtain explicit owner sign-off and deployment authorization after evidence review. Never enable ads or analytics as a side effect.

## First checks after an authorized release

Confirm revision and HTML/assets agree in both fresh and returning browsers. Check homepage, Tools keyboard, language changes, exam warning, Smart Fix, Flow, image output, protected PDF, OCR, resume reset and CSV export. Compare actual bytes and rendered results with known fixtures. Verify robots, sitemap, canonicals, trust pages, rejected consent, service worker version, offline reopen and prior-client upgrade. Record owner, time, outcome and rollback decision without personal inputs.
