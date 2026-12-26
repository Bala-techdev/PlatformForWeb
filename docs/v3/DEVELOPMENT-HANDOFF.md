# Formzilo V3 development handoff

Resume from the checkpoint commit introducing this file on `formzilo-v2-premium-indigo`, based on `5ffaf09`. Use `git log -1 --format=%H -- docs/v3/DEVELOPMENT-HANDOFF.md` to identify this revision at handoff. Preserve the existing implementation. No merge or deployment authorized.

## Scope

L00 audit, L01 shared architecture, L02 P0/P1 repairs, L03 design system, L04 homepage and search, L05 Smart Fix, L06 Flow, L07 image tools and L08 PDF workspace are in the tree. Owner review is pending. Read root AGENTS.md, [status](08-IMPLEMENTATION-STATUS.md), [backlog](06-MASTER-BACKLOG.md) and [matrix](07-REQUIREMENTS-TRACEABILITY.md). Historical audit findings are baseline evidence. Use the latest level sections for current results.

## PDF checkpoint

- The installed PDF.js returns a permission Set. In src/utils/pdfCompressorEngine.js the authorized copy checks COPY, PRINT and MODIFY_CONTENTS with .has after password authentication. Empty and wrong passwords fail. A correct password on the restricted synthetic fixture also failed export as required. Preserve fail-closed checks in dataCleaner.js and pdfToWord.js. Never ignore encryption or remove restrictions. Review additional permission combinations and encryption variants before broad compatibility claims.
- The missing /pdf-health-checker prerender is fixed in scripts/generate-seo-shells.mjs and scripts/lib/routeBaseline.json. English, Tamil and Hindi HTML exists. Local parity passed for 591 routes and 116 sitemap URLs. The checker is intentionally noindex. Hosted responses remain untested.
- Page numbering and watermark tests now use valid generated PDFs. Table extraction uses loading-task cleanup and retains page count. Chromium passed 10 scenarios together and the DOCX/table case on targeted retest after the fix. No known failing PDF test remains. Review limits are 32 MiB and 60 pages. Visual findings and signature hints need human review. An authorized image-only copy loses searchable text and signature validity.

## Continue safely

1. Check branch and status before editing. In a disposable checkout use npm ci and the repository Node version. Keep file processing browser-local. Use only synthetic fixtures. Never save passwords, user files or drawn signatures.
2. Last local results were 223/223 tests, lint, production build, QA and SEO checks passed. For a fresh environment run npm test, npm run lint, npm run build, npm run qa and the check:parity, check:links, check:schema, check:sitemap, check:duplicates and check:placeholders npm scripts. Keep generated artifacts out of commits.
3. With Playwright and Chromium available, run tests/e2e/pdf-health.spec.mjs as one suite against a local production preview with the preview URL configured as baseURL. Prior runs used external test tooling. Cross-browser and physical mobile memory, cancellation, restricted exports and download readability remain to verify. Production smoke testing awaits separately authorized deployment.
4. Track 02D generic spreadsheet and word-counter entry modes, L14 Indic layout and table accuracy, and L21 privacy review separately. L09–L25 remain open or on hold. Confirm scope with the owner before starting further development. Do not restart completed levels.
