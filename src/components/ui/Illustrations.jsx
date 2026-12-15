/**
 * Original lightweight SVG illustrations for Formzilo Hero and EmptyState.
 */
export function HeroIllustration() {
  return (
    <svg
      width="320"
      height="220"
      viewBox="0 0 320 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full max-w-[300px]"
    >
      <rect x="16" y="18" width="288" height="184" rx="20" className="fill-indigo-50 dark:fill-slate-800/80" />
      <rect x="34" y="36" width="136" height="148" rx="14" className="fill-white stroke-indigo-200 dark:fill-slate-900 dark:stroke-indigo-800" strokeWidth="2" />
      {/* Portrait silhouette inside crop frame */}
      <rect x="54" y="54" width="96" height="112" rx="10" className="fill-indigo-100/70 dark:fill-indigo-950/50" />
      <circle cx="102" cy="92" r="18" className="fill-indigo-600 dark:fill-indigo-400" />
      <path d="M72 146C76 126 88 118 102 118C116 118 128 126 132 146" className="fill-indigo-500 dark:fill-indigo-500" />
      {/* Verification pill */}
      <rect x="184" y="42" width="104" height="32" rx="10" className="fill-emerald-600" />
      <path d="M196 58L201 63L210 53" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="218" y="54" width="56" height="8" rx="4" fill="white" fillOpacity="0.9" />
      {/* Spec cards */}
      <rect x="184" y="88" width="104" height="40" rx="10" className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700" strokeWidth="1.5" />
      <rect x="196" y="99" width="48" height="6" rx="3" className="fill-slate-300 dark:fill-slate-600" />
      <rect x="196" y="112" width="76" height="6" rx="3" className="fill-indigo-500/80" />
      <rect x="184" y="140" width="104" height="40" rx="10" className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-slate-700" strokeWidth="1.5" />
      <rect x="196" y="151" width="60" height="6" rx="3" className="fill-slate-300 dark:fill-slate-600" />
      <rect x="196" y="164" width="44" height="6" rx="3" className="fill-emerald-500" />
    </svg>
  );
}

export function EmptyIllustration() {
  return (
    <svg
      width="96"
      height="72"
      viewBox="0 0 96 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      <rect x="12" y="10" width="72" height="52" rx="12" className="fill-slate-100 stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-700" strokeWidth="1.5" />
      <circle cx="44" cy="34" r="11" className="stroke-indigo-500" strokeWidth="2.2" />
      <path d="M52 42L60 50" className="stroke-indigo-500" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
