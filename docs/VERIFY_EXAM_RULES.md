# Exam & Portal Rules Verification Queue (`VERIFY_EXAM_RULES.md`)

> **Important Notice for Maintainers:**
> Every pixel dimension, physical cm/inch size, DPI setting, KB minimum/maximum range, and Name & Date rule stored in [`src/data/presets.json`](../src/data/presets.json) and [`src/data/exams.js`](../src/data/exams.js) MUST be treated as **`placeholder-needs-verification`** until cross-checked against the **currently active official notification PDF** on the exam body's portal.
> Do **not** switch `verificationStatus` to `"verified"` without recording the exact official notification number, PDF page/clause, and verification date below.

## Verification Checklist Table

| Exam / Portal Slug | Name | Official Portal URL | Photo Rule (Needs Verification) | Signature Rule (Needs Verification) | Thumb / Extra Rule | Status |
|---|---|---|---|---|---|---|
| `tnpsc` | TNPSC OTR & Prelims | https://www.tnpsc.gov.in/ | `placeholder-needs-verification`: 276x354 px, 20–50 KB, 200 DPI, JPG, Name & Date strip | `placeholder-needs-verification`: 230x75 px, 10–20 KB, 200 DPI, JPG | None | `unverified` |
| `tnpsc-group-4` | TNPSC Group IV & VAO | https://www.tnpsc.gov.in/ | `placeholder-needs-verification`: 276x354 px, 20–50 KB, 200 DPI, JPG, Name & Date strip | `placeholder-needs-verification`: 230x75 px, 10–20 KB, 200 DPI, JPG | None | `unverified` |
| `upsc` | UPSC OTR & Exams | https://upsconline.nic.in/ | `placeholder-needs-verification`: 400x500 px (350–1000 px band), 20–200 KB, JPG + Live photo | `placeholder-needs-verification`: 400x400 px (triple signature), 20–100 KB, JPG | None | `unverified` |
| `ssc-cgl` | SSC CGL | https://ssc.gov.in/ | `placeholder-needs-verification`: 276x354 px (live webcam capture + JPG), 20–50 KB | `placeholder-needs-verification`: 472x189 px (10–20 KB), JPG | None | `unverified` |
| `ssc-chsl` | SSC CHSL | https://ssc.gov.in/ | `placeholder-needs-verification`: 276x354 px, 20–50 KB, JPG | `placeholder-needs-verification`: 472x189 px, 10–20 KB, JPG | None | `unverified` |
| `ssc-gd` | SSC GD Constable | https://ssc.gov.in/ | `placeholder-needs-verification`: 276x354 px, 20–50 KB, JPG (Optional Name/Date check) | `placeholder-needs-verification`: 472x189 px, 10–20 KB, JPG | None | `unverified` |
| `ibps-po` | IBPS PO | https://www.ibps.in/ | `placeholder-needs-verification`: 200x230 px, 20–50 KB, 200 DPI, JPG | `placeholder-needs-verification`: 140x60 px, 10–20 KB, 200 DPI, JPG | `placeholder-needs-verification`: Left Thumb 240x240 px (20–50 KB) + Declaration | `unverified` |
| `ibps-clerk` | IBPS Clerk / CSA | https://www.ibps.in/ | `placeholder-needs-verification`: 200x230 px, 20–50 KB, 200 DPI, JPG | `placeholder-needs-verification`: 140x60 px, 10–20 KB, 200 DPI, JPG | `placeholder-needs-verification`: Left Thumb 240x240 px (20–50 KB) + Declaration | `unverified` |
| `sbi` | SBI PO / Clerk / SO | https://sbi.co.in/web/careers | `placeholder-needs-verification`: 200x230 px, 20–50 KB, 200 DPI, JPG | `placeholder-needs-verification`: 140x60 px, 10–20 KB, 200 DPI, JPG | `placeholder-needs-verification`: Left Thumb 240x240 px (20–50 KB) + Declaration | `unverified` |
| `lic` | LIC AAO / ADO / Asst | https://licindia.in/bottom-links/careers | `placeholder-needs-verification`: 200x230 px, 20–50 KB, 200 DPI, JPG | `placeholder-needs-verification`: 140x60 px, 10–20 KB, 200 DPI, JPG | `placeholder-needs-verification`: Left Thumb 240x240 px (20–50 KB) + Declaration | `unverified` |
| `rrb-ntpc` | RRB NTPC | https://www.rrbapply.gov.in/ | `placeholder-needs-verification`: 320x240 / 3.5x4.5 cm (Check active CEN), 20–50 KB, JPG | `placeholder-needs-verification`: 140x60 px, 10–40 KB, JPG | None | `unverified` |
| `rrb-group-d` | RRB Group D | https://www.rrbapply.gov.in/ | `placeholder-needs-verification`: 320x240 / 3.5x4.5 cm (Check active CEN), 20–50 KB, JPG | `placeholder-needs-verification`: 140x60 px, 10–40 KB, JPG | None | `unverified` |
| `neet-ug` | NEET UG (NTA) | https://neet.nta.nic.in/ | `placeholder-needs-verification`: Passport photo (10–200 KB) + Postcard 4x6 in (10–200 KB), JPG | `placeholder-needs-verification`: 4–30 KB, JPG | `placeholder-needs-verification`: Left & Right Fingers/Thumb impression (10–200 KB) | `unverified` |
| `jee-main` | JEE Main (NTA) | https://jeemain.nta.nic.in/ | `placeholder-needs-verification`: 10–200 KB (80% face, white bg), JPG | `placeholder-needs-verification`: 4–30 KB, JPG | Category / PwD PDF if applicable | `unverified` |
| `cuet` | CUET UG / PG (NTA) | https://cuet.nta.nic.in/ | `placeholder-needs-verification`: 350x450 px target (10–200 KB), JPG | `placeholder-needs-verification`: 350x150 px target (4–30 KB / 10–50 KB), JPG | None | `unverified` |
| `gate` | GATE (GOAPS) | https://gate2026.iitg.ac.in/ | `placeholder-needs-verification`: 480x640 px (5–600 KB), white bg, JPG | `placeholder-needs-verification`: 560x160 px (3–300 KB), JPG box | Category / PwD PDF | `unverified` |
| `tnusrb` | TNUSRB SI / Constable | https://www.tnusrb.tn.gov.in/ | `placeholder-needs-verification`: 300x400 px, 20–80 KB, JPG | `placeholder-needs-verification`: 250x100 px, 10–30 KB, JPG | Certificate PDFs | `unverified` |
| `trb` | Tamil Nadu TRB | https://www.trb.tn.gov.in/ | `placeholder-needs-verification`: 276x354 px, 20–60 KB, JPG | `placeholder-needs-verification`: 240x80 px, 10–30 KB, JPG | Qualification / TET PDFs | `unverified` |
| `india-post-gds` | India Post GDS | https://indiapostgdsonline.gov.in/ | `placeholder-needs-verification`: 200x230 px, 20–50 KB, JPG | `placeholder-needs-verification`: 140x60 px, 10–20 KB, JPG | None | `unverified` |
| `pan-nsdl` | PAN Protean (NSDL) | https://www.onlineservices.nsdl.com/ | `placeholder-needs-verification`: 213x213 px (3.5x2.5 cm at 200 DPI), <= 50 KB, JPG | `placeholder-needs-verification`: 400x200 px (2x4.5 cm at 200 DPI), <= 50 KB, JPG | Supporting PDF <= 300 KB | `unverified` |
| `pan-utiitsl` | PAN UTIITSL | https://www.pan.utiitsl.com/ | `placeholder-needs-verification`: 213x213 px (300 DPI spec on UTI), <= 30 KB, JPG | `placeholder-needs-verification`: 400x200 px (600 DPI / crop spec), <= 60 KB, JPG | Supporting PDF | `unverified` |
| `passport-seva` | Passport Seva (India) | https://www.passportindia.gov.in/ | `placeholder-needs-verification`: Digital uploads / ICAO 35x45 mm or 630x810 px, white background | Verified at PSK biometric desk | Self-attested PDFs | `unverified` |
| `tnea` | TNEA Engineering Counselling | https://www.tneaonline.org/ | `placeholder-needs-verification`: 300x400 px, 20–100 KB, JPG | `placeholder-needs-verification`: 250x100 px, 10–50 KB, JPG | Marksheet & Community PDFs | `unverified` |
| `us-ds-160` | US Visa (DS-160) | https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html | `placeholder-needs-verification`: Square 600x600 px (up to 1200x1200 px), <= 240 KB, 24-bit color sRGB JPG | N/A | White background | `verified` (re-check before publishing) |
| `uk-passport` | UK Passport Online | https://www.gov.uk/photos-for-passports | `placeholder-needs-verification`: >= 600x750 px, 50 KB – 10 MB, JPG | N/A | Plain cream/light grey bg | `verified` (re-check before publishing) |
| `schengen-visa` | Schengen Visa (35x45mm) | https://home-affairs.ec.europa.eu/ | `placeholder-needs-verification`: 413x531 px (35x45 mm @ 300 DPI), 20–500 KB | N/A | Light grey/white bg | `unverified` |
| `canada-ircc` | Canada IRCC Visa / PR | https://www.canada.ca/en/immigration-refugees-citizenship.html | `placeholder-needs-verification`: 420x540 px min (35x45 mm), 60–240 KB | N/A | White / light neutral | `verified` (re-check before publishing) |

## How to Verify and Update a Rule
1. Open the exam body's official website listed above and download the latest Information Bulletin / Notification PDF.
2. Locate the "Uploading Photograph & Signature / Scanned Images" clause.
3. Update the exact pixel bounds, KB range, DPI, and format inside [`src/data/presets.json`](../src/data/presets.json) or [`src/data/exams.js`](../src/data/exams.js).
4. Set `"verificationStatus": "verified"`, update `"lastVerified"`, and note the clause citation here.
