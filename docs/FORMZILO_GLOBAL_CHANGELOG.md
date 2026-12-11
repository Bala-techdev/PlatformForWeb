# Formzilo Global Expansion — Changelog

**Date:** 2026-12-10  

---

## New Files Created
- `docs/FORMZILO_GLOBAL_EXPANSION_PLAN.md` — Architecture & phased implementation plan.
- `docs/FORMZILO_FLOW_SPECIFICATION.md` — Technical spec for Formzilo Flow.
- `docs/FORMZILO_DATALAB_SPECIFICATION.md` — Technical spec for Formzilo DataLab.
- `docs/FORMZILO_GLOBAL_QA_REPORT.md` — QA, security, and verification report.
- `docs/FORMZILO_GLOBAL_CHANGELOG.md` — File-by-file changelog.
- `src/utils/flow/fileDetector.js` — Magic-byte file signature inspector & size/mismatch validator.
- `src/utils/flow/imageFlowEngine.js` — Browser-local image resize, crop, rotate, flip, compress, and format converter.
- `src/utils/flow/pdfFlowEngine.js` — Browser-local PDF inspect, merge, split/extract, reorder/rotate/delete, compress wrapper.
- `src/utils/flow/batchFlowEngine.js` — Concurrency-limited batch queue, cancellation, filename deduplication, and ZIP builder.
- `src/components/flow/FlowWorkspace.jsx` — Unified Flow dropzone, recommendations, image/PDF/batch workspace UI.
- `src/pages/FlowPage.jsx` — Routed SEO page for `/flow`, `/flow/image-workspace`, `/flow/pdf-workspace`, `/flow/batch-processing`.
- `src/utils/datalab/csvEngine.js` — RFC-4180 CSV/TSV parser, cleaner, transformer, validator, and exporter.
- `src/utils/datalab/jsonEngine.js` — JSON formatter, validator with line/col, JSONPath, diff, TS generator, Draft-07 subset schema validator, JSON-to-CSV.
- `src/utils/datalab/xmlYamlEngine.js` — Safe browser `DOMParser` XML tools and pure-JS safe YAML parser/serializer.
- `src/utils/datalab/devToolsEngine.js` — SQL formatter/tokenizer/basic validator, safe Regex tester, text diff, UTF-8 Base64/URL tools, safe Markdown block parser.
- `src/components/datalab/DataChartPanel.jsx` — Pure SVG Bar, Line, and Pie dataset charts.
- `src/components/datalab/DataLabWorkspace.jsx` — Unified DataLab dashboard & 5-tab workspace UI.
- `src/pages/DataLabPage.jsx` — Routed SEO page for `/datalab`.
- `src/utils/regionalFormat.js` — `Intl`-based regional date, number, currency display, and unit formatters.
- `src/tests/flow-datalab.test.jsx` — Unit & component mount tests for Flow, DataLab, and regional utilities.

## Modified Files
- `src/App.jsx` — Added lazy-loaded `FlowPage` and `DataLabPage`.
- `src/entry-server.jsx` — Added `FlowPage` and `DataLabPage` to `SYNC_PAGES` for SSR pre-rendering.
- `src/routes/AppRoutes.jsx` — Registered `/flow`, `/flow/image-workspace`, `/flow/pdf-workspace`, `/flow/batch-processing`, and `/datalab` with safe fallback.
- `scripts/generate-seo-shells.mjs` — Added Flow & DataLab routes to build-time pre-rendering and `sitemap.xml` generation.
- `src/data/featureRegistry.js` — Registered `Formzilo Flow` and `Formzilo DataLab` in `STANDALONE_TOOLS`.
- `src/data/translations.json` — Added `nav.flow` and `nav.datalab` keys for `en`, `ta`, and `hi`.
- `src/components/Navbar.jsx` — Added `Flow` and `DataLab` to primary navigation.
- `src/components/Footer.jsx` — Added `Formzilo Flow` and `Formzilo DataLab` to `TOOL_LINKS`.
- `src/pages/ContactPage.jsx` — Added clarifying support scope paragraph so `/contact` passes `check:content` (>300 words).
- `src/tests/phase5-launch.test.jsx` — Added `FlowPage` and `DataLabPage` to `PAGES` route audit map.

## Dependencies
- **No new npm packages installed** — reused existing `jszip`, `pdf-lib`, `pdfjs-dist`, `heic2any`, `lucide-react`, `react-router-dom`, and `react-helmet-async`.
