# 20 · Multilingual Experience Audit & Review Report (20A)

## Translation Parity (`src/data/translations.json`)

- **English (`en`):** 99 leaf keys
- **Tamil (`ta`):** 99 leaf keys (`0` missing keys; `6` intentionally identical tokens: `Formzilo`, `Flow`, `DataLab`, `English`, `தமிழ்`, `हिन्दी`)
- **Hindi (`hi`):** 99 leaf keys (`0` missing keys; `6` intentionally identical tokens: `Formzilo`, `Flow`, `DataLab`, `English`, `தமிழ்`, `हिन्दी`)
- Zero Unicode replacement characters (`\uFFFD`) found in `translations.json`.

## Indexability & Hreflang Policy

- `LOCALE_INDEXING` remains `{ hi: false, ta: false }` in `src/config/siteConfig.js`.
- Only the explicit pilot `/ta/compress-pdf-to-100kb` is in `LOCALE_INDEX_ALLOWLIST` with matching `X-Robots-Tag: index, follow` override in `dist/_headers` and reciprocal `hreflang="ta"`.
- No mostly-English `/ta/*` or `/hi/*` route is permitted into `sitemap.xml` or indexed by default.
- Added `isLocaleEligibleForIndexing()` and `getScriptCharRatio()` in `src/utils/i18nHelpers.js` to block any localized page whose body copy falls below the target-script threshold.

## Improvements Implemented

- Added `src/utils/i18nHelpers.js`: locale-aware number/date/byte formatters (`en-IN`, `ta-IN`, `hi-IN`), script-ratio gating, and localized error/validation/download/exam-disclaimer dictionaries (`LOCALE_ACTION_MESSAGES`, flagged `reviewRequired: true` for Tamil and Hindi pending native review).
- Updated `src/styles/tokens.css` with `:lang(ta)` and `:lang(hi)` line-height (`1.65`–`1.7`) and safe mobile wrapping (`overflow-wrap: anywhere`) to prevent tall Tamil ascenders/descenders and Devanagari matras from clipping on narrow screens.
- Added `src/tests/level20-multilingual.test.jsx` covering key parity, Unicode integrity, route-preserving language helpers, locale formatting, script-ratio gating, human-review flags, and built `html[lang]` / `robots` / `hreflang` checks.

## Human Review Checklist Before Expanding `LOCALE_INDEXING`

1. Native Tamil speaker review of `/ta/compress-pdf-to-100kb` metadata, H1, FAQs, and UI copy (`TODO(human-review)` in `src/config/siteConfig.js` and `src/utils/i18nHelpers.js`).
2. Native Hindi speaker review of official examination terminology (`अधिसूचना`, `हस्ताक्षर`, `पासपोर्ट आकार`, `केबी सीमा`) across priority tool pages.
3. Verify rendered Tamil/Devanagari glyph shaping and line wrapping on physical Android/iOS devices (`360px` width).
