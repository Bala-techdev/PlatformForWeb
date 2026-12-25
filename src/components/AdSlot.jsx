import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT } from '../config/siteConfig.js';
import { useConsent } from '../context/ConsentContext.jsx';

/**
 * AdSense-ready container component.
 * - Renders nothing unless VITE_ADSENSE_CLIENT (or explicit clientOverride) is set.
 * - Reserves fixed space to prevent layout shift (CLS < 0.1).
 * - Labeled "Advertisement" and strictly separated from tool controls/buttons.
 * - Activates AdSense <ins> only after explicit user ad consent.
 */
export function AdSlot({
  label = 'Advertisement',
  slotId = '',
  variant = 'horizontal', // 'horizontal' | 'sidebar'
  className = '',
  clientOverride = '',
  disabled = false,
}) {
  const client = String(clientOverride || ADSENSE_CLIENT || '').trim();
  const { consent } = useConsent();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (disabled || !client || !consent.ads || pushedRef.current || typeof window === 'undefined') {
      return;
    }
    try {
      if (Array.isArray(window.adsbygoogle)) {
        window.adsbygoogle.push({});
        pushedRef.current = true;
      }
    } catch {
      // Ignore AdSense runtime initialization issues
    }
  }, [disabled, client, consent.ads]);

  if (disabled || !client) {
    return null;
  }

  const sizeClass =
    variant === 'sidebar' ? 'min-h-[250px] w-full' : 'min-h-[100px] w-full';

  return (
    <aside
      aria-label={label}
      className={`my-6 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-center dark:border-slate-800 dark:bg-slate-900/60 ${sizeClass} ${className}`}
    >
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      {consent.ads ? (
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minHeight: variant === 'sidebar' ? '220px' : '80px' }}
          data-ad-client={client}
          data-ad-slot={slotId || undefined}
          data-ad-format={variant === 'sidebar' ? 'rectangle' : 'auto'}
          data-full-width-responsive="true"
        />
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Ad personalization paused until cookie preferences allow advertising
        </p>
      )}
    </aside>
  );
}
