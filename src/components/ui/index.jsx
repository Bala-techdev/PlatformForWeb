import { Link } from 'react-router-dom';
import { ChevronRight, Star, X } from 'lucide-react';
import { EmptyIllustration } from './Illustrations.jsx';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary:
      'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
    ghost: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
  };
  const sizes = {
    sm: 'min-h-[38px] px-3 py-1.5 text-xs',
    md: 'min-h-[44px] px-4 py-2 text-xs sm:text-sm',
    lg: 'min-h-[48px] px-5 py-2.5 text-sm',
  };
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconButton({ label, className = '', children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Chip({ active = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-200'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = 'neutral', className = '', children }) {
  const tones = {
    neutral: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    brand: 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200',
    warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone] || tones.neutral} ${className}`}>
      {children}
    </span>
  );
}

export function ToolCard({ item, isFavourite = false, onToggleFavourite = null }) {
  return (
    <Card className="group flex flex-col justify-between transition-colors hover:border-indigo-300 dark:hover:border-indigo-700">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge tone={item.status === 'new' ? 'success' : 'brand'}>
            {item.status === 'new' ? 'New' : item.category}
          </Badge>
          {onToggleFavourite ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleFavourite(item.route);
              }}
              aria-label={isFavourite ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                isFavourite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
              }`}
            >
              <Star className={`h-4 w-4 ${isFavourite ? 'fill-amber-400' : ''}`} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <Link to={item.href || item.route} className="block space-y-1">
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
            {item.title}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {item.shortDescription}
          </p>
        </Link>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
        <Link to={item.href || item.route} className="inline-flex items-center gap-1 hover:underline">
          <span>Open Tool</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}

export function ExamCard({ exam }) {
  return (
    <Link
      to={exam.canonicalPath}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className="space-y-1.5">
        <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {exam.category}
        </span>
        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
          {exam.name}
        </h3>
        <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{exam.fullName}</p>
      </div>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
        Open Kit <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}

export function SectionHeader({ title, subtitle = '', action = null }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      {items.map((item, idx) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          {idx > 0 ? <ChevronRight className="h-3 w-3" aria-hidden="true" /> : null}
          {item.to ? (
            <Link to={item.to} className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Tabs({ tabs = [], activeId, onChange }) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeId === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-[40px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeId === tab.id
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function Accordion({ items = [], openIndex = 0, onToggle }) {
  return (
    <div className="divide-y divide-slate-200 dark:divide-slate-800">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question || item.title} className="py-3">
            <button
              type="button"
              onClick={() => onToggle(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 dark:text-white"
            >
              <span>{item.question || item.title}</span>
              <span className="text-indigo-600 dark:text-indigo-400">{isOpen ? '−' : '+'}</span>
            </button>
            {isOpen ? (
              <div className="pt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.answer || item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
          <IconButton label="Close dialog" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function BottomSheet({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm md:items-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900 md:max-w-lg md:rounded-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700 md:hidden" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
          <IconButton label="Close sheet" onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tooltip({ text, children }) {
  return (
    <span className="group relative inline-flex items-center">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-md group-hover:block dark:bg-slate-700"
      >
        {text}
      </span>
    </span>
  );
}

export function Toast({ message, tone = 'info', onDismiss }) {
  if (!message) return null;
  const tones = {
    info: 'bg-slate-900 text-white dark:bg-slate-800',
    success: 'bg-emerald-700 text-white',
    warning: 'bg-amber-700 text-white',
  };
  return (
    <div
      role="status"
      className={`fixed bottom-20 right-4 z-[70] flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-lg md:bottom-6 ${tones[tone] || tones.info}`}
    >
      <span>{message}</span>
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="opacity-80 hover:opacity-100">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title = 'No matches found', description = '', action = null }) {
  return (
    <Card className="py-10 text-center space-y-3">
      <EmptyIllustration />
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {description ? <p className="mx-auto max-w-md text-xs text-slate-600 dark:text-slate-300">{description}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </Card>
  );
}

export function Skeleton({ className = 'h-6 w-full' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800 ${className}`} />;
}

export function DropZone({ label, accept, multiple = false, onFiles }) {
  return (
    <label className="flex min-h-[112px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 text-center text-xs font-semibold text-indigo-800 transition-colors hover:bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-200">
      <span>{label}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => onFiles?.(e.target.files)}
        className="sr-only"
      />
    </label>
  );
}

export function ProgressBar({ value = 0, label = '' }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className="space-y-1">
      {label ? (
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function StepIndicator({ steps = [], currentIndex = 0 }) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-xs">
      {steps.map((step, idx) => {
        const done = idx < currentIndex;
        const active = idx === currentIndex;
        return (
          <li
            key={step}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold ${
              done
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                : active
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200'
                : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
            }`}
          >
            <span>{idx + 1}.</span>
            <span>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
