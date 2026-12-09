# Pre-Apply Checklist for Google AdSense

Complete every step below before submitting Formzilo in the Google AdSense dashboard.

1. **Connect Your Custom Domain**
   - Set `VITE_SITE_URL` (e.g. `https://yourdomain.com`) in Cloudflare Workers/Pages build environment variables so canonical URLs, Open Graph URLs, `sitemap.xml`, and `robots.txt` all point to your real domain.
2. **Fill in Real Author & Contact Details (`src/data/site.js`)**
   - Replace `AUTHOR_NAME`, `AUTHOR_BIO`, `AUTHOR_EMAIL`, and `AUTHOR_LINKS` placeholders in `src/data/site.js` (and set `VITE_CONTACT_EMAIL` in Cloudflare).
   - Never use fake names or credentials.
3. **Verify Exam Rules & Mapping Tables**
   - Review `docs/VERIFY_EXAM_RULES.md` and `docs/VERIFY_TOOL_DATA.md` against current official notification PDFs and trusted converters.
4. **Confirm Content & Technical Checks**
   - Run `npm test && npm run build && npm run check:content` and confirm 0 errors.
   - Verify at least 15+ original blog guides (currently 24 guides in `src/data/guides.json` + calculator guides) are published and pre-rendered.
5. **Submit Sitemap & Wait for Indexing**
   - Add your domain to Google Search Console, submit `/sitemap.xml`, and wait until key tool, exam, and blog pages are indexed and receiving real organic visits.
6. **Configure `ads.txt` & Consent**
   - Once AdSense assigns your publisher ID, set `VITE_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx` and update `public/ads.txt`.
   - If serving users in the EEA, UK, or Switzerland, integrate a Google-certified TCF v2.2 CMP (see `src/components/ConsentBanner.jsx` TODO).
7. **Apply in Google AdSense**
   - Submit your custom domain only after indexing, live privacy/terms/disclaimer/about/contact pages, and zero 404/blank-page issues are verified.
