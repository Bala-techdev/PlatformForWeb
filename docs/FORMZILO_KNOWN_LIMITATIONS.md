# Formzilo — Known Limitations & Manual Verification Items

**Date:** 2026-12-11

---

## 1. Exam Rules & Data Verification
- **All 225 rules across 27 exams are `unverified`:** Per project integrity rules, no exam rule was fabricated or marked verified automatically. Site visitors see neutral guidance to confirm on official notifications until verified via `npm run verify:rule`.

## 2. AdSense Readiness Limitations
- **AdSense Remains Dormant:** `VITE_ADSENSE_CLIENT` is unset and `public/ads.txt` is commented out until you supply your real Google AdSense Publisher ID.
- **EEA/UK/Switzerland CMP:** `ConsentBanner.jsx` provides local consent gating for ads/analytics, but a Google-certified TCF v2.2 CMP should be integrated before serving personalized ads to EEA/UK/Switzerland visitors.
- **Pre-existing Content Warnings:** `/disclaimer` (397 words), `/my-exams` (305 words), and `/rule-changes` (306 words) are between 300 and 400 words (pass `check:content` with warnings, 0 errors).

## 3. Tool & Browser Limitations (Disclosed to Users)
- **Word to PDF / PDF to Word / OCR:** Client-side `mammoth`, `pdfjs-dist`, and `tesseract.js` conversions are best-effort; complex multi-column tables, text boxes, or low-resolution scans may differ from desktop Word/Acrobat output.
- **DOCX Resume Export:** `docx` output opens cleanly in Microsoft Word / Google Docs / LibreOffice, though exact pagination and font metrics can vary slightly from the PDF export depending on installed system fonts.
- **Strong PDF Compression:** Rasterizing pages to JPEG makes text unselectable (clearly warned in the UI); very small KB targets on multi-page image-heavy PDFs may be unreachable without unacceptable quality loss.
- **Mobile Memory Ceiling:** Very large images (>10 MP / >5 MB) or huge multi-page PDFs are constrained by mobile browser tab RAM, even with per-page canvas disposal and worker offloading.

## 4. Physical Device & Live Browser Checks Not Yet Run
- Automated tests ran in Vitest + JSDOM; live **Android Chrome** testing (camera/gallery uploads, touch scrolling, clipboard `"Copy Preset URL"`, `pdfjs-dist` worker execution in `"Test ATS Readability"`) and **Lighthouse / Core Web Vitals** audits must be run manually against a preview or deployed build.
