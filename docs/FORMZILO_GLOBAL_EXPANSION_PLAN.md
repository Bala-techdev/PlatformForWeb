# Formzilo — Global Expansion Implementation Plan

**Website:** `https://formzilo.in`  
**Date:** 2026-12-10  
**Architecture:** Existing Vite 6 + React 18 + Tailwind CSS 3 + `react-router-dom` v6 + `react-helmet-async` v2  

---

## 1. Strategic Objective

Expand Formzilo from an India-focused exam & student utility platform into a **global privacy-first productivity platform** built around three pillars:
1. **Everyday Tools** — Existing 128 functional tools/presets/calculators & 45 learning guides (preserved intact).
2. **Formzilo Flow (`/flow`)** — Universal browser-local file workspace (Images, PDFs, Batch Queue, ZIP Export).
3. **Formzilo DataLab (`/datalab`)** — Universal browser-local data cleaning, transformation, developer utilities, and dataset visualization workspace.

---

## 2. Reusable Existing Infrastructure

- **Styling & Theme:** Existing Tailwind CSS utility classes + `ThemeContext` dark mode (`src/styles/tokens.css`, `src/styles/index.css`). No new CSS framework introduced.
- **Layout & Navigation:** `Layout.jsx`, `Navbar.jsx`, `Footer.jsx`, `MobileBottomNav.jsx`, `GlobalSearchModal.jsx`, `BrandLogo.jsx`.
- **SEO & Pre-rendering:** `SeoHead.jsx`, `scripts/generate-seo-shells.mjs`, `scripts/check-content.mjs`, `src/data/featureRegistry.js`.
- **File & Data Utilities:**
  - `pdfProcessor.js` (`mergePdfFiles`, `extractPdfPages`, `transformPdfPages`, `inspectPdfDetail`)
  - `pdfCompressorEngine.js` (`renderPdfThumbnails`, `compressPdfLight`, `compressPdfStrong`)
  - `imageConverterEngine.js`, `batchProcessor.js`, `download.js` (`sanitizeFilename`, `triggerBlobDownload`)
  - `dataCleaner.js`, `wordCounter.js`
  - `jszip`, `pdf-lib`, `pdfjs-dist`, `xlsx`, `heic2any`, `lucide-react` (zero new npm packages required!)
- **Localization:** `LanguageContext.jsx` + `src/data/translations.json` (English default, Tamil, Hindi preserved + extensible).
- **Monetization & Consent:** `ConsentContext.jsx`, `ConsentBanner.jsx`, `AdSlot.jsx` (strictly separated from controls/dropzones).

---

## 3. Phased Execution Plan

| Phase | Scope | Key Deliverables |
|---|---|---|
| **Phase 1 (Zero)** | Inspection, baseline verification, architecture & specs | `FORMZILO_GLOBAL_EXPANSION_PLAN.md`, `FORMZILO_FLOW_SPECIFICATION.md`, `FORMZILO_DATALAB_SPECIFICATION.md` |
| **Phase 2** | Formzilo Flow foundation | Magic-byte detector (`fileDetector.js`), Image Flow Engine (`imageFlowEngine.js`), PDF Flow Engine (`pdfFlowEngine.js`), `/flow` + sub-views |
| **Phase 3** | Formzilo Flow batch & UX | Concurrency-limited queue (`batchFlowEngine.js`), cancel/retry/remove, ZIP export, smart recommendations, privacy & memory guards |
| **Phase 4** | Formzilo DataLab foundation | RFC-4180 CSV/TSV engine (`csvEngine.js`), data grid viewer/editor, dedupe, filter, sort, column ops, email/missing validation, CSV/JSON export, `/datalab` |
| **Phase 5** | DataLab advanced & dev utilities | JSON workspace + Draft-07 subset schema validator + TS interface gen, XML/YAML engines, SQL formatter/diff, Regex tester, Safe Markdown preview, SVG charts |
| **Phase 6** | Globalization & integration | `regionalFormat.js`, Navbar/Footer/MobileBottomNav/Registry/Translations updates, SEO/JSON-LD, `generate-seo-shells.mjs` |
| **Phase 7** | Full verification & docs | Unit tests for Flow & DataLab, `npm test`, `npm run build`, `npm run check:rules`, `npm run check:content`, security audit, QA & changelog docs |
