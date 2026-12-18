# Formzilo Deployment Checklist (Branch: `formzilo-comprehensive-fixes-dec-2026`)

> **Safety Rule:** NEVER commit directly to `main`, NEVER force-push, and NEVER deploy preview changes directly to production until verified on a Cloudflare Pages preview URL.

---

## Phase A — Safe Git Branch Creation & Push (Owner Terminal)

1. Verify you are in your clean `Bala-techdev/PlatformForWeb` checkout on `main`:
   ```bash
   git status
   git checkout main
   git pull origin main
   ```
2. Create the dedicated fix branch from clean `main`:
   ```bash
   git checkout -b formzilo-comprehensive-fixes-dec-2026
   ```
3. Copy/apply the verified workspace files from this session into the branch working tree (keeping `.git/` intact), then inspect every modified/new file:
   ```bash
   git status
   git diff --stat
   ```
4. Confirm zero unintended legacy branding leaks, zero secrets in `.env` / code, and confirm `main` was untouched:
   ```bash
   git branch
   ```
5. Commit and push strictly to `formzilo-comprehensive-fixes-dec-2026`:
   ```bash
   git add .
   git commit -m "Comprehensive SEO, branding, date-safety, trust, UX, and exam-kit fixes"
   git push -u origin formzilo-comprehensive-fixes-dec-2026
   ```

---

## Phase B — Pre-Merge CI & Verification Gates

Run locally or confirm in GitHub Actions (`.github/workflows/verify-and-deploy.yml`) on the branch preview:
- [ ] `npm ci`
- [ ] `npm test` (**23 test files / 121 tests passing**)
- [ ] `npm run build` (**579 prerendered HTML files, 89 indexable sitemap URLs**)
- [ ] `npm run check:content`
- [ ] `npm run check:duplicates`
- [ ] `npm run check:links`
- [ ] `npm run check:sitemap`
- [ ] `npm run check:placeholders`
- [ ] `npm run check:schema`
- [ ] `npm run check:rules`
- [ ] `npm run qa`

---

## Phase C — Cloudflare Pages Preview Verification

Inspect the Cloudflare Pages preview deployment for branch `formzilo-comprehensive-fixes-dec-2026`:
- [ ] Homepage (`/`) renders Hero 3-step onboarding strip and tool cards cleanly on desktop & 375 px mobile
- [ ] Navbar `Tools` menu opens cleanly; mobile drawer scrolls & closes automatically on navigation
- [ ] Footer displays 1-click legal links (`About`, `Contact`, `Privacy`, `Terms`, `Disclaimer`) on both mobile and desktop
- [ ] `/contact` submits validation feedback inline, checks honeypot, and opens email / clipboard cleanly
- [ ] `/exam-notifications` hides `.ics` and Google Calendar links on unverified items and links cleanly to `/my-exams`
- [ ] Existing browser `examsnap.*` localStorage data migrates automatically into `formzilo.*` keys without clearing saved items
- [ ] Priority completed kits (`/exam-kits/ssc-chsl`, `/exam-kits/sbi`, `/exam-kits/jee-main`, `/exam-kits/gate`, `/exam-kits/tnpsc-group-4`, `/exam-kits/pan-nsdl`) load with unique editorial guides and indexable `<meta name="robots">`
- [ ] Open Pull Request from `formzilo-comprehensive-fixes-dec-2026` → `main` only after manual preview sign-off
