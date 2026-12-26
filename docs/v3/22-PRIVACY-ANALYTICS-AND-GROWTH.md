# 22 · Privacy-Safe Analytics & Growth Tracking Template (22A)

## Runtime Privacy Guardrails

External analytics remain **disabled by default** (`CF_ANALYTICS_TOKEN` and `PLAUSIBLE_DOMAIN` are empty in `src/config/siteConfig.js`). When authorized and consented, `src/utils/analytics.js` enforces:

- **12 Allowlisted Events Only:** `tool_view`, `tool_started`, `processing_started`, `processing_success`, `processing_failed`, `download_completed`, `workflow_started`, `workflow_completed`, `search_result_selected`, `preset_selected`, `favourite_added`, `language_changed`.
- **5 Allowlisted Keys Only:** `toolId`, `category`, `language`, `errorCode`, `outcome`.
- **Blocked Data:** filenames, document contents, previews, OCR text, names, DOBs, identity numbers, search queries, resume details, payment details, passwords, emails, URLs, and 10+ digit numbers are stripped or dropped unconditionally.
- **Deduplication:** suppresses duplicate event emissions within a 2,000 ms window (bounded cache size 200).
- **Revocation:** calling `setAnalyticsConsent(false)` immediately blocks further dispatches and clears dedupe state.

## Metric Definitions

| Metric | Source | Formula / Definition |
|---|---|---|
| Organic Clicks | Google Search Console | Search clicks to `https://formzilo.in` |
| Impressions | Google Search Console | Eligible search impressions |
| CTR | Google Search Console | `Clicks ÷ Impressions × 100` |
| Tool Completion Rate | Consented Analytics | `processing_success ÷ tool_started × 100` |
| Download Completion Rate | Consented Analytics | `download_completed ÷ processing_success × 100` |
| Processing Failure Rate | Consented Analytics | `processing_failed ÷ processing_started × 100` |
| Returning Visitors | Analytics (if enabled) | Visitors with prior session / total visitors |
| Revenue | AdSense Dashboard | Actual reported payout/earnings (only after approval) |
| Page RPM | AdSense Dashboard | `(Revenue ÷ Eligible Pageviews) × 1,000` |

## Monthly Growth Tracking Template (Do Not Fabricate Data)

| Month | Organic Clicks | Impressions | CTR % | Tool Completion % | Download % | Failure % | Returning % | Eligible Pageviews | Revenue | Page RPM |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| YYYY-MM | — | — | — | — | — | — | — | — | — | — |
