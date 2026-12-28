/**
 * Original inline SVG visual guide for taking compliant photos and document scans at home.
 * Shown only on photo and signature preparation tools.
 */
export function HomePhotoSvgGuide({ translate = text => text }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        {translate('How to Take a Perfect Photo or Scan at Home')}
      </h2>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
        {translate('Follow these two simple framing and lighting rules before resizing to avoid portal rejections.')}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 320 180"
            className="h-auto w-full rounded-lg bg-white dark:bg-slate-900"
            role="img"
            aria-label={translate('Diagram showing even front lighting, plain light wall, centered head and shoulders, and camera at eye level')}
          >
            <rect x="0" y="0" width="320" height="180" fill="none" />
            <rect x="20" y="14" width="130" height="152" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
            <circle cx="85" cy="64" r="24" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
            <path d="M48 142 C48 108, 122 108, 122 142" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
            <line x1="20" y1="32" x2="150" y2="32" stroke="#6366f1" strokeDasharray="4 3" strokeWidth="1.2" />
            <text x="166" y="38" fontSize="11" fontWeight="700" fill="#1e293b">{translate('1. Plain Light Wall')}</text>
            <text x="166" y="56" fontSize="10" fill="#475569">{translate('No busy curtain or shadow')}</text>
            <text x="166" y="84" fontSize="11" fontWeight="700" fill="#1e293b">{translate('2. Front Daylight')}</text>
            <text x="166" y="102" fontSize="10" fill="#475569">{translate('Face a window; turn flash OFF')}</text>
            <text x="166" y="130" fontSize="11" fontWeight="700" fill="#1e293b">{translate('3. Eye-Level Frame')}</text>
            <text x="166" y="148" fontSize="10" fill="#475569">{translate('Head & shoulders centered')}</text>
          </svg>
          <figcaption className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            {translate('Portrait Checklist: plain wall, even front light, both ears visible, zero harsh shadow.')}
          </figcaption>
        </figure>

        <figure className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
          <svg
            viewBox="0 0 320 180"
            className="h-auto w-full rounded-lg bg-white dark:bg-slate-900"
            role="img"
            aria-label={translate('Diagram showing phone held parallel above white unruled paper with dark ink signature')}
          >
            <rect x="20" y="96" width="130" height="62" rx="4" fill="#ffffff" stroke="#64748b" strokeWidth="1.5" />
            <path d="M44 134 Q62 114 78 130 T112 124 T132 132" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="52" y="22" width="66" height="14" rx="4" fill="#4f46e5" />
            <line x1="85" y1="36" x2="85" y2="92" stroke="#6366f1" strokeDasharray="4 3" strokeWidth="1.5" />
            <text x="166" y="38" fontSize="11" fontWeight="700" fill="#1e293b">{translate('1. Hold Parallel (90°)')}</text>
            <text x="166" y="56" fontSize="10" fill="#475569">{translate('Avoid tilted trapezoidal scans')}</text>
            <text x="166" y="84" fontSize="11" fontWeight="700" fill="#1e293b">{translate('2. Unruled White Paper')}</text>
            <text x="166" y="102" fontSize="10" fill="#475569">{translate('Black or dark blue pen')}</text>
            <text x="166" y="130" fontSize="11" fontWeight="700" fill="#1e293b">{translate('3. Side Daylight')}</text>
            <text x="166" y="148" fontSize="10" fill="#475569">{translate('Keep phone shadow off paper')}</text>
          </svg>
          <figcaption className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            {translate('Signature & Document Scan: unruled white sheet, dark ink, camera flat above the page.')}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
