# Formzilo V3 production runbook

This is an operator checklist, not authorization. See [release signoff](V3-FINAL-RELEASE-SIGNOFF.md) for the exact application revision and rehearsal records. No automatic merge, rollout, provider activation or DNS changes.

## Before pushing or opening a draft

1. In Cloudflare Workers & Pages, open **platformforweb → Settings → Build**. Record the connected repository, production branch, production and non-production branch filters, PR triggers, root, build and deploy commands, output and environment. Inspect preview URL access and any additional linked project or GitHub deployment integration. Check the private Worker separately. Historical values are main, npm run build and npx wrangler deploy. The [Cloudflare trigger list](https://developers.cloudflare.com/api/builds/triggers/methods/list/) returned 403 here. Enabled version preview URLs alone do not establish trigger safety.
2. Require evidence that pushing formzilo-v2-premium-indigo and opening a PR cannot publish to production or an unprotected preview. If necessary, have the authorized operator exclude this branch or enforce access controls first. Never assume the separate Basic-auth Worker protects production branch previews. Confirm no automatic merge. Recheck the remote tips and diff. Use a fresh checkout, never the local preview workspace for production.
3. Once safe, push only the named branch with a normal fast-forward push. Verify the remote SHA equals the local tip. Search for an open PR with the same head and base, then update it or use [the comparison](https://github.com/Bala-techdev/PlatformForWeb/compare/main...formzilo-v2-premium-indigo) to open a draft. The comparison lacks local commits until pushed.

## Before promotion

- Record the reviewed tip and approvals. Recheck mergeability and required checks. Dispose of remaining applicable P0/P1 evidence under 25A, including T069. The F4 decision is narrow. Keep provider integrations off. Review encrypted settings privately and reject any production preview worker, auth wrapper, global noindex or unexpected bindings.
- From the intended immutable checkout use Node 22, npm ci, npm run build, npm test, npm run lint, npm run qa and the parity, links, sitemap, schema, duplicates and placeholders checks. Compare dist with the reviewed candidate. Do not commit regenerated dates. If a new merge revision changes executable content, retest the affected areas.
- On the separate protected preview use an authorized browser with the existing login, without sharing credentials. Check authenticated home, a linked asset, sw.js and the OCR worker, then a fresh anonymous session. Confirm app and worker manifests agree, CSP, noindex, private no-store, offline reload and upgrade with unsaved work. Check the corrected exam content before promotion. Inspect unexpected preview secret binding names privately and rotate any material found in names through an authorized administrator.
- Record the current production deployment and version again, retain previous assets, headers, redirects, worker and manifest, verify the last good release with fresh and returning clients and confirm restore authority. Version availability alone is insufficient. Confirm the on-call owner and approval to roll back.
- Obtain separate merge and production permissions. If main publishes automatically, merging is the deployment boundary. Otherwise use the single approved production pipeline targeting platformforweb, formzilo.in, the committed wrangler.jsonc and dist. Do not run a second deployment. Capture the deployment ID, version, time and revision.

## Immediate checks and recovery

Use synthetic data only. Compare fresh and returning sessions. Confirm public home and assets are available without preview authentication. Verify camera=(self), device permission and denial, CSP, OCR cold and warm in English, Tamil and Hindi, and PDF export with page count, byte size and rendered fine print. Test Tools keyboard navigation, language switch, Smart Fix, Flow, manual exam entry, live capture restriction, customer A to B isolation, revocation, zero advertising traffic, offline reopen and user-controlled worker activation.

Check canonical and sitemap URLs, live 301 destinations, slash behavior, a genuine 404, robots.txt and one effective index, follow header on /ta/compress-pdf-to-100kb. Expect noindex for other localized pages and /my-exams, /preset-builder and /sitemap. Check / and an English tool for unintended noindex. In Search Console inspect representative live URLs and sitemap processing. Monitor exclusions, canonical selection, 404/5xx trends, clicks and field Web Vitals daily for the first week. Investigate deviations before expanding locale indexing.

For customer exposure, unexpected transmissions, broken downloads, unsafe guidance, worker lockout, indexing regression or widespread errors, stop promotion and notify the release owner. With restore authority, use **platformforweb → Deployments** to restore the recorded known-good immutable version at 100%. Verify the selected project, version and compatible assets before confirming. Record recovery time and repeat fresh, controlled-client and privacy checks. Follow [the rollback plan](ROLLBACK-PLAN.md) for cache handling. Never clear customer storage or force-push. Production restoration was not exercised in this rehearsal.

## Draft PR text

**Title**

Formzilo V3 — Private Browser Productivity Platform and Complete Product Upgrade

**Description**

Review only. Please keep auto-merge off and do not publish from this PR.

- Smart Fix and Flow support browser-local inspection, repair and multi-step processing. Image, signature, PDF health, compression and export workflows add technical checks and previews.
- Student calculators, career tools, document and spreadsheet workflows, and English, Tamil and Hindi OCR support application preparation. Customer handoff and consent withdrawal protect private sessions. Ads remain disabled.
- Shared responsive controls, keyboard improvements, local processing, cached assets and guarded service-worker updates accompany prerendered routes, redirects, canonicals and localized indexing controls.
- See V3-FINAL-RELEASE-SIGNOFF.md for final automated checks. The earlier full Chromium pass was 128/128. Protected hosted verification covered authentication, OCR, PDF integrity, camera and offline behavior. The private rollback restored the original version. Recheck authenticated assets and the new exam changes before public release.
- F4 is owner-accepted only in restricted mode. Zero of 231 rules are officially verified. Manual entry remains available and disputed presets are withheld. Keep table extraction under manual review. Accessibility, language and physical-device follow-ups remain.
- Before merge confirm production triggers, review evidence, record a known-good rollback version and obtain separate owner approvals. Follow V3-PRODUCTION-RUNBOOK.md for immediate checks and restoration. No advertising or AdSense submission is included.
