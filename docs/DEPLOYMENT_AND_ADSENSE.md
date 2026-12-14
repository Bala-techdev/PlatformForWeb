# Formzilo — Domain, Cloudflare Pages Deployment & AdSense Readiness

## 1. Custom Domain Configuration Locations

All domain and contact references are centralized via `src/config/siteConfig.js` and `scripts/generate-seo-shells.mjs`, using environment variables (`VITE_SITE_URL` and `VITE_CONTACT_EMAIL`) with `.env.example` as template:

- **Runtime SEO & Schema**:
  - `src/config/siteConfig.js` (`SITE_ORIGIN`, `CONTACT_EMAIL`)
  - `src/components/SeoHead.jsx` (canonical `<link>` and `og:url`)
  - `src/pages/HomePage.jsx` (`WebApplication` JSON-LD `url`)
  - `src/pages/PresetPage.jsx` (`BreadcrumbList` JSON-LD item URLs)
  - `src/pages/ContactPage.jsx` (renders `VITE_CONTACT_EMAIL` or placeholder notice if unset)
- **Build-Time Static SEO Files**:
  - `scripts/generate-seo-shells.mjs` (reads `process.env.VITE_SITE_URL` and writes `dist/*/index.html`, `dist/sitemap.xml`, and `dist/robots.txt`)
  - `public/sitemap.xml` & `public/robots.txt` (default `https://formzilo.in` fallback; automatically rewritten in `dist/` when `VITE_SITE_URL` is set during build)

---

## 2. Cloudflare Pages Deployment Configuration

### Build Settings (Cloudflare Dashboard)
- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Root directory**: `/`
- **Environment variables (Production)**:
  - `NODE_VERSION`: `22` (or `24`)
  - `VITE_SITE_URL`: `https://your-purchased-domain.com` (no trailing slash)
  - `VITE_CONTACT_EMAIL`: `your-support-email@your-domain.com`

### CLI Deployment (Wrangler)
```bash
VITE_SITE_URL="https://your-purchased-domain.com" VITE_CONTACT_EMAIL="your-email@your-domain.com" npm run build
npx wrangler pages deploy dist --project-name=formzilo
```

For Workers Static Assets deployments with `npx wrangler deploy`, `public/_redirects` is copied into `dist` and processed by Workers Static Assets. `wrangler.jsonc` uses `not_found_handling: "404-page"` so unknown paths return the checked-in noindex `404.html`, and `html_handling: "drop-trailing-slash"` so route URLs match the site's no-trailing-slash canonical URLs.

---

## 3. Post-Deployment Verification Checklist
- [ ] `https://<domain>/` loads with HTTP `200` and zero console errors.
- [ ] Direct loads of `/exam-kits/ibps-po`, `/batch-resizer`, `/privacy-policy`, `/disclaimer` return HTTP `200` with unique `<title>`, `<meta name="description">`, and `<link rel="canonical">` matching your domain.
- [ ] An unknown route (e.g. `/nonexistent-page`) returns HTTP `404` and the checked-in `404.html` with a `noindex, follow` directive. Client-side React Router navigation to an unknown path should continue to render `NotFoundPage`.
- [ ] `/robots.txt`, `/sitemap.xml`, and `/favicon.svg` load cleanly and reference your custom domain.
- [ ] Upload a photo on `/exam-kits/ibps-po`, inspect DevTools Network tab, and confirm zero outbound upload requests.

---

## 4. Google AdSense Readiness Checklist (Pre-Application)
- [x] Dedicated About, Contact, Privacy Policy, Disclaimer, and Terms pages live and linked in Footer.
- [x] Non-affiliation disclaimer and notification verification policy published clearly.
- [x] Reserved `AdSlot` placeholders contain zero fake ads, zero publisher IDs, and zero click encouragement.
- [x] `AdSlot` placeholders are spaced away from upload dropzones, cropper controls, navigation, and download buttons.
- [ ] Custom domain connected with valid SSL (`https://`) and real monitored `VITE_CONTACT_EMAIL` configured.
- [ ] Manual mobile/desktop QA completed across Android Chrome & iOS Safari.
- [ ] Submit site for review in Google AdSense only after live domain verification; only insert official AdSense script/publisher ID after Google approves the site. *(Approval is not guaranteed.)*
