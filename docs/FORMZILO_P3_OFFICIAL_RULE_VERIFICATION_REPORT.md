# Formzilo — P3 Official Exam-Rule Verification Report

**Date:** 2026-12-15  
**Scope:** Audit of all **231** exam rules across **29** exams in `src/data/verifiedRules.json`, validation rules in `scripts/check-rules.mjs` / `src/utils/ruleVerification.js`, and primary official source research via `search_web`.

---

## 1. Current Verification Counts (Honest & Unfabricated)

- **Total Rules:** `231` rules across `29` exams (`npm run check:rules`)
- **Verified:** **`0`**
- **Needs Re-Check:** **`0`**
- **Unverified:** **`231`**

### Why `0` Rules Were Marked `"verified"` Automatedly
Under Formzilo's strict verification contract (`src/utils/ruleVerification.js` + `scripts/check-rules.mjs`), a rule can only be marked `"verified"` when it includes:
1. An exact `sourceUrl` on `OFFICIAL_DOMAINS` (`src/config/officialDomains.js`).
2. `sourceDocTitle`, `verifiedOn`, and `verifiedBy`.
3. `evidence.type` (`"official-page"` or `"official-pdf"`), exact `evidence.pageOrSection`, and a cryptographic `evidence.contentHash`.

Although `search_web` surfaced primary official portal summaries (documented below), our sandbox environment has no outbound HTTP fetch access to download official PDFs directly, inspect exact section/page numbers, or compute `contentHash` digests — and some exams (such as TNPSC) only surfaced secondary coaching articles in web search rather than `tnpsc.gov.in` PDFs. In strict compliance with project rules (*never invent missing values, never treat coaching sites as official sources, and never mark a rule verified without primary document evidence*), all `231` rules remain `"unverified"` in `src/data/verifiedRules.json`.

---

## 2. Official Source Findings Surfacing Priority Re-Checks

| Exam / Portal | Primary Source Domain Surfaced | Key Observed Specification / Cycle Change | Action Needed by Maintainer (`npm run verify:rule`) |
| --- | --- | --- | --- |
| **US DS-160** | `travel.state.gov` (`state.gov`) | `600x600` to `1200x1200` px square JPEG, `<= 240 KB`, 24-bit sRGB color, plain white/off-white backdrop, head height 50%–69%, no eyeglasses. | Open direct `travel.state.gov` photo guide page in browser and record `sourceUrl`, section, and hash via `npm run verify:rule`. |
| **UK Passport** | `www.gov.uk` | Minimum `600 px` wide × `750 px` tall, `50 KB` to `10 MB`, plain light-colored background, unaltered/no filters. | Inspect direct `gov.uk/photos-for-passports` page and run `npm run verify:rule`. |
| **Canada IRCC** | `canada.ca` | Digital online temporary/visa photo minimum `420x540 px`, JPEG/JPEG 2000, ~`240 KB` target (`<= 4 MB`), chin-to-crown `372–432 px`; note PR digital specs can differ (`715x1000 px`). | Inspect exact `canada.ca` IRCC digital photo page for application stream and run `npm run verify:rule`. |
| **SSC (`ssc.gov.in`)** | `ssc.gov.in` | Uploaded signature: `10–20 KB` JPEG, `~6.0 x 2.0 cm`; **Photograph now uses live webcam/phone capture** during active portal registration (with `3.5 x 4.5 cm`, `20–50 KB` legacy/scribe exceptions). | Verify latest active SSC CGL/CHSL/GD Notice PDF on `ssc.gov.in` and distinguish live-capture photo guidance from uploaded signature rules. |
| **UPSC (`upsconline.nic.in`)** | `upsconline.nic.in` | Photo/Signature `350x350` to `1000x1000` px JPG; `20–300 KB` (some sub-forms `20–100 KB`); recent photo (`<= 10 days`) with candidate name & date strip; check active notice for triple-signature layout where applicable. | Inspect active UPSC CSE/OTR notification PDF on `upsc.gov.in` / `upsconline.nic.in` and run `npm run verify:rule`. |
| **TNPSC (`tnpsc.gov.in`)** | Secondary sites only (`kagazo.in`, `superprep.io` — rejected as non-official) | General OTR expectations (`20–50 KB` photo with name+date strip, `10–20 KB` signature), **unconfirmed by primary `tnpsc.gov.in` PDF in this session**. | Download TNPSC OTR instructions / active recruitment PDF directly from `tnpsc.gov.in` before verifying. |
| **Remaining 23 Exam Kits** | Not yet fetched from primary PDFs | Retain `"unverified"` status and neutral *"Standard Portal/OTR/ICAO Format — Verify with active notice"* wording. | Verify priority exams incrementally using `npm run verify:rule`. |

---

## 3. Verification Integrity Check
- `npm run check:rules` passed (`Checked 231 rules across 29 exams (verified: 0, needs-recheck: 0, unverified: 231). Rule check PASSED with 0 errors.`).
- Zero coaching websites were cited as verified sources; zero values or hashes were fabricated.
