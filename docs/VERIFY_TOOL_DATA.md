# Tool Data & Mapping Tables Requiring Manual Verification

Per Formzilo's strict accuracy policy, unverified external rules and legacy font mapping tables are clearly flagged so you can verify them against official sources or trusted reference tools before relying on them for critical submissions.

## 1. Tamil Legacy Font Mapping Tables (`src/data/tamilFonts/*.js`)
Status: **`needs-verification`** (Last reviewed: `2026-12-08`)

- Files:
  - `src/data/tamilFonts/bamini.js` (Bamini)
  - `src/data/tamilFonts/tam.js` (TAM, TAB, Shree-Tam-0802, Vanavil Avvaiyar)
- **Manual Test Cases to Verify Against a Trusted Converter / Installed `.ttf` Font:**
  1. `வணக்கம்` <-> `tzf;fk;` (Bamini)
  2. `தமிழ்` <-> `jkpo;` (Bamini)
  3. Prefix vowels (`ெ`, `ே`, `ை`): `சென்னை கைபேசி தேநீர்`
  4. Compound signs (`ொ`, `ோ`, `ௌ`): `கொடைக்கானல் கோவில்`
  5. Grantha & conjuncts: `ஜெயலலிதா ஸ்ரீ க்ஷத்திரிய`
  6. TAM/TAB high-byte round-trip against an actual TAM/TAB `.ttf` document in LibreOffice/Word.

## 2. Exam Typing Skill-Test Presets (`src/data/typingPassages.js`)
Status: **Configurable practice placeholders — verify with official notification**

- `ssc-chsl-cgl`: 15 min / 35 WPM / 10,500 KDPH / 5% error tolerance placeholder. Verify against current `ssc.gov.in` Skill Test / DEST notice.
- `state-psc-junior`: 10 min / 30 WPM placeholder. Verify against your state PSC notification.
- `rrb-ntpc-typing`: 10 min / 30 WPM placeholder. Verify backspace and mistake formula in official RRB notice.
- `tamil-typist-practice`: 10 min / 25 WPM placeholder. Verify whether the exam tests physical typewriter, Bamini, or Tamil99 Unicode.

## 3. Document Photo Size Preset Pages (`src/data/studentTools.js`)
Status: **Starting defaults — verify in official portal notification**

- `/compress-aadhaar-pdf`, `/compress-pan-card-pdf`, `/compress-marksheet-pdf` (default `200 KB`)
- `/resize-photo-20kb` (`276x354 px`, `15–25 KB`)
- `/resize-photo-50kb` (`276x354 px`, `20–50 KB`)
- `/resize-signature-10kb` (`230x75 px`, `8–15 KB`)
- `/resize-signature-20kb` (`230x75 px`, `10–20 KB`)

## 4. Exam Checklist Extras (`src/data/examChecklistExtras.js`)
Status: **Illustrative — verify with the official notification**

- All Application Document and Exam Day items in `EXAM_DAY_DEFAULT_ITEMS`, `EXAM_APPLICATION_DEFAULT_ITEMS`, and `EXAM_SPECIFIC_CHECKLISTS` are labeled `"Verify with the notification"`.
