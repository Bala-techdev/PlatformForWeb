# Formzilo — Real-World Manual Testing Checklist (Phase 5)

Execute this checklist on real physical devices before public launch, watching DevTools Network (confirming zero file uploads) and Console (confirming zero runtime errors).

## Target Browser Matrix
- [ ] **Android Chrome** (portrait 360×800 & landscape, low-memory device if available)
- [ ] **iOS Safari** (iPhone Safari, camera/Photos `.heic` upload flow)
- [ ] **Desktop Chrome** (1440×900 & 1280×720)
- [ ] **Desktop Firefox** (1440×900)

---

## Feature-by-Feature Manual Test Cases (All 16 Features)

### 1. One-Click Exam Portal Presets (`/exam-kits/:slug`)
- [ ] Open `/exam-kits/ibps-po` (Verified) and `/exam-kits/tnpsc` (Unverified).
- [ ] Confirm Verified/Unverified badge, official source link (`target="_blank"`), notification year, specification table, guide steps, and FAQ accordion work on mobile without horizontal page overflow.

### 2. Photo, Signature & Left Thumb Impression Modes
- [ ] On `/exam-kits/ibps-po`, upload a photo, switch to Signature tab, upload signature, switch to Left Thumb tab, upload thumb impression.
- [ ] Switch back to Photo tab and verify state/crop is preserved.
- [ ] Test Zoom slider, `-90°` / `+90°` rotation, Replace, and Clear buttons.

### 3. Target KB Compressor
- [ ] Process an image under `20–50 KB` (`IBPS PO Photo`) and confirm downloaded `.jpg` properties match exact pixel dimensions (`200×230 px`) and byte size inside `[20 KB, 50 KB]`.
- [ ] On `/custom-kb-resizer`, test an impossible range (e.g., `4000×4000 px` at `5–10 KB`) and confirm the UI reports a warning without a Verified badge.

### 4. Automatic Name & Date Stamper
- [ ] On `/exam-kits/tnpsc`, enter a lowercase name and pick a date; verify uppercase name + `DD-MM-YYYY` date appear inside the white bottom strip with a thin top border in the generated preview BEFORE download.
- [ ] Confirm face/chin is not overlapped by the strip.

### 5. Universal JPG Converter
- [ ] On `/custom-kb-resizer`, upload `.jpg`, `.png`, `.webp`, and iPhone `.heic`/`.heif` photos.
- [ ] Verify HEIC converts locally (no network request in DevTools Network tab) and outputs a valid `.jpg`.
- [ ] Upload a renamed `.txt` file as `.jpg` and confirm it is rejected with a clear error message.

### 6. Certificate Image-to-PDF & PDF Compressor (`/image-to-pdf`)
- [ ] Upload 3+ JPG/PNG scans, reorder them (Up/Down), generate `200 KB` A4 PDF.
- [ ] Open the downloaded `.pdf` in Chrome/Preview/Acrobat and verify page order, A4 aspect, readability, and file size `<= 200 KB`.

### 7. Signature Background Cleaner (`/signature-cleaner`)
- [ ] Upload a dimly lit phone photo of a black-ink signature on paper.
- [ ] Adjust Strength, Contrast, and Thin Stroke Preservation; test Before/After split view, Undo, Reset, and JPG/PNG downloads.
- [ ] Confirm thin signature strokes stay intact while paper turns pure white.

### 8. DPI Changer (`/dpi-changer`)
- [ ] Upload a `.jpg`, apply `200 DPI` and `300 DPI`.
- [ ] Inspect output file DPI using an EXIF/JFIF inspector (`exiftool` or Windows Properties -> Details) to verify `300 dpi` X/Y resolution and unchanged pixel dimensions.

### 9. PDF Merger (`/pdf-merger`)
- [ ] Upload 2+ multi-page PDFs, reorder them, verify total page count preview, merge, and open downloaded `.pdf` to confirm all pages appear in order.
- [ ] Test uploading an encrypted or malformed PDF and verify graceful error display.

### 10. Photo + Signature Joiner (`/photo-signature-joiner`)
- [ ] Upload photo and signature, test Vertical and Horizontal layouts, spacing, margins, background color, and custom `width × height` export.

### 11. Printable Passport Photo Sheet Maker (`/passport-photo-sheet`)
- [ ] Upload a passport photo, generate both an `A4` (`8` copies) and `4×6 inch` (`10` copies, multi-page) PDF at `300 DPI` with cut guides enabled.
- [ ] Verify cut marks and aspect ratio in PDF viewer (no face stretching).

### 12. International Visa Presets
- [ ] Filter by `International` on `/` and `/exam-kits`, open `US DS-160`, `UK Passport`, `Schengen Visa`, and `Canada IRCC`.
- [ ] Verify US square `600×600 px <= 240 KB` and UK `600×750 px >= 50 KB` exports.

### 13. Batch Image Resizer (`/batch-resizer`)
- [ ] Select `8–10` mixed JPG/PNG images + `1` invalid `.txt` file.
- [ ] Confirm progress updates per image, the invalid file shows an error without halting the batch, and `Download All as ZIP` produces a valid `.zip` containing all resized `.jpg` files.
- [ ] Test clicking `Stop Batch` mid-run on a large batch.

### 14. Photo Background Tools (`/photo-background`)
- [ ] Test on a plain-wall portrait (Pure White + Transparent PNG) and a cluttered-room photo (confirm low-confidence warning appears honestly).

### 15. Exam Document Checklist (`/exam-checklist`)
- [ ] Switch between Verified (`IBPS PO`) and Unverified (`TNPSC`) exams, check off items, reload page to verify persistence, and download Checklist PDF.

### 16. Custom Preset Builder (`/preset-builder`)
- [ ] Create, edit, export JSON, delete, reload page, re-import JSON, and click `Use Preset`.
- [ ] Confirm `localStorage.getItem('examsnap.customPresets.v1')` contains zero image bytes or data URLs.
