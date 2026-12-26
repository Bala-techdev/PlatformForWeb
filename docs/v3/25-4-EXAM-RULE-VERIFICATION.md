# Level 25.4 · P1 Authoritative Exam Rule Verification (`F4` / `09A`)

**Date:** 2026-12-26
**Branch:** `formzilo-v2-premium-indigo`
**Base checkpoint:** `e793bfe2854a75f36d5d45df2ec08733db6e571c`
**Machine-readable resumable matrix:** [25-4-verification-matrix.json](25-4-verification-matrix.json) (`29` kits, `231` rules)

> **Evidence integrity policy:** Under `src/utils/ruleVerification.js` (`validateVerifiedRule`), promoting a rule to `verified` in `src/data/verifiedRules.json` requires a directly retrieved official document/page, `sourceDocTitle`, `verifiedOn`, `verifiedBy`, `evidence.pageOrSection`, and `evidence.contentHash`. Search summaries alone **cannot** supply archived PDF bytes or exact page hashes, so **zero** rules were fabricated or falsely promoted to `verified`.

## 1. Exact Summary Counts (`29` Kits / `231` Rules)

| Classification | Count | Meaning |
| --- | ---: | --- |
| `VERIFIED` | **0** | Requires direct archived official PDF/page byte hash + section citation (`src/data/verifiedRules.json` stays `0` verified). |
| `OUTDATED` | **15** | Static photo upload rules on `ssc-cgl`, `ssc-chsl`, `ssc-gd`, `rrb-ntpc`, and `rrb-group-d` (3 rules each) superseded by portal **live photograph capture**. `liveOnly()` UI guard prevents pre-saved photo upload for these kits. |
| `CONFLICTING` | **11** | Rules where current website values conflict internally or with official portal summaries (detailed in Section 3 below). |
| `UNVERIFIED` | **145** | Static document/image preset specs awaiting direct archived official PDF/page verification and byte hash. |
| `NOT APPLICABLE` | **60** | Dynamic per-cycle `age-limit`, `application-fee`, and `important-dates` entries across 20 exams that intentionally state *"Check active notification"* instead of inventing stale figures. |
| **Total** | **231** | Reconciles 1:1 with `scripts/check-rules.mjs` (`231` rules across `29` exams). |

## 2. Priority Authority Review (`TNPSC`, `SSC`, `IBPS`, `SBI`, `UPSC`, `NEET`, `JEE`, `RRB`, `TNEA`, `GATE`)

| Authority / Kit(s) | Official Portal | Live Capture Mode | Key Audit Findings |
| --- | --- | --- | --- |
| **TNPSC** (`tnpsc`, `tnpsc-group-4`) | `https://www.tnpsc.gov.in/` | Upload (check active notice) | **Fixed internal UI conflict:** `ToolPageLayout.jsx` hardcoded `140 × 60 px` for TNPSC signature while `verifiedRules.json` and `tnpsc-group-4.js` specify `230 × 75 px (6.0 × 2.0 cm)`. Photo pixel summaries differ (`276×354` vs `130×170 px` at 200 DPI) — flagged `CONFLICTING` pending direct PDF review. |
| **SSC** (`ssc-cgl`, `ssc-chsl`, `ssc-gd`) | `https://ssc.gov.in/` | **Live-only** (`liveOnly()` active) | All 9 static photo rules flagged `OUTDATED` (portal uses live webcam/app photo capture). Signature (`10–20 KB` JPG) retained as `UNVERIFIED` pending direct PDF hash. |
| **IBPS** (`ibps-po`, `ibps-clerk`) | `https://www.ibps.in/` | Live + upload | Official IBPS PDFs confirm `200×230 px` / `20–50 KB` photo, `140×60 px` / `10–20 KB` signature, `240×240 px` / `20–50 KB` thumb, `800×400 px` / `50–100 KB` declaration. Retained `UNVERIFIED` in `verifiedRules.json` until PDF bytes are archived & hashed. |
| **SBI** (`sbi`) | `https://sbi.co.in/web/careers` | Check active notification | Current preset (`200×230`, `140×60`, `240×240`, `20–50`/`10–20`/`20–50 KB`) aligns with standard banking recruitment summaries; retained `UNVERIFIED` pending direct notification PDF hash. |
| **UPSC** (`upsc`) | `https://upsconline.nic.in/` | Live + upload | CAF portal adds live photo capture alongside uploaded JPG (`20–200 KB`) and triple-signature vertical layout (`20–100 KB`, `350–500 px` range). Flagged photo/signature dimensions `CONFLICTING` pending direct PDF hash. |
| **NEET UG** (`neet-ug`) | `https://neet.nta.nic.in/` | Upload (check active notice) | Website holds `4–30 KB` signature; recent NTA bulletins cite `10–100 KB`. Flagged `CONFLICTING` pending active bulletin PDF hash. |
| **JEE Main** (`jee-main`) | `https://jeemain.nta.nic.in/` | Live + upload | Portal adds live photo capture alongside scanned `10–200 KB` photo and `10–100 KB` signature. Retained `UNVERIFIED` pending direct bulletin PDF hash. |
| **RRB** (`rrb-ntpc`, `rrb-group-d`) | `https://www.rrbapply.gov.in/` | **Live-only** (`liveOnly()` active) | All 6 static photo rules flagged `OUTDATED` (portal uses live capture only). Signature (`30–49 KB` JPG, min `140×60 px`) retained as `UNVERIFIED`. |
| **TNEA** (`tnea`) | `https://www.tneaonline.org/` | Upload | Website holds `10–20 KB` signature; `tneaonline.org` instructions allow `10–50 KB` JPG/PNG. Flagged `CONFLICTING`. |
| **GATE** (`gate`) | `https://gate2026.iitg.ac.in/` | Upload | Brochure summaries report `200×260`–`530×690 px` (`5–600 KB`) photo and `250×80`–`580×180 px` (`3–300 KB`) signature, compatible with current preset (`480×640`, `560×160`). Retained `UNVERIFIED` pending direct PDF hash. |

## 3. Remaining 19 Authorities — Confirmed Conflicts & Status

- **`pan-nsdl` (`https://www.proteantech.in/`):** `CONFLICTING` — Protean NSDL distinguishes **DSC mode** (`20 KB` photo / `10 KB` signature max) vs **e-Sign/online mode** (`50 KB` max).
- **`cuet` (`https://cuet.nta.nic.in/`):** `CONFLICTING` — website holds `4–30 KB` signature; recent official CUET UG bulletin cites `10–50 KB` plus live photo capture.
- **`canada-ircc` (`https://www.canada.ca/...`):** `CONFLICTING` — `715×1000 px` applies to PR Card online uploads, while Canadian Passport digital uploads specify `1200×1800`–`3000×4500 px` (`200 KB–5 MB`).
- **Remaining kits (`india-post-gds`, `pan-utiitsl`, `passport-seva`, `us-ds-160`, `uk-passport`, `schengen-visa`, `lic`, `tnusrb`, `trb`, `australia`, `uae`):** All document rules retained as `UNVERIFIED` (dynamic cycle fields `NOT APPLICABLE`) pending direct archived official source files and byte hashes.

## 4. UI Honesty & Compliance-Language Fixes Applied

1. **`src/components/RuleVerificationBadge.jsx`:**
   - Replaced `'Standard Portal Format — Verify with active notice'` with `'Unverified preparation preset — confirm in latest official notice'`.
   - Replaced `'Official baseline specification'` with `'Preparation suggestion (unverified) — confirm on official site'`.
2. **`src/components/ToolPageLayout.jsx`:**
   - Replaced `'Standard OTR Format'`, `'Standard ICAO Format'`, `'Standard Portal Format'`, and `'Standard baseline specifications'` labels with honest `'Unverified OTR preset'` / `'Unverified portal preset'` / `'Unverified preparation preset'` / `'Unverified preparation suggestions'` messaging.
   - Resolved the internal `tnpsc` signature dimension conflict: replaced hardcoded `'140 × 60 px (3.5 × 1.5 cm)'` fallback with `'230 × 75 px (6.0 × 2.0 cm)'` matching `verifiedRules.json` and `tnpsc-group-4.js`.
3. **`src/components/ExamKitWorkspace.jsx`:**
   - Replaced `aria-label="Verified"` on the slot completion checkmark with `aria-label="Matches preset settings (confirm official rule)"` so users and screen readers do not mistake local dimension/KB matching for official rule approval.
4. **Live-capture protection preserved:** `liveOnly()` (`src/utils/imageReview.js`) continues to guard SSC and RRB photo slots against replacing mandatory live capture with pre-saved uploads.

## 5. Resuming Verification (Incremental Workflow)

To move any rule in `docs/v3/25-4-verification-matrix.json` to `VERIFIED` and promote it inside `src/data/verifiedRules.json`:

1. Download the active official notification PDF or HTML page directly from an allowlisted domain in `src/config/officialDomains.js`.
2. Compute its SHA-256 content hash and record exact document title, notification number/year, and page/section reference.
3. Run `npm run verify:rule` (or update `src/data/verifiedRules.json`) and run `npm run check:rules` to verify schema compliance and review-cycle expiry tracking.
4. Update the matching row in `docs/v3/25-4-verification-matrix.json` from `UNVERIFIED` / `CONFLICTING` / `OUTDATED` to `VERIFIED`.

## 6. Release Implications (`F4` P1)

- `scripts/check-rules.mjs` remains **strict and unweakened** (`231` rules checked, `0` errors, `231` honestly marked `unverified`).
- Because UI badges now clearly distinguish **unverified preparation suggestions** from **verified official notices** and live-capture portals remain protected, misleading compliance claims are removed — however, **F4 remains open** until priority official PDFs are directly archived and hashed (or the owner explicitly accepts unverified preparation presets with disclaimers for initial release).
- No merge or deployment performed.
