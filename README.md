# Formzilo — 100% Browser-Local Indian Exam Document Tools

Formzilo is a fast, mobile-first, 100% client-side web platform for preparing Indian exam photographs, signatures, left thumb impressions, JPEG DPI metadata, and compressed certificate PDFs without uploading personal files to any server.

## Tech Stack
- **Frontend:** React 18, Vite 6, React Router v6, Tailwind CSS, React Helmet Async
- **Local Processing:** HTML5 2D Canvas, ImageData, Web Workers, JPEG JFIF APP0 binary patching, lazy-loaded `pdf-lib`, `jszip`, `heic2any`
- **Deployment Target:** Cloudflare Pages or Cloudflare Workers Static Assets (static pre-rendered HTML per route; both apply `public/_redirects`; Workers use `wrangler.jsonc` for 404 and HTML path handling; `_headers` provides security policy)

## Local Development

```bash
npm install
npm run dev
```

Run tests and production static SSR pre-rendering build:

```bash
npm test
npm run build
npm run preview
```

## Environment Variables
Configure these in Cloudflare Pages → **Settings → Environment Variables** (or copy `.env.example` to `.env`):

| Variable | Description | Example |
|---|---|---|
| `VITE_SITE_URL` | Canonical origin (also used by `sitemap.xml`, `robots.txt`, canonical/hreflang links) | `https://formzilo.in` |
| `VITE_CONTACT_EMAIL` | Support / verification report email displayed on Contact & Privacy pages | `support@formzilo.in` |
| `VITE_ADSENSE_CLIENT` | Google AdSense Publisher ID. **Leave empty until approved** (`<AdSlot>` renders nothing when unset). | `ca-pub-1234567890123456` |
| `VITE_CF_ANALYTICS_TOKEN` | Optional Cloudflare Web Analytics token (consent-gated) | — |
| `VITE_PLAUSIBLE_DOMAIN` | Optional Plausible Analytics domain (consent-gated) | — |

## Deploy to Cloudflare
1. Push your repository to GitHub/GitLab or deploy directly with Wrangler:
   - Build command: `npm run build`
   - Output directory: `dist`
2. Static pre-rendered HTML files are generated automatically for all routes (including `/tnpsc-photo-resizer`, `/upsc-photo-resizer`, `/blog/*`, etc.). The build copies `public/_redirects` into `dist` for both Pages and Workers Static Assets. Workers use `not_found_handling: "404-page"` and `html_handling: "drop-trailing-slash"` in `wrangler.jsonc`.
3. `public/_headers` configures Content Security Policy (AdSense-compatible), `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`.

## Editing Content & Verification
- **Exam Rules & SEO Pages:** Edit `src/data/presets.json` and `src/data/exams.js`.
- **Verification Queue:** Follow `docs/VERIFY_EXAM_RULES.md` to cross-check numeric pixels, KB ranges, and DPI against active official PDFs before switching `verificationStatus` to `"verified"`.
- **Exam Notifications Directory:** Update `src/data/notifications.json`.
- **Blog / Guides Articles:** Edit or add entries in `src/data/guides.json`.
- **AdSense Activation:** After approval, set `VITE_ADSENSE_CLIENT` and uncomment your Publisher ID inside `public/ads.txt`.
