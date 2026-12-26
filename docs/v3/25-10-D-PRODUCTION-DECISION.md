# Level 25.10D — Production release decision

**Open a review PR only. Keep 25A closed to promotion.** This decision covers the two remote tips below. No owner acceptance, live production test, deployment or rollback is implied.

| Decision | Verdict | Minimum condition |
|---|---|---|
| Create a pull request | **Yes, for review** | Use the pushed branch as-is. Keep automatic promotion off and check external preview triggers before exposing any preview. |
| Merge into main | **Hold** | Confirm merging cannot implicitly publish, record applicable P0/P1 dispositions including F4, and obtain merge authorization. If main publishes automatically, satisfy the entire deployment gate first. |
| Deploy publicly | **No** | Complete 25A, including a known-good restore target, rehearsal, owner risk decision and explicit deployment authorization. |
| Apply for AdSense | **Hold** | Complete authority/editorial review, verify site ownership and inspect the intended live trust pages, disclosures and original content. Obtain submission authorization. |
| Activate advertising | **No** | Separately require approved account/site, actual publisher, units and seller configuration, applicable certified consent integration and withdrawal tests, placement checks and explicit activation permission. |

## Candidate and integration evidence

- Git remote refs matched **formzilo-v2-premium-indigo** `a21c7bfeec779e03dac8201c78cf90d053131198` and **main** `fa6270d35831d83a1829aadddd65c8c44490f84e`. Main has one unique sitemap lastmod commit, candidate has 17 unique commits. Git merge-tree against those exact objects exited 0 with no conflicts. GitHub required reviews, branch rules, live CI and provider settings were not independently confirmed. Recheck at PR time.
- A fresh single-branch clone with a clean index and working tree built using Node 22.24.0, npm ci --offline from cached packages and npm run build. No local preview files were copied. Post-build Vitest **344/344 across 65 files** passed, superseding the reported 340 for this run. Lint, QA, parity, links, schema, sitemap, duplicates and placeholders passed. The 25.9.5 report supplies **128/128 Chromium without retries** on the preceding implementation. This focused check used Chromium 161 and did not repeat the entire browser suite.
- Committed wrangler.jsonc matches main. It serves dist for platformforweb with 404-page and drop-trailing-slash. The workspace-only previews setting, preview directory, preview worker test, preview Wrangler file and local sitemap changes are excluded. No preview auth worker, blanket preview noindex, private env file or credential was identified in the candidate production paths or output. Pattern matches inside encoded html2canvas and OCR binaries were incidental. This does not certify external environment variables. Build-generated sitemap churn stayed isolated.
- The sole GitHub workflow verify-and-deploy.yml runs on main pushes and manual dispatch. It checks, builds and can create a rule issue. It contains no deployment step and no PR trigger. **Cloudflare Workers Builds or another linked integration may publish independently.** Confirm project, branch mapping, PR/branch preview access, deployment command, dist, environment overrides and auto-publish controls with the operator. No private configuration is required for a local build.

## Production behavior

**URLs and indexing.** Built main separately. All 585 existing prerendered routes remain, plus Smart Fix and PDF Health Checker in three languages, giving 591 routes excluding the separate 404.html. Across shared HTML files the canonical and robots values, language, presence of titles/descriptions and JSON-LD block counts matched. The 116 sitemap URL sets were identical. All 124 existing redirect lines remain with eight additions. This comparison covers signal structure, not identical editorial wording or real edge responses.

Generated dist/_headers allows camera=(self) and denies microphone and geolocation. Hindi and Tamil defaults remain noindex, follow. Only /ta/compress-pdf-to-100kb among localized pages has indexable HTML and a self-canonical. Its exact rule removes X-Robots-Tag before setting index, follow. /my-exams, /preset-builder and /sitemap remain noindex. The hosted 25.10C report records protected preview authentication, anonymous denial, privacy checks, English/Tamil/Hindi OCR, PDF integrity and camera policy. Its protected noindex environment cannot certify the public indexing exception. Check the single effective header, redirects, real 404, camera, OCR assets and worker upgrade on the actual production origin immediately after an authorized promotion. Do not treat a post-deployment check as already passed.

**Default privacy and ads.** Blank sample client and slot, false owner flag and the explicit authorization gate in src/utils/adScriptLoader.js keep ads off by default. The clean local compressor recorded zero ad elements/scripts and zero external HTTP resource entries in the sampled run. Keep ad and analytics configuration off during release. 21B/21C are provider activation gates while disabled.

**Exam safety.** Chromium showed manual review instead of the disputed recommendation on TNPSC Group 4 photo checking, suppressed conflicting values in the editor and manual safe mode on the TNPSC signature route. SSC and RRB Group D showed live capture guidance and no static photo input. These confirm containment on the affected paths only. **F4 / 09A remains open. Rule check found 0/231 verified across 29 exams.** Obtain authoritative cycle-specific material, citations and hashes, or a written owner disposition defining permitted safe-mode scope and residual risk. No such acceptance was evidenced. Acceptance cannot change verification status.

## Download evidence

Used the default 200 KB strong mode on /pdf-compressor/ and inspected downloaded bytes with pdf-lib and Poppler.

| Synthetic input | Bytes before → after | Observed outcome |
|---|---:|---|
| Three full-page noisy 1654 × 2339 JPEG transcript scans with tabulated marks and small control codes | 5,829,973 → 192,120 | **96.7% smaller**, below 204,800 bytes. Three 595 × 842 pt pages reopened. Rendered every page at 1,360 px long edge. Sampled module IDs, numeric marks, decimals and all three footer codes were legible. The UI warned of fine-print degradation at about 108 DPI. |
| Two-page selectable vector text control | 1,081 → 24,584 | Both pages reopened. A second run produced 24,583 bytes. The UI showed Before 1.1 KB and After 24.0 KB, no false reduction percentage, and still offered the download. No explicit growth warning or automatic original fallback. Strong mode discloses rasterization and loss of selectable text. |

The larger control is a real usability limitation. Meeting a byte ceiling does not establish savings. An explicit “keep original” warning is advisable but no corrupt output or false savings claim was observed. No general guarantee of readability at stricter targets follows.

## Remaining evidence and minimum action

1. **Owner and release operator:** confirm production triggers first. Reconcile the 25.8 matrix with later evidence in a signed 25A decision. The matrix snapshot has 90 verified, 44 partial, 17 implemented-unverified and six external rows. Its five non-verified P0 rows are 21B, 25A and T093–T095. The latter three have subsequent 25.9 rendered-output evidence. This sample supplements those checks. Do not count old statuses as new failures or silently close them. Record resolution or scoped disposition for every applicable P0/P1, particularly F4 and the T069 limitation.
2. **Rollback is not demonstrated.** Identify the last known-good immutable production deployment, confirm restore access, preserve its headers, redirects, assets and worker identifiers, and rehearse restore with fresh and previously controlled clients. Record the outcome and responsible owner. Main alone is not a restore target. Require separate production approval and a smoke-test/rollback operator before promotion.
3. **Bounded limitations.** F8 compact brand naming, scroll-region keyboard access and shortcut labeling remain P2 follow-ups. F9 English headings were still visible on the Tamil 100 KB and Hindi OCR routes. Obtain native review before expanding indexing. T069 retains values but can infer extra columns and repeated headers. Keep extraction subject to manual review and require explicit P1 disposition or boundary correction before claiming fidelity. These are distinct from demonstrated file corruption. Physical Safari/Android camera, assistive technology, print scale, calendar opening and IME checks require appropriate devices or clients. Record required device checks or approved exceptions under 25A. Field Web Vitals require real traffic. None is represented as independently passed here.

Evidence sources include AGENTS.md, 25-10-C-HOSTED-VERIFICATION.md, 25-9-5-FINAL-BLOCKER-FIX.md, 25-9-FINAL-REVERIFICATION.md, 25-8-REQUIREMENTS-MATRIX.json, DEPLOYMENT-CHECKLIST.md and ROLLBACK-PLAN.md. Only this decision document was added to the working repository.
