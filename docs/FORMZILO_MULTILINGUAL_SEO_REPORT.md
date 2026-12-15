# Formzilo — Multilingual Canonical & `hreflang` SEO Report

**Date:** 2026-12-15  
**Scope:** Audit and resolution of `/ta/*` (`274` routes) and `/hi/*` (`274` routes) canonical and `hreflang` directives in `src/components/SeoHead.jsx`.

---

## 1. Audit Findings (`dist/ta/*` and `dist/hi/*`)

Direct inspection of rendered `<main>` text in `dist/` showed that `/ta/*` and `/hi/*` localize navigation and key UI chrome, while **90.9%–98.7%** of editorial/body text remains English:

| Route | Total `<main>` Chars | Non-ASCII Chars | Localized Share |
| --- | ---: | ---: | ---: |
| `dist/ta/index.html` | 7,223 | 570 | **7.9%** |
| `dist/hi/index.html` | 7,167 | 493 | **6.9%** |
| `dist/ta/about/index.html` | 4,344 | 394 | **9.1%** |
| `dist/hi/about/index.html` | 4,400 | 398 | **9.0%** |
| `dist/ta/tnpsc-photo-resizer/index.html` | 14,219 | 230 | **1.6%** |
| `dist/hi/tnpsc-photo-resizer/index.html` | 14,190 | 188 | **1.3%** |

Previously, `src/components/SeoHead.jsx` emitted `<link rel="canonical" href="https://formzilo.in/<basePath>" />` (pointing to English) **simultaneously** with `<link rel="alternate" hrefLang="ta" href=".../ta/..." />` and `<link rel="alternate" hrefLang="hi" href=".../hi/..." />`. That combination sent conflicting indexing signals and contributed to Google Search Console's `44` *"Duplicate, Google chose different canonical than user"* entries.

---

## 2. Implemented Solution (`src/components/SeoHead.jsx`)

1. **Preserved English Canonicals:** `/ta/*` and `/hi/*` continue to emit `rel="canonical"` pointing to the English `canonicalBaseUrl` (`https://formzilo.in/<basePath>`), preventing `548` predominantly-English pages from competing as duplicate self-canonical documents.
2. **Removed Conflicting `hreflang="ta"` & `hreflang="hi"` Tags on Non-Fully-Localized Routes:** Added `SELF_CANONICAL_LOCALIZED_PATHS` (`new Set()` by default). Until a route's full body copy is genuinely translated into Tamil/Hindi, `SeoHead.jsx` emits only `hrefLang="en"` and `hrefLang="x-default"` pointing to `enUrl`.
3. **Preserved Language Switching & Routes:** All `274` `/ta/*` and `274` `/hi/*` pre-rendered routes, `<html lang="ta|hi" />`, `og:locale`, and UI translations remain fully functional.

---

## 3. Verification

- Confirmed in `dist/ta/tnpsc-photo-resizer/index.html` and `dist/hi/tnpsc-photo-resizer/index.html`:
  - `canonical`: `https://formzilo.in/tnpsc-photo-resizer`
  - `hrefLang="ta"` present: `false`
  - `hrefLang="hi"` present: `false`
- Verified by unit test in `src/tests/seo-completion.test.jsx` (`avoids conflicting hreflang tags on non-self-canonical Tamil and Hindi routes`).
