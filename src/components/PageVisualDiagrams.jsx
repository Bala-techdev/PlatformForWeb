/**
 * Pure, deterministic inline SVG visual guides (0 external requests, 0 CLS, dark-mode safe).
 * Used across exam kit, PDF, signature, and calculator pages to illustrate framing,
 * proportion, clarity, and date-reckoning concepts visually.
 */
import { useCopy } from '../locales/useCopy.js';

function DiagramSvg({ type }) {
  const tr = useCopy();
  switch (type) {
    case 'tnpsc-photo-examples':
      return (
        <svg viewBox="0 0 600 190" width="600" height="190" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="TNPSC accepted vs rejected photo framing and name-date strip diagram">
          {/* Accepted */}
          <g transform="translate(15,12)">
            <rect x="0" y="0" width="175" height="166" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="104" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <circle cx="87" cy="46" r="16" fill="#94a3b8" />
            <path d="M61 92 C61 72 113 72 113 92 Z" fill="#64748b" />
            <rect x="47" y="96" width="80" height="22" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.75" />
            <text x="87" y="106" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#0f172a">ARUN KUMAR S</text>
            <text x="87" y="114" textAnchor="middle" fontSize="6" fill="#334155">14-12-2026</text>
            <text x="87" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Accepted</text>
            <text x="87" y="150" textAnchor="middle" fontSize="8" fill="#475569">Plain wall + crisp strip</text>
          </g>
          {/* Rejected 1 */}
          <g transform="translate(212,12)">
            <rect x="0" y="0" width="175" height="166" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="104" rx="4" fill="#cbd5e1" stroke="#94a3b8" />
            <path d="M47 14 L127 14 L87 118 Z" fill="#94a3b8" opacity="0.45" />
            <circle cx="95" cy="52" r="14" fill="#475569" />
            <path d="M72 95 C72 76 118 76 118 95 Z" fill="#334155" />
            <text x="87" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">Rejected</text>
            <text x="87" y="150" textAnchor="middle" fontSize="8" fill="#475569">Shadow / missing strip</text>
          </g>
          {/* Rejected 2 */}
          <g transform="translate(410,12)">
            <rect x="0" y="0" width="175" height="166" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="104" rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
            <circle cx="87" cy="30" r="14" fill="#94a3b8" />
            <rect x="47" y="76" width="80" height="42" fill="#ffffff" opacity="0.85" />
            <text x="87" y="96" textAnchor="middle" fontSize="8" fill="#ef4444">Text covers chin</text>
            <text x="87" y="136" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">Rejected</text>
            <text x="87" y="150" textAnchor="middle" fontSize="8" fill="#475569">Cropped head / overlap</text>
          </g>
        </svg>
      );

    case 'upsc-triple-signature':
      return (
        <svg viewBox="0 0 600 190" width="600" height="190" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('UPSC triple signature layout diagram comparing even vertical spacing vs cramped signatures')}>
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="166" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="52" y="12" width="160" height="112" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeDasharray="3 2" />
            <path d="M82 36 Q105 22 122 38 T175 34" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M82 68 Q105 54 122 70 T175 66" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M82 100 Q105 86 122 102 T175 98" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
            <text x="132" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('Accepted: 3 evenly spaced strokes')}</text>
            <text x="132" y="154" textAnchor="middle" fontSize="8" fill="#475569">{tr('Black ink on unruled white paper')}</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="166" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="52" y="12" width="160" height="112" rx="4" fill="#e2e8f0" stroke="#94a3b8" />
            <line x1="52" y1="40" x2="212" y2="40" stroke="#94a3b8" strokeWidth="0.7" />
            <line x1="52" y1="70" x2="212" y2="70" stroke="#94a3b8" strokeWidth="0.7" />
            <path d="M72 48 Q95 36 112 52 T165 48" fill="none" stroke="#475569" strokeWidth="1.4" />
            <path d="M75 58 Q98 46 115 62 T168 58" fill="none" stroke="#475569" strokeWidth="1.4" />
            <text x="132" y="140" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr('Rejected: Overlapping / faint / lined')}</text>
            <text x="132" y="154" textAnchor="middle" fontSize="8" fill="#475569">{tr('Missing 3rd signature or grey shadow')}</text>
          </g>
        </svg>
      );

    case 'ssc-signature-proportion':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('SSC signature proportion comparison showing balanced horizontal stroke vs squashed or miniature signature')}>
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="28" y="22" width="208" height="72" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <path d="M52 62 Q86 34 114 60 T178 52 Q196 46 210 62" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('Accepted: Balanced 3:1 horizontal box')}</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">{tr('Fills ~75% width without touching edges')}</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="28" y="22" width="208" height="72" rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
            <path d="M44 40 Q52 34 58 40 T72 38" fill="none" stroke="#64748b" strokeWidth="1.2" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr('Rejected: Miniature / squashed')}</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">{tr('Uncropped A4 sheet makes ink tiny')}</text>
          </g>
        </svg>
      );

    case 'ibps-thumb-declaration':
      return (
        <svg viewBox="0 0 600 185" width="600" height="185" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('IBPS clean thumb impression and handwritten declaration layout diagram')}>
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="160" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="88" y="14" width="88" height="88" rx="6" fill="#ffffff" stroke="#cbd5e1" />
            <ellipse cx="132" cy="58" rx="20" ry="28" fill="#1e293b" opacity="0.18" stroke="#1e293b" strokeWidth="1.5" />
            <path d="M120 48 Q132 38 144 48 M118 58 Q132 48 146 58 M120 68 Q132 58 144 68" fill="none" stroke="#0f172a" strokeWidth="1.5" />
            <text x="132" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('Clean Left Thumb Impression')}</text>
            <text x="132" y="140" textAnchor="middle" fontSize="8" fill="#475569">{tr('Visible ridges, zero ink smudging')}</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="160" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="28" y="14" width="208" height="88" rx="6" fill="#ffffff" stroke="#cbd5e1" />
            <line x1="44" y1="36" x2="216" y2="36" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="6 2" />
            <line x1="44" y1="54" x2="210" y2="54" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="8 2" />
            <line x1="44" y1="72" x2="188" y2="72" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="5 2" />
            <text x="132" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('Handwritten Declaration')}</text>
            <text x="132" y="140" textAnchor="middle" fontSize="8" fill="#475569">{tr('Even margins, black ink, non-capital text')}</text>
          </g>
        </svg>
      );

    case 'neet-face-coverage':
      return (
        <svg viewBox="0 0 600 185" width="600" height="185" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('NEET UG 80 percent face coverage guide comparing proper framing vs distant or cropped face')}>
          <g transform="translate(15,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="100" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <circle cx="87" cy="54" r="22" fill="#94a3b8" />
            <path d="M55 114 C55 86 119 86 119 114 Z" fill="#64748b" />
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('80% Face Coverage')}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr('Both ears visible, white bg')}</text>
          </g>
          <g transform="translate(212,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="100" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <circle cx="87" cy="68" r="10" fill="#94a3b8" />
            <path d="M68 114 C68 92 106 92 106 114 Z" fill="#64748b" />
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr('Too Much Headroom')}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr('Face under 50% of frame')}</text>
          </g>
          <g transform="translate(410,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="100" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <circle cx="87" cy="40" r="30" fill="#94a3b8" />
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr('Too Close / Clipped')}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr('Ears or hair cropped out')}</text>
          </g>
        </svg>
      );

    case 'pdf-compression-clarity':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="PDF compression quality comparison showing readable certificate text vs over-compressed blurred text">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="24" y="34" fontSize="11" fontWeight="700" fill="#0f172a">ROLL NO: 24019842</text>
            <text x="24" y="54" fontSize="9.5" fill="#334155">CGPA: 8.74 | PASS (FIRST CLASS)</text>
            <rect x="198" y="22" width="44" height="44" fill="#0f172a" opacity="0.12" stroke="#0f172a" />
            <text x="220" y="47" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0f172a">QR</text>
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Balanced Target (120–180 KB)</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">Digits, stamps, and QR code stay sharp</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <text x="24" y="34" fontSize="11" fontWeight="700" fill="#94a3b8" opacity="0.55">R0LL N0: 24O19B42</text>
            <text x="24" y="54" fontSize="9.5" fill="#94a3b8" opacity="0.5">CGPA: 8.?4 | PA55</text>
            <rect x="198" y="22" width="44" height="44" fill="#cbd5e1" opacity="0.5" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">Over-Compressed (&lt;45 KB multi-page)</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">Blurred digits &amp; unscannable QR code</text>
          </g>
        </svg>
      );

    case 'signature-cleaner-before-after':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr("Signature cleaner before and after showing grey shadowed phone scan converted to pure white background with crisp ink")}>
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="28" y="20" width="208" height="76" rx="4" fill="#cbd5e1" />
            <path d="M54 64 Q88 38 118 62 T184 52 Q200 46 212 64" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinecap="round" />
            <text x="132" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">{tr("Before: Grey Phone Shadow")}</text>
            <text x="132" y="132" textAnchor="middle" fontSize="8" fill="#64748b">{tr("Uneven paper tone under indoor light")}</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="28" y="20" width="208" height="76" rx="4" fill="#ffffff" stroke="#e2e8f0" />
            <path d="M54 64 Q88 38 118 62 T184 52 Q200 46 212 64" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />
            <text x="132" y="116" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr("After: Pure #FFFFFF / Transparent")}</text>
            <text x="132" y="132" textAnchor="middle" fontSize="8" fill="#475569">{tr("Crisp cursive strokes, zero grey haze")}</text>
          </g>
        </svg>
      );

    case 'age-cutoff-timeline':
      return (
        <svg viewBox="0 0 600 155" width="600" height="155" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Age reckoning timeline diagram showing Date of Birth to Notification Cut-off Date and Category Relaxation">
          <rect x="12" y="12" width="576" height="131" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <line x1="60" y1="68" x2="540" y2="68" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="90" cy="68" r="8" fill="#4f46e5" />
          <text x="90" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">Date of Birth</text>
          <text x="90" y="92" textAnchor="middle" fontSize="8" fill="#475569">Matriculation Proof</text>
          <circle cx="300" cy="68" r="8" fill="#0ea5e9" />
          <text x="300" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">Notification Cut-Off</text>
          <text x="300" y="92" textAnchor="middle" fontSize="8" fill="#475569">e.g. 01 Jan / 01 Aug</text>
          <circle cx="510" cy="68" r="8" fill="#10b981" />
          <text x="510" y="46" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Upper Limit + Relaxation</text>
          <text x="510" y="92" textAnchor="middle" fontSize="8" fill="#475569">Base Cap + OBC/SC/ST/PwBD</text>
          <text x="300" y="124" textAnchor="middle" fontSize="8.5" fill="#64748b">Exact years, months, and days computed up to the official cut-off date</text>
        </svg>
      );

    case 'name-date-strip-examples':
      return (
        <svg viewBox="0 0 600 185" width="600" height="185" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr("Name and date strip comparison showing crisp bottom band vs tiny text or chin overlap")}>
          <g transform="translate(15,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="47" y="12" width="80" height="102" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <circle cx="87" cy="44" r="15" fill="#94a3b8" />
            <path d="M62 90 C62 70 112 70 112 90 Z" fill="#64748b" />
            <rect x="47" y="92" width="80" height="22" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.75" />
            <text x="87" y="102" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#0f172a">{tr("PRIYA DEVI R")}</text>
            <text x="87" y="110" textAnchor="middle" fontSize="6" fill="#334155">15-12-2026</text>
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr("Accepted Strip")}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr("Crisp uppercase below collar")}</text>
          </g>
          <g transform="translate(212,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="12" width="80" height="102" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <circle cx="87" cy="48" r="16" fill="#94a3b8" />
            <rect x="47" y="56" width="80" height="22" fill="#ffffff" opacity="0.9" />
            <text x="87" y="69" textAnchor="middle" fontSize="6" fontWeight="700" fill="#ef4444">{tr("COVERS CHIN")}</text>
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr("Rejected: Overlap")}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr("Text floats over face/chin")}</text>
          </g>
          <g transform="translate(410,12)">
            <rect x="0" y="0" width="175" height="160" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="47" y="12" width="80" height="102" rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
            <circle cx="87" cy="44" r="15" fill="#94a3b8" />
            <rect x="47" y="96" width="80" height="18" fill="#ffffff" />
            <text x="87" y="107" textAnchor="middle" fontSize="4.2" fill="#94a3b8">{tr("blurry 12-12-2026")}</text>
            <text x="87" y="134" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">{tr("Rejected: Blurry")}</text>
            <text x="87" y="148" textAnchor="middle" fontSize="8" fill="#475569">{tr("Over-compressed tiny font")}</text>
          </g>
        </svg>
      );

    case 'word-to-pdf-preview':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Word DOCX to selectable vector PDF conversion diagram">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="245" height="150" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="20" y="28" fontSize="10" fontWeight="700" fill="#1e40af">DOCX Source (Assignment / CV)</text>
            <line x1="20" y1="46" x2="215" y2="46" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="20" y1="62" x2="195" y2="62" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="20" y1="78" x2="210" y2="78" stroke="#cbd5e1" strokeWidth="3" />
            <text x="122" y="124" textAnchor="middle" fontSize="9" fill="#475569">Editable paragraphs, headings &amp; lists</text>
          </g>
          <path d="M276 86 L322 86" stroke="#4f46e5" strokeWidth="3" strokeLinecap="round" />
          <polygon points="322,80 334,86 322,92" fill="#4f46e5" />
          <g transform="translate(345,12)">
            <rect x="0" y="0" width="235" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="20" y="28" fontSize="10" fontWeight="700" fill="#047857">Selectable Vector A4 PDF</text>
            <line x1="20" y1="46" x2="205" y2="46" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="20" y1="62" x2="185" y2="62" stroke="#475569" strokeWidth="2" />
            <line x1="20" y1="78" x2="198" y2="78" stroke="#475569" strokeWidth="2" />
            <text x="117" y="124" textAnchor="middle" fontSize="9" fill="#047857">Searchable text • Fixed A4 margins</text>
          </g>
        </svg>
      );

    case 'pdf-to-word-ocr-preview':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Scanned PDF OCR extraction to editable Word DOCX preview">
          <g transform="translate(18,12)">
            <rect x="0" y="0" width="170" height="150" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="16" y="18" width="138" height="76" rx="4" fill="#e2e8f0" />
            <text x="85" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">Scanned Certificate</text>
            <text x="85" y="70" textAnchor="middle" fontSize="8" fill="#475569">EN / தமிழ் / हिन्दी</text>
            <text x="85" y="124" textAnchor="middle" fontSize="9" fill="#475569">Image-only PDF page</text>
          </g>
          <path d="M196 86 L220 86" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(226,12)">
            <rect x="0" y="0" width="150" height="150" rx="10" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.5" />
            <text x="75" y="56" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3730a3">Browser OCR</text>
            <text x="75" y="74" textAnchor="middle" fontSize="8.5" fill="#4338ca">+ Editable Preview</text>
            <text x="75" y="124" textAnchor="middle" fontSize="8.5" fill="#4338ca">Fix typos before export</text>
          </g>
          <path d="M384 86 L408 86" stroke="#10b981" strokeWidth="2.5" />
          <g transform="translate(414,12)">
            <rect x="0" y="0" width="168" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="84" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Editable .DOCX</text>
            <text x="84" y="68" textAnchor="middle" fontSize="8.5" fill="#334155">Headings &amp; paragraphs</text>
            <text x="84" y="124" textAnchor="middle" fontSize="8.5" fill="#047857">Opens in Word &amp; Docs</text>
          </g>
        </svg>
      );

    case 'watermark-pdf-examples':
      return (
        <svg viewBox="0 0 600 180" width="600" height="180" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="PDF watermark opacity comparison showing balanced FOR KYC ONLY watermark vs too dark obscuring QR">
          <g transform="translate(15,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="20" y="16" width="135" height="86" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <text x="32" y="38" fontSize="8" fontWeight="700" fill="#0f172a">ID: 1234 5678 9012</text>
            <rect x="116" y="62" width="28" height="28" fill="#0f172a" opacity="0.2" stroke="#0f172a" />
            <text x="87" y="64" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4f46e5" opacity="0.32" transform="rotate(-18 87 64)">FOR KYC ONLY</text>
            <text x="87" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Balanced (20–30%)</text>
            <text x="87" y="140" textAnchor="middle" fontSize="8" fill="#475569">QR &amp; digits stay readable</text>
          </g>
          <g transform="translate(212,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="20" y="16" width="135" height="86" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <text x="32" y="38" fontSize="8" fontWeight="700" fill="#0f172a">Certificate Copy</text>
            <text x="87" y="94" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">SELF ATTESTED</text>
            <text x="87" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Footer Stamp</text>
            <text x="87" y="140" textAnchor="middle" fontSize="8" fill="#475569">Clean bottom margin</text>
          </g>
          <g transform="translate(410,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <rect x="20" y="16" width="135" height="86" rx="4" fill="#f8fafc" stroke="#cbd5e1" />
            <rect x="116" y="62" width="28" height="28" fill="#0f172a" opacity="0.2" />
            <text x="87" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a" opacity="0.9" transform="rotate(-18 87 66)">FOR KYC ONLY</text>
            <text x="87" y="126" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#b91c1c">Too Dark (80%+)</text>
            <text x="87" y="140" textAnchor="middle" fontSize="8" fill="#475569">Blocks ID number / QR</text>
          </g>
        </svg>
      );

    case 'unlock-pdf-workflow':
      return (
        <svg viewBox="0 0 600 165" width="600" height="165" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Local PDF unlock workflow showing password-protected e-Aadhaar or bank statement unlocked into a clean PDF">
          <g transform="translate(18,14)">
            <rect x="0" y="0" width="175" height="136" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="87" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">Locked Owned PDF</text>
            <text x="87" y="62" textAnchor="middle" fontSize="8.5" fill="#475569">e-Aadhaar / Bank PDF</text>
            <text x="87" y="82" textAnchor="middle" fontSize="8" fill="#64748b">Enter known password</text>
            <text x="87" y="114" textAnchor="middle" fontSize="8" fill="#4f46e5">100% in browser</text>
          </g>
          <path d="M202 82 L238 82" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(246,14)">
            <rect x="0" y="0" width="140" height="136" rx="10" fill="#eef2ff" stroke="#6366f1" strokeWidth="1.5" />
            <text x="70" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3730a3">Decrypt Locally</text>
            <text x="70" y="74" textAnchor="middle" fontSize="8" fill="#4338ca">No password cracked</text>
            <text x="70" y="90" textAnchor="middle" fontSize="8" fill="#4338ca">Zero file uploads</text>
          </g>
          <path d="M394 82 L430 82" stroke="#10b981" strokeWidth="2.5" />
          <g transform="translate(438,14)">
            <rect x="0" y="0" width="144" height="136" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="72" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Unlocked PDF</text>
            <text x="72" y="68" textAnchor="middle" fontSize="8" fill="#334155">Ready for Compress</text>
            <text x="72" y="84" textAnchor="middle" fontSize="8" fill="#334155">or Watermark PDF</text>
          </g>
        </svg>
      );

    case 'heic-to-jpg-workflow':
      return (
        <svg viewBox="0 0 600 155" width="600" height="155" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="iPhone HEIC to JPG Indian exam workflow diagram: HEIC to JPG with EXIF stripped, then Custom KB Resizer, then Name and Date Strip">
          <g transform="translate(12,18)">
            <rect x="0" y="0" width="125" height="118" rx="10" fill="#ffffff" stroke="#94a3b8" />
            <text x="62" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">1. iPhone HEIC</text>
            <text x="62" y="64" textAnchor="middle" fontSize="8" fill="#475569">Contains GPS EXIF</text>
            <text x="62" y="80" textAnchor="middle" fontSize="8" fill="#ef4444">Rejected by portals</text>
          </g>
          <path d="M142 77 L160 77" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(164,18)">
            <rect x="0" y="0" width="132" height="118" rx="10" fill="#eef2ff" stroke="#6366f1" />
            <text x="66" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3730a3">2. HEIC → JPG</text>
            <text x="66" y="64" textAnchor="middle" fontSize="8" fill="#4338ca">True JFIF binary</text>
            <text x="66" y="80" textAnchor="middle" fontSize="8" fill="#047857">GPS EXIF stripped</text>
          </g>
          <path d="M300 77 L318 77" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(322,18)">
            <rect x="0" y="0" width="132" height="118" rx="10" fill="#ffffff" stroke="#6366f1" />
            <text x="66" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">3. KB &amp; Strip</text>
            <text x="66" y="64" textAnchor="middle" fontSize="8" fill="#475569">Custom KB Resizer</text>
            <text x="66" y="80" textAnchor="middle" fontSize="8" fill="#475569">+ Name/Date Strip</text>
          </g>
          <path d="M458 77 L476 77" stroke="#10b981" strokeWidth="2.5" />
          <g transform="translate(480,18)">
            <rect x="0" y="0" width="108" height="118" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="54" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">4. Portal</text>
            <text x="54" y="66" textAnchor="middle" fontSize="8" fill="#334155">20–50 KB JPG</text>
            <text x="54" y="82" textAnchor="middle" fontSize="8" fill="#047857">Ready to upload</text>
          </g>
        </svg>
      );

    case 'aadhaar-qr-clarity':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Compressed Aadhaar PDF comparison showing sharp QR code and 12-digit number vs blurred over-compressed QR">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="24" y="36" fontSize="10.5" fontWeight="700" fill="#0f172a">Aadhaar: 1234 5678 9012</text>
            <rect x="196" y="22" width="46" height="46" fill="#0f172a" opacity="0.15" stroke="#0f172a" />
            <rect x="204" y="30" width="10" height="10" fill="#0f172a" />
            <rect x="224" y="30" width="10" height="10" fill="#0f172a" />
            <rect x="204" y="50" width="10" height="10" fill="#0f172a" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Accepted (120–180 KB)</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">QR finder squares &amp; 12 digits crisp</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <text x="24" y="36" fontSize="10.5" fontWeight="700" fill="#94a3b8" opacity="0.5">Aadhaar: 123A 567B 9O12</text>
            <rect x="196" y="22" width="46" height="46" fill="#cbd5e1" opacity="0.6" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">Rejected: Blurred QR</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">Over-compressed under 50 KB</text>
          </g>
        </svg>
      );

    case 'pan-card-clarity':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Compressed PAN card PDF comparison showing crisp 10-character PAN and signature vs smeared text">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="24" y="34" fontSize="10.5" fontWeight="700" fill="#0f172a">PAN: ABCDE1234F</text>
            <text x="24" y="54" fontSize="9" fill="#334155">Name &amp; Signature Sharp</text>
            <rect x="198" y="22" width="44" height="44" fill="#0ea5e9" opacity="0.15" stroke="#0284c7" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Accepted (100–200 KB)</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">10-char PAN, photo &amp; QR clear</text>
          </g>
          <g transform="translate(315,12)">
            <rect x="0" y="0" width="265" height="150" rx="10" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
            <text x="24" y="34" fontSize="10.5" fontWeight="700" fill="#94a3b8" opacity="0.5">PAN: A8CDE123AF</text>
            <text x="24" y="54" fontSize="9" fill="#94a3b8" opacity="0.5">Smeared signature</text>
            <rect x="198" y="22" width="44" height="44" fill="#cbd5e1" opacity="0.5" />
            <text x="132" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">Rejected: Smeared Text</text>
            <text x="132" y="130" textAnchor="middle" fontSize="8" fill="#475569">B/8 or 0/O indistinguishable</text>
          </g>
        </svg>
      );

    case 'batch-resizer-workflow':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('Batch resizer queue diagram showing 20 TNPSC photos with per-file override, error isolation, and ZIP output')}>
          <g transform="translate(18,14)">
            <rect x="0" y="0" width="215" height="146" rx="10" fill="#ffffff" stroke="#6366f1" strokeWidth="1.5" />
            <text x="16" y="26" fontSize="9.5" fontWeight="700" fill="#3730a3">{tr('Batch Queue (20 Photos)')}</text>
            <rect x="14" y="38" width="187" height="24" rx="5" fill="#ecfdf5" />
            <text x="22" y="53" fontSize="8" fill="#065f46">photo_01.jpg • 276×354 • 38 KB</text>
            <rect x="14" y="68" width="187" height="24" rx="5" fill="#eef2ff" />
            <text x="22" y="83" fontSize="8" fill="#3730a3">{tr('photo_02.jpg • Override 42 KB')}</text>
            <rect x="14" y="98" width="187" height="24" rx="5" fill="#fef2f2" />
            <text x="22" y="113" fontSize="8" fill="#991b1b">{tr('corrupt.jpg • Isolated (others OK)')}</text>
          </g>
          <path d="M244 87 L282 87" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(290,14)">
            <rect x="0" y="0" width="290" height="146" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="145" y="32" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">{tr('Single ZIP Export (Zero Uploads)')}</text>
            <text x="145" y="58" textAnchor="middle" fontSize="8.5" fill="#334155">formzilo-batch-2026.zip</text>
            <text x="145" y="80" textAnchor="middle" fontSize="8" fill="#475569">{tr('├── photo_01.jpg (verified 20–50 KB)')}</text>
            <text x="145" y="98" textAnchor="middle" fontSize="8" fill="#475569">{tr('├── photo_02.jpg (custom override)')}</text>
            <text x="145" y="124" textAnchor="middle" fontSize="8" fill="#047857">{tr('Individual previews + per-file downloads')}</text>
          </g>
        </svg>
      );

    case 'dpi-changer-properties':
      return (
        <svg viewBox="0 0 600 170" width="600" height="170" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr('JPEG Properties Details comparison showing 72 DPI phone default before and 300 DPI patched JFIF header after')}>
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="255" height="145" rx="10" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="18" y="28" fontSize="9.5" fontWeight="700" fill="#475569">{tr('Before (Phone Default)')}</text>
            <text x="18" y="52" fontSize="8.5" fill="#334155">{tr('Dimensions: 413 × 531 px')}</text>
            <text x="18" y="72" fontSize="8.5" fontWeight="700" fill="#b91c1c">{tr('Horizontal / Vertical: 72 DPI')}</text>
            <text x="18" y="92" fontSize="8.5" fill="#334155">{tr('File Size: 42.1 KB')}</text>
            <text x="18" y="122" fontSize="8" fill="#b91c1c">{tr('Rejected by portals checking DPI tag')}</text>
          </g>
          <path d="M284 84 L314 84" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(324,12)">
            <rect x="0" y="0" width="255" height="145" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="18" y="28" fontSize="9.5" fontWeight="700" fill="#047857">{tr('After (JFIF APP0 Patched)')}</text>
            <text x="18" y="52" fontSize="8.5" fill="#334155">{tr('Dimensions: 413 × 531 px (unchanged)')}</text>
            <text x="18" y="72" fontSize="8.5" fontWeight="700" fill="#047857">{tr('Horizontal / Vertical: 300 DPI')}</text>
            <text x="18" y="92" fontSize="8.5" fill="#334155">{tr('File Size: 42.1 KB (zero pixel loss)')}</text>
            <text x="18" y="122" fontSize="8" fill="#047857">{tr('Passes Windows/Portal DPI checks')}</text>
          </g>
        </svg>
      );

    case 'photo-background-examples':
      return (
        <svg viewBox="0 0 600 180" width="600" height="180" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr("Before and after portrait background cleanup to Pure White, Light Grey, and Studio Blue")}>
          <g transform="translate(15,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#94a3b8" />
            <rect x="47" y="14" width="80" height="98" rx="4" fill="#fef3c7" stroke="#cbd5e1" />
            <circle cx="87" cy="48" r="16" fill="#64748b" />
            <path d="M60 112 C60 82 114 82 114 112 Z" fill="#475569" />
            <text x="87" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#475569">{tr("Before: Cream Wall")}</text>
            <text x="87" y="146" textAnchor="middle" fontSize="8" fill="#64748b">{tr("Uneven indoor tint")}</text>
          </g>
          <g transform="translate(212,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="98" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <circle cx="87" cy="48" r="16" fill="#64748b" />
            <path d="M60 112 C60 82 114 82 114 112 Z" fill="#475569" />
            <text x="87" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">{tr("Pure White (#FFFFFF)")}</text>
            <text x="87" y="146" textAnchor="middle" fontSize="8" fill="#475569">{tr("NEET, UPSC, Passport, Visa")}</text>
          </g>
          <g transform="translate(410,12)">
            <rect x="0" y="0" width="175" height="155" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
            <rect x="47" y="14" width="80" height="98" rx="4" fill="#e0f2fe" stroke="#cbd5e1" />
            <circle cx="87" cy="48" r="16" fill="#64748b" />
            <path d="M60 112 C60 82 114 82 114 112 Z" fill="#475569" />
            <text x="87" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369a1">{tr("Studio Blue / Light Grey")}</text>
            <text x="87" y="146" textAnchor="middle" fontSize="8" fill="#475569">{tr("Manual touch-up brush")}</text>
          </g>
        </svg>
      );

    case 'passport-sheet-layout':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr("4x6 inch passport photo sheet layout showing 8 evenly spaced 35x45mm photos with thin cut guides")}>
          <g transform="translate(115,12)">
            <rect x="0" y="0" width="370" height="150" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="2" />
            {[0, 1, 2, 3].map((c) =>
              [0, 1].map((r) => (
                <g key={`${c}-${r}`} transform={`translate(${24 + c * 84},${16 + r * 58})`}>
                  <rect x="0" y="0" width="70" height="50" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="3 2" />
                  <circle cx="35" cy="20" r="8" fill="#94a3b8" />
                  <path d="M21 44 C21 32 49 32 49 44 Z" fill="#64748b" />
                </g>
              ))
            )}
            <text x="185" y="140" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#3730a3">{tr("4×6 in Sheet (8 Copies • 35×45 mm • Cut Guides • 100% Actual Size)")}</text>
          </g>
        </svg>
      );

    case 'photo-signature-joiner':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label={tr("Before and after diagram showing separate passport photo and signature joined vertically with margin and gap")}>
          <g transform="translate(24,14)">
            <rect x="0" y="0" width="105" height="90" rx="8" fill="#ffffff" stroke="#94a3b8" />
            <circle cx="52" cy="36" r="14" fill="#94a3b8" />
            <path d="M30 80 C30 56 74 56 74 80 Z" fill="#64748b" />
            <rect x="0" y="100" width="105" height="44" rx="8" fill="#ffffff" stroke="#94a3b8" />
            <path d="M18 126 Q40 112 58 126 T90 120" fill="none" stroke="#0f172a" strokeWidth="2" />
          </g>
          <path d="M150 86 L205 86" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(220,12)">
            <rect x="0" y="0" width="350" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="132" y="12" width="86" height="126" rx="4" fill="#ffffff" stroke="#cbd5e1" />
            <circle cx="175" cy="44" r="14" fill="#94a3b8" />
            <path d="M153 86 C153 64 197 64 197 86 Z" fill="#64748b" />
            <line x1="138" y1="95" x2="212" y2="95" stroke="#6366f1" strokeDasharray="2 2" />
            <path d="M148 118 Q166 106 180 118 T204 114" fill="none" stroke="#0f172a" strokeWidth="2" />
            <text x="64" y="80" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#047857">{tr("Vertical Join")}</text>
            <text x="286" y="80" textAnchor="middle" fontSize="8.5" fill="#475569">{tr("Custom gap & margin")}</text>
          </g>
        </svg>
      );

    case 'pdf-merger-workflow':
      return (
        <svg viewBox="0 0 600 155" width="600" height="155" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="PDF Merger workflow: Select page ranges, merge in order, verify page count, and compress if over 200 KB">
          <g transform="translate(15,18)">
            <rect x="0" y="0" width="165" height="118" rx="10" fill="#ffffff" stroke="#94a3b8" />
            <text x="82" y="44" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">1. Pick Page Ranges</text>
            <text x="82" y="66" textAnchor="middle" fontSize="8" fill="#475569">10th (p.1) + 12th (p.1–2)</text>
            <text x="82" y="84" textAnchor="middle" fontSize="8" fill="#475569">+ Unlocked Aadhaar</text>
          </g>
          <path d="M188 77 L212 77" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(218,18)">
            <rect x="0" y="0" width="165" height="118" rx="10" fill="#eef2ff" stroke="#6366f1" />
            <text x="82" y="44" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#3730a3">2. Merge &amp; Verify</text>
            <text x="82" y="66" textAnchor="middle" fontSize="8" fill="#4338ca">Total pages verified</text>
            <text x="82" y="84" textAnchor="middle" fontSize="8" fill="#4338ca">Zero server uploads</text>
          </g>
          <path d="M391 77 L415 77" stroke="#10b981" strokeWidth="2.5" />
          <g transform="translate(421,18)">
            <rect x="0" y="0" width="164" height="118" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="82" y="44" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">3. Size Check</text>
            <text x="82" y="66" textAnchor="middle" fontSize="8" fill="#334155">If &gt;200 KB, open</text>
            <text x="82" y="84" textAnchor="middle" fontSize="8" fontWeight="700" fill="#047857">PDF Compressor</text>
          </g>
        </svg>
      );

    case 'document-scanner-filters':
      return (
        <svg viewBox="0 0 600 175" width="600" height="175" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Document scanner filter comparison showing shadowed phone photo converted to clean enhanced white scan">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="255" height="150" rx="10" fill="#ffffff" stroke="#94a3b8" />
            <rect x="28" y="16" width="199" height="90" rx="4" fill="#cbd5e1" />
            <text x="127" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#334155">Raw Phone Photo</text>
            <text x="127" y="76" textAnchor="middle" fontSize="8" fill="#475569">Dim indoor shadow &amp; desk edge</text>
            <text x="127" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#475569">Before Filter</text>
          </g>
          <path d="M284 86 L314 86" stroke="#4f46e5" strokeWidth="2.5" />
          <g transform="translate(324,12)">
            <rect x="0" y="0" width="255" height="150" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <rect x="28" y="16" width="199" height="90" rx="4" fill="#ffffff" stroke="#e2e8f0" />
            <text x="127" y="58" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#047857">Enhance + Shadow Removal</text>
            <text x="127" y="76" textAnchor="middle" fontSize="8" fill="#334155">Crisp contrast • Clean A4 PDF</text>
            <text x="127" y="128" textAnchor="middle" fontSize="9" fontWeight="700" fill="#047857">Ready for Exam / KYC</text>
          </g>
        </svg>
      );

    case 'exam-checklist-sample':
      return (
        <svg viewBox="0 0 600 170" width="600" height="170" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Sample completed exam document checklist and printable A4 PDF output">
          <g transform="translate(20,12)">
            <rect x="0" y="0" width="270" height="145" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.5" />
            <text x="18" y="26" fontSize="9.5" fontWeight="700" fill="#3730a3">Interactive Checklist (Saved Offline)</text>
            <text x="18" y="50" fontSize="8.5" fill="#047857">☑ Passport Photo (Name &amp; Date)</text>
            <text x="18" y="70" fontSize="8.5" fill="#047857">☑ Cleaned Signature JPG</text>
            <text x="18" y="90" fontSize="8.5" fill="#047857">☑ Community / Degree PDF (&lt;200 KB)</text>
            <text x="18" y="110" fontSize="8.5" fill="#64748b">☐ Verify active official notice link</text>
          </g>
          <path d="M298 84 L328 84" stroke="#10b981" strokeWidth="2.5" />
          <g transform="translate(336,12)">
            <rect x="0" y="0" width="244" height="145" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
            <text x="122" y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">Printable A4 PDF Export</text>
            <text x="122" y="66" textAnchor="middle" fontSize="8.5" fill="#334155">Includes checked status,</text>
            <text x="122" y="84" textAnchor="middle" fontSize="8.5" fill="#334155">file notes &amp; official portal URLs</text>
          </g>
        </svg>
      );

    case 'cgpa-formula-comparison':
      return (
        <svg viewBox="0 0 600 165" width="600" height="165" className="h-auto w-full rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50" role="img" aria-label="Visual comparison of 7.8 CGPA converted under CBSE (74.10%), Simple x10 (78.00%), and VTU (70.50%) formulas">
          <rect x="14" y="12" width="572" height="140" rx="10" fill="#ffffff" stroke="#cbd5e1" />
          <text x="300" y="34" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">Same 7.8 CGPA Produces Different Percentages by University Formula</text>
          <g transform="translate(30,48)">
            <rect x="0" y="0" width="165" height="68" rx="8" fill="#eef2ff" stroke="#6366f1" />
            <text x="82" y="24" textAnchor="middle" fontSize="9" fontWeight="700" fill="#3730a3">CBSE (× 9.5)</text>
            <text x="82" y="48" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4f46e5">74.10%</text>
          </g>
          <g transform="translate(217,48)">
            <rect x="0" y="0" width="165" height="68" rx="8" fill="#ecfdf5" stroke="#10b981" />
            <text x="82" y="24" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">Simple (× 10)</text>
            <text x="82" y="48" textAnchor="middle" fontSize="14" fontWeight="700" fill="#047857">78.00%</text>
          </g>
          <g transform="translate(404,48)">
            <rect x="0" y="0" width="165" height="68" rx="8" fill="#fffbeb" stroke="#f59e0b" />
            <text x="82" y="24" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">VTU (CGPA − 0.75) × 10</text>
            <text x="82" y="48" textAnchor="middle" fontSize="14" fontWeight="700" fill="#b45309">70.50%</text>
          </g>
          <text x="300" y="136" textAnchor="middle" fontSize="8" fill="#64748b">Always select the exact conversion rule stated by your university or employer</text>
        </svg>
      );

    case 'custom-kb-comparison':
      return (
        <svg viewBox="0 0 600 175" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label={tr('Comparison of 20 KB vs 45 KB portrait clarity and transparent PNG vs white-flattened JPG signature')}>
          <rect x="0" y="0" width="600" height="175" fill="#f8fafc" rx="10" />
          <g transform="translate(18,18)">
            <rect x="0" y="0" width="132" height="139" rx="8" fill="#ffffff" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="66" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">{tr('Over-Compressed (19 KB)')}</text>
            <rect x="34" y="28" width="64" height="72" rx="4" fill="#e2e8f0" stroke="#cbd5e1" />
            <circle cx="66" cy="52" r="13" fill="#94a3b8" />
            <path d="M44 92 C44 74 88 74 88 92 Z" fill="#94a3b8" />
            <text x="66" y="114" textAnchor="middle" fontSize="8" fill="#b45309">{tr('Blocky artifacts / Under 20 KB')}</text>
            <text x="66" y="128" textAnchor="middle" fontSize="8" fontWeight="700" fill="#d97706">{tr('Risk of rejection')}</text>
          </g>
          <g transform="translate(164,18)">
            <rect x="0" y="0" width="132" height="139" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
            <text x="66" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">{tr('Sweet Spot (38–45 KB)')}</text>
            <rect x="34" y="28" width="64" height="72" rx="4" fill="#ffffff" stroke="#a7f3d0" />
            <circle cx="66" cy="52" r="13" fill="#334155" />
            <path d="M44 92 C44 74 88 74 88 92 Z" fill="#334155" />
            <text x="66" y="114" textAnchor="middle" fontSize="8" fill="#047857">{tr('Sharp eyes & edges')}</text>
            <text x="66" y="128" textAnchor="middle" fontSize="8" fontWeight="700" fill="#059669">{tr('Inside 20–50 KB')}</text>
          </g>
          <g transform="translate(310,18)">
            <rect x="0" y="0" width="132" height="139" rx="8" fill="#fef2f2" stroke="#ef4444" strokeWidth="1.5" />
            <text x="66" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#991b1b">{tr('Unflattened PNG → JPG')}</text>
            <rect x="20" y="38" width="92" height="50" rx="4" fill="#0f172a" />
            <path d="M30 68 Q45 52 60 66 T95 62" fill="none" stroke="#1e293b" strokeWidth="2.5" />
            <text x="66" y="108" textAnchor="middle" fontSize="8" fill="#dc2626">{tr('Alpha turns solid black')}</text>
            <text x="66" y="122" textAnchor="middle" fontSize="8" fontWeight="700" fill="#b91c1c">{tr('REJECTED')}</text>
          </g>
          <g transform="translate(456,18)">
            <rect x="0" y="0" width="126" height="139" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
            <text x="63" y="18" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">{tr('White-Flattened JPG')}</text>
            <rect x="18" y="38" width="90" height="50" rx="4" fill="#ffffff" stroke="#a7f3d0" />
            <path d="M28 68 Q42 52 57 66 T92 62" fill="none" stroke="#0f172a" strokeWidth="2.5" />
            <text x="63" y="108" textAnchor="middle" fontSize="8" fill="#047857">{tr('Crisp ink on #FFFFFF')}</text>
            <text x="63" y="122" textAnchor="middle" fontSize="8" fontWeight="700" fill="#059669">{tr('ACCEPTED')}</text>
          </g>
        </svg>
      );

    case 'flow-queue-workflow':
      return (
        <svg viewBox="0 0 600 150" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label="Formzilo Flow mixed batch queue workflow diagram">
          <rect x="0" y="0" width="600" height="150" fill="#f8fafc" rx="10" />
          <g transform="translate(18,24)">
            <rect x="0" y="0" width="128" height="96" rx="8" fill="#ffffff" stroke="#cbd5e1" />
            <text x="64" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e293b">1. Drop Mixed Files</text>
            <rect x="14" y="30" width="100" height="16" rx="3" fill="#eef2ff" />
            <text x="64" y="41" textAnchor="middle" fontSize="8" fill="#4338ca">20 × photo.heic / .jpg</text>
            <rect x="14" y="52" width="100" height="16" rx="3" fill="#fef2f2" />
            <text x="64" y="63" textAnchor="middle" fontSize="8" fill="#b91c1c">3 × marksheet.pdf</text>
            <text x="64" y="86" textAnchor="middle" fontSize="7.5" fill="#64748b">Up to 50 MB / 100 MB</text>
          </g>
          <path d="M150 72 L168 72" stroke="#6366f1" strokeWidth="2" markerEnd="url(#arrow)" />
          <g transform="translate(172,24)">
            <rect x="0" y="0" width="132" height="96" rx="8" fill="#eef2ff" stroke="#818cf8" />
            <text x="66" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#312e81">2. Magic-Byte Check</text>
            <text x="66" y="42" textAnchor="middle" fontSize="8" fill="#4338ca">Detects real header</text>
            <text x="66" y="57" textAnchor="middle" fontSize="8" fill="#4338ca">(FF D8 FF / %PDF-)</text>
            <text x="66" y="78" textAnchor="middle" fontSize="7.5" fill="#4f46e5">Routes to Canvas or PDF</text>
          </g>
          <path d="M308 72 L326 72" stroke="#6366f1" strokeWidth="2" />
          <g transform="translate(330,24)">
            <rect x="0" y="0" width="122" height="96" rx="8" fill="#ffffff" stroke="#cbd5e1" />
            <text x="61" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e293b">3. Local Queue</text>
            <rect x="12" y="34" width="98" height="10" rx="5" fill="#e2e8f0" />
            <rect x="12" y="34" width="76" height="10" rx="5" fill="#4f46e5" />
            <text x="61" y="58" textAnchor="middle" fontSize="8" fill="#475569">2 workers max (safe RAM)</text>
            <text x="61" y="76" textAnchor="middle" fontSize="7.5" fill="#64748b">Errors isolated per file</text>
          </g>
          <path d="M456 72 L474 72" stroke="#10b981" strokeWidth="2" />
          <g transform="translate(478,24)">
            <rect x="0" y="0" width="104" height="96" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
            <text x="52" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">4. Export ZIP</text>
            <text x="52" y="46" textAnchor="middle" fontSize="8" fill="#047857">Sanitized names</text>
            <text x="52" y="62" textAnchor="middle" fontSize="8" fill="#047857">or single files</text>
            <text x="52" y="82" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#059669">0 Server Uploads</text>
          </g>
        </svg>
      );

    case 'education-loan-breakdown':
      return (
        <svg viewBox="0 0 600 160" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label="Education loan moratorium timeline and principal vs interest breakdown">
          <rect x="0" y="0" width="600" height="160" fill="#f8fafc" rx="10" />
          <text x="300" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">Moratorium Period vs Repayment Phase (₹10L Illustrative Example)</text>
          <g transform="translate(24,42)">
            <rect x="0" y="0" width="175" height="64" rx="8" fill="#fffbeb" stroke="#f59e0b" />
            <text x="87" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#92400e">Study + Moratorium (30 mo)</text>
            <text x="87" y="37" textAnchor="middle" fontSize="8" fill="#b45309">Simple interest accrues on ₹10L</text>
            <text x="87" y="52" textAnchor="middle" fontSize="8" fontWeight="700" fill="#92400e">Paid monthly OR capitalized</text>
          </g>
          <g transform="translate(215,42)">
            <rect x="0" y="0" width="185" height="64" rx="8" fill="#eef2ff" stroke="#6366f1" />
            <text x="92" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#312e81">Repayment EMI (120 mo)</text>
            <rect x="16" y="30" width="152" height="12" rx="4" fill="#c7d2fe" />
            <rect x="16" y="30" width="98" height="12" rx="4" fill="#4f46e5" />
            <text x="92" y="55" textAnchor="middle" fontSize="8" fill="#4338ca">Principal (dark) + Interest (light)</text>
          </g>
          <g transform="translate(416,42)">
            <rect x="0" y="0" width="160" height="64" rx="8" fill="#ecfdf5" stroke="#10b981" />
            <text x="80" y="20" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">Optional Prepayment</text>
            <text x="80" y="37" textAnchor="middle" fontSize="8" fill="#047857">Extra monthly payment</text>
            <text x="80" y="52" textAnchor="middle" fontSize="8" fontWeight="700" fill="#059669">Cuts total interest &amp; months</text>
          </g>
          <text x="300" y="136" textAnchor="middle" fontSize="8" fill="#64748b">Servicing interest during study keeps opening repayment principal lower than capitalizing it</text>
        </svg>
      );

    case 'salary-waterfall':
      return (
        <svg viewBox="0 0 600 165" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label="Government salary gross-to-net waterfall breakdown">
          <rect x="0" y="0" width="600" height="165" fill="#f8fafc" rx="10" />
          <text x="300" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">Gross-to-In-Hand Waterfall (Worked Example: ₹30,000 Basic Pay)</text>
          <g transform="translate(24,42)">
            <rect x="0" y="20" width="84" height="65" rx="5" fill="#4f46e5" />
            <text x="42" y="14" textAnchor="middle" fontSize="8" fontWeight="700" fill="#312e81">Basic</text>
            <text x="42" y="55" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">₹30,000</text>
          </g>
          <g transform="translate(118,42)">
            <rect x="0" y="50" width="84" height="35" rx="5" fill="#0ea5e9" />
            <text x="42" y="14" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0369a1">+ DA / HRA / TA</text>
            <text x="42" y="71" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">+ ₹6,400</text>
          </g>
          <g transform="translate(212,42)">
            <rect x="0" y="6" width="88" height="79" rx="5" fill="#334155" />
            <text x="44" y="99" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e293b">= Gross</text>
            <text x="44" y="48" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">₹36,400</text>
          </g>
          <g transform="translate(310,42)">
            <rect x="0" y="58" width="110" height="27" rx="5" fill="#ef4444" />
            <text x="55" y="14" textAnchor="middle" fontSize="8" fontWeight="700" fill="#991b1b">− NPS (10%) &amp; Other</text>
            <text x="55" y="75" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">− ₹3,800</text>
          </g>
          <g transform="translate(432,42)">
            <rect x="0" y="16" width="144" height="69" rx="6" fill="#10b981" />
            <text x="72" y="99" textAnchor="middle" fontSize="8" fontWeight="700" fill="#065f46">= Est. In-Hand</text>
            <text x="72" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">₹32,600 / mo</text>
          </g>
          <text x="300" y="152" textAnchor="middle" fontSize="8" fill="#64748b">NPS uses (Basic + DA) as base; manually entered Professional Tax or Income Tax further reduces in-hand</text>
        </svg>
      );

    case 'sip-growth-curve':
      return (
        <svg viewBox="0 0 600 165" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label="SIP growth comparison between flat contribution and 10 percent annual step-up">
          <rect x="0" y="0" width="600" height="165" fill="#f8fafc" rx="10" />
          <text x="300" y="22" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">Illustrative 15-Year Growth: Flat ₹5,000/mo vs 10% Annual Step-Up (12% p.a. example)</text>
          <line x1="56" y1="126" x2="380" y2="126" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="56" y1="36" x2="56" y2="126" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M56 126 Q180 112 380 86" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 3" />
          <path d="M56 126 Q200 100 380 62" fill="none" stroke="#6366f1" strokeWidth="2.5" />
          <path d="M56 126 Q210 92 380 38" fill="none" stroke="#10b981" strokeWidth="3" />
          <g transform="translate(400,36)">
            <rect x="0" y="0" width="180" height="92" rx="8" fill="#ffffff" stroke="#e2e8f0" />
            <circle cx="14" cy="20" r="4" fill="#10b981" />
            <text x="24" y="23" fontSize="8" fontWeight="700" fill="#065f46">10% Step-Up: ~₹40.8L</text>
            <circle cx="14" cy="44" r="4" fill="#6366f1" />
            <text x="24" y="47" fontSize="8" fontWeight="700" fill="#312e81">Flat ₹5k/mo: ~₹25.2L</text>
            <circle cx="14" cy="68" r="4" fill="#94a3b8" />
            <text x="24" y="71" fontSize="8" fill="#475569">Flat Invested: ₹9.0L</text>
          </g>
          <text x="300" y="150" textAnchor="middle" fontSize="8" fill="#64748b">Mathematical illustration only; market returns fluctuate and are never guaranteed</text>
        </svg>
      );

    case 'exam-tracker-flow':
      return (
        <svg viewBox="0 0 600 145" className="w-full h-auto rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60" role="img" aria-label="Exam notification tracker and calendar .ics export workflow">
          <rect x="0" y="0" width="600" height="145" fill="#f8fafc" rx="10" />
          <g transform="translate(20,22)">
            <rect x="0" y="0" width="170" height="96" rx="8" fill="#ffffff" stroke="#cbd5e1" />
            <text x="85" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e293b">1. Save Target Exam</text>
            <text x="85" y="44" textAnchor="middle" fontSize="8" fill="#475569">Filter by Central / State / Bank</text>
            <text x="85" y="60" textAnchor="middle" fontSize="8" fill="#475569">Click &quot;Save Exam&quot; to store</text>
            <text x="85" y="76" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#4f46e5">Stored in browser localStorage</text>
          </g>
          <g transform="translate(215,22)">
            <rect x="0" y="0" width="170" height="96" rx="8" fill="#eef2ff" stroke="#818cf8" />
            <text x="85" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#312e81">2. Export .ics / GCal</text>
            <text x="85" y="44" textAnchor="middle" fontSize="8" fill="#4338ca">Generates 3-day &amp; 1-day alerts</text>
            <text x="85" y="60" textAnchor="middle" fontSize="8" fill="#4338ca">Works offline on phone &amp; desktop</text>
            <text x="85" y="76" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#4f46e5">Even when browser is closed</text>
          </g>
          <g transform="translate(410,22)">
            <rect x="0" y="0" width="170" height="96" rx="8" fill="#ecfdf5" stroke="#10b981" />
            <text x="85" y="22" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">3. Verify &amp; Prep Kit</text>
            <text x="85" y="44" textAnchor="middle" fontSize="8" fill="#047857">Confirm date on official .gov.in</text>
            <text x="85" y="60" textAnchor="middle" fontSize="8" fill="#047857">Jump straight to Photo Kit</text>
            <text x="85" y="76" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#059669">Zero missed deadlines</text>
          </g>
        </svg>
      );

    default:
      return null;
  }
}

export function PageVisualGuide({ visualGuide }) {
  if (!visualGuide?.type) return null;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{visualGuide.title}</h2>
      {visualGuide.subtitle ? (
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{visualGuide.subtitle}</p>
      ) : null}
      <div className="mt-4">
        <DiagramSvg type={visualGuide.type} />
      </div>
      {Array.isArray(visualGuide.notes) && visualGuide.notes.length > 0 ? (
        <ul className="mt-4 grid gap-2 text-xs text-slate-700 dark:text-slate-300 sm:grid-cols-2">
          {visualGuide.notes.map((note, idx) => (
            <li key={idx} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
              {note}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
