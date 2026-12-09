# Formzilo Official-Page Change Monitor Setup

The Cloudflare Worker in `workers/monitor/` checks public official exam portals twice daily (`0 */12 * * *`) for page or PDF hash changes. It **never** modifies user data and **never** auto-edits or publishes rule files—it only alerts you so you can manually review and run `npm run verify:rule`.

## 1. Create KV Namespace
```bash
cd workers/monitor
npx wrangler kv namespace create MONITOR_KV
npx wrangler kv namespace create MONITOR_KV --preview
```
Copy the returned `id` and `preview_id` into `workers/monitor/wrangler.toml`.

## 2. Configure Secrets (Never Commit Secrets)
Set alert secrets and the private review-queue token using Wrangler:
```bash
npx wrangler secret put REVIEW_TOKEN
# Optional Telegram alerts:
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
# Optional generic webhook (Slack / Discord / Email relay):
npx wrangler secret put ALERT_WEBHOOK_URL
```

## 3. Deploy the Worker
```bash
npx wrangler deploy
```

## 4. Endpoints
- `GET /api/monitor-status` — Public endpoint returning only `{ sourceId, lastChecked, status }` (no scraped page text).
- `GET /api/review-queue` — Protected by `Authorization: Bearer <REVIEW_TOKEN>`, returning pending change alerts.

## 5. Adding or Editing Watched URLs
Edit `workers/monitor/watchlist.json`:
```json
{
  "id": "exam-slug",
  "exam": "Exam Name",
  "url": "https://official-portal.gov.in/notifications",
  "selector": "whole-page",
  "type": "page"
}
```
Use `"type": "pdf"` to hash PDF bytes directly.

## 6. Sites That Block Automated Fetching
Some government portals enforce strict WAF / bot rules or disallow crawlers in `robots.txt`. The monitor checks `robots.txt`, sends a descriptive `User-Agent`, rate-limits requests, and **never** attempts to bypass blocks. If a portal returns `manual-check-required` or repeated `fetch-error`, mark it for manual periodic review in `docs/VERIFICATION_QUEUE.md`.
