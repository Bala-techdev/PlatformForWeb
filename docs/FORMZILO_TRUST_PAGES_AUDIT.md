# Formzilo Trust Pages — Accuracy & Completeness Audit (STEP 1)

**Audit Date:** 2026-12-15  
**Mode:** Read-only inspection of `PrivacyPolicyPage.jsx`, `AboutPage.jsx`, `DisclaimerPage.jsx`, `ContactPage.jsx`, `TermsPage.jsx`, `src/data/site.js`, `src/config/siteConfig.js`, `src/utils/adScriptLoader.js`, `src/context/ConsentContext.jsx`, `src/utils/analytics.js`, `src/components/Footer.jsx`, `public/_headers`, and `public/ads.txt`.

---

## 1. Existing Publisher Identity (`src/data/site.js` & `src/config/siteConfig.js`)

- **Author:** `Bala S` (`AUTHOR_NAME`)
- **Contact Email:** `contactformzilo@gmail.com` (`CONTACT_EMAIL` / `AUTHOR_EMAIL`)
- **GitHub:** `https://github.com/bala-techdev` (`AUTHOR_LINKS`)
- **Configured AdSense Client (`VITE_ADSENSE_CLIENT`):** `""` (empty — live ads inactive)
- **Analytics (`VITE_CF_ANALYTICS_TOKEN` / `VITE_PLAUSIBLE_DOMAIN`):** `""` (empty — analytics inactive; Google Analytics is not used)
- **`SITE_REVIEWED_ON`:** `""` (empty)
- **Confirmation Needed:** Please confirm if `2–4 business days` response expectation on `/contact` is realistic, and confirm preferred Indian court city/jurisdiction if you want a specific venue listed in Terms of Use.

---

## 2. Page-by-Page Audit

### A. Privacy Policy (`src/pages/PrivacyPolicyPage.jsx`)
- **Already Correct:** 100% browser-local file processing list; jsDelivr OCR WASM/language-pack fetch disclosure; `localStorage` breakdown + `"Clear all local data on this device"` button; Google AdSense / DoubleClick opt-out disclosures; Consent Mode v2 denied defaults + honest statement that the local banner is not a Google-certified TCF v2.2 CMP (`ad_personalization` stays `denied`); Children's privacy; real contact email.
- **Missing / Clarifications Needed:**
  1. Explicitly state that **live Google AdSense ads are currently inactive** (`VITE_ADSENSE_CLIENT` unset) and that **analytics scripts are currently inactive** unless configured and consented to (and **Google Analytics is not used**).
  2. Explicitly clarify **Formzilo Assistant Layer B** (`/api/assistant`) is **disabled by default** (`VITE_ASSISTANT_AI` unset).
  3. Clarify **Cloudflare hosting/security logs** (IP address, user-agent, request timestamp processed at CDN edge for delivery/DDoS protection).
  4. Summarize **user rights** clearly and honestly (withdraw/change consent, clear `localStorage`, opt out via Google Ads Settings / aboutads.info, or email `contactformzilo@gmail.com`) without promising unsupported statutory guarantees.

### B. About Us (`src/pages/AboutPage.jsx`)
- **Already Correct:** Clear description of Formzilo, intended users (students, Indian exam applicants, general users), why it was built, browser-local architecture, rule verification standard, `Bala S` + `contactformzilo@gmail.com` + GitHub link, non-affiliation statements, zero fabricated company history/user counts.
- **Missing / Clarifications Needed:**
  1. Add a concise **Funding Model** section explaining that Formzilo is free to use, currently has advertising disabled, and plans to use consent-gated, non-intrusive ads (such as Google AdSense once approved) to cover hosting and maintenance costs.
  2. Clarify on line 102 that while OCR runs on-device, public Tesseract.js language/WASM files are downloaded from jsDelivr on first use (no user files leave the device).

### C. Disclaimer (`src/pages/DisclaimerPage.jsx`)
- **Already Correct:** Independent private utility statement, exhaustive non-affiliation list, notification verification disclaimer, calculators informational-only, external portal links notice, local-only file processing note.
- **Missing / Clarifications Needed:**
  1. Explicitly state that all tools are provided **"as-is"**, users must **inspect generated files before submitting**, exam names/marks/logos (if any) are used solely for identification without implying endorsement, and **external links or advertisements do not imply endorsement**.
  2. Include the direct contact email `contactformzilo@gmail.com` alongside `/contact`.

### D. Contact Us (`src/pages/ContactPage.jsx`)
- **Already Correct:** Uses `contactformzilo@gmail.com` via `mailto:` and local copyable report formatter (no fake backend form), clear `"Do Not Send Personal Documents"` warning, clear `"What to Include in Your Report"`, clear non-affiliation notice.
- **Missing / Flagged for Confirmation:**
  1. Line 204 states *"Expected response time: typically 2–4 business days"* — soften wording to clarify that inquiries are reviewed on a best-effort basis with **no guaranteed response SLA**, while keeping `contactformzilo@gmail.com` prominent.

### E. Terms of Use (`src/pages/TermsPage.jsx`)
- **Already Correct:** Acceptance of Terms, Independent Browser-Only Service (`"as is"`), Applicant & User Responsibility, Lawful Use & IP ownership, Advertising & Third-Party Links, Limitation of Liability.
- **Missing / Clarifications Needed:**
  1. Add **Governing Law in India** (leaving specific court city/jurisdiction unstated until confirmed by owner).
  2. Expand **Prohibited Misuse** slightly (e.g., automated scraping, overloading infrastructure, circumventing security controls, or unlawful alteration of official/identity documents).
  3. Include direct email `contactformzilo@gmail.com` alongside `/contact` in Section 6.
