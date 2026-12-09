# Formzilo Content & Verification TODO (`CONTENT_TODO.md`)

This file lists every placeholder token, exam specification needing official verification, missing blog article recommendation, and human-review item before applying for Google AdSense.

---

## 1. Human Review Placeholders (Site Identity & Domain)
- **`src/data/site.js` (`AUTHOR_NAME`, `AUTHOR_BIO`, `AUTHOR_LINKS`)**: Replace `TODO: Your Name (Formzilo Maintainer)` and profile URLs with real maintainer/publisher details.
- **`src/data/site.js` / `src/pages/ContactPage.jsx` (`AUTHOR_EMAIL` / `contact@{{DOMAIN}}`)**: Set `VITE_CONTACT_EMAIL` or replace `contact@{{DOMAIN}}` once your custom domain email inbox is active.
- **`src/config/siteConfig.js` (`SITE_URL` / `VITE_SITE_URL`)**: Currently defaults to `https://formzilo.in`. Override via `VITE_SITE_URL` if deploying under another domain, and uncomment the redirect in `public/_redirects` once `formzilo.in` is attached.
- **`src/pages/PrivacyPolicyPage.jsx` & `src/components/ConsentBanner.jsx`**: If targeting EEA/UK/Switzerland traffic with personalized ads, integrate a Google-certified TCF v2.2 CMP.

---

## 2. Exam Specification Tokens to Verify Against Official Notifications
All 27 exam/ID presets are currently seeded as `unverified` in `src/data/verifiedRules.json`. Use `npm run verify:rule` after checking each live official PDF on an allowlisted domain (`src/config/officialDomains.js`).

- **`{{VERIFY_TNPSC_PHOTO_KB}}` / `{{VERIFY_TNPSC_PHOTO_PX}}` (`/tnpsc-photo-resizer`, `/tnpsc-group-4-photo`)**: Confirm OTR & Group IV photo KB range, 3.5 × 4.5 cm pixel box, and Name & Date strip requirement on `https://www.tnpsc.gov.in/`.
- **`{{VERIFY_TNPSC_SIG_KB}}` / `{{VERIFY_TNPSC_SIG_PX}}` (`/tnpsc-photo-resizer`, `/tnpsc-signature-resizer`)**: Confirm signature KB range and 6.0 × 2.0 cm dimensions on `https://www.tnpsc.gov.in/`.
- **`{{VERIFY_UPSC_PHOTO_KB}}` / `{{VERIFY_UPSC_SIG_KB}}` (`/upsc-photo-resizer`)**: Confirm OTR 350–1000 px bounds, KB range, and triple-signature sheet rule on `https://upsconline.nic.in/`.
- **`{{VERIFY_SSC_SIG_KB}}` (`/ssc-photo-signature`)**: Confirm SSC OTR live-capture vs signature upload KB & dimension rules on `https://ssc.gov.in/`.
- **`{{VERIFY_IBPS_PHOTO_KB}}` / `{{VERIFY_IBPS_THUMB_KB}}` / `{{VERIFY_IBPS_DECLARATION}}` (`/ibps-po-clerk-kit`, `/exam-kits/ibps-clerk`)**: Confirm photo, signature, left thumb impression (240×240 px), and handwritten declaration KB bounds on `https://www.ibps.in/`.
- **`{{VERIFY_SBI_SPECS}}` (`/sbi-po-clerk-kit`)**: Confirm SBI PO/Clerk photo, signature, thumb impression, and declaration specs on `https://sbi.co.in/web/careers`.
- **`{{VERIFY_NEET_JEE_SPECS}}` (`/neet-jee-photo`, `/exam-kits/jee-main`)**: Confirm passport photo, postcard photo (4×6 inch), signature, and thumb impression rules on `https://exams.nta.ac.in/`.
- **`{{VERIFY_RRB_LIC_GATE_CUET_SPECS}}` (`/rrb-photo-resizer`, `/lic-photo-resizer`, `/gate-photo-resizer`, `/cuet-photo-resizer`)**: Confirm active cycle PDF specs on each official portal (`rrbcdg.gov.in`, `licindia.in`, `gate*.ac.in`, `exams.nta.ac.in`).
- **`{{VERIFY_TNUSRB_TRB_SPECS}}` (`/tnusrb-photo-resizer`, `/trb-photo-resizer`)**: Confirm Tamil Nadu recruitment photo/signature rules on `tnusrb.tn.gov.in` and `trb.tn.gov.in`.
- **`{{VERIFY_PASSPORT_VISA_SPECS}}` (`/passport-seva-photo`, `/visa-photo-resizer`, `/exam-kits/uk-passport`, `/exam-kits/schengen-visa`, `/exam-kits/canada-ircc`)**: Confirm official photo dimensions and background rules on `passportindia.gov.in`, `travel.state.gov`, `gov.uk`, `ec.europa.eu`, and `canada.ca`.

*(Full granular rule checklist: `docs/VERIFICATION_QUEUE.md`.)*

---

## 3. Recommended New Blog Articles (Optional Content Expansion)
The tools below link to existing photo/PDF guides; adding dedicated deep-dive articles for these long-tail queries will strengthen topical authority further:
1. **Title**: *TNUSRB & TRB Tamil Nadu Exam Photo, Signature & Certificate PDF Rules*
   - **Target Query**: `tnusrb photo signature size kb`
   - **Outline**: OTR vs direct upload specs, certificate PDF merging, common rejections, link to `/tnusrb-photo-resizer` & `/trb-photo-resizer`.
2. **Title**: *Passport Seva & US DS-160 Visa Photo Size Guide (2x2 Inch / 600x600 px)*
   - **Target Query**: `us visa photo size 600x600 px 240kb`
   - **Outline**: White background lighting, no-glasses rule, head height percentage, link to `/visa-photo-resizer` & `/passport-seva-photo`.
3. **Title**: *How to Prepare IBPS & SBI Left Thumb Impression & Handwritten Declaration*
   - **Target Query**: `ibps left thumb impression size 240x240 20 to 50 kb`
   - **Outline**: Blue/black ink pad tips, removing grey paper shadows, 240×240 px sizing, link to `/thumb-impression-cleaner` & `/ibps-po-clerk-kit`.
