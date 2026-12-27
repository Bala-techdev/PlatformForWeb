import { useCopy } from '../locales/useCopy.js';
import { trackTool } from '../utils/analytics.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText, GraduationCap, Search, Wrench, X } from 'lucide-react';
import { withLangPrefix } from '../context/LanguageContext.jsx';
import { featureKind, searchRegistry } from '../data/featureRegistry.js';

export function GlobalSearchModal({ isOpen, onClose, language = 'en' }) {
  const tr = useCopy();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    setQuery('');
    inputRef.current?.focus();
    return () => opener?.focus?.({ preventScroll: true });
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const items = useMemo(() => {
    return searchRegistry(query, { sort: 'popular', tr })
      .slice(0, 14)
      .map((item) => ({
        to: withLangPrefix(item.href || item.route, language),
        title: tr.route(item.route, item.title),
        subtitle: tr.hint(item),
        kind: featureKind(item),
      }));
  }, [query, language, tr]);

  if (!isOpen) return null;

  const iconFor = (kind) => {
    if (kind === 'Exam kit') return GraduationCap;
    if (kind === 'Guide') return BookOpen;
    if (kind === 'Page' || kind === 'Collection') return FileText;
    return Wrench;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      role="dialog"
      aria-modal="true"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          const list = Array.from(event.currentTarget.querySelectorAll('li button'));
          if (!list.length) return;
          event.preventDefault();
          const index = list.indexOf(event.target);
          const next = event.key === 'ArrowDown' ? index + 1 : index < 0 ? list.length - 1 : index - 1;
          if (next < 0 || next === list.length) inputRef.current.focus();
          else list[next].focus();
          return;
        }
        if (event.key !== 'Tab') return;
        const buttons = event.currentTarget.querySelectorAll('button');
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && event.target === inputRef.current) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && event.target === last) {
          event.preventDefault();
          inputRef.current?.focus();
        }
      }}
      aria-label={tr("Search Formzilo exams, tools, and guides")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.nativeEvent.isComposing && items.length) {
                onClose();
                trackTool('search_result_selected', items[0].to);
                navigate(items[0].to);
              }
            }}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={language === 'ta' ? 'கருவி அல்லது பணியைத் தேடுங்கள்' : language === 'hi' ? 'टूल या काम खोजें' : tr("Try “Resize image to 50 KB”")}
            aria-label={tr("Search exams, tools, or guides")}
            className="w-full bg-transparent text-base text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={tr("Close search")}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p role="status" className="sr-only">{tr('{count} result', { count: items.length })}. {tr('Use up and down arrows to navigate.')}</p>
        <div className="max-h-[min(62vh,calc(100dvh-11rem))] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-600 dark:text-slate-300">{tr("No matching exam, tool, or guide found for “")}{query}&rdquo;.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => {
                const Icon = iconFor(item.kind);
                return (
                  <li key={`${item.kind}-${item.to}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        trackTool('search_result_selected', item.to);
                        navigate(item.to);
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span data-category={item.kind} className="category-mark flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span className="block truncate text-xs text-slate-600 dark:text-slate-300">
                            {item.subtitle}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="inline rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {tr(item.kind)}
                        </span>
                        <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
