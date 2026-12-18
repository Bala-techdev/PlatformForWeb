# External Configuration & Dashboard Steps Required

The following actions **cannot** be completed from code alone and require manual verification/configuration in external dashboards by the repository owner before production promotion:

---

## 1. GitHub Repository & Branch Creation
Because AI Studio workspace imports strip `.git` history, create and push the fix branch locally from `main` without touching `main`:
- Target branch: `formzilo-comprehensive-fixes-dec-2026`
- Never commit directly to `main` or merge until preview review & all external items are verified.

---

## 2. Cloudflare Pages Environment Variables
Configure optional runtime variables inside **Cloudflare Pages → Settings → Environment variables** (for Preview and Production separately):
- `VITE_SITE_URL`: `https://formzilo.in` (Production) or preview URL
- `VITE_CONTACT_EMAIL`: Verified public support email (defaults cleanly to `contactformzilo@gmail.com`)
- `VITE_CONTACT_API_URL`: *(Optional)* External form endpoint (e.g., Formspree / Cloudflare Worker route) for direct Contact form POST submission. **Note:** If you set an external origin here, add that origin to `connect-src` inside `public/_headers`! If left empty, `ContactPage` validates reports locally and opens a prefilled email / clipboard workflow.
- `VITE_ADSENSE_CLIENT`: *(Optional, only after AdSense approval)* Publisher `ca-pub-XXXXXXXXXXXXXXXX` ID. Leave blank until site approval.
- `VITE_GA4_ID`: *(Optional)* GA4 measurement ID if analytics are desired post-consent.

---

## 3. Cloudflare Workers (`workers/monitor` & `workers/assistant`)
Updated default worker service names from legacy `examsnap-*` to `formzilo-monitor` and `formzilo-assistant` in `wrangler.toml`:
- Verify your Cloudflare KV namespace ID (`MONITOR_KV` in `workers/monitor/wrangler.toml`) and deploy the updated worker names cleanly in Cloudflare Dashboard / Wrangler CLI if you actively run those workers, or align `name =` in `wrangler.toml` with existing deployed worker names if you want in-place updates instead of new worker instances.
- Set `ALLOWED_ORIGIN=https://formzilo.in` and AI/API secrets cleanly via `wrangler secret put` (never commit secrets).

---

## 4. Google AdSense & `public/ads.txt`
- Replace `public/ads.txt` placeholder comments only after obtaining your real `pub-XXXXXXXXXXXXXXXX` publisher ID from Google AdSense.
- Confirm CMP / Consent Mode v2 settings and verify AdSense policy compliance across privacy/terms/contact pages before toggling `VITE_ADSENSE_CLIENT`.

---

## 5. Google Search Console & Bing Webmaster Tools
- After promoting `formzilo-comprehensive-fixes-dec-2026` to production:
  - Resubmit `https://formzilo.in/sitemap.xml` (now **89** indexable canonical URLs).
  - Run URL Inspection on a sample of the 16 newly completed exam kits (`/exam-kits/ssc-chsl`, `/exam-kits/sbi`, `/exam-kits/jee-main`, `/exam-kits/gate`, etc.).
  - Monitor Indexing / Coverage reports for removal of legacy `.examsnap` / redirected URLs.

---

## 6. Official Exam Rule & Deadline Verification (Human Editorial Review)
- All **231** exam pixel/KB rules in `src/data/verifiedRules.json` and notification dates in `src/data/notifications.json` remain safely marked `unverified`.
- Use `npm run verify:rule` with real downloaded official `.gov.in` / `.nic.in` notification PDFs (including SHA-256 content hashes and page/section citations) whenever updating verified cycle rules or dates.
