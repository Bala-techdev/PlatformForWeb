# Formzilo Student & Everyday Tools — Architecture, Libraries & Limitations

All Formzilo Student & Everyday Tools run **100% client-side inside the user's browser** with zero server uploads.

## Installed Libraries & Versions

| Library | Version | Purpose |
| --- | --- | --- |
| `qrcode` | `^1.5.4` (see `package.json`) | Client-side PNG/SVG QR generation (URL, UPI, WiFi, vCard, WhatsApp, SMS, Email) |
| `jspdf` | `^4.2.1` | Selectable-text ATS Resume PDF, Cover Letter PDF, QR PDF, Typing Result PDF, Study Plan PDF |
| `docx` | `^9.16.2` | ATS Resume `.docx`, Cover Letter `.docx`, Tamil converted `.docx` |
| `heic2any` | `^0.0.4` | Lazy-loaded iPhone `.heic`/`.heif` decoding in browser |
| `pdf-lib` | `^1.17.1` | Lossless PDF compression & checklist PDF assembly |
| `pdfjs-dist` | `^6.5.438` | Strong target-KB PDF compression & thumbnails |
| `jszip` | `^3.10.1` | Batch ZIP downloads in Image Converter |

## Per-Tool Limits & Honest Notes

1. **Resume Maker (`/resume-maker`, `/resume-maker-for-freshers`, `/ats-friendly-resume-builder`)**:
   - Deterministic form-based builder (no AI API, no server). Single-column ATS layouts prioritize selectable text over complex multi-column graphic styling. Drafts are stored in browser `localStorage`; users should export JSON backups before clearing browser data.
2. **Image Converter Suite (`/heic-to-jpg`, `/webp-to-jpg`, `/png-to-jpg`, `/jpg-to-png`, `/image-to-webp`, `/bmp-to-jpg`)**:
   - HEIC decoding via `heic2any` is CPU-heavy on 48 MP photos on budget phones; Canvas export strips EXIF metadata automatically.
3. **Document Photo Size Pages (`/compress-aadhaar-pdf`, `/compress-pan-card-pdf`, `/compress-marksheet-pdf`, `/compress-pdf-under-200kb`, `/resize-photo-20kb`, `/resize-photo-50kb`, `/resize-signature-10kb`, `/resize-signature-20kb`, `/jpg-to-pdf-under-100kb`)**:
   - Presets are convenient starting points—every page explicitly instructs users to verify exact portal pixels and KB limits in the official exam/portal notification.
4. **QR Code Generator (`/qr-code-generator`, `/upi-qr-code-generator`, `/wifi-qr-code-generator`)**:
   - Generates static payloads locally (`upi://pay`, `WIFI:`, `BEGIN:VCARD`). Formzilo never processes payments. Includes WCAG contrast check; users must test-scan before printing.
5. **Typing Speed Test (`/typing-test`, `/typing-test-for-exams`, `/tamil-typing-test`, `/hindi-typing-test`)**:
   - Uses `Intl.Segmenter` for grapheme-aware Tamil/Hindi word and error counting. Exam presets are placeholders marked "verify with the official notification". Ads are disabled while a test timer is running.
6. **Tamil Font & Text Converter (`/tamil-font-converter`, `/bamini-to-unicode`, `/unicode-to-bamini`, `/tam-to-unicode`, `/tamil-typing-online`)**:
   - Mapping tables in `src/data/tamilFonts/*.js` are marked `needs-verification` (see `docs/VERIFY_TOOL_DATA.md`). Legacy fonts must be installed locally on the user's computer to display properly in desktop Word/PageMaker.
7. **Text Utilities (`/word-counter`, `/character-counter`, `/text-cleaner`, `/case-converter`, `/remove-line-breaks`)**:
   - Grapheme-aware via `Intl.Segmenter`.
8. **Everyday Calculators & Study Planner**:
   - Pure deterministic math and weighted round-robin scheduling in browser RAM + `localStorage` + `.ics` / PDF export.
