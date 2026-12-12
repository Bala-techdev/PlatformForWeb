# Formzilo — Exam Content & Verification TODO

Generated from `src/data/exams/*.js`. Any exam missing required sections is set to `noindex` and excluded from `sitemap.xml` until complete.

## How to Fill an Exam Entry

Run the interactive CLI (validates URLs against `OFFICIAL_DOMAINS`):
```bash
npm run fill:exam ssc-chsl
```

Or edit `src/data/exams/<slug>.js` directly, e.g.:
```js
conductingBody: { value: "Staff Selection Commission (SSC)", source: "https://ssc.gov.in/", verifiedOn: "2026-12-12", status: "verified" }
```

## Exam Status Table

| Slug | Name | Content Complete | Missing Content Fields | Unverified Fact Fields | Likely Official Site (confirm) |
|---|---|---|---|---|---|
| `tnpsc` | TNPSC | Yes (Indexable) | None | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.tnpsc.gov.in/ (confirm) |
| `ssc-cgl` | SSC CGL | Yes (Indexable) | None | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://ssc.gov.in/ (confirm) |
| `ibps-po` | IBPS PO | Yes (Indexable) | None | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.ibps.in/ (confirm) |
| `upsc` | UPSC | Yes (Indexable) | None | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://upsc.gov.in/ (confirm) |
| `neet-ug` | NEET UG | Yes (Indexable) | None | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://neet.nta.nic.in/ (confirm) |
| `ssc-chsl` | SSC CHSL | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://ssc.gov.in/ (confirm) |
| `ssc-gd` | SSC GD | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://ssc.gov.in/ (confirm) |
| `ibps-clerk` | IBPS Clerk | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.ibps.in/ (confirm) |
| `rrb-ntpc` | RRB NTPC | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.rrbapply.gov.in/ (confirm) |
| `rrb-group-d` | RRB Group D | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.rrbapply.gov.in/ (confirm) |
| `jee-main` | JEE Main | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://jeemain.nta.nic.in/ (confirm) |
| `india-post-gds` | India Post GDS | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://indiapostgdsonline.gov.in/ (confirm) |
| `pan-nsdl` | PAN NSDL | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.proteantech.in/ (confirm) |
| `pan-utiitsl` | PAN UTIITSL | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.pan.utiitsl.com/ (confirm) |
| `passport-seva` | Passport Seva | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.passportindia.gov.in/ (confirm) |
| `tnea` | TNEA | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.tneaonline.org/ (confirm) |
| `us-ds-160` | US DS-160 | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html (confirm) |
| `uk-passport` | UK Passport | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.gov.uk/photos-for-passports (confirm) |
| `schengen-visa` | Schengen Visa | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en (confirm) |
| `canada-ircc` | Canada IRCC | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html (confirm) |
| `tnpsc-group-4` | TNPSC Group 4 | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.tnpsc.gov.in/ (confirm) |
| `sbi` | SBI PO / Clerk | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://sbi.co.in/web/careers (confirm) |
| `lic` | LIC AAO / ADO | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://licindia.in/bottom-links/careers (confirm) |
| `gate` | GATE | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://gate2026.iitg.ac.in/ (confirm) |
| `cuet` | CUET UG / PG | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://cuet.nta.nic.in/ (confirm) |
| `tnusrb` | TNUSRB SI / PC | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.tnusrb.tn.gov.in/ (confirm) |
| `trb` | TN TRB | No (`noindex`) | conductingBody, eligibility.education, applicationSteps (min 3), preparationTips (min 3), commonRejectionReasons (min 3), faqs (min 5) | conductingBody, officialWebsite, mode, frequency, examLevel, eligibility | https://www.trb.tn.gov.in/ (confirm) |
