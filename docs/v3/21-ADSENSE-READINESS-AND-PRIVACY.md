# 21 · AdSense Readiness & Privacy Audit (21A, 21B, 21C)

## Summary

Advertising remains **HOLD / DISABLED** in this repository (`VITE_ADSENSE_CLIENT` is empty in `src/config/siteConfig.js`, and `public/ads.txt` contains comments only with no active publisher ID). No publisher ID, approval status, or legal compliance guarantee is fabricated.

## Resolved Engineering Gates

- **`21A` — Drawn signature persistence:** Confirmed `SignPdfTool.jsx` keeps drawn signatures in memory only for the current session (never auto-persists in `endDraw`) and exposes an immediate **Delete saved signature** button for any legacy `formzilo.savedSignature.v1` / `examsnap.savedSignature.v1` record. Updated `PrivacyPolicyPage.jsx` to match exact runtime behavior.
- **`21B` — Consent Mode v2 & deferred revocation:** Fixed `src/utils/adScriptLoader.js` so calling `updateGoogleConsentMode({ ads: false })` immediately calls `cancelPendingAdSenseLoad()`, clearing pending timers and interaction listeners and re-checking `latestAdConsent` before script injection. `ad_personalization` remains `'denied'` until a Google-certified TCF v2.2 CMP is configured.
- **`21C` — Inert AdSlot & separation:** Added `disabled` prop support to `src/components/AdSlot.jsx`; component continues to render `null` whenever `VITE_ADSENSE_CLIENT` is empty or `disabled` is true. Reserved space (`min-h-[100px]` / `min-h-[250px]`) and explicit `Advertisement` labeling keep ads separated from Upload, Convert, Download, and Submit controls.

## Sensitive Surfaces Excluded from Advertising

Keep `AdSlot` omitted or `disabled` on: Sign PDF, Aadhaar/PAN compression, Resume Maker, OCR tools, DataLab private datasets, QR Wi-Fi/UPI generators, and active typing/camera screens.

## Manual AdSense Application Checklist (Owner Action Required)

1. Confirm domain ownership (`https://formzilo.in`) and active contact inbox (`contactformzilo@gmail.com`).
2. Verify About, Contact, Privacy Policy, Terms, Disclaimer, How We Verify, and How Privacy Works pages are live and linked in the footer.
3. Submit site for review in Google AdSense — **approval is never guaranteed** and depends on Google's policy review.
4. Only after official approval:
   - Set `VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXX` in Cloudflare build env vars.
   - Replace and uncomment the seller line in `public/ads.txt`.
   - Integrate a Google-certified CMP supporting IAB TCF v2.2 before enabling personalized ads for EEA, UK, or Switzerland visitors.
   - Test ad placement spacing on mobile (`360px`) and desktop against Download/Convert buttons using live preview before enabling broadly.
5. Complete legal/privacy review if deploying custom analytics (`VITE_PLAUSIBLE_DOMAIN` or `VITE_CF_ANALYTICS_TOKEN`).
