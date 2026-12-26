# 06 · V3 delivery order

L02 update · 02A–C implemented and locally tested. See [08](08-IMPLEMENTATION-STATUS.md) for current evidence and limits. 02D remains open. Original findings below retain baseline context.

**First protect users.** Gate exposure of sensitive data (21A), lost archive entries (02A), and stale exam checks (02B). Keep advertising off (21B). The level numbers organize ownership. Urgent work can be approved independently. Nothing here authorizes a release.

**L01 scope** · Freeze route/locale exceptions, define a small in-memory task lifecycle with a single cleanup owner, and specify stable error, retry and cancel behavior. Add tests around the current image and PDF paths, snapshot the existing registry-to-route mapping and write failing fixtures for observed issues. Reuse Flow filename allocation, validation helpers, download.js, the established post-hydration preference pattern and existing UI. Avoid a new global store, new file persistence, framework changes, new dependencies or new public pages. Exit when parity failures are detectable without changing production behavior.

**Next** · Address L02, 19A–C and shared-device risks before broadening flows. Measure successful downloads and repeat use only with consent. Improve high-friction tasks before new search pages. Treat L17 browsing centre as shared-device operation pending owner validation. L21 ad prerequisites can remain on hold while core tools ship without ads. L25 requires separate owner approval.

| Level | Scope | Master IDs | Assigned catalog entries | Intended outcome |
|---|---|---|---|---|
| L00 | Audit | 00A | 0 | Freeze audit evidence |
| L01 | Shared architecture and foundation | 01A, 01B | 0 | Document common local task contract and add regression fixtures without replacing engines · Add read-only parity report and preserve exceptions |
| L02 | Existing bugs and incomplete functionality | 02A, 02B, 02C, 02D | 0 | Apply unique filename allocation before all ZIP writes · Bind report to exam and file, release previews · Reuse guarded post-mount restoration · Expose the requested operation without duplicating tools |
| L03 | Premium design system | 03A | 0 | Shared controls, workspace layout and keyboard interaction gaps addressed locally. See 08 for 03A evidence. |
| L04 | Homepage, navigation and intelligent search | 04A | 3 | Implemented locally. Task search, locale navigation, workflows and history controls covered in [08](08-IMPLEMENTATION-STATUS.md) |
| L05 | Smart Fix engine | 05A, 05B | 3 | One-time handoff, editable requirements and validated file corrections. See [08](08-IMPLEMENTATION-STATUS.md) for evidence. |
| L06 | Formzilo Flow reusable workflows | 06A | 1 | Implemented locally. Advanced pipelines, eight recipes, private configuration sharing and explicit file handoffs. See [08](08-IMPLEMENTATION-STATUS.md). |
| L07 | Image and signature tools | 07A | 16 | Advanced image tools implemented and locally tested. See [08](08-IMPLEMENTATION-STATUS.md). Physical camera and print checks pending. |
| L08 | PDF processing and health checker | 08A | 16 | Local PDF review and export checks implemented. See 08 for limits and overlapping L14 work |
| L09 | Exam kit improvements | 09A | 31 | Prioritize source review by high-risk slot |
| L10 | Application readiness and exam tracker | 10A | 3 | Clarify personal versus official dates |
| L11 | Academic calculators | 11A | 13 | Verify edge cases and label formula assumptions |
| L12 | Resume and career tools | 12A | 3 | Validate draft isolation and output fidelity |
| L13 | OCR and language tools | 13A, 13B | 10 | Verify cold dependencies and script accuracy · Verify worker, core and language assets against deployed policy without broad exceptions |
| L14 | Excel, CSV and Word productivity | 14A | 18 | Preserve rows and formatting through conversion |
| L15 | DataLab and developer tools | 15A | 1 | Bound heavy work, make cancel effective |
| L16 | QR and everyday utilities | 16A | 3 | Check readability and sensitive fields |
| L17 | Browsing centre workspace | 17A | 0 | Define optional explicit end-of-session workflow |
| L18 | Original content and editorial quality | 18A | 0 | Verify claims and improve only pages with a distinct task |
| L19 | Technical SEO | 19A, 19B, 19C | 0 | Align schema with rendered FAQ source · Establish single effective robots directive · Verify direct URL parity, preserve equity |
| L20 | Multilingual localization | 20A | 0 | Review pilot and translate complete workflows before expansion |
| L21 | AdSense readiness and privacy | 21A, 21B, 21C | 0 | Minimize retention, explicit opt-in and clear controls · Keep off until revocation and applicable CMP gates proven · Validate real ownership and safe exclusions before activation |
| L22 | Analytics and growth measurement | 22A | 0 | Define anonymous completion measurement only if approved |
| L23 | PWA and offline retention | 23A | 0 | Verify upgrades and prevent caching sensitive query values |
| L24 | Performance, accessibility and security | 24A | 0 | Measure CPU, memory, accessibility and failure handling |
| L25 | Final QA and production release | 25A | 0 | Gate future release on evidence and owner approval |

See [07](07-REQUIREMENTS-TRACEABILITY.md) for dependencies and checks. Every non-tool path has an owner in [01](01-TOOL-INVENTORY.md). Route aliases inherit the destination requirement and 19C. Locale variants also inherit 20A. Existing guides and trust pages remain under editorial and privacy review. Monitor growth through qualified search engagement, completed tasks, repeat use and eligible views only when evidence exists.
