# Formzilo AdSense, Feature & Privacy Audit

Generated: 2026-12-08 (Final Verification)

## Part A — AdSense & Trust Fixes

| Item | Status | Evidence (File / Route) | Action Taken |
| --- | --- | --- | --- |
| A1. Thin content check & 400+ words per tool/exam | Done | `scripts/check-content.mjs`, `package.json`, `src/data/studentToolContent.js`, `src/pages/*` | Added `npm run check:content` failing on <300 words, missing H1/description, or duplicate titles; expanded all flagged Student Tools to 400+ words and legal/hub pages above 300 words (`204` HTML files checked, `0` errors). |
| A2. Pre-rendering HTML without JS | Done | `scripts/generate-seo-shells.mjs`, `dist/*/index.html` | Verified 204 static HTML routes render full content without JS and 155 canonical URLs are written to `sitemap.xml`. |
| A3. About author fields (`src/data/site.js`) & bylines | Done | `src/data/site.js`, `src/pages/AboutPage.jsx`, `src/pages/GuideArticlePage.jsx` | Created `src/data/site.js` (`AUTHOR_NAME`, `AUTHOR_BIO`, `AUTHOR_EMAIL`, `AUTHOR_LINKS`, `SITE_REVIEWED_ON`, `ABOUT_STORY` with `TODO:` placeholders); added author byline and `Reviewed on` dates to About and Guide pages. |
| A4. Contact page email, mailto & rule report form + global link | Done | `src/pages/ContactPage.jsx`, `src/components/Footer.jsx` | Wired `AUTHOR_EMAIL`, mailto fallback, and "Report Wrong / Outdated Rule" + "Tool Feedback" form on `/contact`; linked in footer on every page. |
| A5. Separate Legal pages + Privacy details + EEA/UK/CH CMP note | Done | `src/pages/PrivacyPolicyPage.jsx`, `src/pages/TermsPage.jsx`, `src/pages/DisclaimerPage.jsx`, `src/components/ConsentBanner.jsx` | Added explicit web beacons/similar technologies, data retention, and EEA/UK/Switzerland Google-certified TCF v2.2 CMP `TODO` note to Privacy Policy & ConsentBanner. |
| A6. Navigation, breadcrumbs, HTML `/sitemap`, Resources hub, 404 | Done | `src/pages/SitemapPage.jsx`, `src/components/Footer.jsx`, `src/pages/NotFoundPage.jsx`, `src/pages/GuidesPage.jsx` | Added `/sitemap` HTML sitemap page, wired it into routes, pre-rendering, `sitemap.xml`, and Footer alongside existing Navbar, breadcrumbs, Resources (`/blog`), and 404 page. |
| A7. Replace bare `"Unverified"` / `"0/2 verified"` labels | Done | `src/components/ToolPageLayout.jsx`, `src/components/PortalDirectory.jsx`, `src/components/ExamChecklistTool.jsx`, `src/components/ExamKitWorkspace.jsx` | Replaced bare `"Unverified"` / `"0/2 verified"` labels with neutral `"Rule source: official notification"` + `"Please confirm in the latest official notification"` popover/link and `"0 / N specs ready"`. |
| A8. Blog 15+ original 700+ word guides with FAQs & bylines | Done | `src/data/guides.json` (24 guides), `src/pages/GuideArticlePage.jsx` | Verified 24 guides (700+ words each) with `By {AUTHOR_NAME}` and `Reviewed on {guide.publishedAt}`. |
| A9. Ads readiness (`AdSlot`, `ads.txt`, placement rules) | Done | `src/components/AdSlot.jsx`, `public/ads.txt` | Kept `<AdSlot>` dormant unless `VITE_ADSENSE_CLIENT` is set; preserved `public/ads.txt` placeholder and zero ads on 404/error/typing screens. |
| A10. Pre-apply checklist doc | Done | `docs/PRE_APPLY_CHECKLIST.md` | Created step-by-step AdSense pre-application checklist covering placeholders, CMP, domain, and content checks. |

## Part B — Core Exam-Photo Feature Gaps

| Item | Status | Evidence (File / Route) | Action Taken |
| --- | --- | --- | --- |
| B1. Exact KB targeting & loud fail with best achievable | Done | `src/utils/imageProcessor.js`, `src/components/ImageEditorPanel.jsx` | Verified binary search + explicit out-of-range warning with best achievable output. |
| B2. Dimension lock (exact, max-pixel, aspect-ratio) & pass/fail checklist | Done | `src/components/CustomCompressor.jsx`, `src/components/ImageEditorPanel.jsx` | Added Dimension Mode selector (`Exact Pixel`, `Max Fit (No Upscale)`, `Aspect Ratio`) in `CustomCompressor` alongside `ImageEditorPanel` pass/fail checklist. |
| B3. Exam presets with `source`, `notificationYear`, `lastVerified` & `docs/VERIFY_EXAM_RULES.md` | Done | `src/data/exams.js`, `docs/VERIFY_EXAM_RULES.md` | Verified `officialSourceUrl`, `notificationYear`, `lastVerified`, and `docs/VERIFY_EXAM_RULES.md`. |
| B4. Editing: crop, rotate, fine straighten, zoom, brightness/contrast, undo/redo, reset | Done | `src/components/ImageEditorPanel.jsx`, `src/utils/imageProcessor.js` | Added fine straighten (`-15°` to `+15°`), Brightness/Contrast sliders, Undo/Redo stack, and Reset Edits. |
| B5. Live preview with real output size & dimensions | Done | `src/components/ImageEditorPanel.jsx` | Verified real-time output KB, pixel dimensions, and preview update on edits. |
| B6. Mobile camera capture (`<input capture>` + `getUserMedia` with face-framing overlay) | Done | `src/components/ImageEditorPanel.jsx` | Added `<input capture="user">` mobile capture + live `getUserMedia` camera modal with oval face-framing guide overlay. |
| B7. EXIF/metadata stripping + visible `"Metadata removed"` confirmation | Done | `src/utils/imageProcessor.js`, `src/components/ImageEditorPanel.jsx` | Added explicit `"Metadata removed (EXIF / GPS / device tags stripped)"` checklist item on output. |
| B8. Format conversion on input (HEIC/HEIF, WEBP, PNG -> JPG) + notice | Done | `src/utils/imageProcessor.js`, `src/components/ImageEditorPanel.jsx` | Verified local `heic2any` + Canvas decode with conversion notice. |
| B9. JPG quality slider + recommended preset + combined ZIP download | Done | `src/components/ImageEditorPanel.jsx`, `src/components/ExamKitWorkspace.jsx` | Added Auto/Manual JPG quality override slider in `ImageEditorPanel` alongside combined ZIP download in `ExamKitWorkspace`. |
| B10. Long-tail preset landing pages (`/tnpsc-photo-resizer-20kb`, `/tnpsc-signature-resizer`, `/resize-photo-50kb`) | Done | `src/data/studentTools.js`, `src/data/studentToolContent.js` | Added `/tnpsc-photo-resizer-20kb` and `/tnpsc-signature-resizer` alongside `/resize-photo-50kb` with unique 400+ word editorial content. |

## Part C — Privacy Trust Features

| Item | Status | Evidence (File / Route) | Action Taken |
| --- | --- | --- | --- |
| C1. `/how-it-works-privacy` page with DevTools Network verify & offline tip | Done | `src/pages/HowItWorksPrivacyPage.jsx`, `src/routes/AppRoutes.jsx`, `scripts/generate-seo-shells.mjs` | Created `/how-it-works-privacy` with DevTools Network verification steps, Airplane Mode offline tip, EXIF/localStorage notes, and pre-rendered HTML + sitemap entry. |
| C2. Clickable `"Processed on your device"` badge on every tool linking to `/how-it-works-privacy` | Done | `src/components/ToolPageLayout.jsx`, `src/components/DocumentToolShell.jsx` | Upgraded the privacy trust pill in `ToolPageLayout` and `DocumentToolShell` to a clickable link to `/how-it-works-privacy`. |
| C3. Optional `"Clear all local data"` button | Done | `src/pages/PrivacyPolicyPage.jsx`, `src/pages/HowItWorksPrivacyPage.jsx` | Added `"Clear all local data"` button clearing all `formzilo*` `localStorage` keys on both `/privacy-policy` and `/how-it-works-privacy`. |
