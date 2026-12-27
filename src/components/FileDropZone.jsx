import { useCopy } from '../locales/useCopy.js';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { ClipboardPaste } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics.js';

/**
 * Reusable accessible Drag-and-Drop + Click + Clipboard Paste file uploader.
 * Accepts single or multiple files and cleanly passes FileList/File[] via onFiles(files).
 */
export function FileDropZone({
  accept,
  multiple = false,
  onFiles,
  label = 'Drop file here or click to upload',
  hint = 'Supports JPG, PNG, WebP, HEIC or paste image (Ctrl+V)',
  compact = false,
  enablePaste = true,
  className = '',
}) {
  const tr = useCopy();
  const inputId = useId();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!enablePaste || typeof window === 'undefined') return undefined;

    const handlePaste = (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        ((target.tagName === 'INPUT' && target.getAttribute('type') !== 'file') ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const items = event.clipboardData?.items;
      if (!items || items.length === 0) return;

      const files = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.kind === 'file') {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        event.preventDefault();
        triggerHaptic(12);
        onFiles?.(multiple ? files : [files[0]]);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [enablePaste, multiple, onFiles]);

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
    const dropped = Array.from(event.dataTransfer?.files || []);
    if (dropped.length > 0) {
      triggerHaptic(12);
      onFiles?.(multiple ? dropped : [dropped[0]]);
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(false);
      }}
      onDrop={handleDrop}
      data-compact={compact || undefined}
      className={`file-drop rounded-2xl border-2 border-dashed transition-[transform,border-color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        dragging
          ? 'scale-[1.01] border-indigo-500 bg-indigo-50/80 dark:border-indigo-400 dark:bg-indigo-950/40'
          : 'border-slate-300 bg-slate-50/60 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-indigo-600'
      } ${compact ? 'p-4' : 'p-6 sm:p-8'} text-center ${className}`}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        aria-labelledby={inputId + '-label'}
        aria-describedby={inputId + '-hint'}
        accept={accept}
        multiple={multiple}
        onChange={(e) => {
          const list = Array.from(e.target.files || []);
          e.target.value = '';
          if (list.length > 0) {
            triggerHaptic(12);
            onFiles?.(list);
          }
        }}
        className="sr-only"
      />
      <label
        htmlFor={inputId}
        className="flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-2"
      >
        <UploadArt />
        <span id={inputId + '-label'} className="text-sm font-semibold text-slate-900 dark:text-white">{tr(label)}</span>
        <span id={inputId + '-hint'} className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {enablePaste && <ClipboardPaste className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          <span>{tr(hint)}</span>
        </span>
        <BrowseAction multiple={multiple} />
      </label>
    </div>
  );
}
