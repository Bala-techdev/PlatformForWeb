# Formzilo — Controlled Deployment & Rollback Checklist

**Target:** Cloudflare Workers Static Assets (`wrangler.jsonc`, `directory: ./dist`, `not_found_handling: single-page-application`)  
**Canonical Origin:** `https://formzilo.in`

---

## 1. Pre-Deployment Checklist (Manual Gates)
1. **Verify Local Build & Gates:**
   ```bash
   npm test && npm run build && npm run check:content && npm run check:rules
   ```
   Confirm `18/18` test files pass, `237` routes pre-render, and `0` errors in `check:content` / `check:rules`.
2. **Environment Variables (Cloudflare Dashboard):**
   - `VITE_SITE_URL=https://formzilo.in`
   - `VITE_CONTACT_EMAIL=contactformzilo@gmail.com`
   - `VITE_ADSENSE_CLIENT=` *(leave empty until AdSense account & domain are approved)*
   - `VITE_CF_ANALYTICS_TOKEN=` / `VITE_PLAUSIBLE_DOMAIN=` *(optional; consent-gated)*
3. **Commit & Tag Release (Only After User Approval):**
   - Review `git status` and `git diff` to ensure only intended files are staged.
   - Commit cleanly and push to `main` (or deploy via `npx wrangler deploy` after `npm run build`).
4. **Post-Deploy Smoke Checks on Production URL:**
   - Visit `/`, `/custom-kb-resizer`, `/exam-kits`, `/pdf-compressor`, `/image-to-pdf`, `/signature-cleaner`, `/pdf-merger`, `/dpi-changer`, `/batch-resizer`, `/document-tools`, `/ats-friendly-resume-builder`, `/privacy-policy`, `/sitemap.xml`, and `/robots.txt`.
   - Confirm direct page reloads work cleanly without 404s.
   - Run mobile Lighthouse on representative pages (`/`, `/custom-kb-resizer`, `/pdf-compressor`) and test on a physical Android Chrome device.

---

## 2. AdSense Activation Checklist (After Domain & Content Verification)
1. Verify high-priority exam rules against official notifications via `npm run verify:rule`.
2. Submit `https://formzilo.in/sitemap.xml` in Google Search Console.
3. Once approved by Google AdSense:
   - Set `VITE_ADSENSE_CLIENT=ca-pub-...` in Cloudflare environment variables.
   - Uncomment and update `public/ads.txt` with your real Publisher ID.
   - If serving personalized ads to EEA/UK/Switzerland users, integrate a Google-certified TCF v2.2 CMP (per `src/components/ConsentBanner.jsx` `TODO`).
   - Rebuild and redeploy.

---

## 3. Rollback Instructions
1. **Cloudflare Workers Rollback (Fastest):**
   - Open Cloudflare Dashboard → Workers & Pages → `platformforweb` → **Deployments / Rollout history**.
   - Select the previous healthy deployment version and click **Rollback** (or redeploy the previous known-good Git commit).
2. **Git Rollback:**
   ```bash
   git revert <commit-sha>
   npm run build
   ```
   Then redeploy the reverted build to Cloudflare.
