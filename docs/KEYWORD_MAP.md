# Formzilo Keyword and Page Map

This is an intent map, not a search-volume report. No query-volume, ranking, or conversion data is inferred. Every exact exam requirement must continue to come from the verified-rules data; where no current verification exists, the page directs applicants to the active official notification.

The current generated sitemap contains 61 URLs. Only routes with their own canonical/indexable URL are potential search targets; translated aliases and merged PDF target variants are not separate keyword targets.

## Explicit primary targets

| Route | Primary intent | Secondary phrases | SEO title / H1 | Description benefit | Unique content required |
|---|---|---|---|---|---|
| `/` | Browser-based exam photo and PDF tools | private photo resizer online; local PDF tools; Indian exam document tools | Formzilo — Indian Exam Photo, Signature & PDF Tools / Prepare Exam Photos, Signatures & PDFs — Privately in Your Browser | Prepare files locally, without server uploads | Tool directory, privacy explanation, popular tools, visible FAQ |
| `/exam-kits` | Exam photo and signature preparation tools | exam photo resizer; signature image preparation; official notification rule tracking | Exam Kits — Indian Exam & Visa Presets / Exam & Visa Kits | Browse presets with official-source tracking and a verification caveat | Exam and visa categories, verification caveat, related tools |
| `/ssc-photo-signature` | SSC CGL photo and signature resizer | SSC CGL photo resizer online; SSC signature image preparation; SSC application photo format; SSC photo upload help | SSC CGL Photo & Signature Resizer | Browser-local preparation; current rules must be confirmed in the official notification | Intro, instructions, safe requirements, rejection reasons, checklist, mistakes, device tips, worked example, FAQs, privacy and contextual links |
| `/ibps-po-clerk-kit` | IBPS PO and Clerk photo/signature resizer | IBPS PO photo preparation; IBPS Clerk signature image; IBPS application photo upload help; IBPS document preparation | IBPS PO Photo & Signature Resizer | Browser-local preparation; current rules must be confirmed in the official notification | Same required unique-content fields as above |
| `/tnpsc-photo-resizer` | TNPSC photo and signature resizer | TNPSC application photo preparation; TNPSC signature image preparation; TNPSC OTR photo upload help; TNPSC document preparation | TNPSC Photo & Signature Resizer | Browser-local preparation; current rules must be confirmed in the official notification | Same required unique-content fields as above |
| `/pdf-compressor` | Compress a PDF to a chosen file size | compress PDF under 50 KB; under 100 KB; under 200 KB; compress PDF locally in browser | PDF Compressor to Target KB (Offline) | Choose local Light or Strong compression, preview pages, and export | Intro, instructions, examples, limits, mistakes, privacy and FAQs |
| `/compress-aadhaar-pdf` | Compress an Aadhaar PDF safely in the browser | reduce Aadhaar PDF file size; compress e-Aadhaar locally; Aadhaar PDF upload preparation; unlock an owned PDF | Compress Aadhaar PDF Safely | Local compression; destination portal limits must be confirmed | Aadhaar-specific privacy, readability checks, safe unlock/compression steps, FAQs |

The machine-readable records are maintained in [`src/data/seoMap.js`](../src/data/seoMap.js). Titles and descriptions should stay in sync with route metadata. Do not copy one exam page's requirements or example values to another exam.

## Other sitemap routes

The remaining sitemap pages retain their existing route metadata and are listed as distinct targets in the generated sitemap. Their titles and H1s must remain unique; the build-time duplicate check enforces that for primary canonical pages. Tool routes without complete, genuinely useful editorial content are `noindex,follow` until that content is written and verified; they remain usable and reachable by direct URL.

Guide pages should target the specific task named by their visible article title, not an overlapping size/exam landing page. Existing guide topics already cover photo rejection causes, photo/signature preparation, PDF compression, Aadhaar PDF safety, document checklists, scanning, and PDF merging. Improve those pages before publishing near-duplicate new guides.

## Guardrails

- Do not add numeric exam requirements unless a current verified-rule record and official source support them.
- Treat user-selected compression targets as tool options, not as official upload limits.
- Keep merged target-size PDF aliases pointed to the canonical `/pdf-compressor` selector.
- Do not target two pages at one primary intent; consolidate or noindex thin near-duplicates.
- Use Search Console query data to adjust this map only after real impressions and query evidence are available.
