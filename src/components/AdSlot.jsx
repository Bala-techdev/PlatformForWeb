/**
 * Reserved, clearly labeled advertisement placeholder.
 * Separated from upload, cropper, navigation, and download controls.
 * No fake advertisements, publisher IDs, or click incentives are inserted.
 */
export function AdSlot({ label = 'Advertisement', className = '' }) {
  return (
    <aside
      aria-label={label}
      className={`my-6 select-none rounded-xl border border-dashed border-slate-300 bg-slate-50/90 px-4 py-5 text-center ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Reserved ad container &mdash; kept separate from document upload and download controls
      </p>
    </aside>
  );
}
