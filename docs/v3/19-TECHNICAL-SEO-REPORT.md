# 19 · Technical SEO Before/After Verification Report (19A, 19B, 19C)

## Scope

Verified against the local Vite + SSR static build (`591` prerendered HTML routes, `116` canonical sitemap URLs), preserving all existing URLs, canonicals, search intents, `robots.txt`, `404.html`, and Cloudflare asset handling (`wrangler.jsonc`). No fabricated ratings, reviews, or Search Console assumptions were added.

## Before / After Findings

| Finding | Before | After |
|---|---|---|
| **19A — `/photo-name-date-strip` FAQPage schema** | `PhotoNameDatePage.jsx` read `.q` / `.a` from `toolContent.json` (which uses `.question` / `.answer`) instead of the visible `pageContent.faqs`, producing 4 empty FAQ entities across EN/TA/HI. | Fixed `PhotoNameDatePage.jsx` to emit normalized non-empty `question`/`answer` pairs from visible `pageContent?.faqs || toolContent.photoNameDateStrip?.faqs`. |
| **19A — Automated schema validation** | `scripts/check-schema.mjs` skipped empty `FAQPage` `Question.name` / `Answer.text` values. | Enhanced `scripts/check-schema.mjs` to fail automatically if any `FAQPage` has empty `mainEntity`, empty `Question.name`, or empty `acceptedAnswer.text`. |
| **19B — Tamil pilot header parity** | `/ta/compress-pdf-to-100kb` vs `/ta/*` rule precedence documented as needing verification. | Confirmed `scripts/generate-seo-shells.mjs` appends `/ta/compress-pdf-to-100kb` `X-Robots-Tag: index, follow` after `/ta/*` `noindex, follow` in `dist/_headers`; verified by automated test. |
| **19C — Direct localized host redirects** | `/compress-pdf-under-200kb` and `/jpg-to-pdf-under-100kb` lacked `/ta/*` and `/hi/*` host redirect rules in `public/_redirects`. | Added 301 redirect rules (with and without trailing slashes) for both localized prefixes in `public/_redirects`. |
| **Sitemap & Meta Integrity** | 116 indexable English/Tamil URLs. | Verified all sitemap URLs in automated `level19-technical-seo.test.jsx` have 100% unique titles/descriptions, self-referencing canonicals, H1s, `og:image` (`1200×630`), `twitter:card=summary_large_image`, and no `noindex`. |

## Remaining Edge Checks

- Replay HTTP status codes and response headers (`X-Robots-Tag`, `301` redirects, and `404.html` on invalid slugs) against a live Cloudflare Pages / Wrangler edge deployment (`19B`/`19C`).
