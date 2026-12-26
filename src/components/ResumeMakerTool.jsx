import { useActiveWork } from '../hooks/useActiveWork.js';
import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { CareerWorkspacePanel } from './CareerWorkspacePanel.jsx';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary, ToolErrorAlert } from './DocumentToolShell.jsx';
import {
  COVER_LETTER_TEMPLATES,
  DEFAULT_SECTION_ORDER,
  FRESHER_PRESETS,
  RESUME_TEMPLATES,
  analyzeJdKeywords,
  calculateResumeScore,
  exportResumeDocx,
  exportResumePdf,
  testResumeAtsReadability,
} from '../utils/resumeEngine.js';
import { convertPlainTextToPdf } from '../utils/wordToPdf.js';
import { generateFormattedDocxFromText } from '../utils/docxFormatter.js';
import { triggerBlobDownload } from '../utils/download.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const STORAGE_KEY = 'formzilo.resumes.v1';
const LEGACY_STORAGE_KEY = 'examsnap.resumes.v1';

function makeEmptyResume() {
  return { ...FRESHER_PRESETS.campus };
}

export function ResumeMakerTool({ defaultPreset = 'campus' }) {
  const [activeMainTab, setActiveMainTab] = useState('resume'); // 'resume' | 'cover-letter'
  const [mobileView, setMobileView] = useState('edit'); // 'edit' | 'preview'

  // Hydrate with the prerendered profile before reading browser-only data.
  const [savedList, setSavedList] = useState(() => [
    { id: 'default', label: 'Primary Resume', data: FRESHER_PRESETS[defaultPreset] || makeEmptyResume() },
  ]);
  const [activeId, setActiveId] = useState('default');
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = readCompatStorage(STORAGE_KEY, LEGACY_STORAGE_KEY);
      const profiles = raw && JSON.parse(raw);
      if (Array.isArray(profiles) && profiles.length > 0) {
        setSavedList(profiles);
        setActiveId(profiles[0]?.id || 'default');
      }
    } catch {
      // Keep the initial profile when storage is unavailable.
    }
    setRestored(true);
  }, []);

  const activeEntry = savedList.find((x) => x.id === activeId) || savedList[0];
  const resume = activeEntry?.data || makeEmptyResume();

  const [sectionOrder, setSectionOrder] = useState(DEFAULT_SECTION_ORDER);
  const [templateId, setTemplateId] = useState('classic');
  const [accentHex, setAccentHex] = useState('#3730a3');
  const [fontFamily, setFontFamily] = useState('helvetica');
  const [includePhoto, setIncludePhoto] = useState(false);
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [error, setError] = useState('');
  const [atsReport, setAtsReport] = useState(null);
  const [atsTesting, setAtsTesting] = useState(false);
  const [jdText, setJdText] = useState('');

  // Cover letter state
  const [clTemplateId, setClTemplateId] = useState('fresher-campus');
  const [clRole, setClRole] = useState('Software Developer');
  const [clCompany, setClCompany] = useState('Acme Technologies');
  const [clDegree, setClDegree] = useState('B.E. Computer Science');
  const [clBodyOverride, setClBodyOverride] = useState('');
  const [dirtyResume, setDirtyResume] = useState(false);
  useActiveWork(
    'resume-maker',
    Boolean(dirtyResume || atsTesting || atsReport || photoDataUrl || jdText.trim() || clBodyOverride.trim()),
    atsTesting ? 'processing' : 'resume-draft'
  );

  useEffect(() => {
    if (!restored) return;
    writeCompatStorage(STORAGE_KEY, JSON.stringify(savedList), LEGACY_STORAGE_KEY);
  }, [savedList, restored]);

  const updateResume = (patch) => {
    setDirtyResume(true);
    setSavedList((prev) =>
      prev.map((entry) =>
        entry.id === activeId ? { ...entry, data: { ...entry.data, ...patch } } : entry
      )
    );
  };

  const applyPreset = (presetKey) => {
    const preset = FRESHER_PRESETS[presetKey];
    if (preset) updateResume({ ...preset });
  };

  const moveSection = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= sectionOrder.length) return;
    const copy = [...sectionOrder];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSectionOrder(copy);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleCreateProfile = () => {
    const id = `cv-${Date.now()}`;
    const label = `Resume ${savedList.length + 1}`;
    setSavedList((prev) => [...prev, { id, label, data: makeEmptyResume() }]);
    setActiveId(id);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ resume, sectionOrder, templateId }, null, 2)], {
      type: 'application/json',
    });
    triggerBlobDownload(blob, 'formzilo-resume-backup.json');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (parsed.resume) {
          updateResume(parsed.resume);
          if (Array.isArray(parsed.sectionOrder)) setSectionOrder(parsed.sectionOrder);
          if (parsed.templateId) setTemplateId(parsed.templateId);
        }
      } catch {
        setError('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleExportPdf = async () => {
    setError('');
    try {
      const bytes = await exportResumePdf(resume, {
        templateId,
        accentHex,
        fontFamily,
        includePhoto,
        photoDataUrl,
        sectionOrder,
      });
      triggerBlobDownload(
        new Blob([bytes], { type: 'application/pdf' }),
        `${(resume.name || 'resume').toLowerCase().replace(/\s+/g, '-')}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    }
  };

  const handleExportDocx = async () => {
    setError('');
    try {
      const blob = await exportResumeDocx(resume, sectionOrder);
      triggerBlobDownload(
        blob,
        `${(resume.name || 'resume').toLowerCase().replace(/\s+/g, '-')}.docx`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'DOCX export failed.');
    }
  };

  const scoreInfo = useMemo(() => calculateResumeScore(resume), [resume]);

  const compiledCoverLetter = useMemo(() => {
    const tpl = COVER_LETTER_TEMPLATES.find((t) => t.id === clTemplateId) || COVER_LETTER_TEMPLATES[0];
    const body = (clBodyOverride || tpl.body)
      .replace(/\{role\}/g, clRole || 'Role')
      .replace(/\{company\}/g, clCompany || 'Company')
      .replace(/\{degree\}/g, clDegree || 'Degree')
      .replace(/\{skills\}/g, resume.skills || 'core skills')
      .replace(/\{name\}/g, resume.name || 'Candidate Name')
      .replace(/\{phone\}/g, resume.phone || '')
      .replace(/\{email\}/g, resume.email || '');
    return { subject: tpl.subject.replace(/\{role\}/g, clRole).replace(/\{name\}/g, resume.name || ''), body };
  }, [clTemplateId, clBodyOverride, clRole, clCompany, clDegree, resume]);

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        {/* Top mode tabs: Resume Builder vs Cover Letter */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveMainTab('resume')}
              className={`min-h-[44px] rounded-xl border px-4 text-xs font-semibold ${
                activeMainTab === 'resume'
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              Resume Builder (5 Templates)
            </button>
            <button
              type="button"
              onClick={() => setActiveMainTab('cover-letter')}
              className={`min-h-[44px] rounded-xl border px-4 text-xs font-semibold ${
                activeMainTab === 'cover-letter'
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              Cover Letter Templates (5)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              aria-label="Saved resume profile"
              value={activeId}
              onChange={(e) => setActiveId(e.target.value)}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 dark:border-slate-700 dark:bg-slate-900"
            >
              {savedList.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleCreateProfile}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-300 px-2.5 font-semibold dark:border-slate-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New
            </button>
          </div>
        </div>

        <ToolErrorAlert error={error} />

        {activeMainTab === 'resume' ? (
          <div className="space-y-5">
            {/* Fresher presets + JSON backup + Clear */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Fresher Presets:</span>
                {[
                  { id: 'campus', label: 'Campus Placement' },
                  { id: 'government', label: 'Govt Job Application' },
                  { id: 'internship', label: 'Internship' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 font-medium hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium dark:border-slate-700 dark:bg-slate-900"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> JSON Backup
                </button>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-medium dark:border-slate-700 dark:bg-slate-900">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import JSON
                  <input type="file" accept=".json,application/json" onChange={handleImportJson} className="sr-only" />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateResume({
                      name: '',
                      title: '',
                      email: '',
                      phone: '',
                      location: '',
                      links: '',
                      objective: '',
                      education: [''],
                      projects: [''],
                      skills: '',
                      experience: [],
                      certifications: [],
                      achievements: [],
                      languages: '',
                    })
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 font-medium text-rose-700 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
                </button>
              </div>
            </div>

            {/* Completeness Score + One-Page Helper */}
            <div className="grid gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 sm:grid-cols-2 dark:border-indigo-900/60 dark:bg-indigo-950/20">
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-indigo-950 dark:text-indigo-200">
                  <span>Completeness Score: {scoreInfo.score}%</span>
                  <span>{scoreInfo.wordCount} words</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scoreInfo.checks.map((c) => (
                    <span
                      key={c.label}
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] ${
                        c.ok
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-white text-slate-500 dark:bg-slate-900'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {c.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center text-xs">
                {scoreInfo.likelyOverflowsOnePage ? (
                  <p className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>One-Page Fit Helper:</strong> At {scoreInfo.wordCount} words, this CV may spill onto page 2. Trim bullets or switch to Compact Tech template for 1 page.
                    </span>
                  </p>
                ) : (
                  <p className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>One-Page Fit Helper: Fits comfortably on 1 A4 page.</span>
                  </p>
                )}
              </div>
            </div>

            {/* Mobile Edit / Preview Tabs */}
            <div className="flex gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileView('edit')}
                className={`min-h-[44px] flex-1 rounded-xl border text-xs font-semibold ${
                  mobileView === 'edit'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Edit Form
              </button>
              <button
                type="button"
                onClick={() => setMobileView('preview')}
                className={`min-h-[44px] flex-1 rounded-xl border text-xs font-semibold ${
                  mobileView === 'preview'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Live A4 Preview
              </button>
            </div>

            {/* Split Editor + Live Preview */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Left Editor */}
              <div className={`space-y-4 ${mobileView === 'preview' ? 'hidden lg:block' : ''}`}>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={resume.name || ''}
                    onChange={(e) => updateResume({ name: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    placeholder="Target Title / Degree"
                    aria-label="Target Title"
                    value={resume.title || ''}
                    onChange={(e) => updateResume({ title: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    aria-label="Email Address"
                    value={resume.email || ''}
                    onChange={(e) => updateResume({ email: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    aria-label="Phone Number"
                    value={resume.phone || ''}
                    onChange={(e) => updateResume({ phone: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    placeholder="City, State"
                    aria-label="City and State"
                    value={resume.location || ''}
                    onChange={(e) => updateResume({ location: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="text"
                    placeholder="Links (GitHub | LinkedIn)"
                    aria-label="Portfolio or LinkedIn Links"
                    value={resume.links || ''}
                    onChange={(e) => updateResume({ links: e.target.value })}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>

                {/* Photo optional */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                  <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={includePhoto}
                      onChange={(e) => setIncludePhoto(e.target.checked)}
                    />
                    <span>Include Photo (Optional — many companies prefer no photo)</span>
                  </label>
                  {includePhoto ? (
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handlePhotoUpload}
                      className="mt-2 block text-xs"
                    />
                  ) : null}
                </div>

                {/* Template / Color / Font */}
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <select
                    aria-label="Resume Template"
                    value={templateId}
                    onChange={(e) => setTemplateId(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    {RESUME_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Resume Font"
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="helvetica">Helvetica (Sans)</option>
                    <option value="times">Times (Serif)</option>
                    <option value="courier">Courier (Mono)</option>
                  </select>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-2.5 dark:border-slate-700 dark:bg-slate-950">
                    <span className="text-xs">Accent:</span>
                    <input
                      aria-label="Accent color"
                      type="color"
                      value={accentHex}
                      onChange={(e) => setAccentHex(e.target.value)}
                      className="h-8 w-full cursor-pointer bg-transparent"
                    />
                  </div>
                </div>

                {/* Ordered Sections */}
                {sectionOrder.map((key, idx) => {
                  const val = resume[key];
                  const isList = Array.isArray(val);
                  return (
                    <div
                      key={key}
                      className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                          {key}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${key} up`}
                            onClick={() => moveSection(idx, -1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${key} down`}
                            onClick={() => moveSection(idx, 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isList ? (
                        <div className="space-y-2">
                          {val.map((item, itemIdx) => (
                            <div key={itemIdx} className="flex gap-1.5">
                              <input
                                type="text"
                                value={item}
                                onChange={(e) => {
                                  const next = [...val];
                                  next[itemIdx] = e.target.value;
                                  updateResume({ [key]: next });
                                }}
                                placeholder={`Add ${key} entry...`}
                                className="min-h-[38px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                              />
                              <button
                                type="button"
                                aria-label={`Remove ${key} item ${itemIdx + 1}`}
                                onClick={() =>
                                  updateResume({ [key]: val.filter((_, j) => j !== itemIdx) })
                                }
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => updateResume({ [key]: [...val, ''] })}
                            className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-indigo-600"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add {key}
                          </button>
                        </div>
                      ) : (
                        <textarea
                          rows={key === 'objective' ? 3 : 2}
                          value={val || ''}
                          onChange={(e) => updateResume({ [key]: e.target.value })}
                          placeholder={`Enter ${key}...`}
                          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Right Live Preview */}
              <div className={`${mobileView === 'edit' ? 'hidden lg:block' : ''}`}>
                <div className="sticky top-20 space-y-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm">
                    <div className="flex items-start justify-between gap-4 border-b pb-3" style={{ borderColor: accentHex }}>
                      <div>
                        <h2 className="text-lg font-bold">{resume.name || 'Your Name'}</h2>
                        {resume.title ? (
                          <p className="text-xs font-semibold" style={{ color: accentHex }}>
                            {resume.title}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[11px] text-slate-600">
                          {[resume.email, resume.phone, resume.location, resume.links]
                            .filter(Boolean)
                            .join(' | ')}
                        </p>
                      </div>
                      {includePhoto && photoDataUrl ? (
                        <img src={photoDataUrl} alt="Candidate photograph preview" className="h-20 w-16 rounded object-cover" />
                      ) : null}
                    </div>

                    <div className="mt-3 space-y-3 text-xs">
                      {sectionOrder.map((key) => {
                        const val = resume[key];
                        const items = Array.isArray(val)
                          ? val.filter((x) => x.trim())
                          : String(val || '').trim()
                            ? [val]
                            : [];
                        if (items.length === 0) return null;
                        return (
                          <div key={key}>
                            <h3 className="border-b border-slate-200 pb-0.5 text-[11px] font-bold uppercase" style={{ color: accentHex }}>
                              {key}
                            </h3>
                            <ul className="mt-1 space-y-1 text-[11px] text-slate-700">
                              {items.map((item, idx) => (
                                <li key={idx}>{Array.isArray(val) ? `• ${item}` : item}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportPdf}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download ATS PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleExportDocx}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Download DOCX
                    </button>
                    <button
                      type="button"
                      disabled={atsTesting}
                      onClick={async () => {
                        setAtsTesting(true);
                        setError('');
                        try {
                          const rep = await testResumeAtsReadability(resume, {
                            sectionOrder,
                            templateId,
                            accentHex,
                            fontFamily,
                          });
                          setAtsReport(rep);
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'ATS readability test failed.');
                        } finally {
                          setAtsTesting(false);
                        }
                      }}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-4 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      {atsTesting ? 'Extracting PDF Text...' : 'Test ATS Readability (PDF Text Check)'}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Note: Microsoft Word, LibreOffice, and Google Docs may render DOCX spacing and fonts slightly differently.
                  </p>

                  {atsReport ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-2 dark:border-slate-700 dark:bg-slate-800/50">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        ATS readability check — structural text-extraction test ({atsReport.pageCount} page, {atsReport.characterCount} chars), not a guarantee of acceptance by a specific ATS.
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-300">
                        Detected sections: {atsReport.detectedSections.join(', ') || 'None'}
                        {atsReport.missingSections.length > 0 ? ` • Missing: ${atsReport.missingSections.join(', ')}` : ''}
                      </p>
                      <pre className="max-h-36 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-2 font-mono text-[11px] text-slate-700 dark:bg-slate-950 dark:text-slate-200">
                        {atsReport.extractedText || '(No text extracted)'}
                      </pre>
                    </div>
                  ) : null}

                  <details className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700">
                    <summary className="cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                      Job Description Keyword Analyzer (100% Local)
                    </summary>
                    <div className="mt-2.5 space-y-2">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Paste a job description below to compare keywords locally. Add only skills and experience you genuinely possess.
                      </p>
                      <textarea
                        rows={3}
                        aria-label="Paste job description text"
                        placeholder="Paste job description..."
                        value={jdText}
                        onChange={(e) => setJdText(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                      {(() => {
                        const jd = analyzeJdKeywords(resume, jdText);
                        if (!jdText.trim()) return null;
                        return (
                          <div className="space-y-1.5 text-[11px]">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">
                              Keyword overlap: {jd.matchPct}% ({jd.matched.length}/{jd.totalKeywords})
                            </p>
                            {jd.matched.length > 0 ? (
                              <p className="text-emerald-700 dark:text-emerald-300">
                                Matched: {jd.matched.join(', ')}
                              </p>
                            ) : null}
                            {jd.missing.length > 0 ? (
                              <p className="text-amber-700 dark:text-amber-300">
                                Not found in resume: {jd.missing.join(', ')}
                              </p>
                            ) : null}
                          </div>
                        );
                      })()}
                    </div>
                  </details>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Cover Letter Generator Tab */
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select
                aria-label="Cover letter template"
                value={clTemplateId}
                onChange={(e) => {
                  setClTemplateId(e.target.value);
                  setClBodyOverride('');
                }}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {COVER_LETTER_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Role"
                value={clRole}
                onChange={(e) => setClRole(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                placeholder="Company / Department"
                value={clCompany}
                onChange={(e) => setClCompany(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="text"
                placeholder="Degree"
                value={clDegree}
                onChange={(e) => setClDegree(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <textarea
              aria-label="Cover letter text"
              rows={10}
              value={compiledCoverLetter.body}
              onChange={(e) => setClBodyOverride(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white p-4 text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-950"
            />

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={async () => {
                  const bytes = await convertPlainTextToPdf(
                    `Subject: ${compiledCoverLetter.subject}\n\n${compiledCoverLetter.body}`,
                    { pageSize: 'a4', marginPt: 54 }
                  );
                  triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'cover-letter.pdf');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Cover Letter PDF
              </button>
              <button
                type="button"
                onClick={async () => {
                  const res = await generateFormattedDocxFromText(
                    `Subject: ${compiledCoverLetter.subject}\n\n${compiledCoverLetter.body}`,
                    { alignment: 'left', fontFamily: 'Calibri', fontSizePt: 11, firstLineIndentIn: 0 }
                  );
                  triggerBlobDownload(res.blob, 'cover-letter.docx');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Download Cover Letter DOCX
              </button>
            </div>
          </div>
        )}
      </div>

      <CareerWorkspacePanel resume={resume} onLoadVersion={(next) => next && setResume(next)} />
    </DocumentToolErrorBoundary>
  );
}
