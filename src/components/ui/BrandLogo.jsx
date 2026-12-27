import { useCopy } from '../../locales/useCopy.js';
import { useId } from 'react';

/**
 * Original SVG brand mark & wordmark for Formzilo.
 */
export function BrandLogo({ compact = false }) {
  const tr = useCopy();
  const gradientId = `formzilo_grad_${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="10" fill="#4F46E5" />
        <rect width="36" height="36" rx="10" fill={`url(#${gradientId})`} />
        <path
          d="M12.5 25V11H24.5M12.5 18H21.5"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="25.5" cy="24.5" r="2.5" fill="#34D399" />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#3730A3" />
          </linearGradient>
        </defs>
      </svg>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
            Form<span className="text-indigo-600 dark:text-indigo-400">zilo</span>
          </span>
          <span className="text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400">{tr("100% Browser-Local")}</span>
        </span>
      ) : null}
    </span>
  );
}
