import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText, GraduationCap, Search, Wrench, X } from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import guidesData from '../data/guides.json';

const ALL_TOOLS_INDEX = [
  { to: '/custom-kb-resizer', title: 'Custom KB Resizer & JPG Converter', kind: 'Tool' },
  { to: '/photo-name-date-strip', title: 'Photo with Name & Date Strip Stamper', kind: 'Tool' },
  { to: '/thumb-impression-cleaner', title: 'Thumb Impression Cleaner & Resizer', kind: 'Tool' },
  { to: '/signature-cleaner', title: 'Signature Background Cleaner', kind: 'Tool' },
  { to: '/dpi-changer', title: 'JPEG DPI Changer (200 / 300 DPI)', kind: 'Tool' },
  { to: '/photo-background', title: 'Photo Background Tools (White/Blue/PNG)', kind: 'Tool' },
  { to: '/image-to-pdf', title: 'Image to PDF & KB Compressor', kind: 'Tool' },
  { to: '/pdf-merger', title: 'PDF Merger (Drag-to-Reorder)', kind: 'Tool' },
  { to: '/pdf-tools', title: 'PDF Tools (Split, Rotate, Delete, Optimize)', kind: 'Tool' },
  { to: '/photo-signature-joiner', title: 'Photo + Signature Joiner', kind: 'Tool' },
  { to: '/passport-photo-sheet', title: 'Passport Photo Sheet Maker (A4 & 4x6)', kind: 'Tool' },
  { to: '/batch-resizer', title: 'Batch Image Resizer (ZIP)', kind: 'Tool' },
  { to: '/document-checklist', title: 'Exam Document Checklist Generator', kind: 'Tool' },
  { to: '/preset-builder', title: 'Custom Preset Builder & Share Link', kind: 'Tool' },
  { to: '/exam-notifications', title: 'Exam Notifications Directory', kind: 'Page' },
];

export function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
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
    const all = [
      ...EXAMS.map((exam) => ({
        to: exam.canonicalPath,
        title: `${exam.name} — ${exam.fullName}`,
        subtitle: `${exam.category} • ${exam.slots[0]?.widthPx}x${exam.slots[0]?.heightPx} px`,
        kind: 'Exam',
      })),
      ...ALL_TOOLS_INDEX.map((t) => ({
        ...t,
        subtitle: '100% browser-local tool',
      })),
      ...guidesData.guides.map((g) => ({
        to: `/blog/${g.slug}`,
        title: g.title,
        subtitle: `${g.category} • ${g.readingTime}`,
        kind: 'Guide',
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) {
      return all.slice(0, 12);
    }
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q) ||
          item.to.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query]);

  if (!isOpen) return null;

  const iconFor = (kind) => {
    if (kind === 'Exam') return GraduationCap;
    if (kind === 'Guide') return BookOpen;
    if (kind === 'Page') return FileText;
    return Wrench;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/60 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search ExamSnap exams, tools, and guides"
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search TNPSC, UPSC, GATE, Signature Cleaner, PDF Merger..."
            aria-label="Search exams, tools, or guides"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[62vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching exam, tool, or guide found for &ldquo;{query}&rdquo;.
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
                        navigate(item.to);
                      }}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.subtitle}
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {item.kind}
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
