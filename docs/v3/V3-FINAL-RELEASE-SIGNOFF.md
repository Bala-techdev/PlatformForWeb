# Formzilo V3 release signoff record

**Review candidate only.** No merge, production rollout, provider activation or blanket risk acceptance. This record updates the decisions in [25.10D](25-10-D-PRODUCTION-DECISION.md) without modifying the historical evidence.

Application revision **be17ff73b46cccd49ee5ca76edcbec0cb662fb1c** on formzilo-v2-premium-indigo includes the exam correction in bafaa6c and the subsequent FAQ and visual correction. The following documentation commit contains this record and does not change the application. Remote branch at review was a21c7bfeec779e03dac8201c78cf90d053131198 and main was fa6270d35831d83a1829aadddd65c8c44490f84e.

| Decision | Result |
|---|---|
| PR review | Draft ready locally. Hold push and PR creation until branch and PR triggers are safe. No matching open PR found. |
| Production merge | Hold for trigger controls, applicable 25A dispositions, GitHub checks and owner approval. |
| Public deployment | Hold for the merge gate, confirmed restore target, protected smoke checks and separate deployment authority. |
| AdSense application | Hold for site ownership, editorial review, live content, policy and disclosure checks and submission approval. |
| Advertising activation | Off. Requires approved publisher/site and actual seller and slot configuration, applicable certified consent integration, withdrawal and placement checks, and separate authorization. |

## Owner decision and confirmed corrections

The owner accepts F4 / 09A for initial V3 **only as restricted functionality**. All 231 rules across 29 kits remain unverified, zero officially verified. Continue suppressing automatic official recommendations and conflicting or outdated limits. Keep manual entry for supported uploads, live-only restrictions, validated source links and explicit uncertainty. Never imply guaranteed acceptance or invent official evidence or verification dates. Reopen the release gate if these protections regress. This decision does not waive privacy, security, other 25A obligations or future source verification.

The original slot guards worked but supporting prose still contained fixed ceilings, mixed-unit ranges and crop ratios. TNPSC displayed historical signature dimensions, a Schengen tab contained a fixed print size, and some diagrams labeled examples accepted or rejected. The fixes withhold unsupported guide entries and diagrams, remove the conflicting label and note, qualify NEET instructions and align FAQ schema with the visible content. The earlier source assertion requiring a disputed TNPSC value now explicitly prohibits it and checks the safe reason. Broader rendered-output tests cover all kits. No official rule record changed.

Post-release, verify each slot against the applicable cycle's archived authority source with exact section, date and hash. Review conflicting evidence and rerun rule, schema, UI and output checks before restoring any automatic recommendation.

## Candidate evidence

- Isolated git archive of the application revision, Node 22.24.0, lockfile installation with npm ci --offline, production build and post-build Vitest **346/346 across 65 files** passed. Lint including rules and content, QA, parity, internal links, sitemap, schema (1,548 blocks), duplicates and placeholders passed. No untracked preview dependency. The local sitemap changes, empty previews setting, authentication Worker, preview config, test and verification scratch files remain excluded.
- Relative to the independent main build, all 585 routes remain, six Smart Fix and PDF health locale routes bring the total to 591, the same 116 sitemap URLs remain and all 124 redirects survive with eight additions. Shared HTML canonical, robots and language values matched. Generated camera policy allows self only. The Tamil 100 KB exception detaches the broad noindex before setting index. Recheck effective headers after authorized release.
- Final local Chromium visited all 29 English kits and selected all 57 document tabs. 52 showed empty manual requirements and five SSC/RRB photo tabs enforced live capture. No file input was available before the manual gate. Numeric matches reviewed in related guide links and a generic PDF tool description were not official kit targets. Four targeted browser cases passed on the final revision including SSC, TNPSC manual output and checker transfer. On the preceding correction, 12/12 focused cases passed including camera, consent withdrawal and customer isolation. Those implementations did not change in the final content fix.
- Reused unchanged evidence from [25.9.5](25-9-5-FINAL-BLOCKER-FIX.md), [25.10C](25-10-C-HOSTED-VERIFICATION.md), [25.9.4](25-9-4-TARGETED-REVERIFICATION.md) and 25.10D. Earlier full Chromium 128/128 without retries, service-worker work protection, Tamil/Hindi visual PDF output, protected English/Tamil/Hindi OCR, anonymous denial, privacy and PDF integrity. Three image-heavy pages shrank 5,829,973 to 192,120 bytes with legible sampled marks. Tiny text PDFs may grow in strong mode, with both sizes shown. These are earlier results, not a new hosted run of be17ff7.

## Provider evidence and hold

Cloudflare read-only inspection confirmed formzilo.in is attached to **platformforweb**. Before and after rehearsal production deployment was 5a24395d-6f6b-4494-b934-8d84548e5183, version 734fbc0c-5acb-4821-97aa-2ac89705fd56. Previous deployment 59525436-9b91-477d-9963-5e8843ce4746 used retrievable version 207230c0-1c92-4ac6-bc17-cde1ebd2e914. **No production version has been certified known-good for restoration here.** Validate the serving release and save exact identifiers again before promotion. No production write, DNS, binding, variable or secret change was made.

GitHub's workflow runs verification on main pushes and manual dispatch, with no deployment step. The GitHub check **Workers Builds: platformforweb** failed on the pushed development tip. That does not establish the failure cause or future exposure controls. Both Workers have version previews enabled. The Cloudflare trigger endpoint returned 403 for both and dashboard sign-in was unavailable. The historical main mapping, npm run build and npx wrangler deploy commands, non-production command, branch/PR filters and access controls remain unconfirmed. No push or PR until the [runbook](V3-PRODUCTION-RUNBOOK.md) safeguard is met.

## Private recovery rehearsal

Only formzilo-v3-preview was targeted, with explicit wrangler.preview.jsonc and Wrangler 4.177.0. No custom domain or production routes were attached. The isolated test version used the previously verified 25.10D static build with default providers off, the same authentication wrapper and run_worker_first. Local guard tests passed 5/5 including fail-closed missing credentials. Version bindings were checked before switching. No secret values were required for the deployment.

| Stage (UTC, 2026-12-26) | Deployment | Version at 100% |
|---|---|---|
| Original 11:35:34.974 | 04372d2b-71c3-4c0c-b049-3aa20dbe9052 | 0e814c11-d13a-46fc-91df-6ced96fabb74 |
| Trial 12:15:06.529 | 0c515990-34a6-41cb-9bc3-b7dada8430f6 | 94f64841-ac68-4cac-9dee-e0f95d4f7e6e |
| Restored 12:15:23.708 | 5bd7ade6-1732-41ad-a373-e7134cc41173 | 0e814c11-d13a-46fc-91df-6ced96fabb74 |

Wrangler versions deploy returned 100% traffic to the original immutable version. Recovery command through control-plane and anonymous checks took 14.4 seconds. Deployment timestamps were 17.18 seconds apart. Before, during and after, anonymous requests for home, JS, CSS, sw.js, OCR worker and sitemap returned 401 with noindex, no-store, CSP and nosniff. Independent API readback confirmed the restored version and asset binding. No preview login was available for a fresh authenticated comparison of served app and SW bytes. Prior hosted login evidence and restoration of version identity do not substitute for that check. The final preview remains the original verified version. The newer local fixes were not published.

## Other dispositions

The 25.8 matrix is a historical snapshot, not a new acceptance tally. T093–T095 have subsequent rendered-output evidence. Keep T069 inferred table boundaries under manual review and explicitly disposition the P1 limitation before promotion. F8 accessible naming and scroll focus, F9 remaining English headings and native editorial review, larger-output messaging and field metrics are follow-ups. Test actual mobile camera, Safari/Android, assistive technology, print scaling, calendar import and IME where required or document scoped owner decisions. Provider rows 21B/21C stay open with ads disabled. Complete the remaining 25A checks and recovery preparation using the runbook.
