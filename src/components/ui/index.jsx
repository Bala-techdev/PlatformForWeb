import { useCopy } from '../../locales/useCopy.js';
import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import { navigateTabs } from '../../utils/tabNavigation.js';
import { FileDropZone } from '../FileDropZone.jsx';
import { DiscoveryLink } from '../DiscoveryLink.jsx';

import { ChevronRight, Star, X } from 'lucide-react';
import { EmptyIllustration } from './Illustrations.jsx';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const tr = useCopy();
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
      className={`fz-button inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:opacity-50 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {tr(children)}
    </button>
  );
}

export function IconButton({ label, className = '', children, ...props }) {
  const tr = useCopy();
  return (
    <button
      type="button"
      aria-label={tr(label)}
      title={tr(label)}
      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${className}`}
      {...props}
    >
      {tr(children)}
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
  const tr = useCopy();
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`fz-filter inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
        active
          ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-200'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
      } ${className}`}
      {...props}
    >
      {tr(children)}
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

export function ToolCard({ item, isFavourite = false, onToggleFavourite = null, singleLink = false }) {
  const tr = useCopy();
  return (
    <Card className="fz-tool group flex flex-col justify-between transition-colors hover:border-indigo-300 dark:hover:border-indigo-700">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Badge tone={item.status === 'new' ? 'success' : 'brand'}>
            {item.status === 'new' ? tr("New") : tr(item.category)}
          </Badge>
          {onToggleFavourite ? (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleFavourite(item.route);
              }}
              aria-label={isFavourite ? tr('Remove {title} from favourites', { title: tr.route(item.route, item.title) }) : tr('Add {title} to favourites', { title: tr.route(item.route, item.title) })}
              aria-pressed={isFavourite}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors ${
                isFavourite ? 'text-amber-500' : 'text-slate-400 hover:text-amber-500'
              }`}
            >
              <Star className={`h-4 w-4 ${isFavourite ? 'fill-amber-400' : ''}`} aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <DiscoveryLink
          to={item.href || item.route}
          aria-label={singleLink ? tr('Open Tool: {title}', { title: tr.route(item.route, item.title) }) : undefined}
          className="block space-y-1"
        >
          <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
            {tr.route(item.route, item.title)}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {tr.hint(item)}
          </p>
          {singleLink ? (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
              <span className="inline-flex items-center gap-1 hover:underline">
                {tr("Open Tool")}
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          ) : null}
        </DiscoveryLink>
      </div>
      {!singleLink ? (
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
          <DiscoveryLink to={item.href || item.route} aria-label={tr('Open Tool: {title}', { title: tr.route(item.route, item.title) })} className="inline-flex items-center gap-1 hover:underline">
            <span>{tr("Open Tool")}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </DiscoveryLink>
        </div>
      ) : null}
    </Card>
  );
}

export function ExamCard({ exam }) {
  const tr = useCopy();
  return (
    <DiscoveryLink
      to={exam.canonicalPath}
      className="fz-tool group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
    >
      <div className="space-y-1.5">
        <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          {tr(exam.category)}
        </span>
        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
          {exam.name}
        </h3>
        <p className="line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{exam.fullName}</p>
      </div>
      <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">{tr("Open Kit")} <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </DiscoveryLink>
  );
}

export function SectionHeader({ title, subtitle = '', action = null }) {
  const tr = useCopy();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
          {tr(title)}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tr(subtitle)}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  const tr = useCopy();
  if (!items.length) return null;
  return (
    <nav aria-label={tr("Breadcrumb")} className="fz-crumbs flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      {items.map((item, idx) => (
        <span key={tr.route(item.to, item.label)} className="inline-flex items-center gap-1.5">
          {idx > 0 ? <ChevronRight className="h-3 w-3" aria-hidden="true" /> : null}
          {item.to ? (
            <DiscoveryLink to={item.to} className="font-medium hover:text-indigo-600 dark:hover:text-indigo-400">
              {tr.route(item.to, item.label)}
            </DiscoveryLink>
          ) : (
            <span aria-current={idx === items.length - 1 ? 'page' : undefined} className="font-semibold text-slate-800 dark:text-slate-200">{tr.route(item.to, item.label)}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Tabs({ tabs = [], activeId, onChange, label, panelId }) {
  const tr = useCopy();
  return (
    <div role="tablist" aria-label={tr(label)} onKeyDown={navigateTabs} className="flex flex-wrap gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          tabIndex={activeId === tab.id ? 0 : -1}
          aria-controls={panelId}
          aria-selected={activeId === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-[44px] rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeId === tab.id
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {tr(tab.label)}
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

export function Modal({ isOpen, onClose, title, children, sheet = false }) {
  const tr = useCopy();
  const ref = useRef(null);
  const heading = useId();
  useEffect(() => {
    if (!isOpen) return;
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog ref={ref} aria-labelledby={heading} className="fz-dialog" data-sheet={sheet}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={heading} className="text-base font-bold">{tr(title)}</h2>
          <IconButton label={sheet ? tr("Close sheet") : tr("Close dialog")} onClick={onClose}>
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function BottomSheet(props) {
  return <Modal {...props} sheet />;
}

export function Tooltip({ text, children }) {
  const tr = useCopy();
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  return (
    <span className="fz-tip" onFocus={() => setDismissed(false)}
      onMouseEnter={() => setDismissed(false)}
      onKeyDown={event => {
        if (event.key === 'Escape' && !dismissed) {
          event.stopPropagation();
          setDismissed(true);
        }
      }}>
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
      })}
      <span id={id} role="tooltip" hidden={dismissed}>{tr(text)}</span>
    </span>
  );
}

export function Toast({ message, tone = 'info', onDismiss }) {
  const tr = useCopy();
  if (!message) return null;
  const tones = {
    info: 'bg-slate-900 text-white dark:bg-slate-800',
    success: 'bg-emerald-700 text-white',
    warning: 'bg-amber-700 text-white',
  };
  return (
    <div
      role="status"
      className={`fz-toast fixed bottom-20 right-4 z-[70] flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-lg md:bottom-6 ${tones[tone] || tones.info}`}
    >
      <span>{tr(message)}</span>
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label={tr("Dismiss notification")} className="grid h-11 w-11 shrink-0 place-items-center">
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title = 'No matches found', description = '', action = null }) {
  const tr = useCopy();
  return (
    <Card className="py-10 text-center space-y-3">
      <EmptyIllustration />
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr(title)}</h3>
      {description ? <p className="mx-auto max-w-md text-xs text-slate-600 dark:text-slate-300">{tr(description)}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </Card>
  );
}

export function Skeleton({ className = 'h-6 w-full' }) {
  return <div className={`animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800 ${className}`} />;
}

export { FileDropZone as DropZone };

export function ProgressBar({ value = 0, label = '', name = 'File processing' }) {
  const tr = useCopy();
  const pct = progressPercent(value);
  return (
    <div className="space-y-1">
      {label && <div className="flex justify-between text-xs"><span>{tr(label)}</span><span>{pct}%</span></div>}
      <div role="progressbar" aria-label={tr(label || name)} aria-valuenow={pct} className="fz-track">
        <div style={{ width: pct + '%' }} />
      </div>
    </div>
  );
}

export function progressPercent(value) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;
}

export function Input({ className = '', placeholder, title, 'aria-label': label, ...props }) {
  const tr = useCopy();
  return <input placeholder={tr(placeholder)} title={tr(title)} aria-label={tr(label)} className={`fz-input ${className}`} {...props} />;
}

export function FilterGroup({ label, children }) {
  const tr = useCopy();
  return <div role="group" aria-label={tr(label)} className="flex flex-wrap gap-2">{children}</div>;
}

export function DataTable({ label, children }) {
  const tr = useCopy();
  return (
    <div className="fz-table overflow-x-auto" tabIndex={0} role="region" aria-label={tr(label)}>
      <table aria-label={tr(label)} className="min-w-full divide-y divide-slate-200 text-xs dark:divide-slate-800">
        {children}
      </table>
    </div>
  );
}

export function StepIndicator({ steps = [], currentIndex = 0 }) {
  const tr = useCopy();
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
            <span>{tr(step)}</span>
          </li>
        );
      })}
    </ol>
  );
}
