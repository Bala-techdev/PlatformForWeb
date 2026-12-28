import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  Link2,
  Play,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  decodePresetShareParam,
  encodePresetShareParam,
  exportCustomPresetsJson,
  loadCustomPresets,
  parseImportedPresetsJson,
  persistCustomPresets,
  sanitizeCustomPreset,
} from '../utils/customPresets.js';
import { triggerBlobDownload } from '../utils/download.js';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';
import { useCopy } from '../locales/useCopy.js';

const EMPTY_FORM = {
  id: '',
  name: '',
  widthPx: 300,
  heightPx: 400,
  minKB: 20,
  maxKB: 50,
  dpi: 200,
  outputFormat: 'JPG',
  requiresNameDate: false,
  backgroundRequirement: 'Plain White',
};

/**
 * Custom Preset Builder.
 * Allows configuring, saving locally, editing, deleting, importing, and exporting presets
 * without ever storing uploaded photographs or certificates.
 */
export function PresetBuilderTool() {
  const tr = useCopy();
  const importInputId = useId();
  const importInputRef = useRef(null);

  const [presets, setPresets] = useState(() => loadCustomPresets());
  const [form, setForm] = useState(EMPTY_FORM);
  const [activePreset, setActivePreset] = useState(null);
  const [editorState, setEditorState] = useState(() =>
    createInitialSlotState({ heightPx: 400, requiresNameDate: false })
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  // Auto-load shared ?preset=... rule from URL if present
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location?.search) return;
    const params = new URLSearchParams(window.location.search);
    const sharedToken = params.get('preset');
    if (!sharedToken) return;
    const decoded = decodePresetShareParam(sharedToken);
    if (decoded.valid) {
      setActivePreset(decoded.preset);
      setForm({ ...decoded.preset });
      setStatusMessage(
        tr('Loaded shared rule preset "{name}" from URL (review and Save Locally if desired).', { name: decoded.preset.name })
      );
    }
  }, []);

  const handleCopyShareLink = async (preset) => {
    try {
      const token = encodePresetShareParam(preset);
      const url = `${window.location.origin}/preset-builder?preset=${encodeURIComponent(token)}`;
      await navigator.clipboard.writeText(url);
      setCopiedId(preset.id);
      setStatusMessage(tr('Copied shareable rule URL for "{name}" (contains zero images).', { name: preset.name }));
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      setError(tr('Could not copy share URL in this browser.'));
    }
  };

  const editorStateRef = useRef(editorState);
  useEffect(() => {
    editorStateRef.current = editorState;
  }, [editorState]);

  useEffect(() => {
    return () => {
      editorStateRef.current?.source?.revoke?.();
      if (editorStateRef.current?.output?.previewUrl) {
        URL.revokeObjectURL(editorStateRef.current.output.previewUrl);
      }
    };
  }, []);

  const handleSave = (event) => {
    event.preventDefault();
    setError('');
    setStatusMessage('');

    const check = sanitizeCustomPreset(form);
    if (!check.valid) {
      setError(tr(check.error));
      return;
    }

    const exists = presets.some((p) => p.id === check.preset.id);
    const updatedList = exists
      ? presets.map((p) => (p.id === check.preset.id ? check.preset : p))
      : [check.preset, ...presets];

    const saved = persistCustomPresets(updatedList);
    setPresets(saved);
    setForm(EMPTY_FORM);
    setStatusMessage(
      exists
        ? tr('Updated preset "{name}" locally.', { name: check.preset.name })
        : tr('Saved preset "{name}" locally (no images stored).', { name: check.preset.name })
    );
  };

  const handleEdit = (preset) => {
    setForm({ ...preset });
    setError('');
    setStatusMessage(tr('Editing "{name}".', { name: preset.name }));
  };

  const handleDelete = (id) => {
    const updated = persistCustomPresets(presets.filter((p) => p.id !== id));
    setPresets(updated);
    if (activePreset?.id === id) {
      setActivePreset(null);
    }
    setStatusMessage(tr('Deleted custom preset.'));
  };

  const handleUsePreset = (preset) => {
    setActivePreset(preset);
    setEditorState(
      createInitialSlotState({
        heightPx: preset.heightPx,
        requiresNameDate: preset.requiresNameDate,
      })
    );
  };

  const handleExportAll = () => {
    if (presets.length === 0) {
      setError(tr('Save at least one custom preset before exporting.'));
      return;
    }
    const json = exportCustomPresetsJson(presets);
    const blob = new Blob([json], { type: 'application/json' });
    triggerBlobDownload(blob, 'formzilo-custom-presets.json');
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    setStatusMessage('');
    try {
      const text = await file.text();
      const parsed = parseImportedPresetsJson(text);
      if (!parsed.valid) {
        const match = parsed.error?.match(/^Preset #(\d+): (.+)$/);
        setError(match ? tr('Preset #{index}: {error}', { index: match[1], error: tr(match[2]) }) : tr(parsed.error));
        return;
      }

      const byId = new Map(presets.map((p) => [p.id, p]));
      parsed.presets.forEach((p) => byId.set(p.id, p));
      const saved = persistCustomPresets(Array.from(byId.values()));
      setPresets(saved);
      setStatusMessage(tr('Imported {count} custom preset(s) cleanly.', { count: parsed.presets.length }));
    } catch {
      setError(tr('Could not read imported preset file.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Preset Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4 lg:col-span-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              {tr(form.id ? 'Edit Custom Preset' : 'Create Custom Preset')}
            </h2>
            {form.id ? (
              <button
                type="button"
                onClick={() => setForm(EMPTY_FORM)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                {tr('Cancel Edit')}
              </button>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          {statusMessage ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="pb-name" className="block text-xs font-medium text-slate-700">
              {tr('Preset Name')}
              <span className="block text-xs">{tr('Shared links include this label and the settings. Leave out personal details. Photos and stamp text stay out of the link.')}</span>
            </label>
            <input
              id="pb-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={tr('e.g. State Scholarship Photo')}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pb-w" className="block text-xs font-medium text-slate-700">
                {tr('Width (px)')}
              </label>
              <input
                id="pb-w"
                type="number"
                min={10}
                max={6000}
                value={form.widthPx}
                onChange={(e) => setForm({ ...form, widthPx: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pb-h" className="block text-xs font-medium text-slate-700">
                {tr('Height (px)')}
              </label>
              <input
                id="pb-h"
                type="number"
                min={10}
                max={6000}
                value={form.heightPx}
                onChange={(e) => setForm({ ...form, heightPx: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pb-min-kb" className="block text-xs font-medium text-slate-700">
                {tr('Min KB')}
              </label>
              <input
                id="pb-min-kb"
                type="number"
                min={0}
                max={5000}
                value={form.minKB}
                onChange={(e) => setForm({ ...form, minKB: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pb-max-kb" className="block text-xs font-medium text-slate-700">
                {tr('Max KB')}
              </label>
              <input
                id="pb-max-kb"
                type="number"
                min={1}
                max={10000}
                value={form.maxKB}
                onChange={(e) => setForm({ ...form, maxKB: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pb-dpi" className="block text-xs font-medium text-slate-700">
                DPI
              </label>
              <input
                id="pb-dpi"
                type="number"
                min={72}
                max={1200}
                value={form.dpi}
                onChange={(e) => setForm({ ...form, dpi: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="pb-format" className="block text-xs font-medium text-slate-700">
                {tr('Output Format')}
              </label>
              <select
                id="pb-format"
                value={form.outputFormat}
                onChange={(e) => setForm({ ...form, outputFormat: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="JPG">JPG</option>
                <option value="PNG">PNG</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="pb-bg" className="block text-xs font-medium text-slate-700">
              {tr('Background Requirement')}
            </label>
            <input
              id="pb-bg"
              type="text"
              value={form.backgroundRequirement}
              onChange={(e) => setForm({ ...form, backgroundRequirement: e.target.value })}
              placeholder={tr('Plain White / Light Grey / Blue')}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.requiresNameDate}
              onChange={(e) => setForm({ ...form, requiresNameDate: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>{tr('Require Name & Date Strip on photo')}</span>
          </label>

          <button
            type="submit"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{tr(form.id ? 'Save Changes' : 'Save Preset Locally')}</span>
          </button>
        </form>

        {/* Saved Presets List + Import/Export */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {tr('Saved Custom Presets ({count})', { count: presets.length })}
              </h2>
              <p className="text-xs text-slate-500">
                {tr('Stored only in your browser settings. Images are never saved.')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                ref={importInputRef}
                id={importInputId}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Import JSON')}
              </button>
              <button
                type="button"
                disabled={presets.length === 0}
                onClick={handleExportAll}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Export JSON')}
              </button>
            </div>
          </div>

          {presets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
              {tr('No saved custom presets yet. Create one on the left or import a preset JSON file.')}
            </div>
          ) : (
            <ul className="space-y-3">
              {presets.map((preset) => (
                <li
                  key={preset.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{preset.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {preset.widthPx}&times;{preset.heightPx} px &bull; {preset.minKB}&ndash;{preset.maxKB} KB &bull;{' '}
                        {preset.dpi} DPI &bull; {preset.outputFormat}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {tr('Background: {background}', { background: tr(preset.backgroundRequirement) })}
                        {preset.requiresNameDate ? ` • ${tr('Name & Date Strip')}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleUsePreset(preset)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Use Preset')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(preset)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyShareLink(preset)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copiedId === preset.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>{tr('Copied URL')}</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{tr('Share URL')}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(preset.id)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Delete')}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {activePreset ? (
        <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-6">
          <ImageEditorPanel
            title={tr('Active Custom Preset: {name}', { name: activePreset.name })}
            documentType="photo"
            targetWidthPx={activePreset.widthPx}
            targetHeightPx={activePreset.heightPx}
            minKB={activePreset.minKB}
            maxKB={activePreset.maxKB}
            dpi={activePreset.dpi}
            outputFormat={activePreset.outputFormat}
            requiresNameDate={activePreset.requiresNameDate}
            allowStamp
            notes={tr('Background rule: {background} (Configured format: {format})', { background: tr(activePreset.backgroundRequirement), format: activePreset.outputFormat })}
            filePrefix={`custom-${activePreset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            state={editorState}
            onStateChange={(patch) => setEditorState((prev) => ({ ...prev, ...patch }))}
          />
        </section>
      ) : null}
    </div>
  );
}
