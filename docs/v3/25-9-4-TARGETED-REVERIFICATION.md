# Level 25.9.4 — Targeted release blocker re-verification

Reviewed the 25.9 findings and decision and 25.9.1–3 remediation reports. Tested an isolated archive of `formzilo-v2-premium-indigo` at `37c9a33438a835ed7ca8f8b99123138c327d7a3f` with Node 22.24.0, Chromium 158.0.8127.0 and synthetic inputs. No app or test changes. Historical findings outside this scope retain their status.

## Decisions

| Gate | Verdict | Reason |
| --- | --- | --- |
| Local implementation | **Not ready** | T066 rendering and worker waiting passed, but active work and exam containment still fail. Regression suite is not green. |
| Protected verification-only preview | **Conditional, currently on hold** | Technically suitable for isolated synthetic tests only after a written owner exception and verified protections below. No preview authorized or tested here. |
| Public production | **Blocked** | 25A remains in force. Resolve or explicitly disposition every applicable P0/P1, complete hosted checks and rollback rehearsal, obtain separate release authorization. |
| AdSense application | **Hold** | Complete editorial and authority review, confirm ownership and verify trust pages and disclosures on the intended site before submission. |
| Advertising activation | **Blocked** | No authorized publisher/slot setup, approved consent integration or owner activation decision established. Keep off. |

## Confirmed implementation defects

1. **23A / F10 — incomplete work detection.** On a controlled TNPSC form, enter width 287 only. Click Update now with a waiting worker. The tab reloads and the value is empty without the active-work confirmation. Independently upload rotated.jpg on /photo-checker/, wait for Checks Passed and trigger an update. The result stays while waiting, then disappears after a single click as the document time origin changes. The file input has already reset to zero files. In src/utils/offlineManager.js, detectActiveWork checks selected file inputs and certain text fields but misses numeric edits and this retained result. The original unsolicited takeover did not recur. The remaining risk requires a click.
2. **F4 / 09A — incomplete suppression.** On /photo-checker/ select TNPSC Group 4 and upload rotated.jpg. The report recommends 276 × 354 px and 20–50 KB. Its linked /tnpsc-group-4-photo editor suppresses the conflicting preset, yet the preparation guide on that page repeats those dimensions at 200 DPI. Separately /tnpsc-signature-resizer/ shows “Last verified: 2026-12-08” and a configured 230 × 75 px, 10–20 KB workflow. The automated export test confirms that preset is operational. TNPSC signature dimensions are flagged conflicting in src/utils/examSafeMode.js. These observations establish inconsistent guidance, not the true portal limits.

## Passing and bounded evidence

- **T066 local pass.** Replayed the synthetic DOCX table with “Alpha1 தமிழ் हिन्दी” and “வணக்கம் नमस्ते ₹ 123”. Downloaded /word-to-pdf/ output opened in Poppler. Visual inspection of the rendered page showed both scripts, marks, digits and table rows without the earlier corruption. The 60,002-byte PDF is visual only, as disclosed after conversion. pdftotext found no selectable text. The 3,402-byte English control retained extractable names and scores. No native editorial sign-off inferred.
- **Worker waiting and consent pass.** Served dist on loopback, varying only the generated worker cache ID to simulate successive builds. With two controlled tabs, registration.update() left a waiting worker, both caches and unchanged document time origins. Later, Update ready, Update now and Keep working preserved the Word Counter draft. Explicit Update & reload changed only the approving tab's time origin. The other tab retained 287. This does not test edge propagation or asset differences between deployments.
- **Exam kit controls pass in sampled paths.** SSC CGL and RRB Group D displayed live capture guidance with zero static photo inputs. SSC signature exposed its editor after manual entry. TNPSC rejected min 91 / max 90 KB with no upload enabled. Group 4 retained the transferred image behind the manual gate. After applying 200 × 230, 1–90 KB and 300 DPI, replacing the source and exporting, Pillow decoded a 2,354-byte JPEG at exactly 200 × 230 and 300 DPI. These are synthetic test settings. Rule checks report 0 verified of 231 across 29 exams. The historical 15 outdated and 11 conflicting classifications are review flags. No authority status changed.
- **F1, F5, F6 pass within scope.** All four customer-isolation and three privacy-consent browser cases passed, including personal draft separation, two customers, storage failure, stale callbacks, timeout, revocation across tabs and customer exclusion. Independently, a fresh default build with Accept All on home followed by photo checking showed zero external HTTP(S) requests and no ad slots or publisher script in the sampled tool. Owner authorization defaults off. No live credentials or real ads used.

## Regression evidence

Production build passed (591 routes, 116 canonical URLs). Lint, rules, QA crawl, parity, links, schema, sitemap, duplicates and placeholders passed. Vitest passed 334/334 across 63 files.

One Chromium suite, 128 distinct cases. The local preview server stopped during the run. Of the initial results, 46 passed and two reached failing assertions. Resumed only the 80 connection-refused cases after restarting the server, yielding 77 passes and three failures. **123/128 passed on first executable attempts.** No full rerun.

- advanced-images.spec.mjs lines 50 and 128 and requirements-closure.spec.mjs line 184 expect selectable exam presets, an immediate SSC signature editor and an immediate TNPSC source. Current suppression and manual gating conflict with these expectations. The latter two paths worked after manual entry. Retain the failures and reconcile tests with safe-mode behavior, including equivalent positive export, invalidation and one-time transfer checks. Do not restore disputed presets to satisfy them.
- advanced-images.spec.mjs line 178 again timed out waiting for Download Cleaned PNG after immediate navigation/upload. The unchanged isolated retry passed both PNG checks and the 240 × 240 thumb JPEG. Intermittency remains confirmed, cause unproven. T115 at requirements-closure.spec.mjs line 292 missed “Enter both dates.” once and also passed unchanged in isolation. Neither retry erases the original failure.

## External evidence and owner decisions

- **F4 stays open** pending authoritative cycle-specific evidence or explicit owner disposition. Risk acceptance cannot verify a rule. Obtain archived sources, exact citations and hashes before labeling any rule verified.
- **Preview exception only.** Require owner approval scoped to the outstanding risks, an authenticated separate origin with no production traffic or shared worker scope, synthetic data only, no advertising or analytics configuration and enforced noindex headers. Check anonymous denial and effective indexing protection on routes and assets before sharing. Robots directives alone do not restrict access.
- **25A unchanged.** Hosted 13B/19B/19C checks include effective headers, OCR policy, MIME, redirects and real 404s. Keep device, print, calendar, IME, native review, field metrics and rollback evidence pending where applicable. Carry forward the 25.9 ledger including T069, F8/F9 and 21B/21C. Preview authorization neither accepts F4 nor authorizes merge, public release, ad submission or activation. Advertising separately requires valid account configuration, applicable certified CMP and consent evidence, and explicit authorization.
- **Optional polish.** Qualify the generic selectable-PDF introduction before file selection to match the Indic export disclosure.

**Minimal next action:** cover numeric edits and retained tool results in the update guard, then remove the conflicting TNPSC recommendations and starter defaults across the identified surfaces. Retest those paths and reconcile the five failed cases before seeking release clearance. For edge evidence only, request the scoped protected-preview exception first.
