# Formzilo Trust, Accuracy & Verification Report (Dec 2026)

Date: 2026-12-17  
Review Boundary: Honest accuracy over fabricated precision (`importantDates: []`, `status: 'unverified'` preserved for unverified numeric specs).

---

## 1. Non-Fabrication & Calendar Date Safety

1. **Removed Synthetic Calendar Fallback Dates (`src/utils/examTracker.js`):**
   - Added strict calendar-verified `isValidIsoDate(value)` validating `YYYY-MM-DD` via UTC round-trip checking (rejects empty strings, `not-a-date`, `2026-02-29`, `2026-02-30`, etc.).
   - Updated `generateNotificationIcs(item)` and `buildGoogleCalendarUrl(item)` to return `null` instead of silently substituting `new Date()` when neither `lastDate` nor `examDate` is a valid ISO date.
   - Updated `getDaysUntilDate()` and `getClosingSoonSavedExams()` to reject malformed date inputs cleanly.
2. **UI Guardrails (`ExamNotificationsPage.jsx`, `MyExamsPage.jsx`, `ExamKitRichSections.jsx`):**
   - Unverified catalog notices (`verificationStatus !== 'verified'`) or entries lacking a valid ISO date no longer expose active `Add .ics` / `GCal` export buttons; instead, users see `"Set Date in My Exams"` or `"Track in My Exams"` and can enter their confirmed cycle date manually in `My Exams`.
   - `MyExamsPage.jsx` disables `.ics Reminder` (`Set date for .ics`) until a valid `lastDate` or `examDate` exists and rejects invalid custom dates inline.

---

## 2. Contact, Attribution & Legal Page Transparency

1. **Contact Page (`src/pages/ContactPage.jsx`):**
   - Converted the inquiry panel to a semantic `<form noValidate>` with explicit client validation (`details >= 15 chars`, valid reply email if supplied, valid `http://`/`https://` URL if supplied), inline `role="alert"` and `role="status"` feedback, and a `.sr-only` honeypot input (`name="company"`).
   - Wired optional `VITE_CONTACT_API_URL` (`CONTACT_API_URL` in `src/config/siteConfig.js`) submission; when no backend endpoint is configured, the UI transparently directs users to open their email client (`AUTHOR_EMAIL` / `CONTACT_EMAIL`) or copy the structured report summary to clipboard without pretending a server message was sent.
   - Fixed `{link.label || link.name}` rendering for `AUTHOR_LINKS` (previously rendered empty text when `link.label` was undefined).
   - Verified zero fabricated physical addresses, phone numbers, registration numbers, or custom domain emails exist in code.
2. **Trust & Legal Pages (`DisclaimerPage.jsx`, `TermsPage.jsx`, `PrivacyPolicyPage.jsx`, `src/data/site.js`):**
   - Centralized contact email references on `AUTHOR_EMAIL`, clarified that Formzilo has no paid subscription tiers or fees in `TermsPage.jsx`, and updated `SITE_REVIEWED_ON` / `Last updated` dates to `2026-12-17`.
3. **Rule Verification Dataset (`src/data/verifiedRules.json`):**
   - All **231 rules across 29 exams** remain cleanly `unverified` (`npm run check:rules` PASSED; `src/tests/rule-verification.test.js` PASSED).
   - Baseline qualitative statements (conducting authority, allowlisted official `.gov.in` / `.nic.in` / PSU URLs, exam format, general education summary) in the 16 newly completed exam kits use `isBaselineFact: true` with `status: 'unverified'` and `importantDates: []`, paired with visible official-notification caveats.

---

## 3. Navigation, Footer Accessibility & LocalStorage Compatibility

- **Desktop & Mobile Access to Legal Pages:** Added an always-visible compact 1-click legal bar (`About`, `Contact`, `Privacy`, `Terms`, `Disclaimer`) in `src/components/Footer.jsx` below mobile accordions so every visitor reaches trust & legal pages in one tap on any viewport.
- **Zero Data Loss on Rebrand:** Built `src/utils/localStorageCompat.js` so users with pre-existing `examsnap.*` preferences, recent tool history, saved exams, resumes, countdowns, or custom presets retain every record automatically when upgraded to `formzilo.*` keys.
