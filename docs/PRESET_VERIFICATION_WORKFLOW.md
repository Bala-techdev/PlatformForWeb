# ExamSnap — Exam Preset Verification Audit & Workflow

## Current Preset Verification Inventory (20 Total Portals)

> Rule: Presets are marked **verified** only when exact digital pixel dimensions, KB bounds, and format requirements are directly confirmed from an official authority URL. Presets using live webcam capture, physical cm/inch specs without fixed pixel mandates, or uninspected cycle PDFs are explicitly marked **unverified**.

### Verified Presets (6)
| Portal | Category | Official Source URL | Year | Last Verified | Photo | Signature | Thumb |
|---|---|---|---|---|---|---|---|
| IBPS PO | Exam | https://www.ibps.in/ | 2026 | 2026-12-07 | 200x230 px, 20-50 KB JPG | 140x60 px, 10-20 KB JPG | 240x240 px (200 DPI), 20-50 KB JPG |
| IBPS Clerk | Exam | https://www.ibps.in/ | 2026 | 2026-12-07 | 200x230 px, 20-50 KB JPG | 140x60 px, 10-20 KB JPG | 240x240 px (200 DPI), 20-50 KB JPG |
| PAN NSDL | Government ID | https://www.proteantech.in/ | 2026 | 2026-12-07 | 197x276 px (2.5x3.5 cm @ 200 DPI), 5-20 KB JPG | 354x157 px (4.5x2 cm @ 200 DPI), 2-10 KB JPG | N/A |
| US DS-160 | International | https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html | 2026 | 2026-12-07 | 600x600 px min (1:1), <= 240 KB JPG | N/A | N/A |
| UK Passport | International | https://www.gov.uk/photos-for-passports | 2026 | 2026-12-07 | >= 600x750 px, 50 KB-10 MB JPG | N/A | N/A |
| Canada IRCC | International | https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html | 2026 | 2026-12-07 | 715x1000 px min (PR), 60-4096 KB JPG | N/A | N/A |

### Unverified Presets (14 — Marked Unverified in UI & PDF Exports)
| Portal | Category | Official Source URL | Year | Last Verified | Reason Marked Unverified |
|---|---|---|---|---|---|
| TNPSC | Exam | https://www.tnpsc.gov.in/ | 2026 | 2026-12-07 | Pixel dimensions vary across OTR/notification cycles |
| UPSC | Exam | https://upsconline.nic.in/ | 2026 | 2026-12-07 | Uses 350-1000 px range + live photo + triple signature |
| SSC CGL | Exam | https://ssc.gov.in/ | 2026 | 2026-12-07 | Live photo capture + physical cm signature (6.0x2.0 cm) |
| SSC CHSL | Exam | https://ssc.gov.in/ | 2026 | 2026-12-07 | Live photo capture + physical cm signature (6.0x2.0 cm) |
| SSC GD | Exam | https://ssc.gov.in/ | 2026 | 2026-12-07 | Live photo capture + physical cm signature (6.0x2.0 cm) |
| RRB NTPC | Exam | https://www.rrbapply.gov.in/ | 2026 | 2026-12-07 | Live photo capture + min 140x60 px signature (30-49 KB) |
| RRB Group D | Exam | https://www.rrbapply.gov.in/ | 2026 | 2026-12-07 | Live photo capture + active CEN PDF confirmation needed |
| NEET UG | Exam | https://neet.nta.nic.in/ | 2026 | 2026-12-07 | Bulletin specifies physical cm/inch + cycle-specific name/date |
| JEE Main | Exam | https://jeemain.nta.nic.in/ | 2026 | 2026-12-07 | Session upper KB bounds (200 vs 300 KB) & live webcam vary |
| India Post GDS | Exam | https://indiapostgdsonline.gov.in/ | 2026 | 2026-12-07 | Current cycle user manual PDF requires direct confirmation |
| PAN UTIITSL | Government ID | https://www.pan.utiitsl.com/ | 2026 | 2026-12-07 | Live portal upload validator rules require direct confirmation |
| Passport Seva | Government ID | https://www.passportindia.gov.in/ | 2026 | 2026-12-07 | Upload module varies between 3.5x4.5 cm and square formats |
| TNEA | Exam | https://www.tneaonline.org/ | 2026 | 2026-12-07 | Annual academic cycle upload PDF confirmation required |
| Schengen Visa | International | https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en | 2026 | 2026-12-07 | Member consulates/VFS portals vary on digital KB & backdrop |

---

## Standard Verification Workflow (Before Marking Any Preset `verified`)

1. **Locate Official Notice**: Download the latest official PDF notification / user manual directly from the `.gov.in` / `.nic.in` / official authority domain. Never copy specs from third-party blogs.
2. **Record Exact Fields**:
   - `officialSourceUrl`: Direct URL to the active official portal or notice PDF.
   - `notificationYear`: Year of the active notice.
   - **Photo requirements**: Exact width × height (px), min/max KB, DPI, `requiresNameDate`, `outputFormat`.
   - **Signature requirements**: Exact width × height (px), min/max KB, DPI, ink/handwriting rules.
   - **Thumb requirements** (if applicable): Exact width × height (px), min/max KB, DPI, left/right hand rules.
3. **Update `src/data/presets.json`**:
   - Set `lastVerified` (`YYYY-MM-DD`).
   - Set `verificationStatus: "verified"` **only** when every slot parameter is directly confirmed; otherwise keep `"unverified"` with an explicit `verificationNote`.
4. **Validate**: Run `npm test` (`validation.test.js` validates all 20 presets against `validateExamPreset`) and `npm run build` to regenerate SEO HTML shells.
