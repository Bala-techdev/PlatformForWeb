# Formzilo Flow — Technical Specification

**Route:** `/flow` (with tab/view state & supporting routes `/flow/image-workspace`, `/flow/pdf-workspace`, `/flow/batch-processing`)  
**Tagline:** *Drop. Process. Transform. Download.*  
**Processing Model:** 100% browser-local (zero server uploads)

---

## 1. File Detection & Validation (`src/utils/flow/fileDetector.js`)
- Inspects actual file header bytes (magic bytes) rather than trusting file extension or `file.type` alone:
  - **JPEG** (`FF D8 FF`)
  - **PNG** (`89 50 4E 47 0D 0A 1A 0A`)
  - **WebP** (`RIFF....WEBP`)
  - **GIF** (`GIF87a` / `GIF89a`)
  - **BMP** (`42 4D`)
  - **AVIF / HEIC** (`ftypavif`, `ftypheic`, `ftypmif1`)
  - **PDF** (`%PDF-`)
- Rejects empty (`0 byte`) files, flags MIME/extension mismatches, enforces realistic browser memory limits (50 MB per image, 100 MB per PDF, 200 MB batch warning), and deduplicates identical selections.

## 2. Image Workspace (`src/utils/flow/imageFlowEngine.js`)
- **Operations:** Preview, Resize, Crop (normalized box), Compress (quality 10–100%), Convert (`jpeg`, `png`, `webp`, and runtime-detected `avif` support), Rotate (`0/90/180/270`), Flip Horizontal/Vertical.
- **Controls:** Width/height inputs with aspect-ratio lock (prevents distortion), presets (Social Media 1200×630, Website Thumbnail 800×450, Profile Image 512×512, Document Image 1200×1600, Custom), original vs processed size & percentage reduction, Reset.
- **Honest Limitations:** Animated GIFs are decoded to the first frame only when processed on HTML5 Canvas; UI explicitly discloses this.

## 3. PDF Workspace (`src/utils/flow/pdfFlowEngine.js`)
- Reuses `pdfProcessor.js` & `pdfCompressorEngine.js`:
  - Merge multiple PDFs
  - Split / Extract selected pages (`1-3, 5` range syntax)
  - Reorder, Rotate (`90°/180°/270°`), and Delete pages
  - Compress PDF (`Light` lossless stream/metadata rewrite; `Strong` rasterized JPEG rebuild with warning that text becomes non-selectable)
  - Lazy page thumbnail previews (paginated/capped to avoid memory spikes)
- Handles encrypted/password-protected, corrupted, and oversized PDFs with clear error messages.

## 4. Batch Queue & Smart Recommendations (`src/utils/flow/batchFlowEngine.js`)
- Concurrency-limited queue (`concurrency = 2`) with `AbortController` per task for cancellation.
- Supports Retry failed, Remove item, Clear completed, Individual download, and ZIP download (`JSZip` with sanitized unique filenames).
- Revokes all `ObjectURL`s on item removal, reset, and unmount.
- Smart recommendations surface only operations actually supported by the detected file types.
