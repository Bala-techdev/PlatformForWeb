# 02 · Task completion and data lifecycle

L08 update · PDF review runs locally. Check possible blank or repeated pages before merging and compare the exported preview and byte count with the original before submitting. No automatic deletion. The authorized copy tool requires the current password and checks permissions before rendering. Its new image-only PDF loses searchable text, interactive features and signature validity. Signing no longer saves new marks automatically. Users can remove legacy marks.

L07 update · Signature Cleaner can send a checked PNG to the Joiner signature slot on request. The single-use in-memory handoff expires after 30 seconds. Preset links omit the image and candidate stamp. Camera use respects the existing site policy. Denied access offers a file or supported native capture. The historical findings below remain for comparison.

L06 update · The scanner can now send a checked PDF to Flow. Flow can pass checked results to Smart Fix and receive its copies. These are explicit, single-use, same-tab transfers. Signing remains separate under 08A. The audit below records baseline observations.

Paths below start in src. Observed actions are marked **tested**. Remaining paths are code traces.

|Stage|Existing path and behavior|Friction and requirement|
|---|---|---|
|Discovery|Layout → GlobalSearchModal → searchRegistry matches title, description, keywords and route, prioritizes size presets and returns up to 14 modal results. Escape and opener focus are handled. Home, all-tools, category links and related tools coexist.|Modal navigates to raw registry targets. Test lost locale, keyboard containment and Indic queries (04A, 20A).|
|Return|data/featureRegistry.js stores favorites, local usage and up to 12 recent paths. historyStore.js maintains separate history/ratings. Layout records route visits.|Do not treat local popularity as aggregate analytics. Validate cross-locale keys and erase (04A, 22A).|
|Pick or drop|FileDropZone uses a labeled input, resets its value for reselect, forwards first/all files and accepts drops. **Tested** input upload and repeat selection in photo checker. Individual tools also have custom pickers.|A browser accept filter is not validation. Check wrong type, empty selection, same-file retry and keyboard focus (01A, 24A).|
|Paste and camera|Drop zone attaches a window paste listener ignoring text/editable targets and can opt out. ImageEditorPanel uses getUserMedia with capture=user fallback, stopping tracks on teardown. Scanner offers capture=environment.|Multiple mounted paste zones may compete. Chromium reported live camera disabled when replaying the built Permissions-Policy. Native file capture may still work. Device testing pending (07A).|
|Inspect|utils/flow/fileDetector inspects magic bytes and 50 MB image/100 MB PDF caps. Other tools rely on validation helpers, types, extensions and decoder errors. PhotoChecker samples pixels and compares exam settings.|**Tested** switching TNPSC to UPSC kept the previous size rule until another image loaded. The fix link changed destination immediately (02B).|
|Process and edit|ImageEditorPanel handles crop, zoom, encoding and preview. PDF compressor supports page operations, light/strong modes, progress and abort signals. SpreadsheetCleanerTool parses into an editable grid, with undo/redo and bounded history. Flow queues and per-item status already exist.|Cancellation is not universal. Full history snapshots and decoded pages can multiply memory. Preserve input for retry, release stale previews and test stop/restart (06A, 24A).|
|Reset|ImageConverter clears old outputs. PdfToImagesTool revokes preview URLs. SignPdfTool separates pad clearing and stored deletion. No shared, universal undo stack was found.|**Tested** pad clear left the drawing persisted. Photo checker leaked a preview on navigation (21A, 02B).|
|Export|utils/download.js handles Blob downloads, some components use direct anchors. **Tested** individual JPG, PDF and TXT downloads. ZIP engines differ across Flow, batch resizer, DataLab, spreadsheet, image and PDF.|**Tested** four ZIP paths silently lose entries. Reuse Flow filename allocation and verify archive entry count, byte content and failed rows (02A).|
|Storage and erasure|Resume text profiles, countdowns, tracker notes, calculator values, typing progress, preferences and custom settings persist locally. My Exams supports JSON transfer and ICS. PrivacyPolicyPage removes localStorage keys starting with formzilo or exam. Other controls clear selected data.|Prefix deletion is broad and does not purge Cache Storage, browser history, downloads or in-memory state. Test remount, legacy migration and consent re-prompt. Do not promise erasure beyond that scope (21A, 23A).|
|Offline|public/sw.js serves network-first navigation, exact cached response then root fallback. Same-origin assets are cached. First-use OCR requires outside assets and failed under the built headers (13B).|An offline shell is not proof that every codec, route or language works. Test warm/cold starts, interrupted updates and uncached deep links (23A).|

## Re-upload cost

|User goal|Present handoff|Smallest future change|
|---|---|---|
|Check → fix photo|PhotoCheckerTool links only to selectedExam.canonicalPath. Re-select original.|Pass a single opt-in transient File plus exam ID, expire on exit (05A).|
|Clean signature → join or kit|Separate component files. Download and reselect processed signature.|Offer explicit destination slot with preview, retaining original only for current session (07A).|
|Scan → compress → sign|Scanner generates PDF download. Compressor and signing screens expect new files.|Reuse a transient PDF result, never transfer a signature implicitly (06A, 08A).|
|OCR → clean → Word or table|Text can already be copied. Pasted input works in counter, formatter and sheet tools.|Keep copy fallback. Test line breaks and Indic text before adding shortcuts (13A, 14A).|
|Repeated desktop jobs|Flow already has multi-file processing and DataLab has in-place transforms. Independent tasks can leave storage traces.|Extend existing sessions with explicit end-of-session control and safe reset for shared computers (17A).|

Avoid a global persistent file store. A future handoff must be explicit, same-tab, revocable and optional. No raw files in URLs, logs, favorites or analytics.
